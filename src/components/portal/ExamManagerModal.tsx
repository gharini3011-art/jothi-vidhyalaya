import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { 
  Calendar, Plus, Edit3, Trash2, CheckCircle2, Save, X, BookOpen, Layers, Sparkles, Copy
} from 'lucide-react';

interface ExamManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExamManagerModal: React.FC<ExamManagerModalProps> = ({
  isOpen,
  onClose
}) => {
  const { 
    customExamNames, 
    addCustomExamName, 
    updateCustomExamName, 
    deleteCustomExamName,
    examSchedules,
    addExamSchedule,
    updateExamSchedule,
    deleteExamSchedule,
    schoolClassesOnly
  } = useSchool();

  const [activeTab, setActiveTab] = useState<'names' | 'schedule'>('names');

  // Add Custom Exam State
  const [newExamName, setNewExamName] = useState<string>('');
  const [sourceTerm, setSourceTerm] = useState<'term1' | 'term2' | 'term3'>('term3');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Edit Exam Name State
  const [editingExamName, setEditingExamName] = useState<string | null>(null);
  const [editExamNameVal, setEditExamNameVal] = useState<string>('');

  // Add Schedule State
  const [schedExamName, setSchedExamName] = useState<string>(customExamNames[0] || 'Term 3 Annual Examinations 2026');
  const [schedClass, setSchedClass] = useState<string>('All Classes');
  const [schedSubject, setSchedSubject] = useState<string>('');
  const [schedDate, setSchedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [schedTime, setSchedTime] = useState<string>('09:30 AM - 12:30 PM');
  const [schedPortion, setSchedPortion] = useState<string>('Full Syllabus / All Units');
  const [schedRoom, setSchedRoom] = useState<string>('Main Examination Hall');

  if (!isOpen) return null;

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExamName.trim()) return;

    const name = newExamName.trim();
    addCustomExamName(name, sourceTerm);

    setStatusMessage(`✓ Exam "${name}" added! All student marks & details were auto-copied from ${sourceTerm.toUpperCase()}.`);
    setNewExamName('');
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleSaveEditExamName = (oldName: string) => {
    if (!editExamNameVal.trim() || editExamNameVal.trim() === oldName) {
      setEditingExamName(null);
      return;
    }
    const newName = editExamNameVal.trim();
    updateCustomExamName(oldName, newName);
    setEditingExamName(null);
    setStatusMessage(`✓ Renamed exam from "${oldName}" to "${newName}" across all student records and schedules!`);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleDeleteExamName = (name: string) => {
    deleteCustomExamName(name);
    setStatusMessage(`✓ Removed exam "${name}".`);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedExamName || !schedSubject) return;

    addExamSchedule({
      examName: schedExamName,
      className: schedClass,
      subject: schedSubject,
      examDate: schedDate,
      examTime: schedTime,
      portionDetails: schedPortion,
      roomNo: schedRoom,
      createdBy: 'Class Teacher'
    });

    setStatusMessage(`✓ Exam schedule item added for ${schedSubject} (${schedClass})! All student marks & details were copied to this exam.`);
    setSchedSubject('');
    setTimeout(() => setStatusMessage(null), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl border border-slate-200 relative animate-in fade-in zoom-in-95 my-8 overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-950 via-indigo-900 to-blue-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-blue-200 hover:text-white p-1 rounded-lg cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-amber-400 text-blue-950 flex items-center justify-center shadow-md shrink-0 font-black">
              <Calendar className="w-7 h-7" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-800/80 text-blue-100 text-[10px] font-black border border-blue-600/50 mb-1">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Teacher Exam & Mark Sheet Portal</span>
              </div>
              <h2 className="text-xl font-black tracking-tight">Exam Name & Schedule Management</h2>
            </div>
          </div>
          <p className="text-xs text-blue-100 max-w-xl">
            Create custom exam names, edit existing names, and manage examination schedules. When new exams are added, student details and marks are automatically copied & pasted to the new exam!
          </p>

          {/* Sub Navigation Tabs */}
          <div className="flex bg-blue-950/80 p-1 rounded-xl mt-4 border border-blue-700/60 max-w-xs">
            <button
              onClick={() => setActiveTab('names')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'names' ? 'bg-amber-400 text-blue-950 shadow-xs' : 'text-blue-200 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Exam Names ({customExamNames.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('schedule')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'schedule' ? 'bg-amber-400 text-blue-950 shadow-xs' : 'text-blue-200 hover:text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Timetable ({examSchedules.length})</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          
          {/* Status Alert Toast */}
          {statusMessage && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-950 border border-emerald-300 text-xs font-extrabold flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* TAB 1: EXAM NAMES & COPY MARKS */}
          {activeTab === 'names' && (
            <div className="space-y-5">
              
              {/* Form: Add New Custom Exam Name */}
              <form onSubmit={handleAddExam} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold text-blue-950 uppercase tracking-wider flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-amber-500" />
                    <span>Create New Exam & Auto-Copy Marks</span>
                  </h3>
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <Copy className="w-3 h-3" />
                    <span>Auto Copy-Paste Student Marks</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">New Exam Name *</label>
                    <input
                      type="text"
                      value={newExamName}
                      onChange={(e) => setNewExamName(e.target.value)}
                      placeholder="e.g., Mid-Term Slip Test, SSLC Revision Exam 2, Unit Test 4"
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-bold text-blue-950 focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Copy Marks From *</label>
                    <select
                      value={sourceTerm}
                      onChange={(e) => setSourceTerm(e.target.value as any)}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="term3">Term 3 (Annual Exam)</option>
                      <option value="term2">Term 2 (Half-Yearly)</option>
                      <option value="term1">Term 1 (Quarterly)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="bg-blue-900 hover:bg-blue-950 text-white font-black px-5 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-amber-300" />
                    <span>Create Exam & Copy Student Marks</span>
                  </button>
                </div>
              </form>

              {/* List of Existing Custom & Standard Exam Names */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">All Active Examination Names</h4>
                  <span className="text-xs font-semibold text-slate-500">{customExamNames.length} Examinations Configured</span>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {customExamNames.map((examName) => (
                    <div
                      key={examName}
                      className="bg-white p-3 rounded-2xl border border-slate-200 hover:border-slate-300 transition-all flex items-center justify-between gap-3 shadow-2xs"
                    >
                      {editingExamName === examName ? (
                        <div className="flex items-center gap-2 flex-1">
                          <input
                            type="text"
                            value={editExamNameVal}
                            onChange={(e) => setEditExamNameVal(e.target.value)}
                            className="flex-1 px-3 py-1.5 rounded-xl border border-amber-400 bg-amber-50 text-xs font-bold text-blue-950"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSaveEditExamName(examName)}
                            className="bg-emerald-600 text-white p-1.5 rounded-lg text-xs font-bold cursor-pointer hover:bg-emerald-700"
                            title="Save Renamed Exam"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingExamName(null)}
                            className="bg-slate-200 text-slate-700 p-1.5 rounded-lg text-xs font-bold cursor-pointer hover:bg-slate-300"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-900 font-bold flex items-center justify-center shrink-0 text-xs">
                              <BookOpen className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="text-xs font-black text-blue-950 block">{examName}</span>
                              <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>Student Marks & Details Synced</span>
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingExamName(examName);
                                setEditExamNameVal(examName);
                              }}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-2.5 py-1.5 rounded-xl text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                              title="Edit Exam Name"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-blue-900" />
                              <span>Edit Name</span>
                            </button>

                            <button
                              onClick={() => handleDeleteExamName(examName)}
                              className="bg-red-50 hover:bg-red-100 text-red-700 font-bold p-1.5 rounded-xl cursor-pointer transition-colors"
                              title="Delete Exam Name"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: EXAM TIMETABLE SCHEDULE */}
          {activeTab === 'schedule' && (
            <div className="space-y-5">
              
              {/* Form: Add Schedule */}
              <form onSubmit={handleAddSchedule} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <h3 className="font-extrabold text-blue-950 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-amber-500" />
                  <span>Schedule Subject Exam Timetable</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Select Examination *</label>
                    <select
                      value={schedExamName}
                      onChange={(e) => setSchedExamName(e.target.value)}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 font-bold text-blue-950"
                    >
                      {customExamNames.map((ename) => (
                        <option key={ename} value={ename}>{ename}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Target Class *</label>
                    <select
                      value={schedClass}
                      onChange={(e) => setSchedClass(e.target.value)}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 font-bold"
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
                      value={schedSubject}
                      onChange={(e) => setSchedSubject(e.target.value)}
                      placeholder="e.g. Mathematics"
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 font-bold"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Exam Date *</label>
                    <input
                      type="date"
                      value={schedDate}
                      onChange={(e) => setSchedDate(e.target.value)}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 font-bold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Timing *</label>
                    <input
                      type="text"
                      value={schedTime}
                      onChange={(e) => setSchedTime(e.target.value)}
                      placeholder="09:30 AM - 12:30 PM"
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Hall / Room No</label>
                    <input
                      type="text"
                      value={schedRoom}
                      onChange={(e) => setSchedRoom(e.target.value)}
                      placeholder="Hall A"
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 font-bold"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-black px-5 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add to Exam Timetable</span>
                  </button>
                </div>
              </form>

              {/* Schedule Items List */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Scheduled Exam Timetable ({examSchedules.length})</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {examSchedules.map((item) => (
                    <div
                      key={item.id}
                      className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-center justify-between text-xs gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-blue-950 text-xs">{item.subject}</span>
                          <span className="bg-blue-100 text-blue-900 text-[10px] font-extrabold px-2 py-0.5 rounded-md">{item.className}</span>
                          <span className="bg-amber-100 text-amber-900 text-[10px] font-extrabold px-2 py-0.5 rounded-md">{item.examName}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Date: <span className="font-bold text-slate-800">{item.examDate}</span> | Time: <span className="font-bold text-slate-800">{item.examTime}</span> | Hall: {item.roomNo || 'Main Hall'}
                        </p>
                      </div>

                      <button
                        onClick={() => deleteExamSchedule(item.id)}
                        className="text-red-500 hover:text-red-700 p-1.5 rounded-lg font-bold cursor-pointer"
                        title="Delete Schedule Item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
