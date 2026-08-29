# Security Specification for Jothi Vidhyalaya School Portal

## 1. Data Invariants
1. Students and Exam Records can only be read by authenticated users or public for preview if enabled, and updated by authorized users.
2. Document IDs must be valid alphanumeric strings (`isValidId`).
3. Exam records belong to valid student documents.
4. Timestamps and field limits are strictly validated.

## 2. The "Dirty Dozen" Test Payloads
1. Unauthenticated write to `/students/student_1` -> Expected: PERMISSION_DENIED
2. Malformed document ID `/students/../../bad_path` -> Expected: PERMISSION_DENIED
3. Extremely large string injection (>10KB name) in student document -> Expected: PERMISSION_DENIED
4. Invalid schema type for `totalObtained` (string instead of number) -> Expected: PERMISSION_DENIED
5. Overwriting `createdAt` / `id` with tampered data on update -> Expected: PERMISSION_DENIED
6. Spoofed `studentId` in subcollection `/students/student_1/examRecords/rec_1` where `studentId` mismatch -> Expected: PERMISSION_DENIED
7. Injecting arbitrary unexpected root fields in student record -> Expected: PERMISSION_DENIED
8. Setting negative marks or percentage > 100 -> Expected: PERMISSION_DENIED
9. Deleting student record without proper auth -> Expected: PERMISSION_DENIED
10. Anonymous user trying to modify school records -> Expected: PERMISSION_DENIED
11. Querying un-indexed collections without auth checks -> Expected: PERMISSION_DENIED
12. Shadow field insertion (`isAdmin: true`) -> Expected: PERMISSION_DENIED
