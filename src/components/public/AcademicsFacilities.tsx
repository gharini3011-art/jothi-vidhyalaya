import React from 'react';
import { BookOpen, Laptop, Microscope, Bus, Trophy, Library, CheckCircle2, Sparkles } from 'lucide-react';

export const AcademicsFacilities: React.FC = () => {
  const streams = [
    {
      title: "Bio-Maths Stream (Group I)",
      code: "11-BioMaths & 12-BioMaths",
      subjects: ["Physics", "Chemistry", "Biology", "Mathematics", "English", "Tamil"],
      focus: "Ideal for Medicine (NEET), Engineering (TNEA), Biotechnology & Agricultural Sciences."
    },
    {
      title: "Computer Science Stream (Group II)",
      code: "11-CS & 12-CS",
      subjects: ["Physics", "Chemistry", "Computer Science", "Mathematics", "English", "Tamil"],
      focus: "Focused on Software Engineering, Coding (Python/C++), AI Fundamentals & Technological Innovation."
    },
    {
      title: "Commerce & Business Stream (Group III)",
      code: "11-Commerce & 12-Commerce",
      subjects: ["Accountancy", "Commerce", "Economics", "Business Maths / CS", "English", "Tamil"],
      focus: "Tailored for CA Foundation, Financial Analysis, Business Management & Banking Careers."
    }
  ];

  const facilities = [
    {
      icon: Microscope,
      title: "Science Laboratories",
      desc: "Fully equipped Physics, Chemistry, and Biology practical labs for hands-on experimentations."
    },
    {
      icon: Laptop,
      title: "Computer & AI Lab",
      desc: "High-speed internet enabled workstations, Python programming environments and digital literacy suites."
    },
    {
      icon: Library,
      title: "Central Reference Library",
      desc: "Over 5,000 subject journals, encyclopedias, competitive exam guides (NEET/JEE) and literature."
    },
    {
      icon: Sparkles,
      title: "Smart Interactive Classrooms",
      desc: "Digital projectors and audiovisual learning modules to make complex topics intuitive."
    },
    {
      icon: Trophy,
      title: "Sports & Physical Education",
      desc: "Dedicated grounds for Volleyball, Athletics, Cricket, Kho-Kho, and Yoga wellness training."
    },
    {
      icon: Bus,
      title: "Safe Transport Fleet",
      desc: "GPS-enabled buses operating across Siddhar koil Road, Elampillai, Kakapalayam, and Salem routes."
    }
  ];

  return (
    <section className="py-16 bg-white text-slate-800">
      <div className="max-w-7xl mx-auto px-4 space-y-16">
        
        {/* Streams Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-widest text-blue-900 bg-blue-100 px-3 py-1 rounded-full">
            Curriculum & Streams
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-blue-950 tracking-tight">
            Higher Secondary Academic Options
          </h2>
          <p className="text-sm text-slate-600">
            Jothi Vidhyalaya Matric Higher Secondary School follows the recognized Tamil Nadu State Board Curriculum with enriched digital modules.
          </p>
        </div>

        {/* Academic Stream Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {streams.map((stream, idx) => (
            <div 
              key={idx}
              className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 hover:border-blue-900 transition-all shadow-sm hover:shadow-md space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="inline-block px-2.5 py-1 rounded-md bg-blue-900 text-amber-300 font-bold text-xs">
                  {stream.code}
                </div>
                <h3 className="text-lg font-bold text-blue-950 leading-snug">{stream.title}</h3>
                <p className="text-xs text-slate-600">{stream.focus}</p>

                <div className="pt-2 border-t border-slate-200">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">Core Subjects:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {stream.subjects.map((sub, sIdx) => (
                      <span key={sIdx} className="bg-white border border-slate-200 text-slate-700 font-medium px-2 py-1 rounded-md text-xs">
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Special Career Guidance Included</span>
              </div>
            </div>
          ))}
        </div>

        {/* Facilities Section */}
        <div className="pt-8 border-t border-slate-200 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-xl font-bold text-blue-950">Campus Facilities & Infrastructure</h3>
            <p className="text-xs text-slate-500 mt-1">Designed to support holistic learning, safety, and physical growth</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {facilities.map((fac, idx) => {
              const Icon = fac.icon;
              return (
                <div key={idx} className="bg-slate-50 p-5 rounded-xl border border-slate-200/80 flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-blue-900 text-amber-400 flex-shrink-0 shadow-xs">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-blue-950">{fac.title}</h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{fac.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
};
