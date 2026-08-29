import React, { useState } from 'react';
import { useSchool } from '../context/SchoolContext';
import { SchoolLogo } from './SchoolLogo';
import { 
  Phone, Mail, MapPin, Globe, LogIn, LogOut, Menu, X, 
  UserCheck, Shield, BookOpen, Bell, Award, Home, Crown, Users, FileSpreadsheet, ImageIcon
} from 'lucide-react';

interface HeaderProps {
  onOpenAuthModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAuthModal }) => {
  const { schoolInfo, userRole, logout, activeTab, setActiveTab, currentStudentId, students } = useSchool();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentStudent = students.find((s) => s.id === currentStudentId);

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'about', label: 'About School', icon: BookOpen },
    { id: 'academics', label: 'Academics & Facilities', icon: Award },
    { id: 'parent-portal', label: 'Parent & Student Portal', icon: UserCheck },
    { id: 'spreadsheet', label: 'Marks Spreadsheet', icon: FileSpreadsheet },
    { id: 'staff', label: 'Staff Directory', icon: Users },
    { id: 'notices', label: 'Notice Board', icon: Bell },
    { id: 'gallery', label: 'Photo Gallery', icon: ImageIcon },
  ];

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="w-full bg-white text-slate-800 shadow-md sticky top-0 z-40">
      {/* Top Info Bar */}
      <div className="hidden md:block bg-gradient-to-r from-blue-950 via-indigo-900 to-blue-950 text-white text-xs py-2 px-4 border-b border-blue-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
            <a href="tel:+918825299244" className="flex items-center gap-1 hover:text-amber-300 transition-colors">
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>+91 88252 99244, +91 9488244722</span>
            </a>
            <span className="hidden sm:inline text-blue-700">|</span>
            <a href="mailto:principal@jothividhyalaya.com" className="flex items-center gap-1 hover:text-amber-300 transition-colors">
              <Mail className="w-3.5 h-3.5 text-amber-400" />
              <span>principal@jothividhyalaya.com</span>
            </a>
            <span className="hidden md:inline text-blue-700">|</span>
            <div className="hidden lg:flex items-center gap-1 text-slate-200">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Siddhar koil Road, Elampillai, Salem - 637502</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a 
              href="https://www.jothividhyalaya.com" 
              target="_blank" 
              rel="noreferrer" 
              className="flex items-center gap-1 text-blue-200 hover:text-amber-300 text-xs font-medium"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>www.jothividhyalaya.com</span>
            </a>

            {userRole !== 'public' ? (
              <div className="flex items-center gap-2 bg-blue-900/80 px-2.5 py-1 rounded-full border border-blue-700 text-xs">
                <span className="font-semibold text-amber-300">
                  {userRole === 'parent' ? `Parent (${currentStudent?.name || 'Student'})` : 'Teacher Portal'}
                </span>
                <button
                  onClick={logout}
                  className="flex items-center gap-1 text-red-300 hover:text-white transition-colors ml-1 font-medium"
                  title="Logout"
                >
                  <LogOut className="w-3 h-3" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Main Header Brand Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => handleNavClick('home')}>
          <SchoolLogo size="md" showText={true} showLogo={true} />
        </div>

        {/* Action Buttons & Quick Portals */}
        <div className="hidden lg:flex items-center gap-2">
          {userRole === 'public' ? (
            <button
              onClick={() => onOpenAuthModal()}
              className="bg-blue-900 hover:bg-blue-950 text-white font-semibold px-4 py-2 rounded-lg text-xs md:text-sm shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-amber-400" />
              <span>Parent / Student Portal Login</span>
            </button>
          ) : userRole === 'parent' ? (
            <button
              onClick={() => setActiveTab('parent-portal')}
              className="bg-blue-900 text-amber-300 font-semibold px-4 py-2 rounded-lg text-xs md:text-sm shadow-sm flex items-center gap-1.5"
            >
              <LogIn className="w-4 h-4" />
              <span>Go to Parent Portal</span>
            </button>
          ) : (
            <button
              onClick={() => setActiveTab('teacher-dashboard')}
              className="bg-blue-900 text-sky-300 font-semibold px-4 py-2 rounded-lg text-xs md:text-sm shadow-sm flex items-center gap-1.5"
            >
              <Shield className="w-4 h-4" />
              <span>Teacher Dashboard</span>
            </button>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-blue-950 hover:bg-slate-100 rounded-lg transition-colors"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Main Navigation Bar (Desktop) */}
      <nav className="hidden lg:block bg-slate-100 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold tracking-wide transition-all border-b-2 cursor-pointer ${
                    isActive
                      ? 'border-blue-900 text-blue-900 bg-white shadow-xs'
                      : 'border-transparent text-slate-700 hover:text-blue-900 hover:bg-slate-200/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-900' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {userRole !== 'public' && (
            <div className="flex items-center gap-2 py-1">
              {userRole === 'parent' && (
                <button
                  onClick={() => setActiveTab('parent-portal')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                    activeTab === 'parent-portal'
                      ? 'bg-blue-900 text-white'
                      : 'bg-amber-100 text-blue-950 hover:bg-amber-200'
                  }`}
                >
                  📊 Parent Student Portal
                </button>
              )}

              {userRole === 'teacher' && (
                <button
                  onClick={() => setActiveTab('teacher-dashboard')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                    activeTab === 'teacher-dashboard'
                      ? 'bg-blue-900 text-white'
                      : 'bg-sky-100 text-blue-950 hover:bg-sky-200'
                  }`}
                >
                  🏫 Teacher / Admin Dashboard
                </button>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 shadow-xl px-4 py-4 space-y-3 animate-fadeIn">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive ? 'bg-blue-900 text-white font-bold' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {userRole === 'parent' && (
            <button
              onClick={() => handleNavClick('parent-portal')}
              className="w-full text-left bg-amber-50 text-blue-950 font-bold px-3 py-2.5 rounded-lg border border-amber-200 text-sm flex items-center justify-between"
            >
              <span>📊 View Student Academic Report & Marks</span>
              <span className="text-xs bg-amber-200 px-2 py-0.5 rounded">Active</span>
            </button>
          )}

          {userRole === 'teacher' && (
            <button
              onClick={() => handleNavClick('teacher-dashboard')}
              className="w-full text-left bg-sky-50 text-blue-950 font-bold px-3 py-2.5 rounded-lg border border-sky-200 text-sm flex items-center justify-between"
            >
              <span>🏫 Open Teacher Management Dashboard</span>
              <span className="text-xs bg-sky-200 px-2 py-0.5 rounded">Active</span>
            </button>
          )}

          <div className="pt-2 border-t border-slate-200 flex flex-col gap-2">
            {userRole === 'public' ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuthModal();
                }}
                className="w-full bg-blue-900 text-white font-medium py-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5"
              >
                <LogIn className="w-4 h-4 text-amber-300" />
                <span>Parent / Student Portal Login</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full bg-red-100 text-red-800 font-semibold py-2 rounded-lg text-xs flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout from Session</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
