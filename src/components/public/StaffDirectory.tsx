import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { 
  Users, Search, Mail, Phone, BookOpen, GraduationCap, 
  ShieldCheck, Award, Building2, UserPlus, Sparkles, Filter, CheckCircle2 
} from 'lucide-react';

export const StaffDirectory: React.FC = () => {
  const { teachers = [], setActiveTab, userRole } = useSchool();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All');

  const departments = [
    'All',
    'Mathematics',
    'Sciences',
    'Languages',
    'Computer Science',
    'Social Studies',
    'Primary & KG',
    'Sports & PE'
  ];

  const filteredTeachers = (teachers || []).filter((teacher) => {
    if (!teacher) return false;
    const matchesSearch = 
      (teacher.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (teacher.designation && teacher.designation.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (teacher.department && teacher.department.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (teacher.assignedSubjects && teacher.assignedSubjects.some((s) => (s || '').toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesDept = 
      selectedDepartment === 'All' || 
      (teacher.department && teacher.department.toLowerCase() === selectedDepartment.toLowerCase()) ||
      (selectedDepartment === 'Mathematics' && teacher.assignedSubjects?.some((s) => (s || '').toLowerCase().includes('math'))) ||
      (selectedDepartment === 'Sciences' && teacher.assignedSubjects?.some((s) => (s || '').toLowerCase().includes('physic') || (s || '').toLowerCase().includes('chem') || (s || '').toLowerCase().includes('scien') || (s || '').toLowerCase().includes('biol'))) ||
      (selectedDepartment === 'Languages' && teacher.assignedSubjects?.some((s) => (s || '').toLowerCase().includes('tamil') || (s || '').toLowerCase().includes('english'))) ||
      (selectedDepartment === 'Computer Science' && teacher.assignedSubjects?.some((s) => (s || '').toLowerCase().includes('computer') || (s || '').toLowerCase().includes('tech') || (s || '').toLowerCase().includes('it')));

    return matchesSearch && matchesDept;
  });

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Banner / Header */}
        <div className="bg-gradient-to-r from-blue-950 via-indigo-900 to-blue-900 rounded-3xl p-8 sm:p-10 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative z-10 max-w-3xl space-y-4">


            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Faculty & Staff Directory
            </h1>

            <p className="text-sm sm:text-base text-blue-100 font-medium leading-relaxed">
              Meet our distinguished team of dedicated educators, subject specialists, and academic leaders at Jothi Vidhyalaya Matric Higher Secondary School.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-blue-200">
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-amber-400" />
                <span>{teachers.length} Qualified Faculty Members</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-amber-400" />
                <span>Elampillai, Salem Campus</span>
              </span>
              <span className="flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-amber-400" />
                <span>State Board & Matric Curriculum</span>
              </span>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-blue-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-blue-200">
              Need to access mark entries, exam schedules, or publish circulars? Teachers can log in below.
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => setActiveTab('teacher-dashboard')}
                className="bg-amber-500 hover:bg-amber-400 text-blue-950 font-black px-5 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Teacher & Staff Login</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search staff by name, subject (e.g. Maths, Tamil), or designation..."
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-900 focus:border-blue-900 bg-slate-50"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 bg-slate-200 px-2 py-1 rounded-md"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Total Results Count */}
            <div className="text-xs font-extrabold text-blue-950 bg-blue-50 px-4 py-3 rounded-xl border border-blue-100 shrink-0 flex items-center gap-2">
              <Filter className="w-4 h-4 text-blue-900" />
              <span>Showing {filteredTeachers.length} of {teachers.length} Teachers</span>
            </div>
          </div>

          {/* Department Tabs */}
          <div className="pt-2 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-extrabold text-slate-500 shrink-0 mr-1">Department:</span>
            {departments.map((dept) => {
              const isActive = selectedDepartment === dept;
              return (
                <button
                  key={dept}
                  onClick={() => setSelectedDepartment(dept)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-blue-950 text-amber-300 shadow-sm border border-blue-900'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>
        </div>

        {/* Faculty Grid */}
        {filteredTeachers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeachers.map((teacher) => (
              <div 
                key={teacher.id} 
                className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-blue-300 transition-all p-6 flex flex-col justify-between space-y-4 group relative"
              >
                {/* Admin Verified Top Pill */}
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-50 text-purple-900 border border-purple-200">
                    {teacher.department || 'Academic Faculty'}
                  </span>
                  
                  <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200" title="Verified by School Admin">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Verified</span>
                  </span>
                </div>

                {/* Avatar & Name Info */}
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-900 to-indigo-950 text-amber-300 font-black text-lg flex items-center justify-center shadow-md group-hover:scale-105 transition-transform shrink-0">
                    {teacher.name.replace(/(Mrs\.|Mr\.|Ms\.|Dr\.)/g, '').trim().charAt(0) || 'T'}
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <h3 className="text-base font-black text-blue-950 group-hover:text-blue-700 transition-colors truncate">
                      {teacher.name}
                    </h3>
                    <p className="text-xs font-semibold text-slate-600 line-clamp-2 leading-snug">
                      {teacher.designation || 'Faculty Member'}
                    </p>
                  </div>
                </div>

                {/* Details Box */}
                <div className="bg-slate-50 rounded-xl p-3.5 text-xs space-y-2 border border-slate-200/80">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 font-medium">Category Role:</span>
                    <span className="font-extrabold text-blue-950 bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                      {teacher.roleType === 'Class Teacher' && `🏫 Class Teacher (${teacher.assignedClass})`}
                      {teacher.roleType === 'Subject Teacher' && `📚 Subject Specialist`}
                      {teacher.roleType === 'Both Class and Subject Teacher' && `🌟 Class & Subject Teacher`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 font-medium">Assigned Class:</span>
                    <span className="font-bold text-slate-800">Class {teacher.assignedClass || 'General'}</span>
                  </div>

                  {/* Specializations Pills */}
                  <div className="pt-1 border-t border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Subject Specializations:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {teacher.assignedSubjects && teacher.assignedSubjects.length > 0 ? (
                        teacher.assignedSubjects.map((sub, idx) => (
                          <span 
                            key={idx} 
                            className="bg-blue-100/80 text-blue-950 font-extrabold text-[11px] px-2 py-0.5 rounded-md border border-blue-200"
                          >
                            {sub}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-500 italic text-[11px]">General Education</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <a 
                      href={`mailto:${teacher.email}`}
                      className="flex items-center gap-1.5 text-blue-900 hover:text-blue-700 font-bold truncate max-w-[160px]"
                      title={teacher.email}
                    >
                      <Mail className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="truncate">{teacher.email}</span>
                    </a>

                    <a 
                      href={`tel:${teacher.originalPhone || teacher.phone}`}
                      className="flex items-center gap-1.5 text-emerald-800 hover:text-emerald-600 font-extrabold bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition-colors shrink-0"
                      title={`Call: ${teacher.originalPhone || teacher.phone}`}
                    >
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{teacher.originalPhone || teacher.phone}</span>
                    </a>
                  </div>
                </div>

              </div>
            ))}
          </div>
        ) : (
          /* Empty Search Results / No Teachers State */
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs space-y-4 max-w-xl mx-auto">
            <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Users className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-black text-blue-950">
              {teachers.length === 0 ? 'No Teachers in Directory Yet' : 'No Faculty Members Found'}
            </h3>
            <p className="text-xs text-slate-500">
              {teachers.length === 0
                ? 'When a teacher is added by the school administration, their profile will appear here in the Staff Directory automatically.'
                : `No staff entries matched your search query "${searchQuery}" or department filter "${selectedDepartment}".`}
            </p>
            {teachers.length > 0 ? (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDepartment('All');
                }}
                className="px-4 py-2 bg-blue-900 hover:bg-blue-950 text-white font-bold rounded-xl text-xs cursor-pointer"
              >
                Reset Search Filters
              </button>
            ) : (
              <button
                onClick={() => setActiveTab('teacher-dashboard')}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-blue-950 font-extrabold rounded-xl text-xs cursor-pointer"
              >
                Go to Teacher & Admin Portal to Add Teacher
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
