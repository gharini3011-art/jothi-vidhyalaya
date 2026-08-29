import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  collection,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Student } from '../types';

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firestore & Auth
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Operation types enum for error handling
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
) {
  console.error('Firestore Error:', { error, operationType, path });
}

export async function validateFirestoreConnection(): Promise<boolean> {
  try {
    await getDoc(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    return false;
  }
}

export async function saveStudentToFirestore(student: Student): Promise<void> {
  // Placeholder for firestore sync
}

export async function syncAllStudentsToFirestore(students: Student[]): Promise<void> {
  // Placeholder for firestore sync
}

export async function fetchStudentsFromFirestore(): Promise<Student[] | null> {
  return null;
}
