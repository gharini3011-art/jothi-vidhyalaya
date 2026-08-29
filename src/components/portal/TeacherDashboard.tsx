import React, { useState, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { Student, TeacherRoleType, TeacherAccount, ExamScheduleItem } from '../../types';
import { PrintableReportCard } from './PrintableReportCard';
import { MarksSpreadsheet } from './MarksSpreadsheet';
import { GoogleSheetsModal } from './GoogleSheetsModal';
import { ExamManagerModal } from './ExamManagerModal';
import { AIStudentScannerModal } from './AIStudentScannerModal';
import { getClassToppers } from '../../utils/toppers';
import { SchoolLogo } from '../SchoolLogo';
import { 
  Users, UserPlus, BookOpen, Edit, Edit3, Trash2, Save, Search, 
  Calendar, CheckCircle, PlusCircle, Bell, UserCheck, FileText, Printer, Check, Download,
  Trophy, Medal, Clock, MapPin, Plus, ShieldAlert, Info, X, Lock, KeyRound, UserCheck2, Sparkles, Award, FileSpreadsheet, Eye, EyeOff, RefreshCw, MessageSquare, Tag, Database
} from 'lucide-react';

export const TeacherDashboard: React.FC = () => {
  const { 
    userRole, loginAsTeacher,
    students = [], addStudent, updateStudentInfo, deleteStudent, 
    updateStudentMarks, circulars = [], addCircular, updateCircular, deleteCircular,
    examSchedules = [], addExamSchedule, updateExamSchedule, deleteExamSchedule,
    teachers = [], addTeacher, updateTeacher, deleteTeacher, verifyAdminPassword,
    admins = [], addAdmin, deleteAdmin,
    customExamNames = [], addCustomExamName, updateCustomExamMarks,
    addQuickNote, deleteQuickNote
  } = useSchool();

  // Portal Authentication Lock state
  const [teacherPasscode, setTeacherPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  const [activeSubTab, setActiveSubTab] = useState<'marks' | 'spreadsheet' | 'exams' | 'toppers' | 'students' | 'teachers' | 'notices' | 'report-cards'>('marks');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Google Sheets Live Sync Modal State
  const [showGoogleSheetsModal, setShowGoogleSheetsModal] = useState<boolean>(false);

  // Exam Manager Modal State
  const [showExamManagerModal, setShowExamManagerModal] = useState<boolean>(false);

  // Report Card Generator state
  const [reportCardClass, setReportCardClass] = useState<string>('10th');
  const [reportCardStudentId, setReportCardStudentId] = useState<string>('');
  const [reportCardTerm, setReportCardTerm] = useState<'term1' | 'term2' | 'term3'>('term3');

  // Teacher Role Category Mode state
  const [activeRoleCategory, setActiveRoleCategory] = useState<TeacherRoleType>('Both Class and Subject Teacher');
  const [selectedClassTeacherClass, setSelectedClassTeacherClass] = useState<string>('10th');
  const [selectedSubjectTeacherSubject, setSelectedSubjectTeacherSubject] = useState<string>('Mathematics');

  // Admin Auth & Teacher Staff Modal state
  const [isAdminVerified, setIsAdminVerified] = useState(false);
  const [showAdminAuthModal, setShowAdminAuthModal] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminAuthError, setAdminAuthError] = useState('');
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);

  // Admin Creation Modal state
  const [showAddAdminModal, setShowAddAdminModal] = useState(false);
  const [admName, setAdmName] = useState('');
  const [admUsername, setAdmUsername] = useState('');
  const [admPasswordPin, setAdmPasswordPin] = useState('');
  const [admRole, setAdmRole] = useState('Academic Admin');
  const [admEmail, setAdmEmail] = useState('');
  const [admPhone, setAdmPhone] = useState('');

  // Delete Confirmation Modal State
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<{
    type: 'student' | 'exam' | 'circular' | 'admin' | 'teacher';
    id: string;
    name: string;
  } | null>(null);

  const handleConfirmDelete = () => {
    if (!deleteConfirmTarget) return;
    const { type, id } = deleteConfirmTarget;
    if (type === 'student') {
      deleteStudent(id);
    } else if (type === 'exam') {
      deleteExamSchedule(id);
    } else if (type === 'circular') {
      deleteCircular(id);
    } else if (type === 'admin') {
      deleteAdmin(id);
    } else if (type === 'teacher') {
      deleteTeacher(id);
    }
    setDeleteConfirmTarget(null);
  };

  // Password Visibility States for Security & Safety
  const [showVerifyPass, setShowVerifyPass] = useState(false);
  const [showAddAdminPass, setShowAddAdminPass] = useState(false);
  const [showAddTeacherPin, setShowAddTeacherPin] = useState(false);

  // New Teacher Form state (Set strictly by Admin)
  const [tchName, setTchName] = useState('');
  const [tchId, setTchId] = useState('');
  const [tchEmail, setTchEmail] = useState('');
  const [tchPhone, setTchPhone] = useState('');
  const [tchOriginalPhone, setTchOriginalPhone] = useState('');
  const [tchRoleType, setTchRoleType] = useState<TeacherRoleType>('Class Teacher');
  const [tchDepartment, setTchDepartment] = useState('Mathematics');
  const [tchAssignedClass, setTchAssignedClass] = useState('10th');
  const [tchAssignedSection, setTchAssignedSection] = useState('A');
  const [tchAssignedSubjects, setTchAssignedSubjects] = useState('Mathematics, Physics');
  const [tchPin, setTchPin] = useState('1234');
  const [tchDesignation, setTchDesignation] = useState('Assistant Teacher');

  // Edit Teacher Form State
  const [editingTeacher, setEditingTeacher] = useState<TeacherAccount | null>(null);
  const [editTchName, setEditTchName] = useState('');
  const [editTchDepartment, setEditTchDepartment] = useState('Mathematics');
  const [editTchRoleType, setEditTchRoleType] = useState<TeacherRoleType>('Class Teacher');
  const [editTchAssignedClass, setEditTchAssignedClass] = useState('10th');
  const [editTchAssignedSection, setEditTchAssignedSection] = useState('A');
  const [editTchAssignedSubjects, setEditTchAssignedSubjects] = useState('');
  const [editTchDesignation, setEditTchDesignation] = useState('');
  const [editTchPin, setEditTchPin] = useState('1234');
  const [editTchEmail, setEditTchEmail] = useState('');
  const [editTchPhone, setEditTchPhone] = useState('');
  const [editTchOriginalPhone, setEditTchOriginalPhone] = useState('');
  
  // Student modal states
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAIScannerModal, setShowAIScannerModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Preview Report Card modal state
  const [studentForReportCard, setStudentForReportCard] = useState<Student | null>(null);

  // New Student Form State
  const [newName, setNewName] = useState('');
  const [newRollNo, setNewRollNo] = useState('');
  const [newRegNo, setNewRegNo] = useState('');
  const [newClass, setNewClass] = useState('1st');
  const [newSection, setNewSection] = useState('A');
  const [newDob, setNewDob] = useState('2010-01-01');
  const [newGender, setNewGender] = useState<'Male' | 'Female'>('Male');
    const [newFatherName, setNewFatherName] = useState('');
  const [newMotherName, setNewMotherName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  
  // Edit Student Form State
  const [editName, setEditName] = useState('');
  const [editRollNo, setEditRollNo] = useState('');
  const [editRegNo, setEditRegNo] = useState('');
  const [editClass, setEditClass] = useState('1st');
  const [editSection, setEditSection] = useState('A');
  const [editDob, setEditDob] = useState('2010-01-01');
  const [editGender, setEditGender] = useState<'Male' | 'Female'>('Male');
    const [editFatherName, setEditFatherName] = useState('');
  const [editMotherName, setEditMotherName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  
  const startEditStudent = (st: Student) => {
    setEditingStudent(st);
    setEditName(st.name);
    setEditRollNo(st.rollNo);
    setEditRegNo(st.regNo);
    setEditClass(st.className);
    setEditSection(st.section);
    setEditDob(st.dob);
    setEditGender(st.gender);
        setEditFatherName(st.fatherName);
    setEditMotherName(st.motherName || '');
    setEditPhone(st.contactPhone);
      };

  const handleSaveStudentEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent || !editName.trim()) return;

    updateStudentInfo(editingStudent.id, {
      name: editName.trim(),
      rollNo: editRollNo.trim(),
      regNo: editRegNo.trim(),
      className: editClass,
      section: editSection,
      dob: editDob,
      gender: editGender,
            fatherName: editFatherName.trim(),
      motherName: editMotherName.trim(),
      contactPhone: editPhone.trim(),
    });

    setEditingStudent(null);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  // Enrolled Student Marks Modal State
  const [enrolledMarksStudent, setEnrolledMarksStudent] = useState<Student | null>(null);
  const [enrolledMarksTerm, setEnrolledMarksTerm] = useState<'term1' | 'term2' | 'term3'>('term3');
  const [enrolledSubjectMarks, setEnrolledSubjectMarks] = useState<{ subjectName: string; maxMarks: number; marksObtained: number }[]>([]);
  const [enrolledRemarks, setEnrolledRemarks] = useState('');

  const startEditMarksForEnrolledStudent = (st: Student) => {
    setEnrolledMarksStudent(st);
    setEnrolledMarksTerm('term3');
    const term = st.terms['term3'];
    setEnrolledSubjectMarks((term?.subjects || []).map((s) => ({ subjectName: s.subjectName, maxMarks: s.maxMarks, marksObtained: s.marksObtained })));
    setEnrolledRemarks(term?.teacherRemarks || '');
  };

  const handleEnrolledTermChange = (termCode: 'term1' | 'term2' | 'term3') => {
    setEnrolledMarksTerm(termCode);
    if (enrolledMarksStudent) {
      const term = enrolledMarksStudent.terms[termCode];
      setEnrolledSubjectMarks((term?.subjects || []).map((s) => ({ subjectName: s.subjectName, maxMarks: s.maxMarks, marksObtained: s.marksObtained })));
      setEnrolledRemarks(term?.teacherRemarks || '');
    }
  };

  const handleSaveEnrolledMarks = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrolledMarksStudent) return;
    updateStudentMarks(enrolledMarksStudent.id, enrolledMarksTerm, enrolledSubjectMarks, enrolledRemarks);
    setEnrolledMarksStudent(null);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  // Marks Entry Module state
  const [marksClassFilter, setMarksClassFilter] = useState<string>('1st');
  const [marksTermCode, setMarksTermCode] = useState<string>('term3');
  const [editingMarksStudentId, setEditingMarksStudentId] = useState<string | null>(null);
  const [tempSubjectMarks, setTempSubjectMarks] = useState<{ subjectName: string; maxMarks: number; marksObtained: number }[]>([]);
  const [tempRemarks, setTempRemarks] = useState('');
  const [saveToast, setSaveToast] = useState(false);

  const handleExportMarksCSV = () => {
    const classStudents = (students || []).filter(s => s && s.className === marksClassFilter);
    if (classStudents.length === 0) {
      alert('No students found in this class.');
      return;
    }

    const allSubjects = Array.from(new Set(
      classStudents.flatMap((s) => s.terms?.[marksTermCode as 'term1'|'term2'|'term3']?.subjects?.map((sub) => sub.subjectName) || [])
    ));

    const headers = ['Registration No', 'Roll No', 'Student Name', 'Class', 'Section', ...allSubjects, 'Total Obtained', 'Max Total', 'Percentage (%)', 'Result Status'];
    
    const rows = classStudents.map((student) => {
      const termData = student.terms?.[marksTermCode as 'term1'|'term2'|'term3'];
      if (!termData || !termData.subjects) return [];
      const totalObtained = termData.subjects.reduce((sum, s) => sum + (s.marksObtained || 0), 0);
      const maxTotal = termData.subjects.reduce((sum, s) => sum + (s.maxMarks || 0), 0);
      const pct = maxTotal > 0 ? ((totalObtained / maxTotal) * 100).toFixed(1) : '0';
      const hasFailed = termData.subjects.some((s) => (s.marksObtained || 0) < ((s.maxMarks || 100) * 0.35));
      const status = hasFailed ? 'FAIL' : 'PASS';

      const subjectMarks = allSubjects.map((subName) => {
        const subObj = termData.subjects.find((s) => s.subjectName === subName);
        return subObj ? subObj.marksObtained : '-';
      });

      return [
        `"${student.regNo}"`,
        `"${student.rollNo}"`,
        `"${student.name}"`,
        `"${student.className}"`,
        `"${student.section}"`,
        ...subjectMarks,
        totalObtained,
        maxTotal,
        pct,
        `"${status}"`
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Class_${marksClassFilter}_${marksTermCode}_Marks.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Quick Note state for staff feedback on mark sheet
  const [quickNoteInputs, setQuickNoteInputs] = useState<Record<string, string>>({});
  const [quickNoteCategoryMap, setQuickNoteCategoryMap] = useState<Record<string, 'Academic' | 'Behavior' | 'Appreciative' | 'Improvement'>>({});

  // Toppers tab state
  const [topperClassFilter, setTopperClassFilter] = useState<string>('1st');
  const [topperTermCode, setTopperTermCode] = useState<'term1' | 'term2' | 'term3'>('term3');

  // Exam Schedule Form State
  const [showAddExamModal, setShowAddExamModal] = useState(false);
  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(null);
  const [selectedExamNameSelect, setSelectedExamNameSelect] = useState('Term 3 Annual Exam 2026');
  const [customExamNameInput, setCustomExamNameInput] = useState('');
  const [newExamClass, setNewExamClass] = useState('1st');
  const [newExamSubject, setNewExamSubject] = useState('Mathematics');
  const [newExamDate, setNewExamDate] = useState('2026-03-20');
  const [newExamTime, setNewExamTime] = useState('10:00 AM - 01:00 PM');
  const [newExamRoom, setNewExamRoom] = useState('Hall A1');
  const [newExamPortion, setNewExamPortion] = useState('Full Syllabus (Units 1 to 10)');

  // Exam Schedule Student Marks & Class Filtering State
  const [examScheduleClassFilter, setExamScheduleClassFilter] = useState<string>('All');
  const [examScheduleSearchQuery, setExamScheduleSearchQuery] = useState<string>('');
  const [managingExamSchedule, setManagingExamSchedule] = useState<ExamScheduleItem | null>(null);
  const [examMarksModalStudent, setExamMarksModalStudent] = useState<Student | null>(null);
  const [examMarksModalExamName, setExamMarksModalExamName] = useState<string>('');
  const [examMarksModalSubjects, setExamMarksModalSubjects] = useState<{ subjectName: string; maxMarks: number; marksObtained: number }[]>([]);
  const [examMarksModalRemarks, setExamMarksModalRemarks] = useState<string>('');

  const openEditMarksForExamSchedule = (st: Student, examName: string, defaultSubjectName: string) => {
    setExamMarksModalStudent(st);
    setExamMarksModalExamName(examName);
    
    // Find existing custom exam or term subjects
    const customExam = st.customExamMarks?.[examName];
    let existingSubjects: { subjectName: string; maxMarks: number; marksObtained: number }[] = [];
    let existingRemarks = '';

    if (customExam && customExam.subjects && customExam.subjects.length > 0) {
      existingSubjects = customExam.subjects.map(s => ({ subjectName: s.subjectName, maxMarks: s.maxMarks, marksObtained: s.marksObtained }));
      existingRemarks = customExam.teacherRemarks || '';
    } else {
      const isTermCode = examName === 'term1' || examName === 'term2' || examName === 'term3';
      const termKey = isTermCode ? (examName as 'term1' | 'term2' | 'term3') : 'term3';
      const term = st.terms[termKey];
      existingSubjects = (term?.subjects || []).map(s => ({ subjectName: s.subjectName, maxMarks: s.maxMarks, marksObtained: s.marksObtained }));
      existingRemarks = term?.teacherRemarks || '';
    }

    if (defaultSubjectName && !existingSubjects.some(s => s.subjectName.toLowerCase() === defaultSubjectName.toLowerCase())) {
      existingSubjects.push({ subjectName: defaultSubjectName, maxMarks: 100, marksObtained: 0 });
    }

    setExamMarksModalSubjects(existingSubjects);
    setExamMarksModalRemarks(existingRemarks);
  };

  const handleSaveExamScheduleMarks = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examMarksModalStudent || !examMarksModalExamName) return;

    const isTermCode = examMarksModalExamName === 'term1' || examMarksModalExamName === 'term2' || examMarksModalExamName === 'term3';
    if (isTermCode) {
      updateStudentMarks(examMarksModalStudent.id, examMarksModalExamName as any, examMarksModalSubjects, examMarksModalRemarks);
    } else {
      updateCustomExamMarks(examMarksModalStudent.id, examMarksModalExamName, examMarksModalSubjects, examMarksModalRemarks);
    }

    setExamMarksModalStudent(null);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  const openAddStudentForExamSchedule = (targetClass: string) => {
    if (targetClass && targetClass !== 'All Classes' && targetClass !== 'All') {
      setNewClass(targetClass);
    } else {
      setNewClass('1st');
    }
    setShowAddStudentModal(true);
  };

  // Admin Auth verify handler
  const handleVerifyAdminPass = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAdminPassword(adminPasswordInput)) {
      setIsAdminVerified(true);
      setShowAdminAuthModal(false);
      setAdminAuthError('');
      setAdminPasswordInput('');
      setActiveSubTab('teachers');
    } else {
      setAdminAuthError('Invalid Admin Password. Please try again.');
    }
  };

  const handleCreateTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tchName.trim()) {
      alert('Teacher Name is required.');
      return;
    }

    addTeacher({
      name: tchName.trim(),
      teacherId: tchId.trim() || `TCH-${100 + teachers.length + 1}`,
      email: tchEmail.trim() || 'teacher@jothividhyalaya.com',
      phone: tchPhone.trim() || '+91 98420 00000',
      originalPhone: tchOriginalPhone.trim() || tchPhone.trim() || '+91 98420 00000',
      roleType: tchRoleType,
      department: tchDepartment,
      assignedClass: tchAssignedClass,
      assignedSection: tchAssignedSection,
      assignedSubjects: tchAssignedSubjects.split(',').map((s) => s.trim()).filter(Boolean),
      pin: tchPin.trim() || '1234',
      designation: tchDesignation.trim() || 'Teacher'
    });

    setShowAddTeacherModal(false);
    // Reset form
    setTchName('');
    setTchId('');
    setTchEmail('');
    setTchPhone('');
    setTchOriginalPhone('');

    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  const startEditTeacher = (tch: TeacherAccount) => {
    setEditingTeacher(tch);
    setEditTchName(tch.name);
    setEditTchDepartment(tch.department || 'Mathematics');
    setEditTchRoleType(tch.roleType || 'Class Teacher');
    setEditTchAssignedClass(tch.assignedClass || '10th');
    setEditTchAssignedSection(tch.assignedSection || 'A');
    setEditTchAssignedSubjects(tch.assignedSubjects?.join(', ') || '');
    setEditTchDesignation(tch.designation || 'Teacher');
    setEditTchPin(tch.pin || '1234');
    setEditTchEmail(tch.email || '');
    setEditTchPhone(tch.phone || '');
    setEditTchOriginalPhone(tch.originalPhone || tch.phone || '');
  };

  const handleSaveTeacherEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher || !editTchName.trim()) return;

    updateTeacher(editingTeacher.id, {
      name: editTchName.trim(),
      department: editTchDepartment,
      roleType: editTchRoleType,
      assignedClass: editTchAssignedClass,
      assignedSection: editTchAssignedSection,
      assignedSubjects: editTchAssignedSubjects.split(',').map((s) => s.trim()).filter(Boolean),
      designation: editTchDesignation.trim(),
      pin: editTchPin.trim(),
      email: editTchEmail.trim(),
      phone: editTchPhone.trim(),
      originalPhone: editTchOriginalPhone.trim()
    });

    setEditingTeacher(null);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!admName.trim() || !admPasswordPin.trim()) {
      alert('Admin Name and Password / PIN are required.');
      return;
    }

    addAdmin({
      name: admName.trim(),
      username: admUsername.trim() || `admin_${Date.now().toString().slice(-4)}`,
      passwordPin: admPasswordPin.trim(),
      role: admRole.trim() || 'School Admin',
      email: admEmail.trim() || 'admin@jothividhyalaya.com',
      phone: admPhone.trim() || '+91 88252 99244',
      addedBy: 'Verified Admin'
    });

    setShowAddAdminModal(false);
    setAdmName('');
    setAdmUsername('');
    setAdmPasswordPin('');
    setAdmRole('Academic Admin');
    setAdmEmail('');
    setAdmPhone('');

    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  // Notice Form State
  const [editingCircularId, setEditingCircularId] = useState<string | null>(null);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCategory, setNoticeCategory] = useState<'Exam' | 'Holiday' | 'Sports' | 'Academic' | 'General'>('General');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticePublisher, setNoticePublisher] = useState('School Administration & Faculty');
  const [noticeAudience, setNoticeAudience] = useState('All Classes (1st to 12th)');
  const [noticeIsImportant, setNoticeIsImportant] = useState(true);
  
  // AI Notice Gen State
  const [isGeneratingNotice, setIsGeneratingNotice] = useState(false);
  const [aiNoticePrompt, setAiNoticePrompt] = useState('');

  const generateAINotice = async () => {
    if (!noticeTitle && !aiNoticePrompt) return;
    setIsGeneratingNotice(true);
    try {
      const response = await fetch('/api/notices/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: noticeTitle,
          category: noticeCategory,
          audience: noticeAudience,
          promptText: aiNoticePrompt
        })
      });
      if (response.ok) {
        const data = await response.json();
        if (data.content) setNoticeContent(data.content);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingNotice(false);
    }
  };

  // Class lists
  const availableClasses = ['All', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];
  const schoolClassesOnly = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];

  // Filtered Students
  const filteredStudents = (students || []).filter((s) => {
    if (!s) return false;
    const matchesClass = selectedClassFilter === 'All' || s.className === selectedClassFilter;
    const matchesQuery = 
      (s.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.regNo || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.rollNo || '').includes(searchQuery);
    return matchesClass && matchesQuery;
  });

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newRollNo) return;

    addStudent({
      name: newName,
      rollNo: newRollNo,
      regNo: newRegNo || `JV2024-${Math.floor(100 + Math.random() * 900)}`,
      className: newClass,
      section: newSection || 'A',
      dob: newDob,
      gender: newGender,
      bloodGroup: 'O+ve',
      address: 'Elampillai, Salem',
      fatherName: newFatherName || 'Parent',
      motherName: newMotherName || 'Mother',
      contactPhone: newPhone || '+91 88252 99244',
    });

    setShowAddStudentModal(false);
    // Reset inputs
    setNewName('');
    setNewRollNo('');
    setNewRegNo('');
  };

  const handleCreateExamSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const finalExamName = selectedExamNameSelect === 'CUSTOM'
      ? customExamNameInput.trim()
      : selectedExamNameSelect.trim();

    if (!finalExamName || !newExamSubject || !newExamDate) {
      alert('Please fill in Exam Name, Subject and Date.');
      return;
    }

    if (editingScheduleId) {
      updateExamSchedule(editingScheduleId, {
        examName: finalExamName,
        className: newExamClass,
        subject: newExamSubject,
        examDate: newExamDate,
        examTime: newExamTime,
        roomNo: newExamRoom,
        portionDetails: newExamPortion
      });
      setEditingScheduleId(null);
    } else {
      addExamSchedule({
        examName: finalExamName,
        className: newExamClass,
        subject: newExamSubject,
        examDate: newExamDate,
        examTime: newExamTime,
        roomNo: newExamRoom,
        portionDetails: newExamPortion,
        createdBy: 'Class/Subject Teacher'
      });

      // Auto-sync with notice board
      addCircular({
        title: `Exam Scheduled: ${finalExamName} - Class ${newExamClass} (${newExamSubject})`,
        category: 'Exam',
        date: new Date().toISOString().split('T')[0],
        content: `An exam for Class ${newExamClass} (${newExamSubject}) has been scheduled on ${newExamDate} from ${newExamTime}. Room: ${newExamRoom}. Portions: ${newExamPortion}.`,
        isImportant: true,
        publisherName: 'System (Auto-generated)',
        targetAudience: `Class ${newExamClass} Students`
      });
    }

    if (selectedExamNameSelect === 'CUSTOM' && customExamNameInput.trim()) {
      addCustomExamName(customExamNameInput.trim());
    }

    setShowAddExamModal(false);
    setCustomExamNameInput('');
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  const getStudentExamData = (student: Student, examKey: string) => {
    if (examKey === 'term1' || examKey === 'term2' || examKey === 'term3') {
      return student.terms[examKey as 'term1' | 'term2' | 'term3'];
    }
    if (student.customExamMarks && student.customExamMarks[examKey]) {
      const custom = student.customExamMarks[examKey];
      return {
        termName: custom.examName,
        termCode: 'term3' as const,
        subjects: custom.subjects || [],
        teacherRemarks: custom.teacherRemarks || '',
        examDate: custom.examDate || ''
      };
    }
    return student.terms.term3;
  };

  const startEditMarks = (student: Student) => {
    setEditingMarksStudentId(student.id);
    const term = getStudentExamData(student, marksTermCode);
    setTempSubjectMarks((term?.subjects || []).map((s) => ({ subjectName: s.subjectName, maxMarks: s.maxMarks, marksObtained: s.marksObtained })));
    setTempRemarks(term?.teacherRemarks || '');
  };

  const handleSaveMarks = (studentId: string) => {
    if (marksTermCode === 'term1' || marksTermCode === 'term2' || marksTermCode === 'term3') {
      updateStudentMarks(studentId, marksTermCode as 'term1' | 'term2' | 'term3', tempSubjectMarks, tempRemarks);
    } else {
      updateCustomExamMarks(studentId, marksTermCode, tempSubjectMarks, tempRemarks);
    }
    setEditingMarksStudentId(null);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  const handleCreateNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle || !noticeContent) return;
    
    if (editingCircularId) {
      updateCircular(editingCircularId, {
        title: noticeTitle,
        category: noticeCategory,
        content: noticeContent,
        isImportant: noticeIsImportant,
        publisherName: noticePublisher.trim() || 'Authorized Teacher & Admin',
        targetAudience: noticeAudience.trim() || 'All Classes (1st to 12th)'
      });
      setEditingCircularId(null);
    } else {
      addCircular({
        title: noticeTitle,
        category: noticeCategory,
        date: new Date().toISOString().split('T')[0],
        content: noticeContent,
        isImportant: noticeIsImportant,
        publisherName: noticePublisher.trim() || 'Authorized Teacher & Admin',
        targetAudience: noticeAudience.trim() || 'All Classes (1st to 12th)'
      });
    }
    setNoticeTitle('');
    setNoticeContent('');
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  const handleUnlockTeacherDashboard = (e: React.FormEvent) => {
    e.preventDefault();
    setPasscodeError('');
    const success = loginAsTeacher(teacherPasscode);
    if (!success) {
      setPasscodeError('Invalid password or PIN. Please enter a valid Teacher PIN or Admin Password.');
    }
  };

  if (userRole !== 'teacher' && userRole !== 'owner') {
    
  return (
      <div className="min-h-screen bg-slate-900 py-16 px-4 flex items-center justify-center">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border border-slate-200 text-center space-y-6">
          <div className="w-16 h-16 bg-blue-900 rounded-2xl flex items-center justify-center mx-auto text-amber-300 shadow-lg">
            <Lock className="w-8 h-8 text-amber-400" />
          </div>

          <div>
            <span className="bg-red-100 text-red-800 text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider border border-red-200 inline-block mb-2">
              🔒 Restricted Access Portal
            </span>
            <h2 className="text-xl font-black text-blue-950">Authentication Required</h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Access to student marks entry, report cards, and staff directory is strictly restricted to authorized school faculty and administrators.
            </p>
          </div>

          <form onSubmit={handleUnlockTeacherDashboard} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Enter Teacher PIN or Admin Password *
              </label>
              <input
                type="password"
                required
                value={teacherPasscode}
                onChange={(e) => setTeacherPasscode(e.target.value)}
                placeholder="Enter secret password..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 font-mono text-sm font-bold text-slate-900 focus:ring-2 focus:ring-blue-900 focus:border-blue-900 bg-slate-50"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Authorized faculty or admin passcode required.
              </p>
            </div>

            {passcodeError && (
              <div className="text-xs text-red-700 font-bold bg-red-50 p-3 rounded-xl border border-red-200 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                <span>{passcodeError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-blue-900 hover:bg-blue-950 text-white font-black rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-amber-300" />
              <span>Unlock Teacher Portal</span>
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-500">
            Forgot password? Contact the school Super Admin to reset your credentials.
          </div>
        </div>
      </div>
    );
  }

  if (studentForReportCard) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <PrintableReportCard 
          student={studentForReportCard} 
          onBack={() => setStudentForReportCard(null)} 
        />
      </div>
    );
  }

  const calculatedToppers = getClassToppers(students, topperClassFilter, topperTermCode);

  return (
    <div className="py-8 bg-slate-50 min-h-screen text-slate-800">
      <div className="max-w-7xl mx-auto px-4 space-y-8">
        
        {/* Dashboard Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black mb-2 border shadow-xs bg-sky-900/40 border-sky-400/40 text-sky-200">
              <ShieldAlert className="w-3.5 h-3.5 text-sky-400" />
              <span>TEACHER PORTAL (Student Marks, Exam Schedules )</span>
            </div>
            <h1 className="text-2xl font-black text-white flex items-center gap-2">
              <span>Jothi Vidhyalaya Teacher Portal</span>
            </h1>
            <p className="text-xs text-blue-200 mt-0.5">
              Enter student term marks, schedule custom exams, manage teachers (Admin), 
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowExamManagerModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3.5 py-2.5 rounded-xl text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer border border-indigo-400/30"
              title="Add or Edit Exam Names & Auto Copy Marks"
            >
              <Calendar className="w-4 h-4 text-amber-300" />
              <span>Add / Edit Exam Names</span>
            </button>

            <button
              onClick={() => setShowGoogleSheetsModal(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2.5 rounded-xl text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer border border-emerald-400/30"
              title="Sync or Export Student Marks with Google Sheets"
            >
              <FileSpreadsheet className="w-4 h-4 text-amber-300" />
              <span>Google Sheets Sync</span>
            </button>

            <button
              onClick={() => setShowAddStudentModal(true)}
              className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-bold px-3.5 py-2.5 rounded-xl text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Enroll Student</span>
            </button>

            <button
              onClick={() => {
                if (isAdminVerified) {
                  setActiveSubTab('teachers');
                } else {
                  setShowAdminAuthModal(true);
                }
              }}
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-3.5 py-2.5 rounded-xl text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer border border-purple-400/30"
            >
              <Lock className="w-3.5 h-3.5 text-purple-200" />
              <span>Admin: Teachers ({teachers.length})</span>
            </button>

            
          </div>
        </div>

        {/* Teacher Role Category Mode Selector Banner */}
        <div className="bg-white rounded-2xl p-4 border border-blue-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-900 flex items-center justify-center font-bold">
              <UserCheck2 className="w-5 h-5 text-blue-800" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-slate-900">Active Teacher Category Mode:</span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
                  {activeRoleCategory === 'Class Teacher' && `🏫 Class Teacher (Class ${selectedClassTeacherClass})`}
                  {activeRoleCategory === 'Subject Teacher' && `📚 Subject Teacher (${selectedSubjectTeacherSubject})`}
                  {activeRoleCategory === 'Both Class and Subject Teacher' && `🌟 Both Class & Subject Teacher`}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Select your teacher designation category to customize views for subject marks.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeRoleCategory}
              onChange={(e) => setActiveRoleCategory(e.target.value as TeacherRoleType)}
              className="bg-blue-50 border border-blue-300 text-blue-950 text-xs font-bold py-2 px-3 rounded-xl focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="Both Class and Subject Teacher">Both Class & Subject Teacher</option>
              <option value="Class Teacher">Class Teacher</option>
              <option value="Subject Teacher">Subject Teacher</option>
            </select>

            {activeRoleCategory === 'Class Teacher' && (
              <select
                value={selectedClassTeacherClass}
                onChange={(e) => setSelectedClassTeacherClass(e.target.value)}
                className="bg-amber-50 border border-amber-300 text-amber-950 text-xs font-bold py-2 px-3 rounded-xl cursor-pointer"
              >
                {schoolClassesOnly.map((cls) => (
                  <option key={cls} value={cls}>Class {cls}</option>
                ))}
              </select>
            )}

            {activeRoleCategory === 'Subject Teacher' && (
              <select
                value={selectedSubjectTeacherSubject}
                onChange={(e) => setSelectedSubjectTeacherSubject(e.target.value)}
                className="bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold py-2 px-3 rounded-xl cursor-pointer"
              >
                {['Tamil', 'English', 'Mathematics', 'Science', 'Social Science', 'Physics', 'Chemistry', 'Biology', 'Computer Science'].map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Save Toast Notification */}
        {saveToast && (
          <div className="bg-emerald-600 text-white p-4 rounded-xl shadow-lg flex items-center justify-between animate-fadeIn">
            <div className="flex items-center gap-2 font-bold text-xs">
              <Check className="w-5 h-5 text-amber-300" />
              <span>Academic Data  Updated Successfully!</span>
            </div>
            <span className="text-[10px] bg-emerald-800 px-2 py-0.5 rounded">Saved to Storage</span>
          </div>
        )}

        {/* Dashboard Navigation Tabs */}
        <div className="flex overflow-x-auto flex-nowrap md:flex-wrap bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm gap-1 scrollbar-none -mx-2 px-2 sm:mx-0">
          <button
            onClick={() => setActiveSubTab('marks')}
            className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeSubTab === 'marks'
                ? 'bg-blue-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Marks Entry</span>
          </button>

          <button
            onClick={() => setActiveSubTab('spreadsheet')}
            className={`flex-1 min-w-[150px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeSubTab === 'spreadsheet'
                ? 'bg-emerald-800 text-white shadow-md'
                : 'text-emerald-900 bg-emerald-50/80 hover:bg-emerald-100 border border-emerald-200'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Marks Spreadsheet (1st-12th)</span>
          </button>



          <button
            onClick={() => setActiveSubTab('exams')}
            className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeSubTab === 'exams'
                ? 'bg-blue-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4 text-amber-400" />
            <span>Exam Schedules ({examSchedules.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('toppers')}
            className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeSubTab === 'toppers'
                ? 'bg-blue-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Class Toppers</span>
          </button>

          <button
            onClick={() => setActiveSubTab('report-cards')}
            className={`flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeSubTab === 'report-cards'
                ? 'bg-blue-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Report Cards (PDF)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('students')}
            className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeSubTab === 'students'
                ? 'bg-blue-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Students ({students.length})</span>
          </button>

          <button
            onClick={() => {
              if (isAdminVerified) {
                setActiveSubTab('teachers');
              } else {
                setShowAdminAuthModal(true);
              }
            }}
            className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeSubTab === 'teachers'
                ? 'bg-purple-900 text-white shadow-md'
                : 'text-purple-800 bg-purple-50 hover:bg-purple-100 border border-purple-200'
            }`}
          >
            <Lock className="w-4 h-4 text-purple-600" />
            <span>Teachers ({teachers.length}) {isAdminVerified ? '🔓' : '🔒'}</span>
          </button>

          <button
            onClick={() => setActiveSubTab('notices')}
            className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeSubTab === 'notices'
                ? 'bg-blue-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Circulars ({circulars.length})</span>
          </button>
        </div>

        {/* SUBTAB 1: STUDENT DIRECTORY */}
        {activeSubTab === 'students' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            
            {/* Top Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-blue-950 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-900" />
                  <span>Student Information Roster</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Manage student profiles, permanent roll numbers, examination registers, and instant OCR scanning.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAIScannerModal(true)}
                  className="bg-linear-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-blue-950 font-black px-4 py-2 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                  title="Scan attendance sheets or registers with Gemini AI Vision"
                >
                  <Sparkles className="w-4 h-4 text-blue-950" />
                  <span>✨ Scan Student Register (Gemini AI)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(true)}
                  className="bg-blue-900 hover:bg-blue-950 text-white font-black px-4 py-2 rounded-xl text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Plus className="w-4 h-4 text-amber-300" />
                  <span>+ Enroll Single Student</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowGoogleSheetsModal(true)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-3.5 py-2 rounded-xl text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
                  <span>Sync / Export Sheets</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Filter Class:</span>
                {availableClasses.map((cls) => (
                  <button
                    key={cls}
                    onClick={() => setSelectedClassFilter(cls)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      selectedClassFilter === cls
                        ? 'bg-blue-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cls}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search student by name/reg..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-900"
                />
              </div>
            </div>

            {/* Students Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Reg No / Roll</th>
                    <th className="py-3 px-4">Class</th>
                    <th className="py-3 px-4">Parent Name & Contact</th>
                    
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredStudents.map((st) => {
                                        return (
                      <tr key={st.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-lg flex-shrink-0 shadow-xs">
                              {st.gender === 'Female' ? '👧' : '👦'}
                            </div>
                            <div>
                              <div className="font-bold text-blue-950 text-sm">{st.name}</div>
                              <div className="text-[11px] text-slate-500">DOB: {st.dob} | {st.gender}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-800">
                          {st.regNo} <span className="text-slate-400 font-normal">(Roll #{st.rollNo})</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="bg-blue-100 text-blue-900 font-bold px-2 py-0.5 rounded text-[11px]">
                            {st.className}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-800">{st.fatherName}</div>
                          <div className="text-[11px] text-slate-500">{st.contactPhone}</div>
                        </td>
                                                <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => {
                                setReportCardClass(st.className);
                                setReportCardStudentId(st.id);
                                setActiveSubTab('report-cards');
                              }}
                              className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-bold px-2.5 py-1 rounded text-xs transition-all flex items-center gap-1 cursor-pointer"
                              title="Generate Official Report Card"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>Report Card</span>
                            </button>

                            <button
                              onClick={() => startEditMarksForEnrolledStudent(st)}
                              className="bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold px-2.5 py-1 rounded text-xs transition-all flex items-center gap-1 cursor-pointer"
                              title="Edit Examination Marks & Grades"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-amber-300" />
                              <span>Edit Marks</span>
                            </button>

                            <button
                              onClick={() => startEditStudent(st)}
                              className="bg-blue-900 hover:bg-blue-950 text-white font-bold px-2.5 py-1 rounded text-xs transition-all flex items-center gap-1 cursor-pointer"
                              title="Edit Student Information"
                            >
                              <Edit className="w-3.5 h-3.5 text-amber-300" />
                              <span>Edit Info</span>
                            </button>

                            <button
                              onClick={() => {
                                setDeleteConfirmTarget({
                                  type: 'student',
                                  id: st.id,
                                  name: `Student ${st.name} (Roll #${st.rollNo})`
                                });
                              }}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                              title="Delete Student Record"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* SUBTAB 2: MARKS & EXAM ENTRY */}
        {activeSubTab === 'marks' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            
            <div className="flex flex-col lg:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-bold text-slate-700">Select Class:</span>
                <select
                  value={marksClassFilter}
                  onChange={(e) => setMarksClassFilter(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-blue-950"
                >
                  {schoolClassesOnly.map((cls) => (
                    <option key={cls} value={cls}>Class {cls}</option>
                  ))}
                </select>

                <span className="text-xs font-bold text-slate-700 ml-1">Select Exam / Term:</span>
                <select
                  value={marksTermCode}
                  onChange={(e) => setMarksTermCode(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-blue-950 cursor-pointer"
                >
                  <option value="term3">Term 3 (Annual Exam)</option>
                  <option value="term2">Term 2 (Half-Yearly)</option>
                  <option value="term1">Term 1 (Quarterly)</option>
                  {customExamNames.map((ename) => (
                    <option key={ename} value={ename}>⭐ {ename}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                
                <button
                  type="button"
                  onClick={handleExportMarksCSV}
                  className="bg-green-600 hover:bg-green-700 text-white font-black px-4 py-2 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
                  title="Download CSV to open in Google Sheets or Excel"
                >
                  <Download className="w-4 h-4 text-white" />
                  <span>Export to Google Sheets (CSV)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowGoogleSheetsModal(true)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-4 py-2 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-amber-300" />
                  <span>📊 Download / Sync Google Sheet</span>
                </button>
              </div>
            </div>

            {/* Student Marks Matrix */}
            <div className="space-y-4">
              {(students || [])
                .filter((s) => s && s.className === marksClassFilter)
                .map((student) => {
                  const isEditing = editingMarksStudentId === student.id;
                  const term = getStudentExamData(student, marksTermCode);

                  return (
                    <div key={student.id} className="bg-slate-50 rounded-xl p-5 border border-slate-200 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-xl flex-shrink-0 shadow-xs">
                            {student.gender === 'Female' ? '👧' : '👦'}
                          </div>
                          <div>
                            <h3 className="font-extrabold text-blue-950 text-base">{student.name}</h3>
                            <span className="text-xs text-slate-500">Reg: {student.regNo} | Roll #{student.rollNo}</span>
                          </div>
                        </div>

                        <div>
                          {isEditing ? (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleSaveMarks(student.id)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                              >
                                <Save className="w-4 h-4" />
                                <span>Save Updated Marks</span>
                              </button>
                              <button
                                onClick={() => setEditingMarksStudentId(null)}
                                className="bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-slate-300 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => startEditMarks(student)}
                                className="bg-blue-900 hover:bg-blue-950 text-white font-bold px-3.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                              >
                                <Edit className="w-3.5 h-3.5" />
                                <span>Edit Marks</span>
                              </button>
                              <button
                                onClick={() => {
                                  setReportCardClass(student.className);
                                  setReportCardStudentId(student.id);
                                  setReportCardTerm(marksTermCode as 'term1' | 'term2' | 'term3');
                                  setActiveSubTab('report-cards');
                                }}
                                className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                              >
                                <Printer className="w-3.5 h-3.5 text-blue-950" />
                                <span>Export PDF Report</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Marks inputs */}
                      {isEditing ? (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-blue-950 uppercase">Subject Marks Editor</span>
                            <button
                              type="button"
                              onClick={() => {
                                const subName = prompt('Enter New Subject Name (e.g., Computer Science, Value Education):');
                                if (subName && subName.trim()) {
                                  const max = Number(prompt('Enter Max Marks:', '100')) || 100;
                                  const marks = Number(prompt('Enter Marks Obtained:', '0')) || 0;
                                  setTempSubjectMarks((prev) => [
                                    ...prev,
                                    { subjectName: subName.trim(), maxMarks: max, marksObtained: marks }
                                  ]);
                                }
                              }}
                              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold text-[11px] rounded-md shadow-xs cursor-pointer"
                            >
                              + Add Subject
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                            {tempSubjectMarks.map((sub, sIdx) => (
                              <div key={sIdx} className="bg-white p-3 rounded-xl border border-slate-300 space-y-2 relative">
                                <div className="flex items-center justify-between">
                                  <input
                                    type="text"
                                    value={sub.subjectName}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setTempSubjectMarks((prev) =>
                                        prev.map((item, i) => (i === sIdx ? { ...item, subjectName: val } : item))
                                      );
                                    }}
                                    className="px-1.5 py-0.5 rounded border border-slate-200 text-xs font-bold text-blue-950 w-full mr-2"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setTempSubjectMarks((prev) => prev.filter((_, i) => i !== sIdx));
                                    }}
                                    className="text-red-500 hover:text-red-700 text-xs font-bold"
                                    title="Remove Subject"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <div className="flex items-center gap-2">
                                  <div className="flex-1">
                                    <label className="block text-[9px] font-bold text-slate-500">Obtained</label>
                                    <input
                                      type="number"
                                      min={0}
                                      max={sub.maxMarks}
                                      value={sub.marksObtained}
                                      onChange={(e) => {
                                        const val = Number(e.target.value);
                                        setTempSubjectMarks((prev) =>
                                          prev.map((item, i) => (i === sIdx ? { ...item, marksObtained: val } : item))
                                        );
                                      }}
                                      className="w-full px-2 py-1 rounded border border-slate-300 text-xs font-bold text-center bg-amber-50 text-blue-950"
                                    />
                                  </div>
                                  <span className="text-slate-400 text-xs pt-3">/</span>
                                  <div className="w-16">
                                    <label className="block text-[9px] font-bold text-slate-500">Max</label>
                                    <input
                                      type="number"
                                      min={1}
                                      value={sub.maxMarks}
                                      onChange={(e) => {
                                        const val = Number(e.target.value);
                                        setTempSubjectMarks((prev) =>
                                          prev.map((item, i) => (i === sIdx ? { ...item, maxMarks: val } : item))
                                        );
                                      }}
                                      className="w-full px-1.5 py-1 rounded border border-slate-300 text-xs font-bold text-center"
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Teacher Remarks for Student</label>
                            <input
                              type="text"
                              value={tempRemarks}
                              onChange={(e) => setTempRemarks(e.target.value)}
                              className="w-full px-3 py-2 bg-white rounded-lg border border-slate-300 text-xs font-medium"
                              placeholder="Enter teacher remarks..."
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-xs">
                          {term.subjects.map((sub, sIdx) => (
                            <div key={sIdx} className="bg-white p-2.5 rounded-lg border border-slate-200 text-center">
                              <span className="text-[10px] text-slate-500 font-bold block">{sub.subjectName}</span>
                              <span className="text-sm font-extrabold text-blue-950 mt-0.5 block">{sub.marksObtained} / {sub.maxMarks}</span>
                              <span className="text-[10px] font-semibold text-blue-900 block">{sub.grade}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Quick Note Staff Feedback Section on Mark Sheet */}
                      <div className="pt-3 border-t border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-blue-950 flex items-center gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5 text-amber-600" />
                            <span>Quick Note & Personalized Staff Feedback</span>
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">
                            {(student.quickNotes || []).length} Notes Saved
                          </span>
                        </div>

                        {/* Note Input Form */}
                        <div className="flex flex-col sm:flex-row items-center gap-2">
                          <input
                            type="text"
                            placeholder={`Leave a quick note for ${student.name} (e.g., Needs improvement in geometry, Great progress!)...`}
                            value={quickNoteInputs[student.id] || ''}
                            onChange={(e) => setQuickNoteInputs(prev => ({ ...prev, [student.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const text = quickNoteInputs[student.id];
                                if (text && text.trim()) {
                                  addQuickNote(student.id, text.trim(), quickNoteCategoryMap[student.id] || 'Academic', 'Class Teacher');
                                  setQuickNoteInputs(prev => ({ ...prev, [student.id]: '' }));
                                  setSaveToast(true);
                                  setTimeout(() => setSaveToast(false), 3000);
                                }
                              }
                            }}
                            className="w-full sm:flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                          />
                          <select
                            value={quickNoteCategoryMap[student.id] || 'Academic'}
                            onChange={(e) => setQuickNoteCategoryMap(prev => ({ ...prev, [student.id]: e.target.value as any }))}
                            className="w-full sm:w-auto px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-700"
                          >
                            <option value="Academic">Academic</option>
                            <option value="Improvement">Improvement</option>
                            <option value="Appreciative">Appreciative</option>
                            <option value="Behavior">Behavior</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              const text = quickNoteInputs[student.id];
                              if (text && text.trim()) {
                                addQuickNote(student.id, text.trim(), quickNoteCategoryMap[student.id] || 'Academic', 'Class Teacher');
                                setQuickNoteInputs(prev => ({ ...prev, [student.id]: '' }));
                                setSaveToast(true);
                                setTimeout(() => setSaveToast(false), 3000);
                              }
                            }}
                            className="w-full sm:w-auto px-3.5 py-1.5 bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs rounded-lg shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 text-amber-300" />
                            <span>Add Note</span>
                          </button>
                        </div>

                        {/* List of saved notes */}
                        {student.quickNotes && student.quickNotes.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {student.quickNotes.map((note) => (
                              <div key={note.id} className="bg-white px-3 py-1.5 rounded-lg border border-slate-200 text-[11px] flex items-center justify-between gap-3 shadow-2xs w-full sm:w-auto">
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-1.5">
                                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                                      note.category === 'Appreciative' ? 'bg-emerald-100 text-emerald-800' :
                                      note.category === 'Improvement' ? 'bg-amber-100 text-amber-800' :
                                      note.category === 'Behavior' ? 'bg-purple-100 text-purple-800' :
                                      'bg-blue-100 text-blue-800'
                                    }`}>
                                      {note.category || 'Academic'}
                                    </span>
                                    <span className="font-bold text-slate-800">{note.text}</span>
                                  </div>
                                  <span className="text-[9px] text-slate-400 block">{note.date} • {note.authorName}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => deleteQuickNote(student.id, note.id)}
                                  className="text-slate-400 hover:text-red-600 p-0.5 transition-colors cursor-pointer"
                                  title="Delete note"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>

          </div>
        )}

        {/* SUBTAB 3: CLASS TOPPERS & ACADEMIC LEADERS */}
        {activeSubTab === 'toppers' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-extrabold text-blue-950 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <span>Class-wise Rank Holders & Toppers List</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Automated academic rank computation based on total marks obtained</p>
              </div>

              <div className="flex items-center gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Select Class:</label>
                  <select
                    value={topperClassFilter}
                    onChange={(e) => setTopperClassFilter(e.target.value)}
                    className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-blue-950"
                  >
                    {schoolClassesOnly.map((cls) => (
                      <option key={cls} value={cls}>Class {cls}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Select Term:</label>
                  <select
                    value={topperTermCode}
                    onChange={(e) => setTopperTermCode(e.target.value as 'term1' | 'term2' | 'term3')}
                    className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-blue-950"
                  >
                    <option value="term1">Term 1 (Quarterly)</option>
                    <option value="term2">Term 2 (Half-Yearly)</option>
                    <option value="term3">Term 3 (Annual)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Toppers Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {calculatedToppers.length > 0 ? (
                calculatedToppers.map((top, idx) => {
                  const medalBadge = idx === 0 ? 'bg-amber-500 text-blue-950' : idx === 1 ? 'bg-slate-300 text-slate-900' : 'bg-amber-700 text-white';
                  const medalText = idx === 0 ? '🥇 1st Rank Topper' : idx === 1 ? '🥈 2nd Rank Holder' : `🥉 Rank #${top.rank}`;

                  return (
                    <div key={top.student.id} className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4 shadow-xs relative">
                      <div className="flex items-center justify-between">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-black text-xs ${medalBadge}`}>
                          <Medal className="w-3.5 h-3.5" />
                          <span>{medalText}</span>
                        </span>
                        <span className="text-xs font-bold text-slate-500">Roll #{top.student.rollNo}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-blue-100 border-2 border-slate-200 flex items-center justify-center text-2xl flex-shrink-0 shadow-xs">
                          {top.student.gender === 'Female' ? '👧' : '👦'}
                        </div>
                        <div>
                          <h3 className="font-extrabold text-blue-950 text-base">{top.student.name}</h3>
                          <p className="text-xs text-slate-500">Reg: {top.student.regNo}</p>
                        </div>
                      </div>

                      <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold uppercase block">Total Obtained</span>
                          <span className="font-extrabold text-blue-950 text-sm">{top.totalObtained} / {top.totalMaxMarks}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-500 font-bold uppercase block">Percentage</span>
                          <span className="font-black text-emerald-700 text-sm">{top.percentage}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-full p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs">
                  No topper records available for Class {topperClassFilter}.
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUBTAB: REPORT CARDS GENERATOR & PDF EXPORT */}
        {activeSubTab === 'report-cards' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-black text-blue-950 flex items-center gap-2">
                  <Printer className="w-5 h-5 text-amber-500" />
                  <span>Student Report Card Generator & PDF Exporter</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Preview and export high-resolution official report cards with marks, grades, state rank, .
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-blue-950" />
                  <span>Export PDF / Print</span>
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Class</label>
                <select
                  value={reportCardClass}
                  onChange={(e) => {
                    setReportCardClass(e.target.value);
                    setReportCardStudentId('');
                  }}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                >
                  {schoolClassesOnly.map((cls) => (
                    <option key={cls} value={cls}>Class {cls}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Exam Term</label>
                <select
                  value={reportCardTerm}
                  onChange={(e) => setReportCardTerm(e.target.value as 'term1' | 'term2' | 'term3')}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                >
                  <option value="term1">Term 1 (Quarterly Examination)</option>
                  <option value="term2">Term 2 (Half-Yearly Examination)</option>
                  <option value="term3">Term 3 (Annual Examination)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Student</label>
                <select
                  value={reportCardStudentId}
                  onChange={(e) => setReportCardStudentId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                >
                  <option value="">-- All Class {reportCardClass} Students (Batch Export Mode) --</option>
                  {students
                    .filter((s) => s.className === reportCardClass)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (Roll #{s.rollNo} - Reg: {s.regNo})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {/* Report Card Preview Section */}
            {(() => {
              const classStudents = students.filter((s) => s.className === reportCardClass);
              
              if (classStudents.length === 0) {
                return (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs">
                    No students registered in Class {reportCardClass}.
                  </div>
                );
              }

              if (reportCardStudentId) {
                const targetStudent = students.find((s) => s.id === reportCardStudentId);
                if (!targetStudent) return null;

                return (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between bg-blue-50 p-3 rounded-xl border border-blue-200 text-xs text-blue-900">
                      <span className="font-bold">
                        Showing Preview for: <strong>{targetStudent.name}</strong> (Class {targetStudent.className})
                      </span>
                      <button
                        onClick={() => window.print()}
                        className="bg-blue-900 text-white px-3 py-1 rounded-lg font-bold hover:bg-blue-950 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 text-amber-300" />
                        <span>Print / Save PDF</span>
                      </button>
                    </div>

                    <PrintableReportCard 
                      student={targetStudent} 
                      initialTerm={reportCardTerm}
                      hideControls={true}
                    />
                  </div>
                );
              }

              return (
                <div className="space-y-8">
                  <div className="flex items-center justify-between bg-amber-50 p-4 rounded-xl border border-amber-200 text-xs text-amber-950">
                    <div>
                      <strong className="text-sm block">Class {reportCardClass} Batch Report Card Mode ({classStudents.length} Students)</strong>
                      <span>All report cards are queued sequentially below. Click "Export PDF" to print or save the entire batch.</span>
                    </div>
                    <button
                      onClick={() => window.print()}
                      className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold px-4 py-2 rounded-lg text-xs shadow-sm flex items-center gap-1.5 cursor-pointer flex-shrink-0"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Print All ({classStudents.length})</span>
                    </button>
                  </div>

                  {classStudents.map((st) => (
                    <div key={st.id} className="border-b-2 border-slate-300 pb-8 last:border-b-0 print:break-after-page">
                      <PrintableReportCard 
                        student={st} 
                        initialTerm={reportCardTerm}
                        hideControls={true}
                      />
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {/* SUBTAB: MARKS SPREADSHEET MATRIX */}
        {activeSubTab === 'spreadsheet' && (
          <MarksSpreadsheet isTeacherView={true} />
        )}



        {/* SUBTAB 4: EXAM SCHEDULE MANAGER */}
        {activeSubTab === 'exams' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-950 font-black text-[11px] mb-2 border border-blue-200">
                  <ShieldAlert className="w-3.5 h-3.5 text-blue-800" />
                  <span>Faculty & Admin Exclusive Management</span>
                </div>
                <h2 className="text-lg font-extrabold text-blue-950 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-900" />
                  <span>Exam Schedule & Timetable Manager</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Exam timetables and portion details are strictly created, edited, and published by authorized Teachers and School Administrators.
                </p>
              </div>

              <button
                onClick={() => setShowAddExamModal(true)}
                className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold px-4 py-2 rounded-xl text-xs shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-blue-950" />
                <span>Schedule New Exam</span>
              </button>
            </div>

            {/* Exam Timetable Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {examSchedules.map((sched) => (
                <div key={sched.id} className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3 relative hover:border-blue-900 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="bg-blue-900 text-white font-extrabold px-2.5 py-0.5 rounded text-[11px]">
                      Class {sched.className}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingScheduleId(sched.id);
                          setSelectedExamNameSelect(sched.examName);
                          setNewExamClass(sched.className);
                          setNewExamSubject(sched.subject);
                          setNewExamDate(sched.examDate);
                          setNewExamTime(sched.examTime);
                          setNewExamRoom(sched.roomNo || '');
                          setNewExamPortion(sched.portionDetails || '');
                          setShowAddExamModal(true);
                        }}
                        className="text-blue-900 hover:text-blue-950 p-1 rounded hover:bg-blue-100 transition-colors cursor-pointer"
                        title="Edit Exam Schedule"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setDeleteConfirmTarget({
                            type: 'exam',
                            id: sched.id,
                            name: `Exam entry for Class ${sched.className} - ${sched.subject}`
                          });
                        }}
                        className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete Exam Entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] text-blue-900 font-bold uppercase block">{sched.examName}</span>
                    <h3 className="text-base font-extrabold text-blue-950 mt-0.5">{sched.subject}</h3>
                  </div>

                  <div className="p-3 bg-white rounded-xl space-y-1.5 text-xs border border-slate-200">
                    <div className="flex items-center gap-2 font-bold text-slate-800">
                      <Calendar className="w-3.5 h-3.5 text-blue-900" />
                      <span>Date: {sched.examDate}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 font-medium">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      <span>Timing: {sched.examTime}</span>
                    </div>
                    {sched.roomNo && (
                      <div className="flex items-center gap-2 text-slate-500 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>Room / Hall: {sched.roomNo}</span>
                      </div>
                    )}
                  </div>

                  {sched.portionDetails && (
                    <div className="text-[11px] text-slate-600 border-t border-slate-200 pt-2 flex items-start gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-sky-600 flex-shrink-0 mt-0.5" />
                      <span><strong>Syllabus:</strong> {sched.portionDetails}</span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200">
                    <button
                      onClick={() => setManagingExamSchedule(sched)}
                      className="w-full bg-blue-900 hover:bg-blue-950 text-white font-black py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-amber-300" />
                      <span>📊 Manage Students & Marks</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUBTAB 4: PUBLISH NOTICE */}
        {activeSubTab === 'notices' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-950 font-black text-[11px] mb-2 border border-amber-300">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-800" />
                <span>Authorized Teacher & Admin Official Publishing</span>
              </div>
              <h2 className="text-base font-extrabold text-blue-950">Publish New Official School Circular / Notice</h2>
              <p className="text-xs text-slate-500 mt-1">
                Official circulars, announcements, and notices are published exclusively by Teachers and School Administrators to notify parents and students.
              </p>
            </div>
            <form onSubmit={handleCreateNotice} className="space-y-4 max-w-xl">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Notice Title *</label>
                <input
                  type="text"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="e.g. Science Exhibition & Project Submissions"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-900"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Notice Category</label>
                  <select
                    value={noticeCategory}
                    onChange={(e) => setNoticeCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="General">General Notice</option>
                    <option value="Exam">Exam Announcement</option>
                    <option value="Academic">Academic / PTA</option>
                    <option value="Sports">Sports Meet</option>
                    <option value="Holiday">School Holiday</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target Audience</label>
                  <input
                    type="text"
                    value={noticeAudience}
                    onChange={(e) => setNoticeAudience(e.target.value)}
                    placeholder="e.g. Classes 10th to 12th / All Parents"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Publisher Name / Designation</label>
                <input
                  type="text"
                  value={noticePublisher}
                  onChange={(e) => setNoticePublisher(e.target.value)}
                  placeholder="e.g. Principal Mrs. R. Savithri / Exam Cell Admin"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Notice Details *</label>
                
                {/* AI Notice Generation */}
                <div className="bg-sky-50 border border-sky-200 rounded-lg p-3 mb-2">
                  <label className="block text-[11px] font-bold text-sky-800 mb-1 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate with AI</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={aiNoticePrompt}
                      onChange={(e) => setAiNoticePrompt(e.target.value)}
                      placeholder="e.g. Write a friendly notice about the upcoming science fair..."
                      className="flex-1 px-3 py-1.5 rounded-md border border-sky-300 text-xs focus:ring-1 focus:ring-sky-500"
                    />
                    <button
                      type="button"
                      onClick={generateAINotice}
                      disabled={isGeneratingNotice || (!noticeTitle && !aiNoticePrompt)}
                      className="bg-sky-700 hover:bg-sky-800 disabled:bg-sky-400 text-white px-3 py-1.5 rounded-md text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      {isGeneratingNotice ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>Generate</span>
                    </button>
                  </div>
                </div>

                <textarea
                  value={noticeContent}
                  onChange={(e) => setNoticeContent(e.target.value)}
                  rows={6}
                  placeholder="Type or generate notice details for parents and students..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  required
                ></textarea>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="noticeImportant"
                  checked={noticeIsImportant}
                  onChange={(e) => setNoticeIsImportant(e.target.checked)}
                  className="rounded text-blue-900 focus:ring-blue-900"
                />
                <label htmlFor="noticeImportant" className="text-xs font-bold text-slate-700 cursor-pointer">
                  Mark as High Priority / Important Notice
                </label>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="bg-blue-900 hover:bg-blue-950 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Bell className="w-4 h-4 text-amber-400" />
                  <span>{editingCircularId ? 'Update Official Circular' : 'Publish Circular to Website'}</span>
                </button>
                {editingCircularId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCircularId(null);
                      setNoticeTitle('');
                      setNoticeContent('');
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Cancel Editing
                  </button>
                )}
              </div>
            </form>

            {/* Published Circulars Management List */}
            <div className="pt-6 border-t border-slate-200 space-y-4">
              <h3 className="text-sm font-extrabold text-blue-950 flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-500" />
                <span>Published Circulars & Announcements ({circulars.length})</span>
              </h3>

              {circulars.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {circulars.map((circ) => (
                    <div key={circ.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 relative">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase bg-blue-100 text-blue-900 px-2 py-0.5 rounded">
                          {circ.category}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingCircularId(circ.id);
                              setNoticeTitle(circ.title);
                              setNoticeCategory(circ.category);
                              setNoticeContent(circ.content);
                              setNoticePublisher(circ.publisherName || 'Authorized Teacher & Admin');
                              setNoticeAudience(circ.targetAudience || 'All Classes (1st to 12th)');
                              setNoticeIsImportant(!!circ.isImportant);
                              window.scrollTo({ top: 400, behavior: 'smooth' });
                            }}
                            className="p-1 text-blue-900 hover:bg-blue-100 rounded transition-colors cursor-pointer"
                            title="Edit Circular"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setDeleteConfirmTarget({
                                type: 'circular',
                                id: circ.id,
                                name: `Circular "${circ.title}"`
                              });
                            }}
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                            title="Delete Circular"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <h4 className="font-bold text-xs text-blue-950">{circ.title}</h4>
                      <p className="text-[11px] text-slate-600 line-clamp-2">{circ.content}</p>
                      <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-200">
                        <span>Date: {circ.date}</span>
                        <span>Audience: {circ.targetAudience}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500">
                  No circulars currently published. Use the form above to add one.
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUBTAB 6: TEACHER STAFF DIRECTORY & ADMIN MANAGEMENT */}
        {activeSubTab === 'teachers' && (
          <div className="space-y-8">
            
            {/* SECTION 1: ADMIN ACCOUNTS MANAGEMENT */}
            <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-purple-950 rounded-2xl p-6 text-white border border-purple-800 shadow-md space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-purple-800/80">
                <div>
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-amber-400" />
                    <h2 className="text-lg font-black text-white">School Administrators & Leadership</h2>
                    <span className="bg-amber-400/20 text-amber-300 border border-amber-400/30 font-extrabold text-[10px] px-2.5 py-0.5 rounded-full">
                      Super Admin Level
                    </span>
                  </div>
                  <p className="text-xs text-purple-200 mt-0.5">
                    Authorized admins have exclusive permission to add/configure teacher credentials, passcodes, assigned classes, sections, and subjects.
                  </p>
                </div>

                <button
                  onClick={() => setShowAddAdminModal(true)}
                  className="bg-amber-400 hover:bg-amber-300 text-purple-950 font-black px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer shrink-0"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>+ Add Another Admin</span>
                </button>
              </div>

              {/* Admin Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {admins.map((adm) => (
                  <div key={adm.id} className="bg-purple-900/60 rounded-xl p-4 border border-purple-700/80 space-y-2 relative">
                    <div className="flex items-center justify-between">
                      <span className="bg-amber-400 text-purple-950 font-black text-[10px] px-2 py-0.5 rounded">
                        {adm.role}
                      </span>
                      {admins.length > 1 && (
                        <button
                          onClick={() => {
                            setDeleteConfirmTarget({
                              type: 'admin',
                              id: adm.id,
                              name: `Admin account for "${adm.name}"`
                            });
                          }}
                          className="text-red-300 hover:text-red-100 p-1 rounded hover:bg-red-900/50 transition-colors cursor-pointer"
                          title="Delete Admin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div>
                      <h3 className="text-sm font-extrabold text-white">{adm.name}</h3>
                      <p className="text-xs text-purple-200">Username: <code className="text-amber-300 font-mono font-bold">{adm.username}</code></p>
                    </div>

                    <div className="pt-2 border-t border-purple-800 text-[11px] space-y-1.5 text-purple-200">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-purple-200">Admin Account Status:</span>
                        <span className="bg-emerald-950/50 px-2 py-0.5 rounded text-emerald-300 font-bold border border-emerald-800">
                          Secure & Active
                        </span>
                      </div>
                      <p><strong>Email:</strong> {adm.email || 'N/A'}</p>
                      <p><strong>Phone:</strong> {adm.phone || 'N/A'}</p>
                      <p className="text-[10px] text-purple-300">Added by: {adm.addedBy || 'System'} ({adm.createdAt})</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SECTION 2: TEACHER STAFF DIRECTORY */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-blue-950">Teacher Staff Directory & Class Allocations</h2>
                    <span className="bg-purple-100 text-purple-900 border border-purple-300 font-extrabold text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <Lock className="w-3 h-3 text-purple-700" />
                      <span>Admin Only Creation</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Teachers can ONLY be added by the Admin. The password, assigned class, section, and subjects are strictly set during teacher creation.
                  </p>
                </div>

                <button
                  onClick={() => setShowAddTeacherModal(true)}
                  className="bg-purple-700 hover:bg-purple-600 text-white font-black px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer border border-purple-500/30"
                >
                  <UserPlus className="w-4 h-4 text-purple-200" />
                  <span>+ Add Teacher (Admin Only)</span>
                </button>
              </div>

              {/* Teachers Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {teachers.map((tch) => (
                  <div key={tch.id} className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3 relative hover:border-purple-600 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="bg-purple-900 text-white font-extrabold px-2.5 py-0.5 rounded text-[10px]">
                        ID: {tch.teacherId}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => startEditTeacher(tch)}
                          className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-bold"
                          title="Edit Teacher Account"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => {
                            setDeleteConfirmTarget({
                              type: 'teacher',
                              id: tch.id,
                              name: `Teacher "${tch.name}"`
                            });
                          }}
                          className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors cursor-pointer"
                          title="Remove Teacher"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-blue-950">{tch.name}</h3>
                      <p className="text-xs text-slate-500 font-semibold">{tch.designation}</p>
                    </div>

                    <div className="p-3 bg-white rounded-xl space-y-2 text-xs border border-slate-200">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Category & Department</span>
                        <div className="flex flex-wrap gap-1 mt-0.5">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
                            {tch.roleType === 'Class Teacher' && `🏫 Class Teacher (${tch.assignedClass}-${tch.assignedSection || 'A'})`}
                            {tch.roleType === 'Subject Teacher' && `📚 Subject Teacher`}
                            {tch.roleType === 'Both Class and Subject Teacher' && `🌟 Class & Subject Teacher`}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-950 border border-blue-200">
                            Dept: {tch.department || 'General'}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-100">
                        <div>
                          <span className="font-bold text-slate-500 block">Class & Sec:</span>
                          <span className="font-extrabold text-blue-950">Class {tch.assignedClass} - Sec {tch.assignedSection || 'A'}</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-500 block">Assigned Subject(s):</span>
                          <span className="font-extrabold text-blue-950 truncate block">
                            {tch.assignedSubjects?.join(', ') || 'General'}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 text-[11px] space-y-1">
                        <p className="text-slate-600"><strong>Official Email:</strong> {tch.email}</p>
                        <p className="text-slate-600"><strong>School Phone:</strong> {tch.phone}</p>
                        <p className="text-amber-950 font-bold bg-amber-50 px-2 py-1 rounded border border-amber-200">
                          <strong>Original Phone:</strong> {tch.originalPhone || tch.phone}
                        </p>
                        <div className="flex items-center justify-between pt-0.5">
                          <span className="text-slate-700 font-bold text-[11px]">Teacher Account Status:</span>
                          <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-200 text-[10px]">
                            Secure & Active
                          </span>
                        </div>
                        <p className="text-[10px] text-purple-800 font-medium italic">
                          * Set strictly by School Admin
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Modal: Enroll New Student */}
        {showAddStudentModal && (
          <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 flex items-center justify-center p-3 sm:p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowAddStudentModal(false);
            }}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4 border border-slate-100 my-auto animate-scaleUp">
              <h3 className="text-lg font-bold text-blue-950">Enroll New Student Record</h3>
              
              <form onSubmit={handleCreateStudent} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Student Full Name *</label>
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. M. Praveen"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Permanent Roll Number *</label>
                    <input
                      type="text"
                      value={newRollNo}
                      onChange={(e) => setNewRollNo(e.target.value)}
                      placeholder="e.g. 105"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-blue-950"
                      required
                    />
                    <p className="text-[10px] text-slate-500 mt-0.5">* Set as permanent roll number for student</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Class *</label>
                    <select
                      value={newClass}
                      onChange={(e) => setNewClass(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    >
                      {schoolClassesOnly.map((cls) => (
                        <option key={cls} value={cls}>Class {cls}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Section *</label>
                    <select
                      value={newSection}
                      onChange={(e) => setNewSection(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-blue-950"
                    >
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                      <option value="C">Section C</option>
                      <option value="D">Section D</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Date of Birth</label>
                    <input
                      type="date"
                      value={newDob}
                      onChange={(e) => setNewDob(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Father / Guardian Name</label>
                    <input
                      type="text"
                      value={newFatherName}
                      onChange={(e) => setNewFatherName(e.target.value)}
                      placeholder="e.g. K. Murugan"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Contact Phone</label>
                    <input
                      type="tel"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setShowAddStudentModal(false)}
                    className="px-4 py-2 rounded-lg bg-slate-200 text-slate-700 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-blue-900 text-white font-bold cursor-pointer"
                  >
                    Save Student Record
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Student Information */}
        {editingStudent && (
          <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 flex items-center justify-center p-3 sm:p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditingStudent(null);
            }}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl p-6 space-y-4 border border-slate-100 my-auto animate-scaleUp">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-lg font-black text-blue-950 flex items-center gap-2">
                    <Edit className="w-5 h-5 text-amber-500" />
                    <span>Edit Student Profile Record</span>
                  </h3>
                  <p className="text-xs text-slate-500">Updating profile details for {editingStudent.name} (Reg: {editingStudent.regNo})</p>
                </div>
                <button
                  onClick={() => setEditingStudent(null)}
                  className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer p-1 rounded-lg"
                >
                  ✕
                </button>
              </div>
              
              <form onSubmit={handleSaveStudentEdit} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Student Full Name *</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Permanent Roll Number *</label>
                    <input
                      type="text"
                      value={editRollNo}
                      onChange={(e) => setEditRollNo(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-blue-950"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Registration No</label>
                    <input
                      type="text"
                      value={editRegNo}
                      onChange={(e) => setEditRegNo(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold text-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Class *</label>
                    <select
                      value={editClass}
                      onChange={(e) => setEditClass(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold"
                    >
                      {schoolClassesOnly.map((cls) => (
                        <option key={cls} value={cls}>Class {cls}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Section *</label>
                    <select
                      value={editSection}
                      onChange={(e) => setEditSection(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-blue-950"
                    >
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                      <option value="C">Section C</option>
                      <option value="D">Section D</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Date of Birth</label>
                    <input
                      type="date"
                      value={editDob}
                      onChange={(e) => setEditDob(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Gender</label>
                    <select
                      value={editGender}
                      onChange={(e) => setEditGender(e.target.value as 'Male' | 'Female')}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Father / Guardian Name</label>
                    <input
                      type="text"
                      value={editFatherName}
                      onChange={(e) => setEditFatherName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Mother Name</label>
                    <input
                      type="text"
                      value={editMotherName}
                      onChange={(e) => setEditMotherName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Contact Phone</label>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setEditingStudent(null)}
                    className="px-4 py-2 rounded-lg bg-slate-200 text-slate-700 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-blue-900 hover:bg-blue-950 text-white font-black cursor-pointer shadow-md flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4 text-amber-300" />
                    <span>Save Student Changes</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Student Marks from Enrolled Student List */}
        {enrolledMarksStudent && (
          <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 flex items-center justify-center p-3 sm:p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) setEnrolledMarksStudent(null);
            }}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 space-y-4 border border-slate-100 my-auto animate-scaleUp">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-lg font-black text-blue-950 flex items-center gap-2">
                    <Edit3 className="w-5 h-5 text-amber-500" />
                    <span>Edit Student Marks: {enrolledMarksStudent.name}</span>
                  </h3>
                  <p className="text-xs text-slate-500">Class {enrolledMarksStudent.className} - {enrolledMarksStudent.section} | Reg: {enrolledMarksStudent.regNo} (Roll #{enrolledMarksStudent.rollNo})</p>
                </div>
                <button
                  onClick={() => setEnrolledMarksStudent(null)}
                  className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer p-1"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveEnrolledMarks} className="space-y-4 text-xs">
                {/* Term Selector */}
                <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-700">Select Examination Term:</span>
                  <select
                    value={enrolledMarksTerm}
                    onChange={(e) => handleEnrolledTermChange(e.target.value as 'term1' | 'term2' | 'term3')}
                    className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-blue-950 shadow-2xs"
                  >
                    <option value="term1">Term 1 (Quarterly Exam)</option>
                    <option value="term2">Term 2 (Half-Yearly Exam)</option>
                    <option value="term3">Term 3 (Annual Examination)</option>
                  </select>
                </div>

                {/* Subject Marks List */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-blue-950 uppercase text-[11px]">Subject Wise Marks Breakdown</span>
                    <button
                      type="button"
                      onClick={() => {
                        const subName = prompt('Enter Subject Name (e.g., Tamil, English, Mathematics, Science):');
                        if (subName && subName.trim()) {
                          const max = Number(prompt('Enter Maximum Marks:', '100')) || 100;
                          const obt = Number(prompt('Enter Marks Obtained:', '0')) || 0;
                          setEnrolledSubjectMarks((prev) => [...prev, { subjectName: subName.trim(), maxMarks: max, marksObtained: obt }]);
                        }
                      }}
                      className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold text-[11px] rounded-md shadow-2xs cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Subject</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto p-1">
                    {enrolledSubjectMarks.map((sub, sIdx) => (
                      <div key={sIdx} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={sub.subjectName}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEnrolledSubjectMarks((prev) =>
                                prev.map((item, i) => (i === sIdx ? { ...item, subjectName: val } : item))
                              );
                            }}
                            className="px-2 py-1 bg-white rounded border border-slate-300 text-xs font-bold text-blue-950 w-full"
                            placeholder="Subject Name"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setEnrolledSubjectMarks((prev) => prev.filter((_, i) => i !== sIdx));
                            }}
                            className="text-red-500 hover:text-red-700 p-1 font-bold cursor-pointer"
                            title="Remove Subject"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex-1">
                            <label className="block text-[9px] font-bold text-slate-500 uppercase">Marks Obtained</label>
                            <input
                              type="number"
                              min={0}
                              max={sub.maxMarks}
                              value={sub.marksObtained}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setEnrolledSubjectMarks((prev) =>
                                  prev.map((item, i) => (i === sIdx ? { ...item, marksObtained: val } : item))
                                );
                              }}
                              className="w-full px-2 py-1 rounded border border-slate-300 text-xs font-extrabold text-center bg-amber-50 text-blue-950"
                            />
                          </div>
                          <span className="text-slate-400 font-bold pt-3">/</span>
                          <div className="w-20">
                            <label className="block text-[9px] font-bold text-slate-500 uppercase">Max Marks</label>
                            <input
                              type="number"
                              min={1}
                              value={sub.maxMarks}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setEnrolledSubjectMarks((prev) =>
                                  prev.map((item, i) => (i === sIdx ? { ...item, maxMarks: val } : item))
                                );
                              }}
                              className="w-full px-2 py-1 rounded border border-slate-300 text-xs font-bold text-center bg-white"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Teacher Remarks */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Class Teacher Remarks for Report Card</label>
                  <input
                    type="text"
                    value={enrolledRemarks}
                    onChange={(e) => setEnrolledRemarks(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-medium"
                    placeholder="e.g. Excellent progress in sciences, keep up the diligent work!"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setEnrolledMarksStudent(null)}
                    className="px-4 py-2 rounded-lg bg-slate-200 text-slate-700 font-bold cursor-pointer hover:bg-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-black cursor-pointer shadow-md flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4 text-amber-300" />
                    <span>Save Marks Changes</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Schedule New Exam */}
        {showAddExamModal && (
          <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 flex items-center justify-center p-3 sm:p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowAddExamModal(false);
            }}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4 border border-slate-100 my-auto animate-scaleUp">
              <h3 className="text-lg font-bold text-blue-950 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-500" />
                <span>Schedule New Exam (Teacher Custom Name)</span>
              </h3>
              
              <form onSubmit={handleCreateExamSchedule} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Select or Type Custom Exam Name *</label>
                  <select
                    value={selectedExamNameSelect}
                    onChange={(e) => setSelectedExamNameSelect(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-semibold text-slate-800 mb-2"
                  >
                    {customExamNames.map((ename) => (
                      <option key={ename} value={ename}>{ename}</option>
                    ))}
                    <option value="CUSTOM">➕ Type Custom Exam Name...</option>
                  </select>

                  {selectedExamNameSelect === 'CUSTOM' && (
                    <input
                      type="text"
                      value={customExamNameInput}
                      onChange={(e) => setCustomExamNameInput(e.target.value)}
                      placeholder="e.g. Mid-Term Assessment / 1st Slip Test / SSLC Board Mock"
                      className="w-full px-3 py-2 rounded-lg border border-amber-400 bg-amber-50 text-slate-900 font-bold focus:ring-2 focus:ring-amber-500"
                      required
                    />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Target Class *</label>
                    <select
                      value={newExamClass}
                      onChange={(e) => setNewExamClass(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="All Classes">All Classes</option>
                      {schoolClassesOnly.map((cls) => (
                        <option key={cls} value={cls}>Class {cls}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Subject Name *</label>
                    <input
                      type="text"
                      value={newExamSubject}
                      onChange={(e) => setNewExamSubject(e.target.value)}
                      placeholder="e.g. Mathematics"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Exam Date *</label>
                    <input
                      type="date"
                      value={newExamDate}
                      onChange={(e) => setNewExamDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Exam Timing *</label>
                    <input
                      type="text"
                      value={newExamTime}
                      onChange={(e) => setNewExamTime(e.target.value)}
                      placeholder="e.g. 10:00 AM - 01:00 PM"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Exam Room / Hall No</label>
                    <input
                      type="text"
                      value={newExamRoom}
                      onChange={(e) => setNewExamRoom(e.target.value)}
                      placeholder="e.g. Hall A1 / Room 12"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Portions / Syllabus</label>
                    <input
                      type="text"
                      value={newExamPortion}
                      onChange={(e) => setNewExamPortion(e.target.value)}
                      placeholder="e.g. Chapters 1 to 8"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setShowAddExamModal(false)}
                    className="px-4 py-2 rounded-lg bg-slate-200 text-slate-700 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-blue-900 text-white font-bold"
                  >
                    Save Exam Schedule
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Admin Password Verification */}
        {showAdminAuthModal && (
          <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 flex items-center justify-center p-3 sm:p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowAdminAuthModal(false);
                setAdminAuthError('');
              }
            }}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4 border border-slate-200 relative animate-in fade-in zoom-in-95 my-auto">
              <button
                onClick={() => {
                  setShowAdminAuthModal(false);
                  setAdminAuthError('');
                }}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-blue-950">Admin Verification Required</h3>
                  <p className="text-xs text-slate-500">Only authorized Admin / Principal can add or manage teacher staff</p>
                </div>
              </div>

              <form onSubmit={handleVerifyAdminPass} className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Enter Admin Access Password *</label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={adminPasswordInput}
                      onChange={(e) => setAdminPasswordInput(e.target.value)}
                      placeholder="Enter admin password..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono font-bold text-slate-900 focus:ring-2 focus:ring-purple-600"
                    />
                  </div>
                </div>

                {adminAuthError && (
                  <div className="bg-red-50 text-red-700 p-2.5 rounded-lg text-xs font-bold border border-red-200">
                    {adminAuthError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAdminAuthModal(false);
                      setAdminAuthError('');
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 text-white font-black text-xs shadow-md transition-all cursor-pointer"
                  >
                    Verify & Access
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Add New Teacher (Admin Protected) */}
        {showAddTeacherModal && (
          <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 flex items-center justify-center p-3 sm:p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowAddTeacherModal(false);
            }}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4 border border-slate-200 relative animate-in fade-in zoom-in-95 my-auto">
              <button
                onClick={() => setShowAddTeacherModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-blue-950">Admin Action: Add Teacher to Staff Directory</h3>
                  <p className="text-xs text-slate-500">Admin strictly configures teacher password, class, section, & subjects</p>
                </div>
              </div>

              <form onSubmit={handleCreateTeacher} className="space-y-3 text-xs pt-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Teacher Full Name *</label>
                  <input
                    type="text"
                    required
                    value={tchName}
                    onChange={(e) => setTchName(e.target.value)}
                    placeholder="e.g. Mrs. R. Malathi M.Sc., B.Ed."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Department *</label>
                    <select
                      value={tchDepartment}
                      onChange={(e) => setTchDepartment(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-semibold text-slate-800"
                    >
                      <option value="Mathematics">Mathematics</option>
                      <option value="Sciences">Sciences & Physics</option>
                      <option value="Languages">Languages (Tamil & English)</option>
                      <option value="Computer Science">Computer Science & IT</option>
                      <option value="Social Studies">Social Studies</option>
                      <option value="Primary & KG">Primary & Kindergarten</option>
                      <option value="Sports & PE">Sports & PE</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Teacher Category / Role *</label>
                    <select
                      value={tchRoleType}
                      onChange={(e) => setTchRoleType(e.target.value as TeacherRoleType)}
                      className="w-full px-3 py-2 rounded-lg border border-purple-300 bg-purple-50 text-purple-950 font-bold"
                    >
                      <option value="Class Teacher">Class Teacher</option>
                      <option value="Subject Teacher">Subject Teacher</option>
                      <option value="Both Class and Subject Teacher">Both Class & Subject Teacher</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Assigned Class * (Set by Admin)</label>
                    <select
                      value={tchAssignedClass}
                      onChange={(e) => setTchAssignedClass(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-blue-950"
                    >
                      {schoolClassesOnly.map((cls) => (
                        <option key={cls} value={cls}>Class {cls}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Assigned Section * (Set by Admin)</label>
                    <select
                      value={tchAssignedSection}
                      onChange={(e) => setTchAssignedSection(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-blue-950"
                    >
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                      <option value="C">Section C</option>
                      <option value="D">Section D</option>
                      <option value="All Sections">All Sections</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Assigned Subject(s) * (Set by Admin)</label>
                  <input
                    type="text"
                    required
                    value={tchAssignedSubjects}
                    onChange={(e) => setTchAssignedSubjects(e.target.value)}
                    placeholder="e.g. Mathematics, Physics, Chemistry"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold"
                  />
                  <p className="text-[10px] text-slate-500 mt-0.5">Separate multiple subjects with commas.</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Designation</label>
                    <input
                      type="text"
                      value={tchDesignation}
                      onChange={(e) => setTchDesignation(e.target.value)}
                      placeholder="e.g. Senior Post Graduate Teacher"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Teacher Password * (Set by Admin)</label>
                    <div className="relative">
                      <input
                        type={showAddTeacherPin ? "text" : "password"}
                        required
                        value={tchPin}
                        onChange={(e) => setTchPin(e.target.value)}
                        placeholder="e.g. 1234 or TCH@2026"
                        className="w-full px-3 py-2 pr-9 rounded-lg border border-slate-300 font-mono font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAddTeacherPin(!showAddTeacherPin)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                        title={showAddTeacherPin ? "Hide Password" : "Show Password"}
                      >
                        {showAddTeacherPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Official Email</label>
                    <input
                      type="email"
                      value={tchEmail}
                      onChange={(e) => setTchEmail(e.target.value)}
                      placeholder="teacher@jothividhyalaya.com"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">School Contact Phone</label>
                    <input
                      type="tel"
                      value={tchPhone}
                      onChange={(e) => setTchPhone(e.target.value)}
                      placeholder="+91 98420 12345"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                {/* Original Phone Number Input */}
                <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-200/90 space-y-1">
                  <label className="block font-black text-blue-950 text-xs flex items-center justify-between">
                    <span>Teacher Original / Personal Phone Number *</span>
                    <span className="text-[10px] bg-amber-200 text-amber-950 px-2 py-0.5 rounded font-extrabold">Admin Verification Record</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={tchOriginalPhone}
                    onChange={(e) => setTchOriginalPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210 (Original Mobile Number)"
                    className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 text-xs"
                  />
                  <p className="text-[10px] text-amber-900 font-medium">
                    This is the teacher's original personal mobile contact number recorded by Admin upon adding them to staff directory.
                  </p>
                </div>

                <div className="p-2.5 bg-purple-50 rounded-xl border border-purple-200 text-[11px] text-purple-950 font-medium">
                  <strong>Admin Security Rule:</strong> Admin can ONLY add Teachers. Teachers can ONLY add Students. The teacher password, class, section & subjects are strictly set here by Admin.
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setShowAddTeacherModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 text-white font-extrabold shadow-md transition-all cursor-pointer"
                  >
                    Save Teacher Record
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Add New Admin Account */}
        {showAddAdminModal && (
          <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 flex items-center justify-center p-3 sm:p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowAddAdminModal(false);
            }}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4 border border-slate-200 relative animate-in fade-in zoom-in-95 my-auto">
              <button
                onClick={() => setShowAddAdminModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-900 text-amber-300 flex items-center justify-center font-bold">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-blue-950">Add Authorized Admin / Principal</h3>
                  <p className="text-xs text-slate-500">Create new admin credentials for school leadership and controllers</p>
                </div>
              </div>

              <form onSubmit={handleCreateAdmin} className="space-y-3 text-xs pt-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Admin Full Name & Qualifications *</label>
                  <input
                    type="text"
                    required
                    value={admName}
                    onChange={(e) => setAdmName(e.target.value)}
                    placeholder="e.g. Dr. M. Rajendran M.A., Ph.D. (Vice Principal)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Admin Role / Title *</label>
                    <input
                      type="text"
                      required
                      value={admRole}
                      onChange={(e) => setAdmRole(e.target.value)}
                      placeholder="e.g. Vice Principal / Exam Coordinator"
                      className="w-full px-3 py-2 rounded-lg border border-purple-300 bg-purple-50 text-purple-950 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Admin Password / PIN *</label>
                    <input
                      type="text"
                      required
                      value={admPasswordPin}
                      onChange={(e) => setAdmPasswordPin(e.target.value)}
                      placeholder="e.g. VP2026 or 9988"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-purple-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Username / Login ID</label>
                    <input
                      type="text"
                      value={admUsername}
                      onChange={(e) => setAdmUsername(e.target.value)}
                      placeholder="e.g. viceprincipal"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Official Phone</label>
                    <input
                      type="tel"
                      value={admPhone}
                      onChange={(e) => setAdmPhone(e.target.value)}
                      placeholder="+91 98420 12345"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Official Email</label>
                  <input
                    type="email"
                    value={admEmail}
                    onChange={(e) => setAdmEmail(e.target.value)}
                    placeholder="vprincipal@jothividhyalaya.com"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900">
                  <strong>Note:</strong> The password or username specified above can immediately be used for Admin verification across the entire portal.
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setShowAddAdminModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-purple-900 hover:bg-purple-800 text-white font-extrabold shadow-md transition-all cursor-pointer"
                  >
                    Create Admin Account
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Teacher Account */}
        {editingTeacher && (
          <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 flex items-center justify-center p-3 sm:p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditingTeacher(null);
            }}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl p-6 space-y-4 border border-slate-200 relative animate-in fade-in zoom-in-95 my-auto">
              <button
                onClick={() => setEditingTeacher(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-900 text-amber-300 flex items-center justify-center font-bold">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-blue-950">Edit Teacher Details</h3>
                  <p className="text-xs text-slate-500">Update teacher profile, original phone number, department, and role assignments</p>
                </div>
              </div>

              <form onSubmit={handleSaveTeacherEdit} className="space-y-3 text-xs pt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Teacher Full Name *</label>
                    <input
                      type="text"
                      required
                      value={editTchName}
                      onChange={(e) => setEditTchName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Designation</label>
                    <input
                      type="text"
                      value={editTchDesignation}
                      onChange={(e) => setEditTchDesignation(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Role Type</label>
                    <select
                      value={editTchRoleType}
                      onChange={(e) => setEditTchRoleType(e.target.value as TeacherRoleType)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="Class Teacher">Class Teacher Only</option>
                      <option value="Subject Teacher">Subject Teacher Only</option>
                      <option value="Both Class and Subject Teacher">Both Class & Subject Teacher</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Department</label>
                    <select
                      value={editTchDepartment}
                      onChange={(e) => setEditTchDepartment(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="Mathematics">Mathematics</option>
                      <option value="Science">Science (Physics/Chem/Bio)</option>
                      <option value="Languages">Languages (Tamil/English/Hindi)</option>
                      <option value="Social Science">Social Science / History</option>
                      <option value="Computer Science">Computer Science / IT</option>
                      <option value="Primary & KG">Primary & KG</option>
                      <option value="Sports & PE">Physical Education & Sports</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Class</label>
                    <select
                      value={editTchAssignedClass}
                      onChange={(e) => setEditTchAssignedClass(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    >
                      {['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th', 'All'].map((cls) => (
                        <option key={cls} value={cls}>{cls}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Section</label>
                    <select
                      value={editTchAssignedSection}
                      onChange={(e) => setEditTchAssignedSection(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    >
                      {['A', 'B', 'C', 'D', 'E', 'All Sections'].map((sec) => (
                        <option key={sec} value={sec}>{sec}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Passcode / PIN</label>
                    <input
                      type="text"
                      value={editTchPin}
                      onChange={(e) => setEditTchPin(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Assigned Subjects (comma separated)</label>
                  <input
                    type="text"
                    value={editTchAssignedSubjects}
                    onChange={(e) => setEditTchAssignedSubjects(e.target.value)}
                    placeholder="e.g. Mathematics, Physics"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Official Email</label>
                    <input
                      type="email"
                      value={editTchEmail}
                      onChange={(e) => setEditTchEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">School Phone</label>
                    <input
                      type="tel"
                      value={editTchPhone}
                      onChange={(e) => setEditTchPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                {/* Original Phone Field in Edit Modal */}
                <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 space-y-1">
                  <label className="block font-black text-amber-950 text-xs flex items-center justify-between">
                    <span>Teacher Original / Personal Phone Number *</span>
                    <span className="text-[10px] bg-amber-200 text-amber-950 px-2 py-0.5 rounded font-extrabold">Permanent Admin Record</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={editTchOriginalPhone}
                    onChange={(e) => setEditTchOriginalPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white font-bold text-slate-900 text-xs"
                  />
                  <p className="text-[10px] text-amber-900 font-medium">
                    The teacher's original personal contact number saved in the admin directory.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setEditingTeacher(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-extrabold shadow-md transition-all cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Managing Exam Schedule Students & Marks */}
        {managingExamSchedule && (
          <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 flex items-center justify-center p-3 sm:p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) setManagingExamSchedule(null);
            }}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl p-6 space-y-4 border border-slate-200 relative animate-in fade-in zoom-in-95 my-auto">
              <button
                onClick={() => setManagingExamSchedule(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-900 text-amber-300 flex items-center justify-center font-bold">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="bg-blue-100 text-blue-900 px-2 py-0.5 rounded text-[10px] font-black uppercase">Class {managingExamSchedule.className}</span>
                      <span className="text-xs text-slate-500 font-bold">{managingExamSchedule.examName}</span>
                    </div>
                    <h3 className="text-base font-black text-blue-950">{managingExamSchedule.subject} - Student Marks & Roster</h3>
                  </div>
                </div>

                <button
                  onClick={() => openAddStudentForExamSchedule(managingExamSchedule.className)}
                  className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold px-3.5 py-2 rounded-xl text-xs shadow-sm flex items-center gap-1.5 cursor-pointer flex-shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add New Student</span>
                </button>
              </div>

              {/* Search filter */}
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={examScheduleSearchQuery}
                    onChange={(e) => setExamScheduleSearchQuery(e.target.value)}
                    placeholder="Search student by name or roll number..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-900"
                  />
                </div>
                <div className="text-xs font-bold text-slate-600">
                  Showing Class {managingExamSchedule.className} Students
                </div>
              </div>

              {/* Student list table for this class */}
              <div className="max-h-[380px] overflow-y-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-700 sticky top-0 font-bold">
                    <tr>
                      <th className="p-3">Roll No</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Gender / Adm</th>
                      <th className="p-3">Marks ({managingExamSchedule.subject})</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {students
                      .filter(st => {
                        const matchesClass = st.className.toLowerCase() === managingExamSchedule.className.toLowerCase() || managingExamSchedule.className === 'All';
                        const matchesQuery = st.name.toLowerCase().includes(examScheduleSearchQuery.toLowerCase()) || st.rollNo.toLowerCase().includes(examScheduleSearchQuery.toLowerCase());
                        return matchesClass && matchesQuery;
                      })
                      .map((st) => {
                        // Find marks for this subject
                        const customExam = st.customExamMarks?.[managingExamSchedule.examName];
                        let subMarksObj = customExam?.subjects?.find(s => s.subjectName.toLowerCase() === managingExamSchedule.subject.toLowerCase());
                        if (!subMarksObj) {
                          const isTermCode = managingExamSchedule.examName === 'term1' || managingExamSchedule.examName === 'term2' || managingExamSchedule.examName === 'term3';
                          const termKey = isTermCode ? (managingExamSchedule.examName as 'term1' | 'term2' | 'term3') : 'term3';
                          subMarksObj = st.terms[termKey]?.subjects?.find(s => s.subjectName.toLowerCase() === managingExamSchedule.subject.toLowerCase());
                        }

                        return (
                          <tr key={st.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3 font-mono font-bold text-blue-950">{st.rollNo}</td>
                            <td className="p-3">
                              <div className="font-extrabold text-blue-950">{st.name}</div>
                              <div className="text-[10px] text-slate-500">Parent: {st.fatherName || 'Parent'}</div>
                            </td>
                            <td className="p-3">
                              <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium text-[10px]">{st.gender}</span>
                            </td>
                            <td className="p-3">
                              {subMarksObj ? (
                                <span className={`inline-flex items-center px-2.5 py-1 rounded-lg font-black text-xs ${subMarksObj.marksObtained >= 40 ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-900'}`}>
                                  {subMarksObj.marksObtained} / {subMarksObj.maxMarks}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic text-[11px]">Not Graded</span>
                              )}
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => openEditMarksForExamSchedule(st, managingExamSchedule.examName, managingExamSchedule.subject)}
                                className="bg-blue-900 hover:bg-blue-950 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 ml-auto cursor-pointer shadow-xs"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-amber-300" />
                                <span>Edit Marks</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <p className="text-[11px] text-slate-500 font-medium">
                  💡 Tip: You can edit individual student marks or add new students to Class {managingExamSchedule.className} instantly.
                </p>
                <button
                  type="button"
                  onClick={() => setManagingExamSchedule(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                >
                  Close Manager
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Edit Student Marks for Exam Schedule */}
        {examMarksModalStudent && (
          <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 flex items-center justify-center p-3 sm:p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) setExamMarksModalStudent(null);
            }}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4 border border-slate-200 relative animate-in fade-in zoom-in-95 my-auto">
              <button
                onClick={() => setExamMarksModalStudent(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-blue-950 flex items-center justify-center font-black">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-blue-950">Edit Marks: {examMarksModalStudent.name}</h3>
                  <p className="text-xs text-slate-500">Class {examMarksModalStudent.className} | Roll No: {examMarksModalStudent.rollNo} | Exam: {examMarksModalExamName}</p>
                </div>
              </div>

              <form onSubmit={handleSaveExamScheduleMarks} className="space-y-4 text-xs">
                <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                  {examMarksModalSubjects.map((sub, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between font-bold text-blue-950">
                        <span>{sub.subjectName}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = examMarksModalSubjects.filter((_, i) => i !== idx);
                            setExamMarksModalSubjects(updated);
                          }}
                          className="text-red-500 hover:text-red-700 text-[10px] font-bold cursor-pointer"
                        >
                          Remove Subject
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-1">Marks Obtained</label>
                          <input
                            type="number"
                            value={sub.marksObtained}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              const updated = [...examMarksModalSubjects];
                              updated[idx].marksObtained = val;
                              setExamMarksModalSubjects(updated);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-bold"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-1">Max Marks</label>
                          <input
                            type="number"
                            value={sub.maxMarks}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 100;
                              const updated = [...examMarksModalSubjects];
                              updated[idx].maxMarks = val;
                              setExamMarksModalSubjects(updated);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-bold"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Teacher Remarks / Appraisal</label>
                  <textarea
                    value={examMarksModalRemarks}
                    onChange={(e) => setExamMarksModalRemarks(e.target.value)}
                    rows={2}
                    placeholder="e.g. Excellent performance in exam. Keep it up!"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setExamMarksModalStudent(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-extrabold shadow-md transition-all cursor-pointer"
                  >
                    Save Student Marks
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* AI Student Register Scanner Modal (Gemini AI) */}
        <AIStudentScannerModal
          isOpen={showAIScannerModal}
          onClose={() => setShowAIScannerModal(false)}
          defaultClass={selectedClassFilter !== 'All' ? selectedClassFilter : '10th'}
        />

        {/* Google Sheets Modal */}
        <GoogleSheetsModal
          isOpen={showGoogleSheetsModal}
          onClose={() => setShowGoogleSheetsModal(false)}
        />

        {/* Delete Confirmation Modal */}
        {deleteConfirmTarget && (
          <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-in fade-in zoom-in-95">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0 font-bold">
                  <Trash2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Confirm Deletion</h3>
                  <p className="text-xs text-slate-500">This action cannot be undone</p>
                </div>
              </div>
              <p className="text-sm text-slate-700 bg-red-50/70 border border-red-100 rounded-xl p-3.5">
                Are you sure you want to permanently delete <strong className="text-red-950 font-bold">{deleteConfirmTarget.name}</strong>?
              </p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmTarget(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Permanently Delete</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Exam Manager Modal */}
        <ExamManagerModal
          isOpen={showExamManagerModal}
          onClose={() => setShowExamManagerModal(false)}
        />

      </div>
    </div>
  );
};
