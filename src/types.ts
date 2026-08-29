export type UserRole = 'public' | 'parent' | 'teacher' | 'owner';
export interface SubjectMark {
  subjectName: string;
  maxMarks: number;
  marksObtained: number;
  grade: string;
  remarks?: string;
}

export interface TermMarks {
  termName: string;
  termCode: 'term1' | 'term2' | 'term3';
  subjects: SubjectMark[];
  teacherRemarks: string;
  examDate: string;
}

export interface QuickNote {
  id: string;
  date: string;
  authorName: string;
  text: string;
  category?: 'Academic' | 'Behavior' | 'Appreciative' | 'Improvement';
}

export interface CustomExamMarks {
  examName: string;
  subjects: SubjectMark[];
  teacherRemarks: string;
  examDate: string;
}

export interface Student {
  id: string;
  rollNo: string;
  regNo: string;
  name: string;
  className: string; // e.g. "10-A", "12-CS"
  section: string;
  dob: string;
  gender: 'Male' | 'Female';
  bloodGroup: string;
  fatherName: string;
  motherName: string;
  contactPhone: string;
  altPhone?: string;
  email?: string;
  address: string;
  photoUrl?: string;
  terms: {
    term1: TermMarks;
    term2: TermMarks;
    term3: TermMarks;
  };
  customExamMarks?: Record<string, CustomExamMarks>;
  quickNotes?: QuickNote[];
}

export interface Circular {
  id: string;
  title: string;
  category: 'Exam' | 'Holiday' | 'Sports' | 'Academic' | 'General';
  date: string;
  content: string;
  isImportant?: boolean;
  publisherName?: string;
  targetAudience?: string;
}

export type TeacherRoleType = 'Class Teacher' | 'Subject Teacher' | 'Both Class and Subject Teacher';

export interface TeacherAccount {
  id: string;
  teacherId: string;
  name: string;
  email: string;
  phone: string;
  originalPhone?: string; // Original / Personal mobile phone number recorded during teacher enrollment by Admin
  roleType: TeacherRoleType;
  department?: string; // e.g. "Mathematics", "Science", "Languages", "Computer Science", "Social Science", "Primary & KG", "Sports & PE"
  assignedClass?: string; // e.g. "10th" or "All"
  assignedSection?: string; // e.g. "A", "B", "C", "D" or "All Sections"
  assignedSubjects?: string[]; // e.g. ["Mathematics", "Physics"]
  pin: string;
  designation?: string;
  createdAt: string;
  photoUrl?: string;
}

export interface AdminAccount {
  id: string;
  name: string;
  username: string;
  passwordPin: string;
  role: string; // e.g. "Super Admin", "Principal", "Vice Principal", "Academic Admin"
  phone?: string;
  email?: string;
  createdAt: string;
  addedBy?: string;
}

export interface ExamScheduleItem {
  id: string;
  examName: string;
  className: string;
  subject: string;
  examDate: string;
  examTime: string;
  portionDetails?: string;
  roomNo?: string;
  createdBy?: string;
}

export interface SchoolInfo {
  name: string;
  tagline: string;
  affiliation: string;
  address: string;
  district: string;
  pincode: string;
  phones: string[];
  emails: string[];
  website: string;
  chairman: {
    name: string;
    qualifications: string;
    message: string;
  };
  correspondent: {
    name: string;
    qualifications: string;
    message: string;
  };
  principal: {
    name: string;
    qualifications: string;
    message: string;
  };
}

export interface GalleryImage {
  id: string;
  url: string;
  title: string;
  description?: string;
  mediaType?: 'image' | 'video';
  driveFileId?: string;
  uploadedAt: string;
  uploadedBy?: string;
}
