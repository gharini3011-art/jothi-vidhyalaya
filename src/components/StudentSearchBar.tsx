import React, { useState, useRef, useEffect } from 'react';
import { Search, X, FileText, UserCheck, User, GraduationCap, ChevronRight, Filter } from 'lucide-react';
import { Student } from '../types';

interface StudentSearchBarProps {
  students: Student[];
  onSelectStudentForReport?: (student: Student) => void;
  onSelectStudentForDirectory?: (student: Student) => void;
  placeholder?: string;
}

export const StudentSearchBar: React.FC<StudentSearchBarProps> = ({
  students,
  onSelectStudentForReport,
  onSelectStudentForDirectory,
  placeholder = 'Search by Student Name, Roll No, Reg No, or Father Name...',
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const cleanQuery = query.trim().toLowerCase();

  const matchingStudents = cleanQuery
    ? (students || []).filter((s) => {
        if (!s) return false;
        const nameMatch = (s.name || '').toLowerCase().includes(cleanQuery);
        const rollMatch = (s.rollNo || '').toLowerCase().includes(cleanQuery);
        const regMatch = (s.regNo || '').toLowerCase().includes(cleanQuery);
        const fatherMatch = (s.fatherName || '').toLowerCase().includes(cleanQuery);
        const phoneMatch = (s.contactPhone || '').toLowerCase().includes(cleanQuery);
        const classMatch = `class ${s.className || ''}`.toLowerCase().includes(cleanQuery) || `${s.className || ''}-${s.section || ''}`.toLowerCase().includes(cleanQuery);
        return nameMatch || rollMatch || regMatch || fatherMatch || phoneMatch || classMatch;
      }).slice(0, 8)
    : [];

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl">
      <div className="relative flex items-center">
        <Search className="w-4 h-4 absolute left-3.5 text-amber-400 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-100 placeholder-slate-500 shadow-inner focus:outline-none font-medium transition"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            className="absolute right-3 p-1 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Live Search Popup Dropdown */}
      {isOpen && cleanQuery && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 max-h-96 overflow-y-auto divide-y divide-slate-800 text-slate-200 animate-fade-in">
          <div className="p-2 bg-slate-950 text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center justify-between">
            <span>Found {matchingStudents.length} Matching Student(s)</span>
            <span>Search Key: "{query}"</span>
          </div>

          {matchingStudents.length > 0 ? (
            matchingStudents.map((s) => (
              <div
                key={s.id}
                className="p-3 hover:bg-slate-800/80 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={s.photoUrl}
                    alt={s.name}
                    className="w-9 h-9 rounded-full object-cover border border-amber-400/40 flex-shrink-0"
                  />
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      {s.name}
                      <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] px-1.5 py-0.2 rounded font-mono">
                        Class {s.className}-{s.section}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-2 mt-0.5">
                      <span>Roll: <strong className="text-slate-200 font-mono">{s.rollNo}</strong></span>
                      <span>•</span>
                      <span>Reg No: <strong className="text-slate-300 font-mono">{s.regNo}</strong></span>
                      <span>•</span>
                      <span>Father: <strong className="text-slate-300">{s.fatherName}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Direct Action Buttons */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {onSelectStudentForReport && (
                    <button
                      onClick={() => {
                        onSelectStudentForReport(s);
                        setIsOpen(false);
                      }}
                      className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded text-[11px] font-bold transition flex items-center gap-1 cursor-pointer"
                      title="View Report Card"
                    >
                      <FileText className="w-3 h-3" /> Report Card
                    </button>
                  )}

                  {onSelectStudentForDirectory && (
                    <button
                      onClick={() => {
                        onSelectStudentForDirectory(s);
                        setIsOpen(false);
                      }}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-semibold transition flex items-center gap-1 cursor-pointer"
                      title="View Profile in Directory"
                    >
                      <User className="w-3 h-3 text-sky-400" /> Directory
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-xs text-slate-400">
              No student found matching "<span className="text-amber-400 font-semibold">{query}</span>" in Jothi Vidhyalaya records.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
