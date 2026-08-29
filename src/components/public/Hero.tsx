import React from 'react';
import { useSchool } from '../../context/SchoolContext';
import { GraduationCap, Award, BookOpen, Users, Building, ArrowRight, Shield, CheckCircle, FileText, UserCheck } from 'lucide-react';

interface HeroProps {
  onOpenAuthModal: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenAuthModal }) => {
  const { schoolInfo, setActiveTab } = useSchool();

  return (
    <div 
      className="relative overflow-hidden bg-slate-900 text-white"
      style={{
        backgroundImage: 'url(/SCHOOL_BACKGROUND.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Background Graphic Overlay */}
      <div className="absolute inset-0 bg-slate-950/70"></div>

      {/* Main Hero Container */}
      <div className="relative max-w-7xl mx-auto px-4 py-12 md:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold tracking-wide">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Recognized Higher Secondary School | Salem District</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {schoolInfo.name}
            </h1>

            <p className="text-base sm:text-lg text-blue-100 max-w-2xl leading-relaxed">
              Empowering students with strong academic foundations, moral values, modern science & computer education, and comprehensive leadership training in Salem.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                onClick={() => setActiveTab('notices')}
                className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-bold px-6 py-3.5 rounded-xl text-sm transition-all shadow-lg hover:shadow-amber-500/20 flex items-center gap-2 cursor-pointer"
              >
                <span>Notice Board & Circulars</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onOpenAuthModal()}
                className="bg-blue-900/80 hover:bg-blue-900 text-white font-semibold px-6 py-3.5 rounded-xl text-sm border border-blue-700/80 transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-amber-400" />
                <span>Parent & Student Portal Login</span>
              </button>
            </div>

            {/* Quick Feature Pills */}
            <div className="pt-6 border-t border-blue-900/60 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-blue-200">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Automated Report Cards</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Academic Marks & Exam Tracking</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Bio-Maths & CS Streams</span>
              </div>
            </div>
          </div>

          {/* Right Card Column - School Overview Card */}
          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/15 shadow-2xl space-y-6">
              
              {/* Crest & Leadership Banner */}
              <div className="bg-gradient-to-r from-blue-950 to-indigo-900 rounded-xl p-4 border border-blue-800 text-center">
                <div className="inline-flex p-3 rounded-full bg-amber-500 text-blue-950 font-black mb-2 shadow-sm">
                  <GraduationCap className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white">{schoolInfo.name}</h3>
                <p className="text-xs text-amber-300 mt-1 font-medium">{schoolInfo.address}, {schoolInfo.district} - {schoolInfo.pincode}</p>
              </div>

              {/* Management Highlights */}
              <div className="space-y-3">
                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60 flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400 flex-shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">School Chairman & Correspondent</span>
                    <h4 className="text-sm font-bold text-white">{schoolInfo.chairman.name}</h4>
                  </div>
                </div>

                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60 flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-sky-500/20 text-sky-400 flex-shrink-0">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">School Principal</span>
                    <h4 className="text-sm font-bold text-white">{schoolInfo.principal.name}</h4>
                  </div>
                </div>
              </div>

              {/* Quick Navigation Cards */}
              <div className="grid grid-cols-2 gap-2 text-center text-xs font-semibold">
                <button
                  onClick={() => setActiveTab('about')}
                  className="p-3 rounded-xl bg-blue-900/50 hover:bg-blue-900/80 text-blue-100 border border-blue-800 transition-all cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 mx-auto mb-1 text-amber-400" />
                  <span>About Us</span>
                </button>
                <button
                  onClick={() => setActiveTab('notices')}
                  className="p-3 rounded-xl bg-blue-900/50 hover:bg-blue-900/80 text-blue-100 border border-blue-800 transition-all cursor-pointer"
                >
                  <Users className="w-4 h-4 mx-auto mb-1 text-sky-400" />
                  <span>Circulars</span>
                </button>
              </div>

            </div>
          </div>

        </div>

        {/* Stats Strip */}
        <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="text-2xl md:text-3xl font-extrabold text-amber-400">25+</div>
            <div className="text-xs text-blue-200 mt-1 font-medium">Years of Excellence</div>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="text-2xl md:text-3xl font-extrabold text-amber-400">100%</div>
            <div className="text-xs text-blue-200 mt-1 font-medium">Board Exam Pass Rate</div>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="text-2xl md:text-3xl font-extrabold text-amber-400">1500+</div>
            <div className="text-xs text-blue-200 mt-1 font-medium">Active Students</div>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="text-2xl md:text-3xl font-extrabold text-amber-400">100%</div>
            <div className="text-xs text-blue-200 mt-1 font-medium">Digital Classrooms</div>
          </div>
        </div>

      </div>
    </div>
  );
};
