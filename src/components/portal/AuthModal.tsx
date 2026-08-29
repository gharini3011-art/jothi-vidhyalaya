import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { SchoolLogo } from '../SchoolLogo';
import { X, Lock, ArrowRight } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  initialRole?: 'parent';
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { loginAsParent } = useSchool();

  // Parent form state
  const [regNo, setRegNo] = useState('');
  const [dob, setDob] = useState('');
  const [parentError, setParentError] = useState('');

  if (!isOpen) return null;

  const handleParentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setParentError('');
    if (!regNo.trim()) {
      setParentError('Please enter Student Roll Number or Registration Number.');
      return;
    }
    if (!dob.trim()) {
      setParentError('Please enter the Student Date of Birth.');
      return;
    }
    const success = loginAsParent(regNo, dob);
    if (success) {
      onClose();
    } else {
      setParentError('Verification failed: No matching student found for this Roll No / Reg No and Date of Birth.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-blue-950 via-indigo-900 to-blue-900 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-blue-200 hover:text-white bg-blue-900/60 hover:bg-blue-800 p-1.5 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <SchoolLogo size="sm" showText={false} />
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-amber-400" />
                <span>Parent & Student Portal Access</span>
              </h2>
              <p className="text-xs text-blue-200">
                Jothi Vidhyalaya Matric. Hr. Sec. School, Elampillai - 637502
              </p>
            </div>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-5">
          <p className="text-xs text-slate-600 bg-blue-50 border border-blue-200 p-3 rounded-xl font-medium">
            🔒 <strong>Student Privacy Protection:</strong> Enter your child's Roll Number / Registration Number and Date of Birth to access student marks and academic progress.
          </p>

          <form onSubmit={handleParentLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Student Roll No. / Registration No. *
              </label>
              <input
                type="text"
                value={regNo}
                onChange={(e) => setRegNo(e.target.value)}
                placeholder="e.g. 101 or JV/2026/001 or Paviesh"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-900 focus:border-blue-900 text-sm font-medium"
                required
                autoFocus
              />
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-medium">
                <span>Example: <strong className="text-blue-900 font-semibold">Paviesh</strong> (Roll No: 101 / Reg No: JV/2026/001)</span>
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Date of Birth (DOB) *
                </label>
                <span className="text-[11px] text-slate-400">YYYY-MM-DD</span>
              </div>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-900 focus:border-blue-900 text-sm font-medium"
              />
            </div>

            {parentError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium">
                {parentError}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-900 hover:bg-blue-950 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Verify & Access Student Portal</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};


