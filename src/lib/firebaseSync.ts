import React, { useEffect, useRef } from 'react';
import { collection, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';

function removeUndefined(obj: any): any {
  if (obj === undefined) return null;
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(removeUndefined);
  }
  const cleaned: Record<string, any> = {};
  for (const key of Object.keys(obj)) {
    if (obj[key] !== undefined) {
      cleaned[key] = removeUndefined(obj[key]);
    }
  }
  return cleaned;
}

export function useFirestoreCollectionSync<T extends { id: string }>(
  collectionName: string,
  localState: T[],
  setLocalState: React.Dispatch<React.SetStateAction<T[]>>
) {
  const isInitialLoad = useRef(true);
  const previousState = useRef<T[]>([]);
  const isRemoteUpdate = useRef(false);

  // 1. Subscribe to Firestore
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, collectionName),
      (snapshot) => {
        const data = snapshot.docs.map((d) => d.data() as T);

        if (snapshot.empty) {
          // If remote collection is currently empty and we have local/initial data,
          // seed remote with our items instead of wiping local state to empty
          if (localState && localState.length > 0 && isInitialLoad.current) {
            localState.forEach((item) => {
              setDoc(doc(db, collectionName, item.id), removeUndefined(item)).catch((err) =>
                console.warn(`[Firestore Seed Warning] Error seeding ${collectionName}/${item.id}:`, err)
              );
            });
            previousState.current = localState;
          }
          isInitialLoad.current = false;
          return;
        }

        isRemoteUpdate.current = true;
        setLocalState(data);
        previousState.current = data;

        setTimeout(() => {
          isRemoteUpdate.current = false;
          isInitialLoad.current = false;
        }, 300);
      },
      (error) => {
        console.warn(`[Firestore sync warning] ${collectionName}:`, error);
        isInitialLoad.current = false;
      }
    );

    return () => unsub();
  }, [collectionName, setLocalState]);

  // 2. Sync local changes to Firestore with safe merge
  useEffect(() => {
    if (isInitialLoad.current || isRemoteUpdate.current) return;

    const prev = previousState.current;
    const curr = localState || [];

    // Find added or updated items
    curr.forEach((item) => {
      const prevItem = prev.find((p) => p.id === item.id);
      if (!prevItem || JSON.stringify(prevItem) !== JSON.stringify(item)) {
        setDoc(doc(db, collectionName, item.id), removeUndefined(item), { merge: true }).catch((err) =>
          console.error(`[Firestore setDoc error] ${collectionName}/${item.id}:`, err)
        );
      }
    });

    // Find explicitly deleted items (items in prev that are no longer in curr)
    if (prev && prev.length > 0) {
      prev.forEach((item) => {
        if (!curr.find((c) => c.id === item.id)) {
          deleteDoc(doc(db, collectionName, item.id)).catch((err) =>
            console.error(`[Firestore deleteDoc error] ${collectionName}/${item.id}:`, err)
          );
        }
      });
    }

    previousState.current = curr;
  }, [localState, collectionName]);
}

export function useFirestoreDocumentSync<T extends object>(
  docPath: string,
  localState: T,
  setLocalState: React.Dispatch<React.SetStateAction<T>>
) {
  const isInitialLoad = useRef(true);
  const previousState = useRef<T | null>(null);
  const isRemoteUpdate = useRef(false);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, docPath),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data() as T;
          isRemoteUpdate.current = true;
          setLocalState(data);
          previousState.current = data;

          setTimeout(() => {
            isRemoteUpdate.current = false;
            isInitialLoad.current = false;
          }, 300);
        } else {
          // Document does not exist yet; seed it from initial local state
          if (localState && Object.keys(localState).length > 0 && isInitialLoad.current) {
            setDoc(doc(db, docPath), removeUndefined(localState), { merge: true }).catch((err) =>
              console.warn(`[Firestore Seed Doc Warning] ${docPath}:`, err)
            );
            previousState.current = localState;
          }
          isInitialLoad.current = false;
        }
      },
      (error) => {
        console.warn(`[Firestore Doc Sync Warning] ${docPath}:`, error);
        isInitialLoad.current = false;
      }
    );

    return () => unsub();
  }, [docPath, setLocalState]);

  useEffect(() => {
    if (isInitialLoad.current || isRemoteUpdate.current) return;

    if (localState && JSON.stringify(previousState.current) !== JSON.stringify(localState)) {
      setDoc(doc(db, docPath), removeUndefined(localState), { merge: true }).catch((err) =>
        console.error(`[Firestore setDoc error] ${docPath}:`, err)
      );
      previousState.current = localState;
    }
  }, [localState, docPath]);
}

