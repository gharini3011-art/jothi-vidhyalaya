import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { Circular, ExamScheduleItem } from '../../types';
import { 
  Bell, Calendar, Tag, AlertCircle, FileText, Search, Clock, MapPin, 
  BookOpen, Volume2, VolumeX, Edit3, Trash2, Plus, ShieldCheck, Lock, X, Save
} from 'lucide-react';

export const NoticeBoard: React.FC = () => {
  const { 
    circulars = [], 
    examSchedules = [], 
    addCircular, 
    updateCircular, 
    deleteCircular, 
    addExamSchedule, 
    updateExamSchedule, 
    deleteExamSchedule,
    userRole,
    loginAsTeacher,
    loginAsOwner
  } = useSchool();

  const [activeTab, setActiveTab] = useState<'circulars' | 'schedules'>('circulars');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedClassSchedule, setSelectedClassSchedule] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // Authentication & Edit Modals State
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  // Circular Form Modal State
  const [showCircularModal, setShowCircularModal] = useState<boolean>(false);
  const [editingCircular, setEditingCircular] = useState<Circular | null>(null);
  const [circTitle, setCircTitle] = useState<string>('');
  const [circCategory, setCircCategory] = useState<'Exam' | 'Holiday' | 'Sports' | 'Academic' | 'General'>('General');
  const [circDate, setCircDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [circPublisher, setCircPublisher] = useState<string>('Principal & Exam Head');
  const [circAudience, setCircAudience] = useState<string>('All Students & Parents');
  const [circImportant, setCircImportant] = useState<boolean>(false);
  const [circContent, setCircContent] = useState<string>('');

  // Exam Schedule Form Modal State
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);
  const [editingSchedule, setEditingSchedule] = useState<ExamScheduleItem | null>(null);
  const [schedExamName, setSchedExamName] = useState<string>('Term 3 Annual Examinations 2026');
  const [schedClassName, setSchedClassName] = useState<string>('10th');
  const [schedSubject, setSchedSubject] = useState<string>('');
  const [schedExamDate, setSchedExamDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [schedExamTime, setSchedExamTime] = useState<string>('10:00 AM - 01:15 PM');
  const [schedPortion, setSchedPortion] = useState<string>('');
  const [schedRoomNo, setSchedRoomNo] = useState<string>('Hall A-1');

  const categories = ['All', 'Exam', 'Academic', 'Sports', 'General'];
  const classesList = ['All', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];

  const isFacultyOrAdmin = userRole === 'teacher' || userRole === 'owner';

  const filteredCirculars = (circulars || []).filter((c) => {
    if (!c) return false;
    const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesSearch =
      (c.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.content || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const filteredSchedules = (examSchedules || []).filter((s) => {
    if (!s) return false;
    const matchesClass = selectedClassSchedule === 'All' || s.className === selectedClassSchedule;
    const matchesSearch =
      (s.subject || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.examName || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesClass && matchesSearch;
  });

  const speakNotice = (id: string, text: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-Speech is not supported in this browser.');
      return;
    }

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    }
  };

  // Auth Submit
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    if (loginAsTeacher(pinInput) || loginAsOwner(pinInput)) {
      setShowAuthModal(false);
      setPinInput('');
    } else {
      setPinError('Invalid Faculty PIN. Please check and try again.');
    }
  };

  // Open Circular Modal (Create or Edit)
  const handleOpenCircularModal = (circ?: Circular) => {
    if (circ) {
      setEditingCircular(circ);
      setCircTitle(circ.title);
      setCircCategory(circ.category);
      setCircDate(circ.date);
      setCircPublisher(circ.publisherName || 'Principal & Exam Head');
      setCircAudience(circ.targetAudience || 'All Students & Parents');
      setCircImportant(!!circ.isImportant);
      setCircContent(circ.content);
    } else {
      setEditingCircular(null);
      setCircTitle('');
      setCircCategory('General');
      setCircDate(new Date().toISOString().split('T')[0]);
      setCircPublisher('Principal & Exam Head');
      setCircAudience('All Students & Parents');
      setCircImportant(false);
      setCircContent('');
    }
    setShowCircularModal(true);
  };

  const handleSaveCircular = (e: React.FormEvent) => {
    e.preventDefault();
    if (!circTitle.trim() || !circContent.trim()) return;

    if (editingCircular) {
      updateCircular(editingCircular.id, {
        title: circTitle.trim(),
        category: circCategory,
        date: circDate,
        publisherName: circPublisher.trim(),
        targetAudience: circAudience.trim(),
        isImportant: circImportant,
        content: circContent.trim()
      });
    } else {
      addCircular({
        title: circTitle.trim(),
        category: circCategory,
        date: circDate,
        publisherName: circPublisher.trim(),
        targetAudience: circAudience.trim(),
        isImportant: circImportant,
        content: circContent.trim()
      });
    }

    setShowCircularModal(false);
  };

  // Open Exam Schedule Modal (Create or Edit)
  const handleOpenScheduleModal = (sched?: ExamScheduleItem) => {
    if (sched) {
      setEditingSchedule(sched);
      setSchedExamName(sched.examName);
      setSchedClassName(sched.className);
      setSchedSubject(sched.subject);
      setSchedExamDate(sched.examDate);
      setSchedExamTime(sched.examTime);
      setSchedPortion(sched.portionDetails || '');
      setSchedRoomNo(sched.roomNo || 'Hall A-1');
    } else {
      setEditingSchedule(null);
      setSchedExamName('Term 3 Annual Examinations 2026');
      setSchedClassName('10th');
      setSchedSubject('');
      setSchedExamDate(new Date().toISOString().split('T')[0]);
      setSchedExamTime('10:00 AM - 01:15 PM');
      setSchedPortion('');
      setSchedRoomNo('Hall A-1');
    }
    setShowScheduleModal(true);
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedSubject.trim()) return;

    if (editingSchedule) {
      updateExamSchedule(editingSchedule.id, {
        examName: schedExamName.trim(),
        className: schedClassName,
        subject: schedSubject.trim(),
        examDate: schedExamDate,
        examTime: schedExamTime,
        portionDetails: schedPortion.trim(),
        roomNo: schedRoomNo.trim()
      });
    } else {
      addExamSchedule({
        examName: schedExamName.trim(),
        className: schedClassName,
        subject: schedSubject.trim(),
        examDate: schedExamDate,
        examTime: schedExamTime,
        portionDetails: schedPortion.trim(),
        roomNo: schedRoomNo.trim(),
        createdBy: 'School Administration & Faculty'
      });
    }

    setShowScheduleModal(false);
  };

  return (
    <section className="py-12 bg-slate-50 text-slate-800" aria-label="School Notice Board">
      <div className="max-w-7xl mx-auto px-4 space-y-8">
        
        {/* Notice Board Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-900 font-bold text-xs mb-2">
              <Bell className="w-3.5 h-3.5 text-blue-900" />
              <span>Official School Announcements</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-blue-950">Notice Board & Exam Schedules</h2>
            <p className="text-xs text-slate-500 mt-1">Official circulars, exam dates, portion syllabi, and academic timetables.</p>
          </div>

          {/* Action Bar & Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {isFacultyOrAdmin ? (
              <div className="flex items-center gap-2 bg-blue-900 text-white p-1.5 px-3 rounded-xl shadow-xs">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="text-xs font-bold">Faculty Edit Mode</span>
                <button
                  onClick={() => handleOpenCircularModal()}
                  className="bg-amber-400 hover:bg-amber-500 text-blue-950 font-black px-2.5 py-1 rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer ml-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Notice</span>
                </button>
                <button
                  onClick={() => handleOpenScheduleModal()}
                  className="bg-amber-400 hover:bg-amber-500 text-blue-950 font-black px-2.5 py-1 rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Exam</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="bg-slate-900 hover:bg-blue-950 text-white font-extrabold px-3.5 py-2 rounded-xl text-xs shadow-xs transition-all flex items-center gap-2 cursor-pointer border border-slate-700"
              >
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>Teacher / Admin Edit Access</span>
              </button>
            )}

            {/* Search bar */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search circulars or timetables..."
                aria-label="Search circulars or exam timetables"
                className="w-full pl-9 pr-4 py-2 bg-white rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-900 focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        {/* View Switcher Tabs: Circulars vs Exam Schedules */}
        <div className="flex bg-white p-1 rounded-xl border border-slate-200 max-w-md shadow-xs">
          <button
            onClick={() => setActiveTab('circulars')}
            className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'circulars'
                ? 'bg-blue-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            aria-pressed={activeTab === 'circulars'}
          >
            <Bell className="w-3.5 h-3.5 text-amber-400" />
            <span>School Circulars ({circulars.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('schedules')}
            className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'schedules'
                ? 'bg-blue-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            aria-pressed={activeTab === 'schedules'}
          >
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            <span>Exam Timetables ({examSchedules.length})</span>
          </button>
        </div>

        {activeTab === 'circulars' ? (
          <>
            {/* Category Filter Pills & Add Notice Button */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Notice categories">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-blue-900 text-white shadow-sm'
                        : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                    }`}
                    aria-selected={selectedCategory === cat}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {isFacultyOrAdmin && (
                <button
                  onClick={() => handleOpenCircularModal()}
                  className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold px-3.5 py-1.5 rounded-xl text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-blue-950" />
                  <span>Publish New Circular</span>
                </button>
              )}
            </div>

            {/* Notice List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredCirculars.length > 0 ? (
                filteredCirculars.map((circ) => (
                  <article
                    key={circ.id}
                    className={`bg-white rounded-2xl p-6 border shadow-sm transition-all space-y-3 relative ${
                      circ.isImportant
                        ? 'border-amber-400/80 bg-gradient-to-br from-amber-50/40 to-white'
                        : 'border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                        <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-bold flex items-center gap-1">
                          <Tag className="w-3 h-3 text-blue-900" />
                          {circ.category}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {circ.date}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => speakNotice(circ.id, `${circ.title}. ${circ.content}`)}
                          className={`p-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                            speakingId === circ.id
                              ? 'bg-red-500 text-white animate-pulse'
                              : 'bg-blue-50 text-blue-900 hover:bg-blue-100 border border-blue-200'
                          }`}
                          aria-label={speakingId === circ.id ? "Stop reading announcement" : "Listen to announcement audio"}
                          title="Listen to Announcement"
                        >
                          {speakingId === circ.id ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          <span className="text-[10px] hidden sm:inline">{speakingId === circ.id ? "Stop" : "Listen"}</span>
                        </button>

                        {circ.isImportant && (
                          <span className="bg-amber-500 text-blue-950 font-extrabold text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            IMPORTANT
                          </span>
                        )}

                        {/* Faculty Edit & Delete Controls */}
                        {isFacultyOrAdmin && (
                          <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
                            <button
                              onClick={() => handleOpenCircularModal(circ)}
                              className="p-1.5 bg-blue-50 text-blue-900 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                              title="Edit Circular"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteCircular(circ.id)}
                              className="p-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                              title="Delete Circular"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-blue-950 pr-4">{circ.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{circ.content}</p>

                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between text-[11px] font-semibold text-slate-500 gap-2">
                      <span className="flex items-center gap-1 text-slate-600">
                        <FileText className="w-3.5 h-3.5 text-blue-900" />
                        <span>Publisher: <strong>{circ.publisherName || "Principal & Admin Office"}</strong></span>
                      </span>

                      <span className="bg-blue-50 text-blue-900 px-2 py-0.5 rounded font-bold">
                        Target: {circ.targetAudience || "All Classes"}
                      </span>
                    </div>
                  </article>
                ))
              ) : (
                <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500 text-xs space-y-3">
                  <Bell className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="font-semibold text-slate-700">No official circulars published currently.</p>
                  {isFacultyOrAdmin ? (
                    <button
                      onClick={() => handleOpenCircularModal()}
                      className="bg-blue-900 hover:bg-blue-950 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-amber-400" />
                      <span>Publish First Circular</span>
                    </button>
                  ) : (
                    <p className="text-slate-400 text-[11px]">Teachers and administrators can log in above to publish circulars.</p>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Class Filter Pills & Add Schedule Button */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-600">Filter Class Schedule:</span>
                {classesList.map((cls) => (
                  <button
                    key={cls}
                    onClick={() => setSelectedClassSchedule(cls)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      selectedClassSchedule === cls
                        ? 'bg-blue-900 text-white shadow-sm'
                        : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                    }`}
                  >
                    {cls}
                  </button>
                ))}
              </div>

              {isFacultyOrAdmin && (
                <button
                  onClick={() => handleOpenScheduleModal()}
                  className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold px-3.5 py-1.5 rounded-xl text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-blue-950" />
                  <span>Schedule New Exam</span>
                </button>
              )}
            </div>

            {/* Exam Schedules Table / Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSchedules.length > 0 ? (
                filteredSchedules.map((sched) => (
                  <div key={sched.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3 relative hover:border-amber-400 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="bg-amber-100 text-blue-950 font-extrabold px-2.5 py-0.5 rounded text-[11px] border border-amber-300">
                        Class {sched.className}
                      </span>
                      
                      <div className="flex items-center gap-2">
                        {sched.roomNo && (
                          <span className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-amber-500" />
                            {sched.roomNo}
                          </span>
                        )}

                        {/* Faculty Edit & Delete Controls */}
                        {isFacultyOrAdmin && (
                          <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
                            <button
                              onClick={() => handleOpenScheduleModal(sched)}
                              className="p-1 bg-blue-50 text-blue-900 hover:bg-blue-100 rounded transition-colors cursor-pointer"
                              title="Edit Exam Schedule"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteExamSchedule(sched.id)}
                              className="p-1 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded transition-colors cursor-pointer"
                              title="Delete Exam Schedule"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] text-blue-900 font-bold uppercase block">{sched.examName}</span>
                      <h3 className="text-base font-extrabold text-blue-950 mt-0.5">{sched.subject}</h3>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 text-xs">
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
                      <div className="text-[11px] text-slate-600 border-t border-slate-100 pt-2 flex items-start gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-sky-600 flex-shrink-0 mt-0.5" />
                        <span><strong>Portion:</strong> {sched.portionDetails}</span>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500 text-xs space-y-3">
                  <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="font-semibold text-slate-700">No exam timetables scheduled currently.</p>
                  {isFacultyOrAdmin ? (
                    <button
                      onClick={() => handleOpenScheduleModal()}
                      className="bg-blue-900 hover:bg-blue-950 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-amber-400" />
                      <span>Schedule First Exam Timetable</span>
                    </button>
                  ) : (
                    <p className="text-slate-400 text-[11px]">Teachers and administrators can log in above to post exam schedules.</p>
                  )}
                </div>
              )}
            </div>
          </>
        )}

      </div>

      {/* MODAL 1: TEACHER & ADMIN AUTHENTICATION PIN */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl border border-slate-200 relative">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-900 mx-auto mb-2">
                <Lock className="w-6 h-6 text-blue-900" />
              </div>
              <h3 className="text-lg font-black text-blue-950">Faculty & Admin Authentication</h3>
              <p className="text-xs text-slate-500">Enter your Faculty PIN to enable Notice Board & Schedule editing controls.</p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Enter Faculty Security PIN</label>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter faculty PIN..."
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-300 text-sm text-center font-mono focus:ring-2 focus:ring-blue-900"
                  autoFocus
                  required
                />
                {pinError && <p className="text-[11px] text-rose-600 font-bold mt-1.5 text-center">{pinError}</p>}
              </div>

              <button
                type="submit"
                className="w-full bg-blue-900 hover:bg-blue-950 text-white font-extrabold py-2.5 rounded-xl text-xs shadow-md transition-all cursor-pointer"
              >
                Unlock Faculty Edit Mode
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD / EDIT CIRCULAR */}
      {showCircularModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowCircularModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <Bell className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-extrabold text-blue-950">
                {editingCircular ? 'Edit School Circular' : 'Publish New School Circular'}
              </h3>
            </div>

            <form onSubmit={handleSaveCircular} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Circular Title *</label>
                <input
                  type="text"
                  value={circTitle}
                  onChange={(e) => setCircTitle(e.target.value)}
                  placeholder="e.g. Science Fair & Annual Sports Day Announcement"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-900"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={circCategory}
                    onChange={(e) => setCircCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="General">General Notice</option>
                    <option value="Exam">Exam Announcement</option>
                    <option value="Academic">Academic / PTA</option>
                    <option value="Sports">Sports Event</option>
                    <option value="Holiday">School Holiday</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Publish Date</label>
                  <input
                    type="date"
                    value={circDate}
                    onChange={(e) => setCircDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Publisher Name</label>
                  <input
                    type="text"
                    value={circPublisher}
                    onChange={(e) => setCircPublisher(e.target.value)}
                    placeholder="e.g. Principal & Exam Office"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Audience</label>
                  <input
                    type="text"
                    value={circAudience}
                    onChange={(e) => setCircAudience(e.target.value)}
                    placeholder="e.g. Class 10th & 12th / All Students"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Notice Content Details *</label>
                <textarea
                  value={circContent}
                  onChange={(e) => setCircContent(e.target.value)}
                  rows={5}
                  placeholder="Write notice description..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  required
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="circImportantCheck"
                  checked={circImportant}
                  onChange={(e) => setCircImportant(e.target.checked)}
                  className="rounded text-blue-900"
                />
                <label htmlFor="circImportantCheck" className="font-bold text-slate-700 cursor-pointer">
                  Mark as High Priority / Important Notice
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowCircularModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-extrabold flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Save className="w-4 h-4 text-amber-400" />
                  <span>{editingCircular ? 'Update Circular' : 'Publish Circular'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD / EDIT EXAM SCHEDULE */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowScheduleModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <Calendar className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-extrabold text-blue-950">
                {editingSchedule ? 'Edit Exam Timetable Entry' : 'Add New Exam Schedule'}
              </h3>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Examination Name *</label>
                <input
                  type="text"
                  value={schedExamName}
                  onChange={(e) => setSchedExamName(e.target.value)}
                  placeholder="e.g. Term 3 Annual Examinations 2026"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-900"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Class</label>
                  <select
                    value={schedClassName}
                    onChange={(e) => setSchedClassName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'].map((c) => (
                      <option key={c} value={c}>Class {c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Subject Name *</label>
                  <input
                    type="text"
                    value={schedSubject}
                    onChange={(e) => setSchedSubject(e.target.value)}
                    placeholder="e.g. Mathematics / Tamil"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Exam Date</label>
                  <input
                    type="date"
                    value={schedExamDate}
                    onChange={(e) => setSchedExamDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Exam Timing</label>
                  <input
                    type="text"
                    value={schedExamTime}
                    onChange={(e) => setSchedExamTime(e.target.value)}
                    placeholder="e.g. 10:00 AM - 01:15 PM"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Exam Room / Hall No</label>
                <input
                  type="text"
                  value={schedRoomNo}
                  onChange={(e) => setSchedRoomNo(e.target.value)}
                  placeholder="e.g. Hall A-1 / Science Lab 2"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Portions / Syllabus Covered</label>
                <textarea
                  value={schedPortion}
                  onChange={(e) => setSchedPortion(e.target.value)}
                  rows={3}
                  placeholder="e.g. Chapters 1 to 5, Algebra & Trigonometry"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-extrabold flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Save className="w-4 h-4 text-amber-400" />
                  <span>{editingSchedule ? 'Update Schedule' : 'Save Exam Timetable'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </section>
  );
};
