import React from 'react';
import { useSchool } from '../../context/SchoolContext';
import { MapPin, Phone, Mail, Globe, Clock, ExternalLink } from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { schoolInfo } = useSchool();

  return (
    <section className="py-16 bg-white text-slate-800">
      <div className="max-w-4xl mx-auto px-4 space-y-12">
        
        {/* Contact Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-widest text-blue-900 bg-blue-100 px-3 py-1 rounded-full">
            Connect With Us
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-blue-950">
            Contact & Location Information
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Visit our campus at Elampillai or reach out to our administrative team for information and support.
          </p>
        </div>

        {/* Contact Details Card */}
        <div className="bg-gradient-to-br from-blue-950 via-indigo-950 to-slate-900 text-white rounded-2xl p-8 sm:p-10 shadow-xl border border-blue-900 space-y-8">
          
          <div className="text-center sm:text-left border-b border-blue-900/80 pb-6">
            <h3 className="text-2xl font-bold text-amber-300">{schoolInfo.name}</h3>
            <p className="text-xs text-blue-200 mt-1 uppercase tracking-wider font-semibold">Recognized Higher Secondary School (State Board)</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 flex-shrink-0 mt-0.5">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block mb-0.5">School Campus Address</span>
                <p className="font-medium text-white leading-relaxed">
                  {schoolInfo.address}, <br />
                  {schoolInfo.district} - {schoolInfo.pincode}, Tamil Nadu, India.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-sky-500/20 text-sky-400 flex-shrink-0 mt-0.5">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 block mb-0.5">Phone Lines</span>
                <div className="space-y-1">
                  {schoolInfo.phones.map((p, idx) => (
                    <a key={idx} href={`tel:${p.replace(/\s+/g, '')}`} className="block font-bold text-white hover:text-amber-300 transition-colors">
                      {p}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 flex-shrink-0 mt-0.5">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block mb-0.5">Email Addresses</span>
                <div className="space-y-1">
                  {schoolInfo.emails.map((m, idx) => (
                    <a key={idx} href={`mailto:${m}`} className="block font-semibold text-blue-100 hover:text-amber-300 transition-colors">
                      {m}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400 flex-shrink-0 mt-0.5">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300 block mb-0.5">Official Website</span>
                <a href={`https://${schoolInfo.website}`} target="_blank" rel="noreferrer" className="font-bold text-amber-300 hover:underline">
                  {schoolInfo.website}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 md:col-span-2">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 flex-shrink-0 mt-0.5">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block mb-0.5">Office & Administration Hours</span>
                <p className="text-xs text-blue-100">Monday – Saturday: 8:45 AM – 5:00 PM (Closed on Government Public Holidays)</p>
              </div>
            </div>
          </div>

          {/* Salem Location Map Visual */}
          <div className="pt-6 border-t border-blue-900/80">
            <div className="bg-blue-900/60 p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
              <div>
                <span className="text-amber-300 font-bold block mb-1">Location Landmark:</span>
                <span className="text-slate-200 text-xs leading-relaxed">Siddhar koil Road, near Elampillai Bus Stand, Salem - 637502</span>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Jothi Vidhyalaya Matric Hr Sec School Elampillai Salem")}`}
                target="_blank"
                rel="noreferrer"
                className="bg-amber-500 hover:bg-amber-400 text-blue-950 font-bold px-4 py-2 rounded-lg text-xs transition-all flex items-center gap-1.5 whitespace-nowrap shadow-sm"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in Google Maps</span>
              </a>
            </div>
          </div>

          {/* Leadership Footer Note */}
          <div className="pt-4 border-t border-blue-900/80 text-xs text-blue-200 grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] text-amber-400 font-bold block uppercase">Chairman & Correspondent</span>
              <span className="font-semibold text-white">{schoolInfo.chairman.name}</span>
            </div>
            <div>
              <span className="text-[10px] text-sky-400 font-bold block uppercase">School Principal</span>
              <span className="font-semibold text-white">{schoolInfo.principal.name}</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
