import React, { useState } from 'react';
import { SchoolProvider, useSchool } from './context/SchoolContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Hero } from './components/public/Hero';
import { AboutSection } from './components/public/AboutSection';
import { AcademicsFacilities } from './components/public/AcademicsFacilities';
import { NoticeBoard } from './components/public/NoticeBoard';
import { GallerySection } from './components/public/GallerySection';
import { AuthModal } from './components/portal/AuthModal';
import { ParentPortal } from './components/portal/ParentPortal';
import { TeacherDashboard } from './components/portal/TeacherDashboard';
import { StaffDirectory } from './components/public/StaffDirectory';
import { MarksSpreadsheet } from './components/portal/MarksSpreadsheet';
import { MobileBottomDock } from './components/MobileBottomDock';

const MainContent: React.FC = () => {
  const { activeTab, userRole } = useSchool();
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [showOfflineBanner, setShowOfflineBanner] = useState<boolean>(!navigator.onLine);

  React.useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowOfflineBanner(false);
    };
    const handleOffline = () => {
      setIsOnline(false);
      setShowOfflineBanner(true);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const [authModalOpen, setAuthModalOpen] = useState(false);

  const handleOpenAuth = () => {
    setAuthModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col font-sans antialiased selection:bg-amber-400 selection:text-blue-950 pb-16 md:pb-0 print:pb-0 print:bg-white">
      {showOfflineBanner && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-bold text-center flex items-center justify-center gap-2 shadow-sm z-50 print:hidden">
          <span>⚠️ You are currently offline. Changes are saved locally and will auto-sync when connection is restored.</span>
          <button 
            type="button" 
            onClick={() => setShowOfflineBanner(false)}
            className="underline text-[10px] uppercase font-black hover:opacity-75 cursor-pointer ml-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Header */}
      <Header 
        onOpenAuthModal={handleOpenAuth} 
      />

      {/* Main Body with Accessibility Landmark */}
      <main id="main-content" role="main" className="flex-1 focus:outline-hidden">
        {activeTab === 'home' && (
          <>
            <Hero 
              onOpenAuthModal={handleOpenAuth}
            />
            <AboutSection />
            <AcademicsFacilities />
            <NoticeBoard />
            <GallerySection />
          </>
        )}

        {activeTab === 'about' && <AboutSection />}

        {activeTab === 'academics' && <AcademicsFacilities />}

        {activeTab === 'staff' && <StaffDirectory />}

        {activeTab === 'notices' && <NoticeBoard />}

        {activeTab === 'spreadsheet' && (
          <div className="py-8 max-w-7xl mx-auto px-4">
            <MarksSpreadsheet isTeacherView={userRole === 'teacher' || userRole === 'owner'} />
          </div>
        )}



        {activeTab === 'gallery' && <GallerySection />}

        {activeTab === 'parent-portal' && <ParentPortal />}

        {activeTab === 'teacher-dashboard' && <TeacherDashboard />}
      </main>

      {/* Footer */}
      <Footer 
        onOpenAuthModal={handleOpenAuth}
      />

      {/* Mobile Bottom Quick Dock */}
      <MobileBottomDock 
        onOpenAuthModal={handleOpenAuth}
      />

      {/* Modals */}
      <AuthModal 
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <SchoolProvider>
      <MainContent />
    </SchoolProvider>
  );
}
