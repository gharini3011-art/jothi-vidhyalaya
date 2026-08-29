import React, { useState } from 'react';
import { Student, TermMarks } from '../../types';
import { useSchool } from '../../context/SchoolContext';
import { getClassToppers } from '../../utils/toppers';
import { generateReportCardPdf } from '../../utils/generateReportCardPdf';
import { Printer, Download, ArrowLeft, GraduationCap, Award, CheckCircle2, XCircle, FileText, Medal, Edit3, Save, X } from 'lucide-react';

interface ReportCardProps {
  student: Student;
  onBack?: () => void;
  initialTerm?: 'term1' | 'term2' | 'term3';
  hideControls?: boolean;
}

export const PrintableReportCard: React.FC<ReportCardProps> = ({ 
  student, 
  onBack, 
  initialTerm = 'term3',
  hideControls = false 
}) => {
  const { schoolInfo, students = [], userRole, updateStudentMarks } = useSchool();
  const [selectedTermCode, setSelectedTermCode] = useState<'term1' | 'term2' | 'term3'>(initialTerm);

  // Edit mode state for teachers
  const [isEditing, setIsEditing] = useState(false);
  const termData: TermMarks = student?.terms?.[selectedTermCode] || { 
    termName: selectedTermCode === 'term1' ? 'Quarterly Examination' : selectedTermCode === 'term2' ? 'Half-Yearly Examination' : 'Annual Examination',
    termCode: selectedTermCode,
    examDate: '2025-2026',
    subjects: [], 
    teacherRemarks: '' 
  };
  
  const [editRemarks, setEditRemarks] = useState(termData.teacherRemarks || '');
  const [editSubjects, setEditSubjects] = useState(termData.subjects || []);
  const [classTeacherName, setClassTeacherName] = useState('');
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectMax, setNewSubjectMax] = useState(100);
  const [newSubjectMarks, setNewSubjectMarks] = useState(0);

  // Sync edit state when term or student changes
  React.useEffect(() => {
    const curTerm = student?.terms?.[selectedTermCode];
    if (curTerm) {
      setEditRemarks(curTerm.teacherRemarks || '');
      setEditSubjects(curTerm.subjects || []);
    }
  }, [student, selectedTermCode]);

  if (!student) {
    return (
      <div className="p-8 text-center text-slate-500">
        No student record found.
      </div>
    );
  }

  // Calculate total marks and percentage
  const subjectsList = termData.subjects || [];
  const totalMaxMarks = subjectsList.reduce((sum, s) => sum + (s.maxMarks || 0), 0);
  const totalObtained = subjectsList.reduce((sum, s) => sum + (s.marksObtained || 0), 0);
  const overallPercentage = totalMaxMarks > 0 ? ((totalObtained / totalMaxMarks) * 100).toFixed(1) : '0';
  
  const hasFailedSubject = subjectsList.some((s) => (s.marksObtained || 0) < ((s.maxMarks || 100) * 0.35));
  const resultStatus = hasFailedSubject ? 'FAIL' : 'PASS';

  // Calculate Class Rank
  const classToppers = getClassToppers(students || [], student.className || '', selectedTermCode);
  const studentRankObj = classToppers.find((t) => t.student?.id === student.id);
  const classRank = studentRankObj ? studentRankObj.rank : '-';

  const [showSaveToast, setShowSaveToast] = useState(false);

  const handleDownloadPdf = () => {
    generateReportCardPdf(student, selectedTermCode, schoolInfo, classRank);
  };

  const handleSaveEdits = (e: React.FormEvent) => {
    e.preventDefault();
    // Update marks & remarks
    updateStudentMarks(student.id, selectedTermCode, editSubjects, editRemarks);
    setIsEditing(false);
    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 3500);
  };

  return (
    <div className="space-y-4">
      {/* Save Success Toast */}
      {showSaveToast && (
        <div className="bg-emerald-600 text-white p-3 rounded-xl shadow-md text-xs font-bold flex items-center justify-between animate-fadeIn print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-200" />
            <span>Student marks & report card details updated successfully!</span>
          </div>
          <button onClick={() => setShowSaveToast(false)} className="text-white hover:text-emerald-200 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Embedded Teacher Quick Bar when hideControls is true */}
      {hideControls && (userRole === 'teacher' || userRole === 'owner') && (
        <div className="flex flex-wrap items-center justify-between bg-slate-100 p-3 rounded-xl border border-slate-200 text-xs print:hidden gap-2">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-blue-950 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-blue-900" />
              <span>Report Card: {student.name} ({student.className})</span>
            </span>
            <span className="text-slate-400">|</span>
            <span className="font-bold text-slate-600">Select Term:</span>
            <select
              value={selectedTermCode}
              onChange={(e) => setSelectedTermCode(e.target.value as 'term1' | 'term2' | 'term3')}
              className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs font-bold text-blue-950 focus:ring-2 focus:ring-blue-900"
            >
              <option value="term1">Term 1 (Quarterly)</option>
              <option value="term2">Term 2 (Half-Yearly)</option>
              <option value="term3">Term 3 (Annual)</option>
            </select>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`font-extrabold px-3.5 py-1.5 rounded-lg text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer ${
              isEditing ? 'bg-red-700 text-white' : 'bg-blue-900 text-amber-300 hover:bg-blue-950'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5 text-amber-300" />
            <span>{isEditing ? 'Cancel Editing' : 'Edit Marks on Report Card'}</span>
          </button>
        </div>
      )}

      {/* Top Controls Bar (Hidden during printing or if hideControls is true) */}
      {!hideControls && (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Portal</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Select Exam Term:</span>
            <select
              value={selectedTermCode}
              onChange={(e) => setSelectedTermCode(e.target.value as 'term1' | 'term2' | 'term3')}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-blue-950 focus:ring-2 focus:ring-blue-900"
            >
              <option value="term1">Term 1 (Quarterly Exam)</option>
              <option value="term2">Term 2 (Half-Yearly Exam)</option>
              <option value="term3">Term 3 (Annual Exam)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {(userRole === 'teacher' || userRole === 'owner') && (
            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`font-extrabold px-4 py-2 rounded-lg text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer ${
                isEditing ? 'bg-red-700 text-white' : 'bg-blue-900 text-amber-300 hover:bg-blue-950'
              }`}
            >
              <Edit3 className="w-4 h-4" />
              <span>{isEditing ? 'Close Edit Mode' : 'Edit Report Card (Teacher)'}</span>
            </button>
          )}

          <button
            onClick={handleDownloadPdf}
            className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold px-4 py-2 rounded-lg text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-blue-950" />
            <span>Download PDF</span>
          </button>
          <button
            onClick={() => window.print()}
            className="bg-blue-900 hover:bg-blue-950 text-white font-bold px-4 py-2 rounded-lg text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Print</span>
          </button>
        </div>
      </div>
      )}

      {/* Teacher Edit Form Modal / Panel */}
      {isEditing && (
        <div className="bg-amber-50 border-2 border-amber-400 p-6 rounded-2xl shadow-lg space-y-6 print:hidden">
          <div className="flex items-center justify-between pb-3 border-b border-amber-200">
            <h3 className="text-base font-black text-blue-950 flex items-center gap-2">
              <Edit3 className="w-5 h-5 text-amber-600" />
              <span>Teacher Report Card Editor: {student.name} (Class {student.className})</span>
            </h3>
            <button
              onClick={() => setIsEditing(false)}
              className="text-slate-500 hover:text-slate-800 p-1 bg-white rounded-lg border border-amber-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSaveEdits} className="space-y-6 text-xs">
            {/* Subject Marks Editing Table */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-blue-950 uppercase">Edit Subject Marks, Names & Max Marks</h4>
                <button
                  type="button"
                  onClick={() => {
                    const name = prompt('Enter New Subject Name (e.g. Value Education, Drawing, Physical Education):');
                    if (name && name.trim()) {
                      const max = Number(prompt('Enter Max Marks:', '100')) || 100;
                      const marks = Number(prompt('Enter Marks Obtained:', '0')) || 0;
                      setEditSubjects(prev => [...prev, { subjectName: name.trim(), maxMarks: max, marksObtained: marks, grade: 'A1' }]);
                    }
                  }}
                  className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold rounded-lg shadow-xs flex items-center gap-1 cursor-pointer"
                >
                  <span>+ Add New Subject</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse bg-white rounded-xl shadow-xs overflow-hidden">
                  <thead>
                    <tr className="bg-blue-950 text-white text-[11px]">
                      <th className="p-2.5">Subject Name</th>
                      <th className="p-2.5">Max Marks</th>
                      <th className="p-2.5">Marks Obtained</th>
                      <th className="p-2.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {editSubjects.map((sub, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2">
                          <input
                            type="text"
                            value={sub.subjectName}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditSubjects((prev) => prev.map((s, i) => i === idx ? { ...s, subjectName: val } : s));
                            }}
                            className="w-full px-2 py-1 rounded border border-slate-300 font-bold text-slate-800"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            value={sub.maxMarks}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setEditSubjects((prev) => prev.map((s, i) => i === idx ? { ...s, maxMarks: val } : s));
                            }}
                            className="w-20 px-2 py-1 rounded border border-slate-300 font-bold"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            value={sub.marksObtained}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setEditSubjects((prev) => prev.map((s, i) => i === idx ? { ...s, marksObtained: val } : s));
                            }}
                            className="w-20 px-2 py-1 rounded border border-slate-300 font-bold text-blue-950"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setEditSubjects(prev => prev.filter((_, i) => i !== idx));
                            }}
                            className="text-red-500 hover:text-red-700 p-1 font-bold"
                            title="Remove Subject"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Remarks & Teacher Signature Name Editing Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Class Teacher Remarks</label>
                <input
                  type="text"
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold"
                  placeholder="Enter remarks..."
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Class Teacher Name (Signature)</label>
                <input
                  type="text"
                  value={classTeacherName}
                  onChange={(e) => setClassTeacherName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-blue-950"
                  placeholder="e.g. S. Soundarya"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-amber-200">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-900 hover:bg-blue-950 text-white font-extrabold rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4 text-amber-300" />
                <span>Save Report Card Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Report Sheet Document */}
      <div 
        id="printable-report-card" 
        className="bg-white p-8 md:p-10 rounded-2xl shadow-xl border-2 border-blue-950 max-w-4xl mx-auto space-y-6 text-slate-900 font-sans print:shadow-none print:border-slate-900 print:p-6 print:m-0 print:max-w-none print:w-full"
      >
        {/* Header Crest & School Details */}
        <div className="border-b-2 border-blue-950 pb-4 relative">
          <div className="flex items-center justify-center min-h-[100px]">
            
            {/* School Crest Emblem - Absolute Top Left */}
            <div className="absolute top-0 left-0 w-16 h-20 sm:w-20 sm:h-24">
              <img 
                src="/logo.png" 
                alt="School Logo" 
                className="w-full h-full object-contain"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.src.endsWith('/logo.png')) {
                    target.src = '/logo.jpg';
                  }
                }} 
              />
            </div>

            <div className="text-center z-10 px-16 sm:px-24">
              <h1 className="text-xl sm:text-2xl font-black text-blue-950 tracking-tight uppercase">
                {schoolInfo.name}
              </h1>
              <p className="text-xs text-slate-700 font-semibold">
                {schoolInfo.address}, {schoolInfo.district} - {schoolInfo.pincode}, Tamil Nadu
              </p>
              <p className="text-[11px] text-slate-600 font-medium">
                Phone: {schoolInfo.phones.join(' | ')} | Email: {schoolInfo.emails[0]} | Web: {schoolInfo.website}
              </p>
              <p className="text-[10px] text-blue-900 font-bold tracking-widest uppercase mt-0.5">
                {schoolInfo.affiliation}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-2 border-t border-slate-300 flex items-center justify-between text-xs font-bold text-blue-950">
            <span>OFFICIAL PROGRESS REPORT & TRANSCRIPT</span>
            <span className="bg-amber-100 text-blue-950 px-3 py-1 rounded-full border border-amber-300 font-black flex items-center gap-1">
              <Medal className="w-3.5 h-3.5 text-amber-600" />
              {termData.termName} (Class Rank #{classRank})
            </span>
            <span>ACADEMIC YEAR 2025 - 2026</span>
          </div>
        </div>

        {/* Student Information Grid */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-300 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Student Name:</span>
            <span className="font-extrabold text-blue-950 text-sm">{student.name}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Reg No / Roll No:</span>
            <span className="font-bold text-slate-900">{student.regNo} (Roll #{student.rollNo})</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Class & Section:</span>
            <span className="font-bold text-slate-900">{student.className} - {student.section}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Class Rank Position:</span>
            <span className="font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              Rank #{classRank} in Class {student.className}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Guardian Name:</span>
            <span className="font-semibold text-slate-900">{student.fatherName || student.motherName || 'Parent / Guardian'}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Blood Group:</span>
            <span className="font-semibold text-slate-900">{student.bloodGroup}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Contact Number:</span>
            <span className="font-semibold text-slate-900">{student.contactPhone}</span>
          </div>
        </div>

        {/* Marks Table */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-950 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-500" />
            <span>Academic Assessment Marks Sheet</span>
          </h3>

          <div className="overflow-x-auto border border-slate-300 rounded-lg">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-blue-950 text-white font-bold border-b border-blue-900">
                  <th className="py-2.5 px-3 border-r border-blue-900">S.No</th>
                  <th className="py-2.5 px-3 border-r border-blue-900">Subject Name</th>
                  <th className="py-2.5 px-3 text-center border-r border-blue-900">Max Marks</th>
                  <th className="py-2.5 px-3 text-center border-r border-blue-900">Marks Obtained</th>
                  <th className="py-2.5 px-3 text-center border-r border-blue-900">Performance Grade</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {termData.subjects.map((sub, index) => {
                  const isPass = sub.marksObtained >= (sub.maxMarks * 0.35);
                  return (
                    <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                      <td className="py-2 px-3 font-semibold text-slate-600 border-r border-slate-200 text-center">{index + 1}</td>
                      <td className="py-2 px-3 font-bold text-blue-950 border-r border-slate-200">{sub.subjectName}</td>
                      <td className="py-2 px-3 text-center font-medium border-r border-slate-200">{sub.maxMarks}</td>
                      <td className="py-2 px-3 text-center font-extrabold text-slate-900 border-r border-slate-200 text-sm">
                        {sub.marksObtained}
                      </td>
                      <td className="py-2 px-3 text-center font-semibold border-r border-slate-200 text-blue-900">
                        {sub.grade}
                      </td>
                      <td className="py-2 px-3 text-center font-bold">
                        {isPass ? (
                          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">PASS</span>
                        ) : (
                          <span className="text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200">FAIL</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 font-extrabold text-slate-900 border-t-2 border-slate-300">
                  <td colSpan={2} className="py-3 px-3 border-r border-slate-300 text-blue-950 uppercase text-xs">
                    GRAND TOTAL & SUMMARY
                  </td>
                  <td className="py-3 px-3 text-center border-r border-slate-300">{totalMaxMarks}</td>
                  <td className="py-3 px-3 text-center border-r border-slate-300 text-base text-blue-950">{totalObtained}</td>
                  <td className="py-3 px-3 text-center border-r border-slate-300 text-sm font-black text-blue-950">
                    {overallPercentage}%
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className={`px-3 py-1 rounded-md text-xs font-extrabold ${
                      resultStatus === 'PASS' 
                        ? 'bg-emerald-600 text-white' 
                        : 'bg-red-600 text-white'
                    }`}>
                      {resultStatus}
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Attendance & Teacher Remarks Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          
          {/* Teacher Remarks Box */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-300 space-y-2">
            <h4 className="font-bold text-blue-950 uppercase text-[11px]">Class Teacher Remarks</h4>
            <p className="italic text-slate-700 leading-relaxed text-xs">
              "{termData.teacherRemarks || 'Consistent effort shown in all academic evaluations.'}"
            </p>
          </div>

        </div>

        {/* Grading Scale Legend */}
        <div className="p-3 bg-slate-100 rounded-lg text-[10px] text-slate-600 border border-slate-200 space-y-1">
          <span className="font-bold text-slate-800 uppercase block">Grading Legend:</span>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <span><strong>A1:</strong> 91-100%</span>
            <span><strong>A2:</strong> 81-90%</span>
            <span><strong>B1:</strong> 71-80%</span>
            <span><strong>B2:</strong> 61-70%</span>
            <span><strong>C1:</strong> 51-60%</span>
            <span><strong>C2:</strong> 40-50%</span>
            <span><strong>D (Pass):</strong> 35-39%</span>
            <span><strong>E:</strong> &lt; 35%</span>
          </div>
        </div>

        {/* Official Signatures & Seal Section */}
        <div className="pt-8 grid grid-cols-4 gap-4 text-center items-end text-xs font-bold text-slate-800">
          
          <div>
            <div className="h-12 border-b border-dashed border-slate-400 flex items-end justify-center pb-1 text-slate-400 font-normal italic">
              [ Parent Signature ]
            </div>
            <span className="block mt-2 font-bold text-slate-900">Parent / Guardian</span>
          </div>

          <div>
            <div className="h-12 border-b border-dashed border-slate-400 flex items-end justify-center pb-1 text-blue-950 text-lg" style={{ fontFamily: '"Brush Script MT", cursive' }}>
              {classTeacherName || "Class Teacher"}
            </div>
            <span className="block mt-2 font-bold text-slate-900">Class Teacher</span>
          </div>

          
          <div>
            <div className="h-12 border-b border-dashed border-slate-400 flex items-end justify-center pb-1 text-blue-950 text-lg">
            </div>
            <span className="block mt-2 font-bold text-slate-900">Coordinator</span>
          </div>
          <div className="relative">
            {/* Principal Stamp Visual */}
            <div className="mx-auto w-24 h-24 border-4 border-blue-900 rounded-full flex flex-col items-center justify-center p-1 text-[9px] text-blue-900 font-bold tracking-tight shadow-xs mb-1 transform -rotate-12 opacity-80 mix-blend-multiply">
              <span className="uppercase text-[8px] tracking-widest text-blue-950 font-black text-center leading-none mb-1">Jothi Vidhyalaya</span>
              <span className="text-xl text-blue-950/80 mb-1">★</span>
              <span className="text-[7px] text-center leading-none">ELAMPILLAI, SALEM</span>
            </div>
            
            <div className="border-b border-slate-900 pt-1 -mt-8 relative z-10 bg-white/50 inline-block px-4">
              <span className="text-blue-950 text-xl" style={{ fontFamily: '"Brush Script MT", cursive' }}>Thirunavukarasu</span>
            </div>
            <span className="block mt-1 font-bold text-blue-950 uppercase text-[11px]">Principal</span>
            
          </div>

        </div>

      </div>
    </div>
  );
};
