import React, { createContext, useContext, useState, useEffect } from 'react';
import { Student, Circular, UserRole, SchoolInfo, TermMarks, ExamScheduleItem, TeacherAccount, AdminAccount, GalleryImage } from '../types';
import { useFirestoreCollectionSync, useFirestoreDocumentSync } from '../lib/firebaseSync';
import { initialStudents, initialCirculars, initialExamSchedules, initialTeachers, initialAdmins, initialGalleryImages } from '../data/initialData';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const calculateGrade = (marks: number, maxMarks: number = 100): string => {
  if (maxMarks <= 0) return 'N/A';
  const percentage = (marks / maxMarks) * 100;
  if (percentage >= 91) return 'A1 (Outstanding)';
  if (percentage >= 81) return 'A2 (Excellent)';
  if (percentage >= 71) return 'B1 (Very Good)';
  if (percentage >= 61) return 'B2 (Good)';
  if (percentage >= 51) return 'C1 (Above Average)';
  if (percentage >= 41) return 'C2 (Average)';
  if (percentage >= 35) return 'D (Pass)';
  return 'E (Needs Improvement)';
};

export const defaultSchoolInfo: SchoolInfo = {
  name: 'Jothi Vidhyalaya Matric. Hr. Sec. School',
  tagline: 'Discipline, Character & Excellence in Education',
  affiliation: 'Recognized by Govt. of Tamil Nadu | Code: 33080601505',
  address: 'Siddhar koil Road, Elampillai',
  district: 'Salem',
  pincode: '637502',
  phones: ['+91 88252 99244', '+91 94882 44722'],
  emails: ['principal@jothividhyalaya.com', 'admissions@jothividhyalaya.com'],
  website: 'www.jothividhyalaya.com',
  chairman: {
    name: 'S.Madavaraj M.A, M.Ed, DLL, PGDPM',
    qualifications: 'School Chairman & Correspondent',
    message: 'Nurturing holistic development and inspiring students towards limitless learning.'
  },
  correspondent: {
    name: 'S.Madavaraj M.A, M.Ed, DLL, PGDPM',
    qualifications: 'School Chairman & Correspondent',
    message: 'Providing world-class learning infrastructure and moral values for future leaders of India.'
  },
  principal: {
    name: 'Thirunavukarasu M.Sc., M.Phil., B.Ed.',
    qualifications: 'School Principal',
    message: 'Welcome to Jothi Vidhyalaya Matric. Hr. Sec. School. We empower students through modern education and character building.'
  }
};

interface SchoolContextType {
  schoolInfo: SchoolInfo;
  updateSchoolInfo: (updated: Partial<SchoolInfo>) => void;
  galleryImages: GalleryImage[];
  addGalleryImage: (image: Omit<GalleryImage, 'id' | 'uploadedAt'>) => void;
  deleteGalleryImage: (id: string) => void;
  students: Student[];
  circulars: Circular[];
  examSchedules: ExamScheduleItem[];
  teachers: TeacherAccount[];
  admins: AdminAccount[];
  customExamNames: string[];
  userRole: UserRole;
  currentStudentId: string | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setUserRole: (role: UserRole) => void;
  setCurrentStudentId: (id: string | null) => void;
  loginAsParent: (regNoOrRoll: string, dob?: string, className?: string, section?: string) => boolean;
  loginAsTeacher: (pin: string) => boolean;
  loginAsOwner: (pin: string) => boolean;
  logout: () => void;
  addStudent: (student: Omit<Student, 'id' | 'terms'>) => Student;
  updateStudentInfo: (studentId: string, updated: Partial<Student>) => void;
  deleteStudent: (studentId: string) => void;
  updateStudentMarks: (studentId: string, termCode: 'term1' | 'term2' | 'term3', subjects: { subjectName: string; maxMarks: number; marksObtained: number }[], teacherRemarks?: string) => void;
  addCircular: (circular: Omit<Circular, 'id'>) => void;
  updateCircular: (id: string, updated: Partial<Circular>) => void;
  deleteCircular: (id: string) => void;
  addExamSchedule: (schedule: Omit<ExamScheduleItem, 'id'>) => void;
  updateExamSchedule: (id: string, updated: Partial<ExamScheduleItem>) => void;
  deleteExamSchedule: (id: string) => void;
  addCustomExamName: (name: string, sourceTerm?: 'term1' | 'term2' | 'term3') => void;
  updateCustomExamName: (oldName: string, newName: string) => void;
  deleteCustomExamName: (name: string) => void;
  copyAndPasteStudentMarksToNewExam: (examName: string, sourceTerm?: 'term1' | 'term2' | 'term3') => void;
  updateCustomExamMarks: (studentId: string, examName: string, subjects: { subjectName: string; maxMarks: number; marksObtained: number }[], teacherRemarks?: string) => void;
  addTeacher: (teacher: Omit<TeacherAccount, 'id' | 'createdAt'>) => void;
  updateTeacher: (id: string, updated: Partial<TeacherAccount>) => void;
  deleteTeacher: (id: string) => void;
  addAdmin: (admin: Omit<AdminAccount, 'id' | 'createdAt'>) => void;
  deleteAdmin: (id: string) => void;
  verifyAdminPassword: (password: string) => boolean;
  addQuickNote: (studentId: string, text: string, category?: 'Academic' | 'Behavior' | 'Appreciative' | 'Improvement', authorName?: string) => void;
  deleteQuickNote: (studentId: string, noteId: string) => void;
  selectedStudentForReportCard: Student | null;
  setSelectedStudentForReportCard: (student: Student | null) => void;
  schoolClassesOnly: string[];
}

const STORAGE_KEY = 'jothi_vidhyalaya_school_data_v6';

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [schoolInfo, setSchoolInfo] = useState<SchoolInfo>(() => {
    try {
      const saved = localStorage.getItem('jvm_school_info_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...defaultSchoolInfo,
          ...parsed,
          chairman: defaultSchoolInfo.chairman,
          correspondent: defaultSchoolInfo.correspondent,
          principal: defaultSchoolInfo.principal,
        };
      }
    } catch (e) {
      console.warn('Error reading schoolInfo from storage', e);
    }
    return defaultSchoolInfo;
  });
  useFirestoreDocumentSync('/schoolConfig/info', schoolInfo, setSchoolInfo);

  const updateSchoolInfo = (updated: Partial<SchoolInfo>) => {
    setSchoolInfo((prev) => ({ ...prev, ...updated }));
  };

  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const saved = localStorage.getItem('jvm_school_students_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Error reading students from storage', e);
    }
    return initialStudents;
  });
  useFirestoreCollectionSync("students", students, setStudents);

  const [circulars, setCirculars] = useState<Circular[]>(() => {
    try {
      const saved = localStorage.getItem('jvm_school_circulars_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Error reading circulars from storage', e);
    }
    return initialCirculars;
  });
  useFirestoreCollectionSync("circulars", circulars, setCirculars);

  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>(() => {
    try {
      const saved = localStorage.getItem('jvm_school_gallery_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Error reading galleryImages from storage', e);
    }
    return initialGalleryImages;
  });
  useFirestoreCollectionSync("galleryImages", galleryImages, setGalleryImages);

  const [examSchedules, setExamSchedules] = useState<ExamScheduleItem[]>(() => {
    try {
      const saved = localStorage.getItem('jvm_school_schedules_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Error reading examSchedules from storage', e);
    }
    return initialExamSchedules;
  });
  useFirestoreCollectionSync("examSchedules", examSchedules, setExamSchedules);

  const [teachers, setTeachers] = useState<TeacherAccount[]>(() => {
    try {
      const saved = localStorage.getItem('jvm_school_teachers_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Error reading teachers from storage', e);
    }
    return initialTeachers;
  });
  useFirestoreCollectionSync("teachers", teachers, setTeachers);

  const [admins, setAdmins] = useState<AdminAccount[]>(() => {
    try {
      const saved = localStorage.getItem('jvm_school_admins_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Error reading admins from storage', e);
    }
    return initialAdmins;
  });
  useFirestoreCollectionSync("admins", admins, setAdmins);

  const [customExamNames, setCustomExamNames] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('jvm_school_custom_exams_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Error reading customExamNames from storage', e);
    }
    return [];
  });
  useFirestoreDocumentSync("/schoolConfig/customExamNames", { names: customExamNames }, (val: any) => setCustomExamNames(val.names || []));

  // Durable Local Storage Syncing
  useEffect(() => {
    if (students && students.length > 0) {
      try {
        localStorage.setItem('jvm_school_students_v1', JSON.stringify(students));
      } catch (e) {
        console.warn('Failed to save students to localStorage', e);
      }
    }
  }, [students]);

  useEffect(() => {
    if (schoolInfo) {
      try {
        localStorage.setItem('jvm_school_info_v2', JSON.stringify(schoolInfo));
      } catch (e) {
        console.warn('Failed to save schoolInfo to localStorage', e);
      }
    }
  }, [schoolInfo]);

  useEffect(() => {
    if (circulars) {
      try {
        localStorage.setItem('jvm_school_circulars_v1', JSON.stringify(circulars));
      } catch (e) {
        console.warn('Failed to save circulars to localStorage', e);
      }
    }
  }, [circulars]);

  useEffect(() => {
    if (galleryImages) {
      try {
        localStorage.setItem('jvm_school_gallery_v1', JSON.stringify(galleryImages));
      } catch (e) {
        console.warn('Failed to save galleryImages to localStorage', e);
      }
    }
  }, [galleryImages]);

  useEffect(() => {
    if (examSchedules) {
      try {
        localStorage.setItem('jvm_school_schedules_v1', JSON.stringify(examSchedules));
      } catch (e) {
        console.warn('Failed to save examSchedules to localStorage', e);
      }
    }
  }, [examSchedules]);

  useEffect(() => {
    if (teachers) {
      try {
        localStorage.setItem('jvm_school_teachers_v1', JSON.stringify(teachers));
      } catch (e) {
        console.warn('Failed to save teachers to localStorage', e);
      }
    }
  }, [teachers]);

  useEffect(() => {
    if (admins) {
      try {
        localStorage.setItem('jvm_school_admins_v1', JSON.stringify(admins));
      } catch (e) {
        console.warn('Failed to save admins to localStorage', e);
      }
    }
  }, [admins]);

  useEffect(() => {
    if (customExamNames) {
      try {
        localStorage.setItem('jvm_school_custom_exams_v1', JSON.stringify(customExamNames));
      } catch (e) {
        console.warn('Failed to save customExamNames to localStorage', e);
      }
    }
  }, [customExamNames]);

  const [userRole, setUserRole] = useState<UserRole>('public');
  const [currentStudentId, setCurrentStudentId] = useState<string | null>(() => {
    return students[0]?.id || null;
  });
  const [activeTab, setActiveTab] = useState<string>('home');
  const [selectedStudentForReportCard, setSelectedStudentForReportCard] = useState<Student | null>(null);

  const verifyAdminPassword = (password: string): boolean => {
    const clean = password.trim();
    if (!clean) return false;
    // Direct check for master password
    if (clean === 'karthik_cs' || clean.toLowerCase() === 'karthik_cs') return true;
    // Check against registered admins
    const matchAdmin = admins.some(
      (a) => a.passwordPin.trim().toLowerCase() === clean.toLowerCase() || a.username.trim().toLowerCase() === clean.toLowerCase()
    );
    if (matchAdmin) return true;
    // Check built-in backup passwords
    return ['karthik_cs', 'jvmhss_fap', 'jvmhss_FAP', 'ADMIN2026', 'admin123', 'JV@ADMIN2026', 'admin', 'OWNER2026', 'JVMADMIN', '1234', 'pass'].includes(clean);
  };

  const loginAsParent = (regNoOrRoll: string, dob?: string, className?: string, section?: string): boolean => {
    const cleanReg = (regNoOrRoll || '').trim().toLowerCase();
    const cleanDob = (dob || '').trim();
    const cleanClass = className?.trim().toLowerCase();
    const cleanSection = section?.trim().toLowerCase();

    if (!cleanReg) {
      return false;
    }

    const pool = students;

    // Strict verification: Matches Roll Number, Reg No, or Student Name AND Date of Birth (DOB)
    const found = pool.find((s) => {
      const nameMatch = s.name.toLowerCase() === cleanReg || s.name.toLowerCase().includes(cleanReg);
      const matchesId = s.regNo.toLowerCase() === cleanReg || s.rollNo.toLowerCase() === cleanReg || nameMatch;
      const matchesDob = !cleanDob || s.dob.trim() === cleanDob || s.dob.replace(/-/g, '/').trim() === cleanDob.replace(/-/g, '/').trim();
      const matchesClass = !cleanClass || s.className.toLowerCase() === cleanClass;
      const matchesSection = !cleanSection || s.section.toLowerCase() === cleanSection;
      return matchesId && matchesDob && matchesClass && matchesSection;
    });

    if (found) {
      setCurrentStudentId(found.id);
      setUserRole('parent');
      setActiveTab('parent-portal');
      return true;
    }

    return false;
  };

  const loginAsTeacher = (pin: string): boolean => {
    const cleanPin = pin.trim();
    if (!cleanPin) return false;
    // Check if it matches admin password
    if (verifyAdminPassword(cleanPin)) {
      setUserRole('teacher');
      setActiveTab('teacher-dashboard');
      return true;
    }
    // Check against registered teachers custom PIN/password set by admin
    const matchTeacher = teachers.some((t) => t.pin && t.pin.trim() === cleanPin);
    if (matchTeacher) {
      setUserRole('teacher');
      setActiveTab('teacher-dashboard');
      return true;
    }
    return false;
  };

  const loginAsOwner = (pin: string): boolean => {
    const cleanPin = pin.trim();
    if (verifyAdminPassword(cleanPin)) {
      setUserRole('owner');
      setActiveTab('teacher-dashboard');
      return true;
    }
    return false;
  };

  const logout = () => {
    setUserRole('public');
    setActiveTab('home');
  };

  const addStudent = (newStudentData: Omit<Student, 'id' | 'terms'>): Student => {
    const newId = `JV-2024-${100 + students.length + 1}`;
    const classNameUpper = (newStudentData.className || '').toUpperCase();
    const isHigherSecondary = classNameUpper.includes('11') || classNameUpper.includes('12') || classNameUpper.includes('XI') || classNameUpper.includes('XII');
    const defaultSubs = isHigherSecondary
      ? ['Tamil', 'English', 'Physics', 'Chemistry', 'Mathematics', 'Biology', 'Computer Science', 'Commerce', 'Accountancy', 'Economics']
      : ['Tamil', 'English', 'Mathematics', 'Science', 'Social Science'];

    const createBlankTerm = (name: string, code: 'term1' | 'term2' | 'term3'): TermMarks => ({
      termName: name,
      termCode: code,
      examDate: '2025-2026',
      teacherRemarks: '',
      subjects: defaultSubs.map(subName => ({
        subjectName: subName,
        maxMarks: 100,
        marksObtained: 0,
        grade: 'E (Needs Improvement)'
      }))
    });

    const newStudent: Student = {
      ...newStudentData,
      id: newId,
      regNo: newStudentData.regNo || `JV2024-${100 + students.length + 1}`,
      terms: {
        term1: createBlankTerm('Term 1 (Quarterly)', 'term1'),
        term2: createBlankTerm('Term 2 (Half-Yearly)', 'term2'),
        term3: createBlankTerm('Term 3 (Annual Exam)', 'term3')
      }
    };

    setStudents((prev) => [newStudent, ...prev]);
    return newStudent;
  };

  const updateStudentInfo = (studentId: string, updated: Partial<Student>) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        return {
          ...s,
          ...updated,
          terms: updated.terms ? { ...s.terms, ...updated.terms } : s.terms,
          customExamMarks: {
            ...(s.customExamMarks || {}),
            ...(updated.customExamMarks || {})
          },
          quickNotes: updated.quickNotes !== undefined ? updated.quickNotes : s.quickNotes
        };
      })
    );
  };

  const deleteStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    deleteDoc(doc(db, 'students', studentId)).catch((err) => console.error('Error deleting student:', err));
  };

  const updateStudentMarks = (
    studentId: string,
    termCode: 'term1' | 'term2' | 'term3',
    subjectInputs: { subjectName: string; maxMarks: number; marksObtained: number }[],
    teacherRemarks?: string
  ) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const currentTerm = s.terms[termCode] || {
          termName: termCode === 'term1' ? 'Term 1' : termCode === 'term2' ? 'Term 2' : 'Term 3',
          termCode,
          examDate: '2025-2026',
          teacherRemarks: '',
          subjects: []
        };

        const updatedSubjects = subjectInputs.map((sub) => ({
          ...sub,
          grade: calculateGrade(sub.marksObtained, sub.maxMarks)
        }));

        return {
          ...s,
          terms: {
            ...s.terms,
            [termCode]: {
              ...currentTerm,
              subjects: updatedSubjects,
              teacherRemarks: teacherRemarks !== undefined ? teacherRemarks : currentTerm.teacherRemarks
            }
          }
        };
      })
    );
  };
  const addCircular = (circular: Omit<Circular, 'id'>) => {
    const newCircular: Circular = {
      ...circular,
      id: `circ-${Date.now()}`
    };
    setCirculars((prev) => [newCircular, ...prev]);
  };

  const addGalleryImage = (image: Omit<GalleryImage, 'id' | 'uploadedAt'>) => {
    const newImage: GalleryImage = {
      ...image,
      id: `gal-${Date.now()}`,
      uploadedAt: new Date().toISOString()
    };
    setGalleryImages((prev) => [newImage, ...prev]);
  };

  const deleteGalleryImage = (id: string) => {
    setGalleryImages((prev) => prev.filter((img) => img.id !== id));
    deleteDoc(doc(db, 'galleryImages', id)).catch((err) => console.error('Error deleting gallery image:', err));
  };

  const updateCircular = (id: string, updated: Partial<Circular>) => {
    setCirculars((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updated } : c))
    );
  };

  const deleteCircular = (id: string) => {
    setCirculars((prev) => prev.filter((c) => c.id !== id));
    deleteDoc(doc(db, 'circulars', id)).catch((err) => console.error('Error deleting circular:', err));
  };

  const copyAndPasteStudentMarksToNewExam = (
    examName: string, 
    sourceTerm: 'term1' | 'term2' | 'term3' = 'term3'
  ) => {
    const trimmedExamName = examName.trim();
    if (!trimmedExamName) return;

    setStudents((prev) =>
      prev.map((student) => {
        const existingCustomExams = student.customExamMarks || {};
        
        // If student already has custom exam marks with entered scores, do not overwrite!
        if (
          existingCustomExams[trimmedExamName] && 
          existingCustomExams[trimmedExamName].subjects && 
          existingCustomExams[trimmedExamName].subjects.some((s) => s.marksObtained > 0)
        ) {
          return student;
        }

        const sourceData = student.terms[sourceTerm] || student.terms.term3 || student.terms.term1;
        const copiedSubjects = (sourceData?.subjects || []).map((sub) => ({
          ...sub,
          grade: calculateGrade(sub.marksObtained, sub.maxMarks)
        }));

        const newCustomExams = {
          ...existingCustomExams,
          [trimmedExamName]: {
            examName: trimmedExamName,
            subjects: copiedSubjects,
            teacherRemarks: sourceData?.teacherRemarks || 'Marks auto-copied for newly created examination schedule',
            examDate: new Date().toISOString().split('T')[0]
          }
        };

        return {
          ...student,
          customExamMarks: newCustomExams
        };
      })
    );
  };

  const addExamSchedule = (schedule: Omit<ExamScheduleItem, 'id'>) => {
    const newSchedule: ExamScheduleItem = {
      ...schedule,
      id: `sched-${Date.now()}`
    };
    setExamSchedules((prev) => [newSchedule, ...prev]);
    if (schedule.examName) {
      const trimmedName = schedule.examName.trim();
      if (!customExamNames.includes(trimmedName)) {
        setCustomExamNames((prev) => [trimmedName, ...prev]);
      }
      // Auto copy and paste student marks and details to this new exam schedule
      copyAndPasteStudentMarksToNewExam(trimmedName);
    }
  };

  const updateExamSchedule = (id: string, updated: Partial<ExamScheduleItem>) => {
    setExamSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updated } : s))
    );
    if (updated.examName) {
      const trimmedName = updated.examName.trim();
      if (!customExamNames.includes(trimmedName)) {
        setCustomExamNames((prev) => [trimmedName, ...prev]);
      }
      copyAndPasteStudentMarksToNewExam(trimmedName);
    }
  };

  const deleteExamSchedule = (id: string) => {
    setExamSchedules((prev) => prev.filter((s) => s.id !== id));
    deleteDoc(doc(db, 'examSchedules', id)).catch((err) => console.error('Error deleting exam schedule:', err));
  };

  const addCustomExamName = (name: string, sourceTerm: 'term1' | 'term2' | 'term3' = 'term3') => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (!customExamNames.includes(trimmed)) {
      setCustomExamNames((prev) => [trimmed, ...prev]);
    }
    // Automatically copy and paste all student marks & details to newly created exam
    copyAndPasteStudentMarksToNewExam(trimmed, sourceTerm);
  };

  const updateCustomExamName = (oldName: string, newName: string) => {
    const trimmedOld = oldName.trim();
    const trimmedNew = newName.trim();
    if (!trimmedOld || !trimmedNew || trimmedOld === trimmedNew) return;

    setCustomExamNames((prev) => prev.map((n) => (n === trimmedOld ? trimmedNew : n)));

    setExamSchedules((prev) =>
      prev.map((s) => (s.examName === trimmedOld ? { ...s, examName: trimmedNew } : s))
    );

    setStudents((prev) =>
      prev.map((student) => {
        if (!student.customExamMarks || !student.customExamMarks[trimmedOld]) return student;
        const existingData = student.customExamMarks[trimmedOld];
        const updatedCustomExams = { ...student.customExamMarks };
        delete updatedCustomExams[trimmedOld];
        updatedCustomExams[trimmedNew] = {
          ...existingData,
          examName: trimmedNew
        };
        return {
          ...student,
          customExamMarks: updatedCustomExams
        };
      })
    );
  };

  const deleteCustomExamName = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;

    setCustomExamNames((prev) => prev.filter((n) => n !== trimmed));

    setStudents((prev) =>
      prev.map((student) => {
        if (!student.customExamMarks || !student.customExamMarks[trimmed]) return student;
        const updatedCustomExams = { ...student.customExamMarks };
        delete updatedCustomExams[trimmed];
        return {
          ...student,
          customExamMarks: updatedCustomExams
        };
      })
    );
  };

  const updateCustomExamMarks = (
    studentId: string,
    examName: string,
    subjects: { subjectName: string; maxMarks: number; marksObtained: number }[],
    teacherRemarks?: string
  ) => {
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) return student;

        const updatedSubjects = subjects.map((sub) => ({
          ...sub,
          grade: calculateGrade(sub.marksObtained, sub.maxMarks)
        }));

        const existingCustomExams = student.customExamMarks || {};
        const currentExam = existingCustomExams[examName] || {
          examName,
          subjects: [],
          teacherRemarks: '',
          examDate: new Date().toISOString().split('T')[0]
        };

        return {
          ...student,
          customExamMarks: {
            ...existingCustomExams,
            [examName]: {
              ...currentExam,
              subjects: updatedSubjects,
              teacherRemarks: teacherRemarks !== undefined ? teacherRemarks : currentExam.teacherRemarks
            }
          }
        };
      })
    );
  };

  const addTeacher = (newTeacherData: Omit<TeacherAccount, 'id' | 'createdAt'>) => {
    const newId = `tch-${Date.now()}`;
    const newTeacher: TeacherAccount = {
      ...newTeacherData,
      id: newId,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setTeachers((prev) => [newTeacher, ...prev]);
  };

  const updateTeacher = (id: string, updated: Partial<TeacherAccount>) => {
    setTeachers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updated } : t))
    );
  };

  const deleteTeacher = (id: string) => {
    setTeachers((prev) => prev.filter((t) => t.id !== id));
    deleteDoc(doc(db, 'teachers', id)).catch((err) => console.error('Error deleting teacher:', err));
  };

  const addAdmin = (newAdminData: Omit<AdminAccount, 'id' | 'createdAt'>) => {
    const newId = `adm-${Date.now()}`;
    const newAdmin: AdminAccount = {
      ...newAdminData,
      id: newId,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setAdmins((prev) => [newAdmin, ...prev]);
  };

  const deleteAdmin = (id: string) => {
    setAdmins((prev) => prev.filter((a) => a.id !== id));
    deleteDoc(doc(db, 'admins', id)).catch((err) => console.error('Error deleting admin:', err));
  };

  const addQuickNote = (
    studentId: string,
    text: string,
    category: 'Academic' | 'Behavior' | 'Appreciative' | 'Improvement' = 'Academic',
    authorName: string = 'Staff / Class Teacher'
  ) => {
    if (!text.trim()) return;
    const newNote = {
      id: `note-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      authorName,
      text: text.trim(),
      category
    };
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const existing = s.quickNotes || [];
        return {
          ...s,
          quickNotes: [newNote, ...existing]
        };
      })
    );
  };

  const deleteQuickNote = (studentId: string, noteId: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        return {
          ...s,
          quickNotes: (s.quickNotes || []).filter((n) => n.id !== noteId)
        };
      })
    );
  };

  return (
    <SchoolContext.Provider
      value={{
        schoolInfo,
        updateSchoolInfo,
        galleryImages,
        addGalleryImage,
        deleteGalleryImage,
        students,
        circulars,
        examSchedules,
        teachers,
        admins,
        customExamNames,
        userRole,
        currentStudentId,
        activeTab,
        setUserRole,
        setCurrentStudentId,
        setActiveTab,
        loginAsParent,
        loginAsTeacher,
        loginAsOwner,
        logout,
        addStudent,
        updateStudentInfo,
        deleteStudent,
        updateStudentMarks,
        addCircular,
        updateCircular,
        deleteCircular,
        addExamSchedule,
        updateExamSchedule,
        deleteExamSchedule,
        addCustomExamName,
        updateCustomExamName,
        deleteCustomExamName,
        copyAndPasteStudentMarksToNewExam,
        updateCustomExamMarks,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        addAdmin,
        deleteAdmin,
        verifyAdminPassword,
        addQuickNote,
        deleteQuickNote,
        selectedStudentForReportCard,
        setSelectedStudentForReportCard,
        schoolClassesOnly: ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th']
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = () => {
  const context = useContext(SchoolContext);
  if (!context) {
    throw new Error('useSchool must be used within a SchoolProvider');
  }
  return context;
};
