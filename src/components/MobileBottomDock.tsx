import React from 'react';
import { useSchool } from '../context/SchoolContext';
import { 
  Home, BookOpen, Bell, UserCheck, Shield, FileSpreadsheet, PhoneCall
} from 'lucide-react';

interface MobileBottomDockProps {
  onOpenAuthModal: () => void;
}

export const MobileBottomDock: React.FC<MobileBottomDockProps> = ({ onOpenAuthModal }) => {
  const { activeTab, setActiveTab, userRole } = useSchool();

  return (
    <nav 
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-[0_-4px_12px_rgba(0,0,0,0.08)] py-1.5 px-2 flex items-center justify-around print:hidden"
    >
      <button
        onClick={() => setActiveTab('home')}
        className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-bold transition-all ${
          activeTab === 'home' ? 'text-blue-900 bg-blue-50' : 'text-slate-600 hover:text-blue-900'
        }`}
        aria-current={activeTab === 'home' ? 'page' : undefined}
      >
        <Home className="w-5 h-5 mb-0.5" />
        <span>Home</span>
      </button>

      {userRole === 'parent' ? (
        <button
          onClick={() => setActiveTab('parent-portal')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-bold transition-all ${
            activeTab === 'parent-portal' ? 'text-blue-900 bg-blue-50' : 'text-slate-600 hover:text-blue-900'
          }`}
          aria-current={activeTab === 'parent-portal' ? 'page' : undefined}
        >
          <BookOpen className="w-5 h-5 text-amber-500 mb-0.5" />
          <span>Parent Portal</span>
        </button>
      ) : userRole === 'teacher' || userRole === 'owner' ? (
        <button
          onClick={() => setActiveTab('teacher-dashboard')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-bold transition-all ${
            activeTab === 'teacher-dashboard' ? 'text-blue-900 bg-blue-50' : 'text-slate-600 hover:text-blue-900'
          }`}
          aria-current={activeTab === 'teacher-dashboard' ? 'page' : undefined}
        >
          <Shield className="w-5 h-5 text-sky-600 mb-0.5" />
          <span>Teacher</span>
        </button>
      ) : (
        <button
          onClick={onOpenAuthModal}
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-bold text-amber-600 hover:text-amber-700 active:bg-amber-50"
        >
          <UserCheck className="w-5 h-5 text-amber-500 mb-0.5" />
          <span>Login</span>
        </button>
      )}



      <button
        onClick={() => setActiveTab('spreadsheet')}
        className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-bold transition-all ${
          activeTab === 'spreadsheet' ? 'text-emerald-900 bg-emerald-50' : 'text-slate-600 hover:text-emerald-900'
        }`}
        aria-current={activeTab === 'spreadsheet' ? 'page' : undefined}
      >
        <FileSpreadsheet className="w-5 h-5 text-emerald-600 mb-0.5" />
        <span>Marks Grid</span>
      </button>

      <button
        onClick={() => setActiveTab('notices')}
        className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-bold transition-all ${
          activeTab === 'notices' ? 'text-blue-900 bg-blue-50' : 'text-slate-600 hover:text-blue-900'
        }`}
        aria-current={activeTab === 'notices' ? 'page' : undefined}
      >
        <Bell className="w-5 h-5 mb-0.5" />
        <span>Notices</span>
      </button>
    </nav>
  );
};
