// This web application was created and published by a student  at Jothi Vidhyalaya Matriculation Higher Secondary School in Elampillai.
import React, { useState, useMemo } from 'react';
import JSZip from 'jszip';
import { useSchool } from '../../context/SchoolContext';
import { Student } from '../../types';
import { getClassToppers } from '../../utils/toppers';
import { createReportCardPdfDoc } from '../../utils/generateReportCardPdf';
import { GoogleSheetsModal } from './GoogleSheetsModal';
import { 
  FileSpreadsheet, Download, Printer, Search, Filter, 
  Trophy, CheckCircle2, XCircle, Award, BookOpen, Layers,
  Edit3, Save, Sparkles, RefreshCw, MessageSquare, Users,
  UserCheck, SearchX, SlidersHorizontal, CheckSquare, Square,
  ArrowUpDown, ArrowUp, ArrowDown, FileArchive, Share2, Calendar
} from 'lucide-react';

interface MarksSpreadsheetProps {
  initialClassFilter?: string;
  isTeacherView?: boolean;
}

export const MarksSpreadsheet: React.FC<MarksSpreadsheetProps> = ({
  initialClassFilter = 'All',
  isTeacherView = true
}) => {
  const { 
    students = [], 
    schoolClassesOnly = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'], 
    updateStudentMarks, 
    schoolInfo, 
    customExamNames = [], 
    updateCustomExamMarks,
    examSchedules = [],
    userRole,
    currentStudentId
  } = useSchool();

  const loggedInStudent = useMemo(() => {
    return (students || []).find((s) => s.id === currentStudentId) || null;
  }, [students, currentStudentId]);
  
  const [selectedClass, setSelectedClass] = useState<string>(initialClassFilter);
  const [selectedTerm, setSelectedTerm] = useState<string>('term3');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pass' | 'Fail'>('All');
  const [editingCell, setEditingCell] = useState<{ studentId: string; subjectName: string } | null>(null);
  const [editMarkVal, setEditMarkVal] = useState<number>(0);

  // Google Sheets Sync Modal State
  const [showGoogleSheetsModal, setShowGoogleSheetsModal] = useState<boolean>(false);

  // ZIP Generation State
  const [isGeneratingZip, setIsGeneratingZip] = useState<boolean>(false);
  const [zipProgress, setZipProgress] = useState<{ current: number; total: number }>({ current: 0, total: 0 });

  // Bulk Edit Mode States
  const [isBulkEditMode, setIsBulkEditMode] = useState<boolean>(false);
  const [bulkMarks, setBulkMarks] = useState<Record<string, Record<string, number>>>({});
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string>('');

  // Multi-Student Bulk Action States
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [showBulkFeedbackModal, setShowBulkFeedbackModal] = useState<boolean>(false);
  const [bulkFeedbackText, setBulkFeedbackText] = useState<string>('');

  // Dynamic Exam List organized by exam schedules and custom exams
  const availableExams = useMemo(() => {
    const list: { key: string; label: string; isSchedule?: boolean; date?: string }[] = [];
    const seen = new Set<string>();

    // 1. Exam schedules (dynamic schedule-based)
    examSchedules.forEach((es) => {
      if (es.examName && !seen.has(es.examName)) {
        seen.add(es.examName);
        list.push({ 
          key: es.examName, 
          label: es.examName, 
          isSchedule: true, 
          date: es.examDate 
        });
      }
    });

    // 2. Custom exam names
    customExamNames.forEach((ename) => {
      if (!seen.has(ename)) {
        seen.add(ename);
        list.push({ key: ename, label: ename, isSchedule: false });
      }
    });

    // 3. Standard built-in terms
    const standardTerms = [
      { key: 'term3', label: 'Term 3 (Annual Exam 2026)' },
      { key: 'term2', label: 'Term 2 (Half-Yearly Exam)' },
      { key: 'term1', label: 'Term 1 (Quarterly Exam)' }
    ];
    standardTerms.forEach((st) => {
      if (!seen.has(st.key)) {
        seen.add(st.key);
        list.push(st);
      }
    });

    return list;
  }, [examSchedules, customExamNames]);

  // Sorting Controls State
  const [sortField, setSortField] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      if (['totalMarks', 'percentage', 'rank'].includes(field) || field.startsWith('subject:')) {
        setSortDirection(field === 'rank' ? 'asc' : 'desc');
      } else {
        setSortDirection('asc');
      }
    }
  };

  // Helper to extract student term or custom exam data safely
  const getStudentTermData = (student: Student, examKey: string) => {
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
    // Fallback to closest term or term3
    const keyLower = examKey.toLowerCase();
    if (keyLower.includes('quarterly') || keyLower.includes('term 1')) return student.terms?.term1 || student.terms?.term3;
    if (keyLower.includes('half') || keyLower.includes('term 2')) return student.terms?.term2 || student.terms?.term3;
    return student.terms?.term3;
  };

  // Extract all unique subject names across the selected students
  const filteredStudents = useMemo(() => {
    return (students || []).filter((student) => {
      if (!student) return false;
      const matchesClass = selectedClass === 'All' || student.className === selectedClass;
      const matchesSearch = 
        (student.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (student.regNo || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (student.rollNo || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (student.className || '').toLowerCase().includes(searchQuery.toLowerCase());

      // Pass / Fail check
      const termData = getStudentTermData(student, selectedTerm);
      const hasFailed = (termData?.subjects || []).some((s) => (s.marksObtained || 0) < ((s.maxMarks || 100) * 0.35));
      const status = hasFailed ? 'Fail' : 'Pass';
      const matchesStatus = statusFilter === 'All' || statusFilter === status;

      return matchesClass && matchesSearch && matchesStatus;
    });
  }, [students, selectedClass, selectedTerm, searchQuery, statusFilter]);

  // Compute sorted students based on sortField and sortDirection
  const sortedStudents = useMemo(() => {
    const list = [...filteredStudents];

    list.sort((a, b) => {
      const termA = getStudentTermData(a, selectedTerm);
      const termB = getStudentTermData(b, selectedTerm);

      let valA: any = 0;
      let valB: any = 0;

      if (sortField === 'name') {
        return sortDirection === 'asc' 
          ? a.name.localeCompare(b.name) 
          : b.name.localeCompare(a.name);
      }
      if (sortField === 'regNo') {
        return sortDirection === 'asc' 
          ? a.regNo.localeCompare(b.regNo) 
          : b.regNo.localeCompare(a.regNo);
      }
      if (sortField === 'rollNo') {
        const numA = parseInt(a.rollNo) || 0;
        const numB = parseInt(b.rollNo) || 0;
        return sortDirection === 'asc' ? numA - numB : numB - numA;
      }
      if (sortField === 'class') {
        return sortDirection === 'asc' 
          ? a.className.localeCompare(b.className) 
          : b.className.localeCompare(a.className);
      }
      if (sortField === 'totalMarks' || sortField === 'percentage') {
        valA = (termA?.subjects || []).reduce((sum, s) => {
          const edited = isBulkEditMode ? bulkMarks[a.id]?.[s.subjectName] : undefined;
          return sum + (edited !== undefined ? Number(edited) : s.marksObtained);
        }, 0);
        valB = (termB?.subjects || []).reduce((sum, s) => {
          const edited = isBulkEditMode ? bulkMarks[b.id]?.[s.subjectName] : undefined;
          return sum + (edited !== undefined ? Number(edited) : s.marksObtained);
        }, 0);
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }
      if (sortField === 'rank') {
        const toppersA = getClassToppers(students, a.className, selectedTerm as any);
        const toppersB = getClassToppers(students, b.className, selectedTerm as any);
        const rankA = toppersA.find((t) => t.student?.id === a.id)?.rank ?? 999;
        const rankB = toppersB.find((t) => t.student?.id === b.id)?.rank ?? 999;
        return sortDirection === 'asc' ? rankA - rankB : rankB - rankA;
      }
      if (sortField === 'result') {
        const failA = (termA?.subjects || []).some((s) => {
          const val = isBulkEditMode ? (bulkMarks[a.id]?.[s.subjectName] ?? s.marksObtained) : s.marksObtained;
          return val < (s.maxMarks * 0.35);
        });
        const failB = (termB?.subjects || []).some((s) => {
          const val = isBulkEditMode ? (bulkMarks[b.id]?.[s.subjectName] ?? s.marksObtained) : s.marksObtained;
          return val < (s.maxMarks * 0.35);
        });
        valA = failA ? 0 : 1;
        valB = failB ? 0 : 1;
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }
      if (sortField.startsWith('subject:')) {
        const subName = sortField.replace('subject:', '');
        const subA = (termA?.subjects || []).find((s) => s.subjectName === subName);
        const subB = (termB?.subjects || []).find((s) => s.subjectName === subName);
        valA = isBulkEditMode && bulkMarks[a.id]?.[subName] !== undefined
          ? Number(bulkMarks[a.id][subName])
          : (subA?.marksObtained ?? -1);
        valB = isBulkEditMode && bulkMarks[b.id]?.[subName] !== undefined
          ? Number(bulkMarks[b.id][subName])
          : (subB?.marksObtained ?? -1);
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }

      return 0;
    });

    return list;
  }, [filteredStudents, sortField, sortDirection, selectedTerm, students, isBulkEditMode, bulkMarks]);

  // Compute all unique subject columns across filtered students
  const allSubjects = useMemo(() => {
    const subjectSet = new Set<string>();
    // Default subject ordering for Tamil Nadu State Board
    const standardOrder = ['Tamil', 'English', 'Mathematics', 'Environmental Studies', 'Science', 'Social Science', 'Physics', 'Chemistry', 'Biology', 'Computer Science'];
    
    filteredStudents.forEach((student) => {
      const termData = getStudentTermData(student, selectedTerm);
      termData?.subjects?.forEach((s) => {
        if (s.subjectName) subjectSet.add(s.subjectName);
      });
    });

    const list = Array.from(subjectSet);
    list.sort((a, b) => {
      const idxA = standardOrder.indexOf(a);
      const idxB = standardOrder.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });

    return list;
  }, [filteredStudents, selectedTerm]);

  // Summary statistics calculation
  const summaryStats = useMemo(() => {
    if (filteredStudents.length === 0) {
      return { totalStudents: 0, passCount: 0, failCount: 0, passPercentage: '0%', topScorer: null, averageTotal: 0 };
    }

    let passCount = 0;
    let failCount = 0;
    let sumTotals = 0;
    let highestTotal = -1;
    let topScorerStudent: Student | null = null;

    filteredStudents.forEach((student) => {
      const termData = getStudentTermData(student, selectedTerm);
      const totalMarks = (termData?.subjects || []).reduce((acc, s) => acc + s.marksObtained, 0);
      const hasFailed = (termData?.subjects || []).some((s) => s.marksObtained < (s.maxMarks * 0.35));

      if (hasFailed) failCount++;
      else passCount++;

      sumTotals += totalMarks;

      if (totalMarks > highestTotal) {
        highestTotal = totalMarks;
        topScorerStudent = student;
      }
    });

    const passPct = ((passCount / filteredStudents.length) * 100).toFixed(1) + '%';
    const avgTot = Math.round(sumTotals / filteredStudents.length);

    return {
      totalStudents: filteredStudents.length,
      passCount,
      failCount,
      passPercentage: passPct,
      topScorer: topScorerStudent,
      averageTotal: avgTot
    };
  }, [filteredStudents, selectedTerm]);

  // Handle Export to CSV
  const handleExportCSV = () => {
    const headers = ['Registration No', 'Roll No', 'Student Name', 'Class', 'Section', ...allSubjects, 'Total Obtained', 'Max Total', 'Percentage (%)', 'Result Status', 'Teacher Remarks'];
    
    const rows = sortedStudents.map((student) => {
      const termData = student.terms[selectedTerm];
      const totalObtained = termData.subjects.reduce((sum, s) => sum + s.marksObtained, 0);
      const maxTotal = termData.subjects.reduce((sum, s) => sum + s.maxMarks, 0);
      const pct = maxTotal > 0 ? ((totalObtained / maxTotal) * 100).toFixed(1) : '0';
      const hasFailed = termData.subjects.some((s) => s.marksObtained < (s.maxMarks * 0.35));
      const status = hasFailed ? 'FAIL' : 'PASS';
      const remarks = (termData.teacherRemarks || '').replace(/"/g, '""');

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
        `"${pct}%"`,
        `"${status}"`,
        `"${remarks}"`
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `JVM_HSS_Student_Marks_Spreadsheet_${selectedClass}_${selectedTerm.toUpperCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle Export All Report Cards to ZIP
  const handleDownloadAllReportCardsZip = async () => {
    const targetStudents = sortedStudents.length > 0 ? sortedStudents : filteredStudents;
    if (targetStudents.length === 0) {
      alert('No students found to generate report cards ZIP.');
      return;
    }

    setIsGeneratingZip(true);
    setZipProgress({ current: 0, total: targetStudents.length });

    try {
      const zip = new JSZip();
      const folderName = `JVM_ReportCards_${selectedClass === 'All' ? 'AllClasses' : 'Class_' + selectedClass}_${selectedTerm.toUpperCase()}`;
      const zipFolder = zip.folder(folderName);

      for (let i = 0; i < targetStudents.length; i++) {
        const student = targetStudents[i];
        const termCode: 'term1' | 'term2' | 'term3' = (selectedTerm === 'term1' || selectedTerm === 'term2') ? selectedTerm : 'term3';
        const toppers = getClassToppers(students, student.className, termCode);
        const studentRankObj = toppers.find((t) => t.student?.id === student.id);
        const classRank = studentRankObj ? studentRankObj.rank : '-';

        const pdfDoc = createReportCardPdfDoc(student, termCode, schoolInfo, classRank);
        const arrayBuffer = pdfDoc.output('arraybuffer');

        const safeStudentName = student.name.replace(/[^\w\s-]/gi, '').replace(/\s+/g, '_');
        const filename = `${student.rollNo || (i + 1)}_${safeStudentName}_Class${student.className}-${student.section}_${selectedTerm.toUpperCase()}.pdf`;

        zipFolder?.file(filename, arrayBuffer);

        setZipProgress({ current: i + 1, total: targetStudents.length });
        if (i % 3 === 0) {
          await new Promise((resolve) => setTimeout(resolve, 10));
        }
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const blobUrl = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${folderName}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Failed to generate ZIP archive of report cards:', err);
      alert('An error occurred while building the ZIP file. Please try again.');
    } finally {
      setIsGeneratingZip(false);
    }
  };

  // Multi-Student Selection Handlers
  const handleToggleSelectAll = () => {
    if (selectedStudentIds.length === sortedStudents.length && sortedStudents.length > 0) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(sortedStudents.map((s) => s.id));
    }
  };

  const handleToggleSelectStudent = (id: string) => {
    setSelectedStudentIds((prev) => 
      prev.includes(id) ? prev.filter((sId) => sId !== id) : [...prev, id]
    );
  };

  const handleApplyBulkFeedback = () => {
    if (selectedStudentIds.length === 0 || !bulkFeedbackText.trim()) return;
    let count = 0;
    selectedStudentIds.forEach((studentId) => {
      const student = students.find((s) => s.id === studentId);
      if (student) {
        const termData = getStudentTermData(student, selectedTerm);
        if (selectedTerm === 'term1' || selectedTerm === 'term2' || selectedTerm === 'term3') {
          updateStudentMarks(student.id, selectedTerm as any, termData.subjects, bulkFeedbackText.trim());
        } else {
          updateCustomExamMarks(student.id, selectedTerm, termData.subjects, bulkFeedbackText.trim());
        }
        count++;
      }
    });

    setSaveSuccessMsg(`✓ Assigned feedback notes to ${count} selected students successfully!`);
    setShowBulkFeedbackModal(false);
    setBulkFeedbackText('');
    setTimeout(() => setSaveSuccessMsg(''), 4500);
  };

  const handleStartCellEdit = (student: Student, subjectName: string, currentVal: number) => {
    if (!isTeacherView || isBulkEditMode) return;
    setEditingCell({ studentId: student.id, subjectName });
    setEditMarkVal(currentVal);
  };

  const handleSaveCellEdit = (student: Student, subjectName: string) => {
    if (!editingCell) return;
    const termData = getStudentTermData(student, selectedTerm);
    const updatedSubjects = (termData?.subjects || []).map((sub) => {
      if (sub.subjectName === subjectName) {
        return { ...sub, marksObtained: Math.min(sub.maxMarks, Math.max(0, Number(editMarkVal))) };
      }
      return sub;
    });

    if (selectedTerm === 'term1' || selectedTerm === 'term2' || selectedTerm === 'term3') {
      updateStudentMarks(student.id, selectedTerm as any, updatedSubjects, termData.teacherRemarks);
    } else {
      updateCustomExamMarks(student.id, selectedTerm, updatedSubjects, termData.teacherRemarks);
    }
    setEditingCell(null);
  };

  // Toggle Bulk Editing Mode
  const handleToggleBulkEdit = () => {
    if (!isBulkEditMode) {
      // Enter Bulk Edit Mode: prefill matrix from current student data
      const initialMap: Record<string, Record<string, number>> = {};
      filteredStudents.forEach((student) => {
        initialMap[student.id] = {};
        const termData = getStudentTermData(student, selectedTerm);
        termData?.subjects?.forEach((sub) => {
          initialMap[student.id][sub.subjectName] = sub.marksObtained;
        });
      });
      setBulkMarks(initialMap);
      setIsBulkEditMode(true);
    } else {
      setIsBulkEditMode(false);
    }
  };

  const handleBulkMarkChange = (studentId: string, subjectName: string, val: number) => {
    setBulkMarks((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [subjectName]: isNaN(val) ? 0 : Math.max(0, val)
      }
    }));
  };

  const handleSaveBulkChanges = () => {
    let updatedCount = 0;
    filteredStudents.forEach((student) => {
      const studentEdits = bulkMarks[student.id];
      if (studentEdits) {
        const termData = getStudentTermData(student, selectedTerm);
        const updatedSubjects = (termData?.subjects || []).map((sub) => {
          if (studentEdits[sub.subjectName] !== undefined) {
            const newMarks = Math.min(sub.maxMarks, Math.max(0, Number(studentEdits[sub.subjectName])));
            return { ...sub, marksObtained: newMarks };
          }
          return sub;
        });

        if (selectedTerm === 'term1' || selectedTerm === 'term2' || selectedTerm === 'term3') {
          updateStudentMarks(student.id, selectedTerm as any, updatedSubjects, termData.teacherRemarks);
        } else {
          updateCustomExamMarks(student.id, selectedTerm, updatedSubjects, termData.teacherRemarks);
        }
        updatedCount++;
      }
    });

    setSaveSuccessMsg(`✓ Saved bulk mark changes for ${updatedCount} students successfully!`);
    setIsBulkEditMode(false);
    setTimeout(() => setSaveSuccessMsg(''), 4500);
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xl space-y-6 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-950 font-black text-[11px] mb-2 border border-emerald-300">
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
            <span>Official Academic Marks Spreadsheet • Classes 1st to 12th</span>
          </div>
          <h2 className="text-2xl font-black text-blue-950 flex items-center gap-2">
            <span>Student Consolidated Marks Grid</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Comprehensive spreadsheet matrix displaying marks, grand totals, percentage, and pass/fail statistics for all classes.
          </p>

          {/* Logged in Parent/Student Banner */}
          {loggedInStudent && (
            <div className="mt-3 inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-blue-950 px-3.5 py-1.5 rounded-xl font-extrabold text-xs shadow-sm">
              <Sparkles className="w-4 h-4 text-blue-950" />
              <span>Verified Session: Logged in for {loggedInStudent.name} (Class {loggedInStudent.className}-{loggedInStudent.section}, Roll #{loggedInStudent.rollNo})</span>
            </div>
          )}
        </div>

        {/* Action Controls: Export, Print, and Bulk Edit */}
        <div className="flex flex-wrap items-center gap-2.5">
          {isTeacherView && (
            <button
              onClick={handleToggleBulkEdit}
              className={`font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer ${
                isBulkEditMode 
                  ? 'bg-amber-500 hover:bg-amber-600 text-blue-950 ring-2 ring-amber-300' 
                  : 'bg-amber-500 hover:bg-amber-600 text-blue-950'
              }`}
            >
              <Edit3 className="w-4 h-4 text-blue-950" />
              <span>{isBulkEditMode ? 'Exit Bulk Edit Mode' : '⚡ Enable Bulk Cell Editing'}</span>
            </button>
          )}

          <button
            onClick={handleDownloadAllReportCardsZip}
            disabled={isGeneratingZip}
            className="bg-purple-900 hover:bg-purple-950 disabled:bg-purple-900/60 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-md border border-purple-700/80 transition-all flex items-center gap-2 cursor-pointer"
            title="Generate and download a single ZIP file containing report cards for all students in one click"
          >
            {isGeneratingZip ? (
              <>
                <RefreshCw className="w-4 h-4 text-purple-200 animate-spin" />
                <span>Creating ZIP ({zipProgress.current}/{zipProgress.total})...</span>
              </>
            ) : (
              <>
                <FileArchive className="w-4 h-4 text-amber-300" />
                <span>Download All Report Cards (.ZIP)</span>
              </>
            )}
          </button>

          <button
            onClick={() => setShowGoogleSheetsModal(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer border border-emerald-400/50"
            title="Export or Sync Student Marks with Google Sheets"
          >
            <FileSpreadsheet className="w-4 h-4 text-amber-300" />
            <span>Sync with Google Sheets</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-200" />
            <span>Export to Excel (.CSV)</span>
          </button>

          <button
            onClick={() => window.print()}
            className="bg-blue-900 hover:bg-blue-950 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-amber-300" />
            <span>Print Spreadsheet</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Total Students</span>
          <span className="text-2xl font-black text-blue-950">{summaryStats.totalStudents}</span>
          <span className="text-[10px] text-slate-400 block">Class 1st to 12th</span>
        </div>

        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 space-y-1">
          <span className="text-[10px] font-black text-emerald-800 uppercase tracking-wider block">Pass Rate</span>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black text-emerald-900">{summaryStats.passPercentage}</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <span className="text-[10px] text-emerald-700 block">{summaryStats.passCount} Passed / {summaryStats.failCount} Failed</span>
        </div>

        <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 space-y-1">
          <span className="text-[10px] font-black text-amber-900 uppercase tracking-wider block">Class Avg Marks</span>
          <span className="text-2xl font-black text-amber-950">{summaryStats.averageTotal}</span>
          <span className="text-[10px] text-amber-700 block">Grand Total Average</span>
        </div>

        <div className="bg-purple-50 p-4 rounded-2xl border border-purple-200 space-y-1">
          <span className="text-[10px] font-black text-purple-900 uppercase tracking-wider block">Class Top Scorer</span>
          <div className="truncate">
            <span className="text-sm font-black text-purple-950 truncate block">
              {summaryStats.topScorer ? summaryStats.topScorer.name : 'N/A'}
            </span>
            <span className="text-[10px] text-purple-700 font-bold block">
              {summaryStats.topScorer ? `Class ${summaryStats.topScorer.className}-${summaryStats.topScorer.section}` : '-'}
            </span>
          </div>
        </div>
      </div>

      {/* Spreadsheet Filter Bar */}
      <div className="bg-slate-900 p-4 rounded-2xl text-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          {/* Class Filter Dropdown & Term Switcher */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              <label className="text-xs font-bold text-slate-300">Class:</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="bg-slate-800 text-amber-300 font-black text-xs px-3 py-2 rounded-xl border border-slate-700 focus:ring-2 focus:ring-amber-400 cursor-pointer"
              >
                <option value="All">All Classes (1st - 12th)</option>
                {schoolClassesOnly.map((cls) => (
                  <option key={cls} value={cls}>Class {cls}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs font-bold text-slate-300">Exam / Schedule:</label>
              
              {/* Dynamic Exam / Schedule Tabs */}
              <div className="flex flex-wrap items-center bg-slate-800 p-1 rounded-xl border border-slate-700 gap-1 max-w-full overflow-x-auto">
                {availableExams.slice(0, 4).map((ex) => (
                  <button
                    key={ex.key}
                    type="button"
                    onClick={() => setSelectedTerm(ex.key)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                      selectedTerm === ex.key ? 'bg-amber-400 text-slate-950 shadow-sm' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {ex.isSchedule && <Calendar className="w-3 h-3 text-blue-900" />}
                    <span>{ex.label}</span>
                  </button>
                ))}
              </div>

              {/* Extended Dropdown for all Scheduled & Custom Exams */}
              <select
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(e.target.value)}
                className="bg-slate-800 text-amber-300 font-black text-xs px-3 py-1.5 rounded-xl border border-slate-700 focus:ring-2 focus:ring-amber-400 cursor-pointer max-w-xs"
              >
                {availableExams.map((ex) => (
                  <option key={ex.key} value={ex.key}>
                    {ex.isSchedule ? `📅 ${ex.label}` : `⭐ ${ex.label}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Status Filter Pill Switcher */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400">Result Filter:</span>
            <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => setStatusFilter('All')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  statusFilter === 'All' ? 'bg-slate-600 text-white' : 'text-slate-400'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setStatusFilter('Pass')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  statusFilter === 'Pass' ? 'bg-emerald-600 text-white' : 'text-slate-400'
                }`}
              >
                Pass Only
              </button>
              <button
                onClick={() => setStatusFilter('Fail')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  statusFilter === 'Fail' ? 'bg-red-600 text-white' : 'text-slate-400'
                }`}
              >
                Fail Only
              </button>
            </div>
          </div>

          {/* Sort Control Dropdown & Direction Toggle */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400">Sort By:</span>
            <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
              <select
                value={sortField}
                onChange={(e) => handleSort(e.target.value)}
                className="bg-transparent text-amber-300 font-bold px-2 py-0.5 rounded-lg text-xs focus:outline-hidden cursor-pointer"
              >
                <option value="name" className="bg-slate-900 text-white">Student Name (A-Z)</option>
                <option value="regNo" className="bg-slate-900 text-white">Registration No</option>
                <option value="rollNo" className="bg-slate-900 text-white">Roll Number</option>
                <option value="class" className="bg-slate-900 text-white">Class & Section</option>
                <option value="totalMarks" className="bg-slate-900 text-white">Total Marks</option>
                <option value="percentage" className="bg-slate-900 text-white">Percentage (%)</option>
                <option value="rank" className="bg-slate-900 text-white">Class Rank</option>
                <option value="result" className="bg-slate-900 text-white">Result Status</option>
                {allSubjects.map((sub) => (
                  <option key={sub} value={`subject:${sub}`} className="bg-slate-900 text-white">
                    Marks: {sub}
                  </option>
                ))}
              </select>
              <button
                onClick={() => setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
                className="p-1 text-slate-300 hover:text-amber-300 transition-colors cursor-pointer rounded-md hover:bg-slate-700"
                title={`Order: ${sortDirection === 'asc' ? 'Ascending' : 'Descending'}`}
              >
                {sortDirection === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-amber-300" /> : <ArrowDown className="w-3.5 h-3.5 text-amber-300" />}
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar with Clear Button & Results Counter */}
        <div className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student by Name, Reg No, Roll No, or Class..."
              className="w-full pl-10 pr-9 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:ring-2 focus:ring-amber-400 focus:outline-hidden"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2 text-slate-400 hover:text-white text-xs font-bold"
                title="Clear Search"
              >
                ✕
              </button>
            )}
          </div>
          {searchQuery && (
            <span className="text-[11px] font-bold bg-amber-400 text-blue-950 px-2.5 py-1.5 rounded-xl shrink-0">
              {filteredStudents.length} Found
            </span>
          )}
        </div>
      </div>

      {/* Success Notification Alert */}
      {saveSuccessMsg && (
        <div className="bg-emerald-100 border border-emerald-400 text-emerald-950 px-4 py-3 rounded-2xl flex items-center justify-between font-bold text-xs shadow-sm animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            <span>{saveSuccessMsg}</span>
          </div>
          <button onClick={() => setSaveSuccessMsg('')} className="text-emerald-800 hover:text-emerald-950 text-xs">✕</button>
        </div>
      )}

      {/* Bulk Editing Active Sticky Banner */}
      {isBulkEditMode && (
        <div className="bg-amber-50 border-2 border-amber-400 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md animate-fadeIn">
          <div className="flex items-center gap-3 text-blue-950">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0 animate-bounce" />
            <div>
              <span className="font-extrabold text-xs block uppercase tracking-wider text-amber-900">
                Bulk Cell Editing Mode Active
              </span>
              <span className="text-xs text-slate-700">
                All subject cells below are open for instant editing. Update any marks and click "Save All Bulk Changes" to apply.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleSaveBulkChanges}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-4 py-2 rounded-xl text-xs shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save All Bulk Changes</span>
            </button>
            <button
              onClick={() => setIsBulkEditMode(false)}
              className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold px-3 py-2 rounded-xl text-xs cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Multi-Student Selection Bulk Actions Bar */}
      {selectedStudentIds.length > 0 && isTeacherView && (
        <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border-2 border-blue-800 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-lg text-white animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white font-black px-3 py-1 rounded-lg text-xs flex items-center gap-1.5 shadow-xs">
              <Users className="w-4 h-4 text-amber-300" />
              <span>{selectedStudentIds.length} Students Selected</span>
            </div>
            <span className="text-xs text-slate-300 hidden sm:inline">
              Select multiple students to assign common feedback remarks or enter batch grades.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowBulkFeedbackModal(true)}
              className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-black px-3.5 py-2 rounded-xl text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-blue-950" />
              <span>Assign Common Feedback</span>
            </button>

            <button
              onClick={() => setSelectedStudentIds([])}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-3 py-2 rounded-xl text-xs cursor-pointer"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Bulk Feedback Modal */}
      {showBulkFeedbackModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full border border-slate-200 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">Assign Bulk Feedback / Teacher Remarks</h3>
                  <p className="text-[11px] text-slate-500">Applying to {selectedStudentIds.length} selected students for {selectedTerm.toUpperCase()}</p>
                </div>
              </div>
              <button onClick={() => setShowBulkFeedbackModal(false)} className="text-slate-400 hover:text-slate-700 text-sm font-bold">✕</button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold text-slate-700 block">Common Teacher Remarks Note</label>
              <textarea
                rows={4}
                value={bulkFeedbackText}
                onChange={(e) => setBulkFeedbackText(e.target.value)}
                placeholder="e.g., Demonstrates strong academic discipline and consistent homework completion. Encouraged to focus on mathematics problem-solving."
                className="w-full p-3 bg-slate-50 border border-slate-300 rounded-2xl text-xs text-slate-800 focus:ring-2 focus:ring-blue-900 focus:bg-white focus:outline-hidden"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="text-[10px] text-slate-500 font-bold">Quick Presets:</span>
                {[
                  'Excellent academic performance and active class participation.',
                  'Steady progress. Needs regular revision in daily subjects.',
                  'Good effort. Highly disciplined and disciplined classroom behavior.',
                  'Needs improvement in problem-solving speed and term exams.'
                ].map((preset, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setBulkFeedbackText(preset)}
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 text-blue-950 font-bold px-2 py-1 rounded-lg transition-all cursor-pointer text-left"
                  >
                    + Preset {i + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setShowBulkFeedbackModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleApplyBulkFeedback}
                disabled={!bulkFeedbackText.trim()}
                className="px-4 py-2 bg-blue-900 hover:bg-blue-950 text-white font-black text-xs rounded-xl shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 text-amber-300" />
                <span>Apply to {selectedStudentIds.length} Students</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Spreadsheet Table */}
      <div className="border border-slate-300 rounded-2xl overflow-x-auto shadow-sm max-h-[600px] overflow-y-auto relative">
        <table className="w-full text-left text-xs border-collapse">
          {/* Table Header */}
          <thead className="bg-slate-900 text-white font-extrabold sticky top-0 z-20 shadow-md">
            <tr>
              {isTeacherView && (
                <th className="p-3 border-b border-slate-700 text-center w-10 sticky left-0 bg-slate-900 z-40">
                  <input
                    type="checkbox"
                    checked={sortedStudents.length > 0 && selectedStudentIds.length === sortedStudents.length}
                    onChange={handleToggleSelectAll}
                    className="w-3.5 h-3.5 accent-amber-400 rounded cursor-pointer"
                    title="Select all filtered students"
                  />
                </th>
              )}
              <th className={`p-3 border-b border-slate-700 text-center w-12 sticky ${isTeacherView ? 'left-10' : 'left-0'} bg-slate-900 z-30`}>#</th>
              
              <th 
                onClick={() => handleSort('regNo')}
                className={`p-3 border-b border-slate-700 sticky ${isTeacherView ? 'left-[88px]' : 'left-12'} bg-slate-900 z-30 min-w-[110px] cursor-pointer hover:bg-slate-800 transition-colors select-none`}
                title="Click to sort by Reg. No"
              >
                <div className="flex items-center gap-1">
                  <span>Reg. No</span>
                  {sortField === 'regNo' ? (
                    sortDirection === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-amber-400 shrink-0" /> : <ArrowDown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : <ArrowUpDown className="w-3 h-3 text-slate-500 opacity-60 shrink-0" />}
                </div>
              </th>

              <th 
                onClick={() => handleSort('name')}
                className={`p-3 border-b border-slate-700 sticky ${isTeacherView ? 'left-[198px]' : 'left-[154px]'} bg-slate-900 z-30 min-w-[160px] cursor-pointer hover:bg-slate-800 transition-colors select-none`}
                title="Click to sort by Student Name"
              >
                <div className="flex items-center gap-1">
                  <span>Student Name</span>
                  {sortField === 'name' ? (
                    sortDirection === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-amber-400 shrink-0" /> : <ArrowDown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : <ArrowUpDown className="w-3 h-3 text-slate-500 opacity-60 shrink-0" />}
                </div>
              </th>

              <th 
                onClick={() => handleSort('class')}
                className="p-3 border-b border-slate-700 text-center min-w-[90px] cursor-pointer hover:bg-slate-800 transition-colors select-none"
                title="Click to sort by Class"
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Class & Sec</span>
                  {sortField === 'class' ? (
                    sortDirection === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-amber-400 shrink-0" /> : <ArrowDown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : <ArrowUpDown className="w-3 h-3 text-slate-500 opacity-60 shrink-0" />}
                </div>
              </th>

              <th 
                onClick={() => handleSort('rollNo')}
                className="p-3 border-b border-slate-700 text-center min-w-[65px] cursor-pointer hover:bg-slate-800 transition-colors select-none"
                title="Click to sort by Roll No"
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Roll</span>
                  {sortField === 'rollNo' ? (
                    sortDirection === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-amber-400 shrink-0" /> : <ArrowDown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : <ArrowUpDown className="w-3 h-3 text-slate-500 opacity-60 shrink-0" />}
                </div>
              </th>

              {/* Dynamic Subject Columns */}
              {allSubjects.map((subName) => {
                const field = `subject:${subName}`;
                return (
                  <th 
                    key={subName} 
                    onClick={() => handleSort(field)}
                    className="p-3 border-b border-slate-700 text-center min-w-[105px] bg-slate-800/80 cursor-pointer hover:bg-slate-700 transition-colors select-none"
                    title={`Click to sort by ${subName} marks`}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span className="truncate max-w-[80px]" title={subName}>{subName}</span>
                      {sortField === field ? (
                        sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 text-amber-400 shrink-0" /> : <ArrowDown className="w-3 h-3 text-amber-400 shrink-0" />
                      ) : <ArrowUpDown className="w-2.5 h-2.5 text-slate-500 opacity-50 shrink-0" />}
                    </div>
                    <span className="text-[9px] text-slate-400 font-normal block">Max: 100</span>
                  </th>
                );
              })}

              <th 
                onClick={() => handleSort('totalMarks')}
                className="p-3 border-b border-slate-700 text-center min-w-[110px] bg-blue-950 text-amber-300 cursor-pointer hover:bg-blue-900 transition-colors select-none"
                title="Click to sort by Total Marks"
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Total Marks</span>
                  {sortField === 'totalMarks' ? (
                    sortDirection === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-amber-400 shrink-0" /> : <ArrowDown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : <ArrowUpDown className="w-3 h-3 text-amber-300/50 shrink-0" />}
                </div>
              </th>

              <th 
                onClick={() => handleSort('percentage')}
                className="p-3 border-b border-slate-700 text-center min-w-[90px] bg-blue-950 text-amber-300 cursor-pointer hover:bg-blue-900 transition-colors select-none"
                title="Click to sort by Percentage"
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Pct (%)</span>
                  {sortField === 'percentage' ? (
                    sortDirection === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-amber-400 shrink-0" /> : <ArrowDown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : <ArrowUpDown className="w-3 h-3 text-amber-300/50 shrink-0" />}
                </div>
              </th>

              <th 
                onClick={() => handleSort('rank')}
                className="p-3 border-b border-slate-700 text-center min-w-[85px] bg-blue-950 text-amber-300 cursor-pointer hover:bg-blue-900 transition-colors select-none"
                title="Click to sort by Class Rank"
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Rank</span>
                  {sortField === 'rank' ? (
                    sortDirection === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-amber-400 shrink-0" /> : <ArrowDown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : <ArrowUpDown className="w-3 h-3 text-amber-300/50 shrink-0" />}
                </div>
              </th>

              <th 
                onClick={() => handleSort('result')}
                className="p-3 border-b border-slate-700 text-center min-w-[90px] bg-blue-950 text-amber-300 cursor-pointer hover:bg-blue-900 transition-colors select-none"
                title="Click to sort by Pass/Fail Result"
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Result</span>
                  {sortField === 'result' ? (
                    sortDirection === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-amber-400 shrink-0" /> : <ArrowDown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : <ArrowUpDown className="w-3 h-3 text-amber-300/50 shrink-0" />}
                </div>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 bg-white font-semibold text-slate-800">
            {sortedStudents.length > 0 ? (
              sortedStudents.map((student, idx) => {
                const termData = getStudentTermData(student, selectedTerm);
                const isSelected = selectedStudentIds.includes(student.id);
                const totalObtained = (termData?.subjects || []).reduce((sum, s) => {
                  if (isBulkEditMode) {
                    const edited = bulkMarks[student.id]?.[s.subjectName];
                    return sum + (edited !== undefined ? Number(edited) : s.marksObtained);
                  }
                  return sum + s.marksObtained;
                }, 0);
                const maxTotal = (termData?.subjects || []).reduce((sum, s) => sum + s.maxMarks, 0);
                const percentage = maxTotal > 0 ? ((totalObtained / maxTotal) * 100).toFixed(1) : '0';
                const hasFailed = (termData?.subjects || []).some((s) => {
                  const val = isBulkEditMode ? (bulkMarks[student.id]?.[s.subjectName] ?? s.marksObtained) : s.marksObtained;
                  return val < (s.maxMarks * 0.35);
                });

                // Compute Rank within this student's class
                const classToppers = getClassToppers(students, student.className, selectedTerm as any);
                const rankObj = classToppers.find((t) => t.student?.id === student.id);
                const rankDisplay = rankObj ? `#${rankObj.rank}` : '-';

                return (
                  <tr key={student.id} className={`${isSelected ? 'bg-amber-50/90' : 'hover:bg-amber-50/50'} transition-colors`}>
                    {isTeacherView && (
                      <td className="p-3 text-center sticky left-0 bg-white z-10 border-r border-slate-200">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectStudent(student.id)}
                          className="w-3.5 h-3.5 accent-blue-900 rounded cursor-pointer"
                        />
                      </td>
                    )}

                    <td className={`p-3 text-center text-slate-400 text-[11px] sticky ${isTeacherView ? 'left-10' : 'left-0'} bg-white z-10 font-mono border-r border-slate-200`}>
                      {idx + 1}
                    </td>

                    <td className={`p-3 sticky ${isTeacherView ? 'left-[88px]' : 'left-12'} bg-white z-10 font-mono text-blue-950 font-bold text-[11px] border-r border-slate-200`}>
                      {student.regNo}
                    </td>

                    <td className={`p-3 sticky ${isTeacherView ? 'left-[198px]' : 'left-[154px]'} bg-white z-10 font-bold text-slate-900 border-r border-slate-200`}>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span>{student.name}</span>
                        {rankObj && rankObj.rank <= 3 && (
                          <Trophy className="w-3.5 h-3.5 text-amber-500 inline shrink-0" />
                        )}
                        {student.id === currentStudentId && (
                          <span className="bg-amber-400 text-blue-950 text-[10px] font-black px-1.5 py-0.5 rounded shadow-xs shrink-0">
                            ⭐ Your Student
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="p-3 text-center font-bold">
                      <span className="bg-slate-100 text-blue-950 px-2 py-0.5 rounded text-[11px] border border-slate-200">
                        {student.className}-{student.section}
                      </span>
                    </td>

                    <td className="p-3 text-center font-mono text-slate-600">
                      {student.rollNo}
                    </td>

                    {/* Subject Mark Cells */}
                    {allSubjects.map((subName) => {
                      const subObj = termData.subjects.find((s) => s.subjectName === subName);
                      const isEditing = editingCell?.studentId === student.id && editingCell?.subjectName === subName;

                      if (!subObj) {
                        return (
                          <td key={subName} className="p-3 text-center text-slate-300 font-mono bg-slate-50/50">
                            -
                          </td>
                        );
                      }

                      if (isBulkEditMode) {
                        const currentVal = bulkMarks[student.id]?.[subName] ?? subObj.marksObtained;
                        const passCutoff = subObj.maxMarks * 0.35;
                        const isFailVal = currentVal < passCutoff;
                        const isHighVal = currentVal >= 90;
                        const isBorderlineVal = currentVal >= passCutoff && currentVal < (subObj.maxMarks * 0.50);

                        return (
                          <td key={subName} className="p-1.5 text-center bg-amber-50/50 border border-slate-200">
                            <input
                              type="number"
                              min={0}
                              max={subObj.maxMarks}
                              value={currentVal}
                              onChange={(e) => handleBulkMarkChange(student.id, subName, Number(e.target.value))}
                              className={`w-16 px-1.5 py-1 rounded font-black text-center text-xs shadow-xs focus:ring-2 focus:ring-amber-400 transition-all ${
                                isFailVal 
                                  ? 'bg-rose-100 text-rose-950 border-2 border-rose-500' 
                                  : isHighVal 
                                  ? 'bg-emerald-100 text-emerald-950 border-2 border-emerald-500' 
                                  : isBorderlineVal 
                                  ? 'bg-amber-100 text-amber-950 border-2 border-amber-500' 
                                  : 'bg-white text-slate-900 border-2 border-slate-300'
                              }`}
                            />
                          </td>
                        );
                      }

                      const mark = subObj.marksObtained;
                      const passCutoff = subObj.maxMarks * 0.35;
                      const isPass = mark >= passCutoff;
                      const isHigh = mark >= 90;
                      const isBorderline = isPass && mark < (subObj.maxMarks * 0.50);

                      return (
                        <td
                          key={subName}
                          onClick={() => handleStartCellEdit(student, subName, mark)}
                          className={`p-2 text-center font-mono text-xs font-bold transition-all ${
                            isTeacherView ? 'cursor-pointer hover:ring-2 hover:ring-blue-900 hover:bg-amber-200' : ''
                          } ${
                            !isPass
                              ? 'bg-rose-100/90 text-rose-950 border-b border-rose-200 font-black'
                              : isHigh
                              ? 'bg-emerald-100/90 text-emerald-950 border-b border-emerald-200 font-black'
                              : isBorderline
                              ? 'bg-amber-100/80 text-amber-950 border-b border-amber-200 font-bold'
                              : 'text-slate-800 bg-white border-b border-slate-200'
                          }`}
                          title={isTeacherView ? `Mark: ${mark}/${subObj.maxMarks} (${!isPass ? 'Fail' : isHigh ? 'Distinction' : 'Pass'}) - Click to edit` : ''}
                        >
                          {isEditing ? (
                            <input
                              type="number"
                              autoFocus
                              value={editMarkVal}
                              onChange={(e) => setEditMarkVal(Number(e.target.value))}
                              onBlur={() => handleSaveCellEdit(student, subName)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveCellEdit(student, subName);
                                if (e.key === 'Escape') setEditingCell(null);
                              }}
                              className="w-14 px-1 py-0.5 bg-white border-2 border-blue-900 rounded font-bold text-center text-xs focus:outline-hidden"
                            />
                          ) : (
                            <span>{mark}</span>
                          )}
                        </td>
                      );
                    })}

                    {/* Total Marks */}
                    <td className="p-3 text-center font-mono font-black text-blue-950 bg-blue-50/50 text-sm">
                      {totalObtained} / {maxTotal}
                    </td>

                    {/* Percentage */}
                    <td className="p-3 text-center font-mono font-black text-slate-900 bg-blue-50/50 text-xs">
                      {percentage}%
                    </td>

                    {/* Class Rank */}
                    <td className="p-3 text-center font-bold text-amber-900 bg-amber-50/40">
                      {rankDisplay}
                    </td>

                    {/* Result Badge */}
                    <td className="p-3 text-center">
                      {hasFailed ? (
                        <span className="inline-flex items-center gap-1 bg-red-100 text-red-800 px-2.5 py-0.5 rounded-full font-black text-[10px] border border-red-200">
                          <XCircle className="w-3 h-3 text-red-600" />
                          FAIL
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-black text-[10px] border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          PASS
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })) : (
              <tr>
                <td colSpan={allSubjects.length + 9} className="p-12 text-center bg-slate-50/50">
                  <div className="max-w-md mx-auto space-y-3 py-4">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 border border-slate-200 shadow-inner">
                      <SearchX className="w-8 h-8 text-slate-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-800">No Student Marks Records Match</h4>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        No students were found for class filter <strong className="text-slate-700">"{selectedClass}"</strong>
                        {searchQuery ? <span> matching search query <strong className="text-slate-700">"{searchQuery}"</strong></span> : null}.
                      </p>
                    </div>
                    <div className="flex items-center justify-center gap-2 pt-2">
                      <button
                        onClick={() => { setSelectedClass('All'); setSearchQuery(''); setStatusFilter('All'); }}
                        className="bg-blue-900 hover:bg-blue-950 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-amber-300" />
                        <span>Reset All Filters & Search</span>
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Spreadsheet Instructions & Help Legend */}
      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-extrabold text-slate-800">Visual Performance Color Legend:</span>
          <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 bg-emerald-200 border border-emerald-400 rounded-sm inline-block"></span> Score &ge; 90 (Distinction)</span>
          <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 bg-amber-200 border border-amber-400 rounded-sm inline-block"></span> Score 35-49 (Borderline)</span>
          <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 bg-rose-200 border border-rose-400 rounded-sm inline-block"></span> Score &lt; 35 (Failing Mark)</span>
          {isTeacherView && (
            <span className="flex items-center gap-1.5 text-blue-900 font-bold">💡 Tip: Click any mark cell to quick-edit or toggle Bulk Edit mode!</span>
          )}
        </div>

        <div className="text-[11px] text-slate-500">
          Showing {filteredStudents.length} of {students.length} Total Enrolled Students
        </div>
      </div>

      {/* Google Sheets Live Sync Modal */}
      <GoogleSheetsModal
        isOpen={showGoogleSheetsModal}
        onClose={() => setShowGoogleSheetsModal(false)}
        defaultClass={selectedClass}
        defaultTerm={selectedTerm as any}
      />

    </div>
  );
};
