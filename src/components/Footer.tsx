import React from 'react';
import { useSchool } from '../context/SchoolContext';
import { GraduationCap, MapPin, Phone, Mail, Globe, Heart, Shield, Lock } from 'lucide-react';

interface FooterProps {
  onOpenAuthModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAuthModal }) => {
  const { schoolInfo, setActiveTab } = useSchool();

  return (
    <footer className="bg-slate-950 text-slate-300 pt-12 pb-6 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 space-y-10">
        
        {/* Top 4 Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Column 1: School Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500 text-blue-950 flex items-center justify-center font-black shadow-sm flex-shrink-0">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-white text-base leading-snug">{schoolInfo.name}</h3>
                <span className="text-[10px] text-amber-400 font-bold block">Matric Higher Secondary School</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Nurturing character, academic excellence, scientific temper, and leadership in Salem district for over 25 years.
            </p>

            <div className="pt-2 text-xs text-slate-300 space-y-1 font-medium">
              <p><strong className="text-amber-400">Chairman & Correspondent:</strong> {schoolInfo.chairman.name}</p>
              <p><strong className="text-sky-400">Principal:</strong> {schoolInfo.principal.name}</p>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider text-amber-400">Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => setActiveTab('home')} className="hover:text-amber-300 transition-colors">
                  Home Page
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('about')} className="hover:text-amber-300 transition-colors">
                  About School & Vision
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('academics')} className="hover:text-amber-300 transition-colors">
                  Higher Secondary Streams & Labs
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('notices')} className="hover:text-amber-300 transition-colors">
                  School Circulars & Notice Board
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('staff')} className="hover:text-amber-300 text-amber-400 font-bold transition-colors">
                  Faculty & Staff Directory
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Portals Access */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider text-sky-400">Portals & Services</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button 
                  onClick={() => onOpenAuthModal()} 
                  className="hover:text-white bg-blue-900/60 text-blue-200 px-3 py-2 rounded-lg border border-blue-800 transition-all flex items-center gap-2 w-fit cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Parent & Student Portal Login</span>
                </button>
              </li>
              <li className="pt-2 text-[11px] text-slate-400">
                Staff and parent secure portal
              </li>
            </ul>
          </div>

          {/* Column 4: Address & Official Contacts */}
          <div className="space-y-3 text-xs">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider text-emerald-400">Campus Address</h4>
            
            <div className="flex items-start gap-2 text-slate-300">
              <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>{schoolInfo.address}, {schoolInfo.district} - {schoolInfo.pincode}, TN.</span>
            </div>

            <div className="flex items-start gap-2 text-slate-300">
              <Phone className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <a href="tel:+918825299244" className="hover:text-amber-300 block">+91 88252 99244</a>
                <a href="tel:+919488244722" className="hover:text-amber-300 block">+91 94882 44722</a>
              </div>
            </div>

            <div className="flex items-start gap-2 text-slate-300">
              <Mail className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <a href="mailto:principal@jothividhyalaya.com" className="hover:text-amber-300 block">principal@jothividhyalaya.com</a>
                <a href="mailto:admissions@jothividhyalaya.com" className="hover:text-amber-300 block">admissions@jothividhyalaya.com</a>
              </div>
            </div>

            <div className="flex items-center gap-2 text-slate-300 pt-1">
              <Globe className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <a href={`https://${schoolInfo.website}`} target="_blank" rel="noreferrer" className="text-amber-300 font-bold hover:underline">
                {schoolInfo.website}
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Copyright & Publisher Attribution */}
        <div className="pt-6 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {schoolInfo.name}. All Rights Reserved.</p>
          <p className="flex items-center gap-1 text-[11px] text-slate-400">
            <span>Govt. Recognized Matriculation School | Siddhar koil Road, Elampillai, Salem</span>
          </p>
        </div>

        {/* Creator & Publisher Credit */}
        <div className="pt-3 border-t border-slate-900/80 text-center">
          <p className="text-[12px] sm:text-xs text-slate-400 font-medium tracking-wide">
            This website was created and published by <strong className="text-amber-400 font-semibold">MR. G. Paviesh</strong> in Jothi vidhyalaya matric higher secondary school
          </p>
        </div>

      </div>
    </footer>
  );
};
