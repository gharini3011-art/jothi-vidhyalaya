import React from 'react';
import { useSchool } from '../../context/SchoolContext';
import { Award, BookOpen, Target, Compass, HeartHandshake, CheckCircle } from 'lucide-react';

export const AboutSection: React.FC = () => {
  const { schoolInfo } = useSchool();

  return (
    <section className="py-16 bg-slate-50 text-slate-800">
      <div className="max-w-7xl mx-auto px-4 space-y-16">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600 bg-amber-100 px-3 py-1 rounded-full">
            Educational Legacy
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-blue-950 tracking-tight">
            About Jothi Vidhyalaya Matric Higher Secondary School
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Located on Siddhar koil Road, Elampillai, Salem, Jothi Vidhyalaya has been a pillar of academic excellence, holistic education, and character building for over two decades.
          </p>
        </div>

        {/* Vision & Mission Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Vision */}
          <div className="bg-white rounded-2xl p-8 border-t-4 border-amber-500 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-full -z-10"></div>
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mb-6">
              <Compass className="w-6 h-6 text-amber-600" />
            </div>
            <h3 className="text-xl font-extrabold text-blue-950 mb-3">Our Vision</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              To be a premier institution of learning where young minds are nurtured into globally competent, socially responsible, and ethically strong citizens through innovative education.
            </p>
          </div>

          {/* Mission */}
          <div className="bg-white rounded-2xl p-8 border-t-4 border-blue-900 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full -z-10"></div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
              <Target className="w-6 h-6 text-blue-900" />
            </div>
            <h3 className="text-xl font-extrabold text-blue-950 mb-3">Our Mission</h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Deliver comprehensive education focusing on intellectual & physical growth.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Foster a culture of discipline, respect, and environmental awareness.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Provide state-of-the-art digital infrastructure and learning tools.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Leadership Desk Section */}
        <div className="space-y-8">
          <div className="text-center">
            <h3 className="text-xl font-bold text-blue-950">Messages from Management Desk</h3>
            <p className="text-xs text-slate-500 mt-1">Guiding Jothi Vidhyalaya with vision and dedicated service</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            
            {/* Correspondent Card */}
            <div className="bg-white rounded-2xl p-8 shadow-xl border border-slate-200 space-y-4 relative overflow-hidden group hover:border-amber-400 transition-colors">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/10 rounded-bl-[100px] -z-10 transition-transform group-hover:scale-110"></div>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-blue-950 text-amber-400 font-black text-2xl flex items-center justify-center border-2 border-amber-400 shadow-md flex-shrink-0 overflow-hidden relative">
                  <img 
                    id="correspondent-avatar-img"
                    src="/correspond.jpg" 
                    alt={schoolInfo.correspondent.name} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top" 
                    onError={(e) => { 
                      const target = e.currentTarget;
                      if (target.src.endsWith('/correspond.jpg')) {
                        target.src = '/correspond.png';
                      } else if (target.src.endsWith('/correspond.png')) {
                        target.src = '/correspondent.jpg';
                      }
                    }} 
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                    Chairman & Correspondent
                  </span>
                  <h4 className="text-lg font-bold text-blue-950 mt-1">{schoolInfo.chairman.name}</h4>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <p className="text-sm text-slate-600 leading-relaxed italic relative z-10">
                  <span className="text-4xl text-amber-200 absolute -top-4 -left-2 -z-10 font-serif">"</span>
                  {schoolInfo.correspondent.message}
                </p>
              </div>
            </div>

            {/* Principal Card */}
            <div className="bg-white rounded-2xl p-8 shadow-xl border border-slate-200 space-y-4 relative overflow-hidden group hover:border-blue-900 transition-colors">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-900/5 rounded-bl-[100px] -z-10 transition-transform group-hover:scale-110"></div>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-blue-950 text-amber-400 font-black text-2xl flex items-center justify-center border-2 border-blue-900 shadow-md flex-shrink-0 overflow-hidden">
                  TM
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                    School Principal
                  </span>
                  <h4 className="text-lg font-bold text-blue-950 mt-1">{schoolInfo.principal.name}</h4>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <p className="text-sm text-slate-600 leading-relaxed italic relative z-10">
                  <span className="text-4xl text-blue-200 absolute -top-4 -left-2 -z-10 font-serif">"</span>
                  {schoolInfo.principal.message}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
