import React, { useState, useMemo } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { PrintableReportCard } from './PrintableReportCard';
import { getClassToppers } from '../../utils/toppers';
import { generateReportCardPdf } from '../../utils/generateReportCardPdf';
import { Student } from '../../types';
import { 
  Award, Calendar, Printer, Download,
  CheckCircle2, BookOpen, Trophy, Medal, Clock,
  MessageSquare, Tag, ShieldCheck, Lock, Search,
  GraduationCap, AlertCircle, Sparkles, MapPin,
  FileSpreadsheet, TrendingUp, FileText, Layers
} from 'lucide-react';

export const ParentPortal: React.FC = () => {
  const { 
    students = [], 
    currentStudentId, 
    setCurrentStudentId, 
    schoolInfo, 
    examSchedules = [], 
    customExamNames = [], 
    userRole, 
    loginAsParent 
  } = useSchool();

  // Verification State for Privacy Gate
  const [verifyRollNo, setVerifyRollNo] = useState<string>('');
  const [verifyDob, setVerifyDob] = useState<string>('');
  const [verifyError, setVerifyError] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  // Selected exam state
  const [selectedTermCode, setSelectedTermCode] = useState<string>('term3');
  const [showFullReportCard, setShowFullReportCard] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'marksheet' | 'marks' | 'toppers' | 'exams'>('marksheet');

  // Check if current user is already verified via role or currentStudentId
  const loggedInStudent = useMemo(() => {
    if (userRole === 'parent' && currentStudentId) {
      return (students || []).find((s) => s.id === currentStudentId) || null;
    }
    if (userRole === 'owner' || userRole === 'teacher') {
      return (students || []).find((s) => s.id === currentStudentId) || (students || [])[0] || null;
    }
    return null;
  }, [userRole, currentStudentId, students]);

  const [verifiedStudent, setVerifiedStudent] = useState<Student | null>(loggedInStudent);

  // Sync verified student if context changes
  React.useEffect(() => {
    if (loggedInStudent) {
      setVerifiedStudent(loggedInStudent);
    }
  }, [loggedInStudent]);

  // Handle Privacy Gate Verification
  const handleVerifyStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError('');

    if (!verifyRollNo.trim()) {
      setVerifyError('Please enter Student Roll Number or Registration Number.');
      return;
    }
    if (!verifyDob.trim()) {
      setVerifyError('Please enter Student Date of Birth (YYYY-MM-DD or DD/MM/YYYY).');
      return;
    }

    setIsVerifying(true);
    const success = loginAsParent(verifyRollNo.trim(), verifyDob.trim());

    if (success) {
      const match = students.find(
        (s) => (s.rollNo === verifyRollNo.trim() || s.regNo.toLowerCase() === verifyRollNo.trim().toLowerCase())
      );
      if (match) {
        setVerifiedStudent(match);
        setCurrentStudentId(match.id);
      }
      setVerifyError('');
    } else {
      setVerifyError('Verification failed: No matching student record found with the provided Roll/Reg No and Date of Birth. Please check your credentials.');
    }
    setIsVerifying(false);
  };

  const handleLogout = () => {
    setVerifiedStudent(null);
    setVerifyRollNo('');
    setVerifyDob('');
    setVerifyError('');
  };

  // If not verified, display the secure Privacy Gate
  if (!verifiedStudent) {
    return (
      <div className="py-12 bg-slate-50 min-h-screen text-slate-800 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-xl space-y-6 animate-fadeIn">
          
          {/* Header Icon & Title */}
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-blue-900 text-amber-300 rounded-2xl mx-auto flex items-center justify-center shadow-lg border-2 border-blue-800">
              <Lock className="w-8 h-8" />
            </div>
            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-50 text-blue-900 text-[11px] font-extrabold border border-blue-200">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-900" />
              <span>Student Privacy & Marks Protection</span>
            </div>
            <h1 className="text-2xl font-black text-blue-950">Student Marks Verification</h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              Student academic marks and progress records are strictly private. Please verify the student's credentials to unlock their report card.
            </p>
          </div>

          {/* Verification Form */}
          <form onSubmit={handleVerifyStudent} className="space-y-4">
            {verifyError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold flex items-start gap-2 animate-shake">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{verifyError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-extrabold text-blue-950 uppercase tracking-wide mb-1.5">
                Roll Number / Registration Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={verifyRollNo}
                  onChange={(e) => setVerifyRollNo(e.target.value)}
                  placeholder="e.g. 101 or JV/2026/001 or Paviesh"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-900 focus:outline-hidden"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-medium">
                <span>Example: <strong className="text-blue-900 font-semibold">Paviesh</strong> (Roll No: 101 / Reg No: JV/2026/001)</span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-blue-950 uppercase tracking-wide mb-1.5">
                Date of Birth (DOB) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="date"
                  required
                  value={verifyDob}
                  onChange={(e) => setVerifyDob(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-900 focus:outline-hidden"
                />
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">
                Standard Date format: YYYY-MM-DD
              </span>
            </div>

            <button
              type="submit"
              disabled={isVerifying}
              className="w-full py-3 bg-blue-900 hover:bg-blue-950 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              <span>{isVerifying ? 'Verifying Student...' : 'Verify & View Student Marks'}</span>
            </button>
          </form>

          {/* Privacy Note */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-[11px] text-slate-500 space-y-1">
            <span className="font-bold text-slate-700 block">🔒 Privacy Guarantee</span>
            <p>
              In accordance with institutional guidelines, grades and individual subject scores are accessible only to the verified student and their authorized parents/guardians.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // If Printable Report Card view is requested
  if (showFullReportCard) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 print:p-0 print:m-0 print:max-w-none print:w-full">
        <PrintableReportCard 
          student={verifiedStudent} 
          onBack={() => setShowFullReportCard(false)} 
        />
      </div>
    );
  }

  // Dynamic Exam List organized by Exam Schedules & Custom Exams
  const availableExams = (() => {
    const list: { key: string; label: string; isSchedule?: boolean; date?: string }[] = [];
    const seen = new Set<string>();

    // 1. Exam Schedules
    (examSchedules || [])
      .filter((s) => s && (s.className === verifiedStudent.className || s.className === 'All' || s.className === 'All Classes'))
      .forEach((es) => {
        if (es.examName && !seen.has(es.examName)) {
          seen.add(es.examName);
          list.push({ key: es.examName, label: es.examName, isSchedule: true, date: es.examDate });
        }
      });

    // 2. Custom Exams
    (customExamNames || []).forEach((ename) => {
      if (!seen.has(ename)) {
        seen.add(ename);
        list.push({ key: ename, label: ename, isSchedule: false });
      }
    });

    // 3. Standard Terms
    const builtIn = [
      { key: 'term3', label: 'Term 3 (Annual Exam 2026)' },
      { key: 'term2', label: 'Term 2 (Half-Yearly Exam)' },
      { key: 'term1', label: 'Term 1 (Quarterly Exam)' }
    ];
    builtIn.forEach((st) => {
      if (!seen.has(st.key)) {
        seen.add(st.key);
        list.push(st);
      }
    });

    return list;
  })();

  // Extract selected term/exam data safely
  const isTermCode = selectedTermCode === 'term1' || selectedTermCode === 'term2' || selectedTermCode === 'term3';
  let termData = {
    termName: selectedTermCode,
    subjects: [] as { subjectName: string; maxMarks: number; marksObtained: number; grade: string; remarks?: string }[],
    teacherRemarks: ''
  };

  if (isTermCode) {
    const t = verifiedStudent.terms?.[selectedTermCode as 'term1' | 'term2' | 'term3'];
    if (t) {
      termData = { termName: t.termName, subjects: t.subjects || [], teacherRemarks: t.teacherRemarks || '' };
    }
  } else {
    const custom = verifiedStudent.customExamMarks?.[selectedTermCode];
    if (custom) {
      termData = { termName: custom.examName, subjects: custom.subjects || [], teacherRemarks: custom.teacherRemarks || '' };
    } else {
      const keyLower = selectedTermCode.toLowerCase();
      let fallbackTerm = verifiedStudent.terms?.term3;
      if (keyLower.includes('quarterly') || keyLower.includes('term 1')) fallbackTerm = verifiedStudent.terms?.term1;
      else if (keyLower.includes('half') || keyLower.includes('term 2')) fallbackTerm = verifiedStudent.terms?.term2;
      
      termData = { 
        termName: selectedTermCode, 
        subjects: fallbackTerm?.subjects || [], 
        teacherRemarks: fallbackTerm?.teacherRemarks || '' 
      };
    }
  }

  const totalMaxMarks = termData.subjects.reduce((sum, s) => sum + (s.maxMarks || 0), 0);
  const totalObtained = termData.subjects.reduce((sum, s) => sum + (s.marksObtained || 0), 0);
  const percentage = totalMaxMarks > 0 ? ((totalObtained / totalMaxMarks) * 100).toFixed(1) : '0';
  const hasFailedSubject = termData.subjects.some((s) => (s.marksObtained || 0) < ((s.maxMarks || 100) * 0.35));

  // Calculate Class Toppers & student's rank position
  const classToppers = getClassToppers(students || [], verifiedStudent.className, isTermCode ? (selectedTermCode as 'term1' | 'term2' | 'term3') : 'term3');
  const studentRankObj = classToppers.find((t) => t.student?.id === verifiedStudent.id);
  const studentRank = studentRankObj ? studentRankObj.rank : '-';

  // Filter exam schedule for this student's class
  const classExamSchedules = (examSchedules || []).filter(
    (s) => s && (s.className === verifiedStudent.className || s.className === 'All Classes' || s.className === 'All')
  );

  return (
    <div className="py-8 bg-slate-50 min-h-screen text-slate-800">
      <div className="max-w-7xl mx-auto px-4 space-y-8 animate-fadeIn">
        
        {/* Top Verified Student Profile Banner */}
        <div className="bg-gradient-to-r from-blue-950 via-indigo-900 to-blue-900 text-white rounded-2xl p-6 shadow-xl border border-blue-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-blue-900 border-2 border-amber-400 shadow-md flex items-center justify-center text-3xl flex-shrink-0">
                {verifiedStudent.gender === 'Female' ? '👧' : '👦'}
              </div>
              <span className="absolute -bottom-1 -right-1 bg-amber-500 text-blue-950 text-[10px] font-black px-1.5 py-0.5 rounded-full border border-amber-300">
                Class {verifiedStudent.className}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-black text-white">{verifiedStudent.name}</h1>
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  Class Rank #{studentRank}
                </span>
              </div>
              <p className="text-xs text-blue-200 mt-1">
                Class {verifiedStudent.className} ({verifiedStudent.section}) | Reg #{verifiedStudent.regNo} | Roll #{verifiedStudent.rollNo}
              </p>
              <p className="text-[11px] text-slate-300 font-medium mt-0.5">
                Parent: {verifiedStudent.fatherName} ({verifiedStudent.contactPhone})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Verified Security Badge */}
            <div className="bg-emerald-950/80 text-emerald-300 font-bold px-3 py-2 rounded-xl text-xs border border-emerald-700/60 flex items-center gap-1.5 shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Verified Private Record</span>
            </div>

            <button
              onClick={() => {
                const safeTerm: 'term1' | 'term2' | 'term3' = (selectedTermCode === 'term1' || selectedTermCode === 'term2') ? selectedTermCode : 'term3';
                generateReportCardPdf(verifiedStudent, safeTerm, schoolInfo, studentRank);
              }}
              className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-blue-950" />
              <span>Download PDF</span>
            </button>

            <button
              onClick={() => setShowFullReportCard(true)}
              className="bg-blue-900 hover:bg-blue-950 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>Print Report Card</span>
            </button>

            <button
              onClick={handleLogout}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold px-3 py-2.5 rounded-xl transition-all cursor-pointer"
              title="Lock / Exit Student Record"
            >
              Lock View
            </button>
          </div>
        </div>

        {/* Navigation Tabs for Parent Portal */}
        <div className="flex flex-wrap bg-white p-1.5 rounded-xl border border-slate-200 shadow-xs gap-1">
          <button
            onClick={() => setActiveTab('marksheet')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'marksheet'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-amber-300" />
            <span>Marksheet Session Matrix</span>
          </button>

          <button
            onClick={() => setActiveTab('marks')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'marks'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>Marks & Progress Report</span>
          </button>

          <button
            onClick={() => setActiveTab('toppers')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'toppers'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Class {verifiedStudent.className} Toppers List</span>
          </button>

          <button
            onClick={() => setActiveTab('exams')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'exams'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4 text-amber-400" />
            <span>Exam Schedule ({classExamSchedules.length})</span>
          </button>
        </div>

        {/* Overview Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase">Overall Aggregate</span>
              <Award className="w-5 h-5 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-blue-950">{percentage}%</div>
            <p className="text-xs text-slate-500">{totalObtained} / {totalMaxMarks} Total Marks</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase">Class Rank</span>
              <Trophy className="w-5 h-5 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-amber-600">Rank #{studentRank}</div>
            <p className="text-xs text-slate-500">In Class {verifiedStudent.className}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase">Exam Result</span>
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </div>
            <div className={`text-2xl font-black ${hasFailedSubject ? 'text-red-600' : 'text-emerald-700'}`}>
              {hasFailedSubject ? 'FAIL' : 'PASS'}
            </div>
            <p className="text-xs text-slate-500">
              {hasFailedSubject ? 'Needs improvement in some subjects' : 'Qualified in all evaluated subjects'}
            </p>
          </div>
        </div>

        {/* Tab Content 0: Consolidated Marksheet Session Matrix */}
        {activeTab === 'marksheet' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6 animate-fadeIn">
            
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-950 font-black text-[11px] mb-2 border border-emerald-300">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Official Verified Student Marksheet Session Matrix</span>
                </div>
                <h2 className="text-xl font-black text-blue-950 flex items-center gap-2">
                  <span>Consolidated Academic Marksheet Statement</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Multi-session evaluation comparing Quarterly (Term 1), Half-Yearly (Term 2), and Annual (Term 3) performance side-by-side.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowFullReportCard(true)}
                  className="bg-blue-900 hover:bg-blue-950 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-amber-300" />
                  <span>Print Complete Marksheet</span>
                </button>
                <button
                  onClick={() => {
                    const safeTerm: 'term1' | 'term2' | 'term3' = (selectedTermCode === 'term1' || selectedTermCode === 'term2') ? selectedTermCode : 'term3';
                    generateReportCardPdf(verifiedStudent, safeTerm, schoolInfo, studentRank);
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-200" />
                  <span>Download PDF Report</span>
                </button>
              </div>
            </div>

            {/* Side-by-Side Term Marksheet Session Table */}
            <div className="overflow-x-auto border border-slate-300 rounded-xl shadow-sm">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-900 text-white font-extrabold">
                  <tr>
                    <th className="py-3 px-4 border-b border-slate-700">Subject Name</th>
                    <th className="py-3 px-4 border-b border-slate-700 text-center bg-slate-800">Term 1 (Quarterly)</th>
                    <th className="py-3 px-4 border-b border-slate-700 text-center bg-slate-800">Term 2 (Half-Yearly)</th>
                    <th className="py-3 px-4 border-b border-slate-700 text-center bg-slate-800">Term 3 (Annual)</th>
                    <th className="py-3 px-4 border-b border-slate-700 text-center bg-blue-950 text-amber-300">Annual Avg %</th>
                    <th className="py-3 px-4 border-b border-slate-700 text-center bg-blue-950 text-amber-300">Grade</th>
                    <th className="py-3 px-4 border-b border-slate-700 text-center bg-blue-950 text-amber-300">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-semibold text-slate-800">
                  {verifiedStudent.terms.term3.subjects.map((sub, idx) => {
                    const t1Sub = verifiedStudent.terms.term1.subjects.find((s) => s.subjectName === sub.subjectName) || sub;
                    const t2Sub = verifiedStudent.terms.term2.subjects.find((s) => s.subjectName === sub.subjectName) || sub;
                    const t3Sub = sub;

                    const avgPct = Math.round(((t1Sub.marksObtained + t2Sub.marksObtained + t3Sub.marksObtained) / (t1Sub.maxMarks + t2Sub.maxMarks + t3Sub.maxMarks)) * 100);
                    const isPassAll = t1Sub.marksObtained >= t1Sub.maxMarks * 0.35 && t2Sub.marksObtained >= t2Sub.maxMarks * 0.35 && t3Sub.marksObtained >= t3Sub.maxMarks * 0.35;

                    return (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 font-bold text-blue-950 text-sm flex items-center gap-2">
                          <BookOpen className="w-3.5 h-3.5 text-blue-900" />
                          <span>{sub.subjectName}</span>
                        </td>
                        <td className="py-3 px-4 text-center bg-slate-50/50">
                          <span className="font-bold text-slate-900">{t1Sub.marksObtained}</span>
                          <span className="text-[10px] text-slate-400 block">/ {t1Sub.maxMarks}</span>
                        </td>
                        <td className="py-3 px-4 text-center bg-slate-50/50">
                          <span className="font-bold text-slate-900">{t2Sub.marksObtained}</span>
                          <span className="text-[10px] text-slate-400 block">/ {t2Sub.maxMarks}</span>
                        </td>
                        <td className="py-3 px-4 text-center bg-slate-50/50">
                          <span className="font-bold text-slate-900">{t3Sub.marksObtained}</span>
                          <span className="text-[10px] text-slate-400 block">/ {t3Sub.maxMarks}</span>
                        </td>
                        <td className="py-3 px-4 text-center bg-blue-50/40 font-extrabold text-blue-950">
                          {avgPct}%
                        </td>
                        <td className="py-3 px-4 text-center bg-blue-50/40 font-black text-amber-700">
                          {t3Sub.grade}
                        </td>
                        <td className="py-3 px-4 text-center bg-blue-50/40">
                          {isPassAll ? (
                            <span className="bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-1 rounded-md text-[10px]">PASS</span>
                          ) : (
                            <span className="bg-red-100 text-red-800 font-extrabold px-2.5 py-1 rounded-md text-[10px]">FAIL</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Session Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-slate-900 text-white p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-amber-400 font-black uppercase tracking-wider block">Term 1 (Quarterly)</span>
                <div className="text-xl font-black text-white">
                  {verifiedStudent.terms.term1.subjects.reduce((sum, s) => sum + s.marksObtained, 0)} / {verifiedStudent.terms.term1.subjects.reduce((sum, s) => sum + s.maxMarks, 0)}
                </div>
                <span className="text-[11px] text-slate-300 block font-bold">
                  Pct: {((verifiedStudent.terms.term1.subjects.reduce((sum, s) => sum + s.marksObtained, 0) / verifiedStudent.terms.term1.subjects.reduce((sum, s) => sum + s.maxMarks, 0)) * 100).toFixed(1)}%
                </span>
              </div>

              <div className="bg-slate-900 text-white p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-amber-400 font-black uppercase tracking-wider block">Term 2 (Half-Yearly)</span>
                <div className="text-xl font-black text-white">
                  {verifiedStudent.terms.term2.subjects.reduce((sum, s) => sum + s.marksObtained, 0)} / {verifiedStudent.terms.term2.subjects.reduce((sum, s) => sum + s.maxMarks, 0)}
                </div>
                <span className="text-[11px] text-slate-300 block font-bold">
                  Pct: {((verifiedStudent.terms.term2.subjects.reduce((sum, s) => sum + s.marksObtained, 0) / verifiedStudent.terms.term2.subjects.reduce((sum, s) => sum + s.maxMarks, 0)) * 100).toFixed(1)}%
                </span>
              </div>

              <div className="bg-blue-950 text-white p-4 rounded-xl border border-blue-900 space-y-1">
                <span className="text-[10px] text-amber-300 font-black uppercase tracking-wider block">Term 3 (Annual Final)</span>
                <div className="text-xl font-black text-amber-300">
                  {verifiedStudent.terms.term3.subjects.reduce((sum, s) => sum + s.marksObtained, 0)} / {verifiedStudent.terms.term3.subjects.reduce((sum, s) => sum + s.maxMarks, 0)}
                </div>
                <span className="text-[11px] text-slate-200 block font-bold">
                  Pct: {((verifiedStudent.terms.term3.subjects.reduce((sum, s) => sum + s.marksObtained, 0) / verifiedStudent.terms.term3.subjects.reduce((sum, s) => sum + s.maxMarks, 0)) * 100).toFixed(1)}%
                </span>
              </div>
            </div>

          </div>
        )}

        {/* Tab Content 1: Schedule-Based Marks & Progress Report */}
        {activeTab === 'marks' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-extrabold text-blue-950 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-900" />
                  <span>Academic Marks & Subject Breakdown</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Organized by exam schedule and evaluated by class teachers
                </p>
              </div>

              {/* Dynamic Schedule-Based Exam Selector Tabs & Dropdown */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1">
                  {availableExams.slice(0, 3).map((ex) => (
                    <button
                      key={ex.key}
                      onClick={() => setSelectedTermCode(ex.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        selectedTermCode === ex.key
                          ? 'bg-blue-900 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                      }`}
                    >
                      {ex.isSchedule && <Calendar className="w-3 h-3 text-amber-400" />}
                      <span>{ex.label}</span>
                    </button>
                  ))}
                </div>

                {availableExams.length > 3 && (
                  <select
                    value={selectedTermCode}
                    onChange={(e) => setSelectedTermCode(e.target.value)}
                    className="bg-white border border-slate-300 text-slate-800 text-xs font-bold py-2 px-3 rounded-xl focus:ring-2 focus:ring-blue-900 cursor-pointer shadow-xs max-w-xs"
                  >
                    {availableExams.map((ex) => (
                      <option key={ex.key} value={ex.key}>
                        {ex.isSchedule ? `📅 ${ex.label}` : `⭐ ${ex.label}`}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* Marks Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <th className="py-3 px-4">Subject Name</th>
                    <th className="py-3 px-4 text-center">Max Marks</th>
                    <th className="py-3 px-4 text-center">Marks Obtained</th>
                    <th className="py-3 px-4 text-center">Percentage</th>
                    <th className="py-3 px-4 text-center">Performance Grade</th>
                    <th className="py-3 px-4 text-center">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {termData.subjects.map((sub, idx) => {
                    const subPct = ((sub.marksObtained / sub.maxMarks) * 100).toFixed(0);
                    const isPass = sub.marksObtained >= (sub.maxMarks * 0.35);

                    return (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 font-bold text-blue-950 text-sm">{sub.subjectName}</td>
                        <td className="py-3 px-4 text-center text-slate-600 font-medium">{sub.maxMarks}</td>
                        <td className="py-3 px-4 text-center font-extrabold text-slate-900 text-sm">{sub.marksObtained}</td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 bg-slate-200 rounded-full h-2 overflow-hidden">
                              <div 
                                className={`h-2 rounded-full ${Number(subPct) >= 80 ? 'bg-emerald-500' : Number(subPct) >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                                style={{ width: `${subPct}%` }}
                              ></div>
                            </div>
                            <span className="font-bold text-slate-700">{subPct}%</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-blue-900">{sub.grade}</td>
                        <td className="py-3 px-4 text-center">
                          {isPass ? (
                            <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded text-[11px]">PASS</span>
                          ) : (
                            <span className="bg-red-100 text-red-800 font-bold px-2.5 py-1 rounded text-[11px]">FAIL</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Teacher Remarks & Quick Notes Section */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-blue-50/60 p-4 rounded-xl border border-blue-100">
                <div className="flex items-start gap-3 text-xs">
                  <BookOpen className="w-5 h-5 text-blue-900 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-blue-950 uppercase text-[11px] block">Class Teacher Remarks:</span>
                    <p className="text-slate-700 mt-1 italic">
                      "{termData.teacherRemarks || 'Excellent academic progress throughout the term.'}"
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => setShowFullReportCard(true)}
                    className="bg-white hover:bg-slate-50 border border-slate-300 text-blue-950 font-bold px-4 py-2 rounded-lg text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer flex-shrink-0"
                  >
                    <Printer className="w-4 h-4 text-blue-900" />
                    <span>Print Report Card</span>
                  </button>
                  <button
                    onClick={() => {
                      const safeTerm: 'term1' | 'term2' | 'term3' = (selectedTermCode === 'term1' || selectedTermCode === 'term2') ? selectedTermCode : 'term3';
                      generateReportCardPdf(verifiedStudent, safeTerm, schoolInfo, studentRank);
                    }}
                    className="bg-blue-900 hover:bg-blue-950 text-white font-bold px-4 py-2 rounded-lg text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer flex-shrink-0"
                  >
                    <Download className="w-4 h-4 text-amber-400" />
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>

              {/* Personalized Teacher Quick Notes */}
              {verifiedStudent.quickNotes && verifiedStudent.quickNotes.length > 0 && (
                <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-amber-700" />
                    <h4 className="text-xs font-black text-amber-950 uppercase tracking-wide">
                      Personalized Staff Feedback Notes ({verifiedStudent.quickNotes.length})
                    </h4>
                  </div>
                  <div className="space-y-2">
                    {verifiedStudent.quickNotes.map((note) => (
                      <div key={note.id} className="bg-white p-3 rounded-lg border border-amber-200/80 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-blue-950 flex items-center gap-1.5">
                            <Tag className="w-3 h-3 text-amber-600" />
                            {note.authorName}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">{note.date}</span>
                        </div>
                        <p className="text-slate-800 font-medium">{note.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Tab Content 2: Class Toppers & Leaders List */}
        {activeTab === 'toppers' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-extrabold text-blue-950 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <span>Class {verifiedStudent.className} Toppers & Academic Leaders</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Top performing students evaluated for {termData.termName}</p>
              </div>

              {/* Term Selector */}
              <select
                value={selectedTermCode}
                onChange={(e) => setSelectedTermCode(e.target.value)}
                className="bg-slate-50 border border-slate-300 text-blue-950 text-xs font-bold py-1.5 px-3 rounded-lg"
              >
                {availableExams.map((ex) => (
                  <option key={ex.key} value={ex.key}>{ex.label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {classToppers.slice(0, 3).map((top, index) => {
                const isCurrentStudent = top.student.id === verifiedStudent.id;
                const medalColor = index === 0 ? 'bg-amber-500 text-blue-950' : index === 1 ? 'bg-slate-300 text-slate-800' : 'bg-amber-700 text-white';
                const medalLabel = index === 0 ? '🥇 1st Rank Topper' : index === 1 ? '🥈 2nd Rank Holder' : '🥉 3rd Rank Holder';

                return (
                  <div
                    key={top.student.id}
                    className={`rounded-2xl p-5 border transition-all space-y-4 relative ${
                      isCurrentStudent 
                        ? 'bg-amber-50/60 border-amber-400 shadow-md ring-2 ring-amber-400' 
                        : 'bg-white border-slate-200 shadow-sm'
                    }`}
                  >
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-black text-xs ${medalColor}`}>
                      <Medal className="w-3.5 h-3.5" />
                      <span>{medalLabel}</span>
                    </span>

                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-blue-100 border-2 border-slate-200 flex items-center justify-center text-2xl flex-shrink-0 shadow-xs">
                        {top.student.gender === 'Female' ? '👧' : '👦'}
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-blue-950">{top.student.name}</h3>
                        <p className="text-xs text-slate-500">Roll #{top.student.rollNo} | Reg: {top.student.regNo}</p>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 font-bold uppercase block">Total Obtained</span>
                        <span className="font-extrabold text-blue-950 text-sm">{top.totalObtained} / {top.totalMaxMarks}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 font-bold uppercase block">Percentage</span>
                        <span className="font-black text-emerald-700 text-sm">{top.percentage}%</span>
                      </div>
                    </div>

                    {isCurrentStudent && (
                      <div className="text-center font-bold text-amber-800 text-xs bg-amber-200/60 py-1 rounded-lg">
                        🌟 This is your student! Congratulations!
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab Content 3: Exam Schedule & Timetable */}
        {activeTab === 'exams' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-blue-950 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-900" />
                  <span>Exam Schedule & Timetable for Class {verifiedStudent.className}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Published exam dates, timing, and portion details by school management</p>
              </div>

              {classExamSchedules.length > 0 && (
                <button
                  onClick={() => window.print()}
                  className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold px-4 py-2 rounded-xl text-xs shadow-sm flex items-center justify-center gap-1.5 cursor-pointer self-start sm:self-auto"
                >
                  <Printer className="w-4 h-4 text-blue-950" />
                  <span>Print Exam Timetable</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {classExamSchedules.length > 0 ? (
                classExamSchedules.map((sched) => (
                  <div key={sched.id} className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3 relative hover:border-blue-900 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="bg-blue-900 text-white font-extrabold px-2.5 py-0.5 rounded text-[11px]">
                        Class {sched.className}
                      </span>
                      {sched.roomNo && (
                        <span className="text-[11px] text-slate-500 font-bold flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-amber-500" />
                          {sched.roomNo}
                        </span>
                      )}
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
                    </div>

                    {sched.portionDetails && (
                      <div className="text-[11px] text-slate-600 border-t border-slate-200 pt-2 flex items-start gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-sky-600 flex-shrink-0 mt-0.5" />
                        <span><strong>Portion Syllabus:</strong> {sched.portionDetails}</span>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="col-span-full p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs">
                  No upcoming exam schedules published for Class {verifiedStudent.className} at this moment.
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
