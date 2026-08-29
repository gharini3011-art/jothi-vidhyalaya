import React from 'react';

interface SchoolLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  showLogo?: boolean;
  className?: string;
}

export const SchoolLogo: React.FC<SchoolLogoProps> = ({ size = 'md', showText = true, showLogo = true, className = '' }) => {
  const sizeClasses = {
    sm: 'w-12 h-14',
    md: 'w-16 h-20',
    lg: 'w-24 h-28',
    xl: 'w-32 h-38',
  };

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      {/* Official School Emblem Crest SVG */}
      {showLogo && (
        <div className={`relative flex-shrink-0 ${sizeClasses[size]}`}>
          <img 
            src="/logo.png" 
            alt="Jothi Vidhyalaya Logo" 
            className="w-full h-full object-contain drop-shadow-md select-none"
            onError={(e) => {
              const target = e.currentTarget;
              if (target.src.endsWith('/logo.png')) {
                target.src = '/logo.jpg';
              }
            }} 
          />
        </div>
      )}

      {showText && (
        <div className="flex flex-col">
          <span className="text-[9px] sm:text-[11px] font-black tracking-widest text-red-700 uppercase leading-none">
            Wisdom • Faith • Courage
          </span>
          <h1 className="text-sm sm:text-lg md:text-xl font-black text-blue-950 leading-tight font-serif tracking-tight mt-0.5 sm:mt-0">
            Jothi Vidhyalaya
          </h1>
          <span className="hidden sm:block text-[11px] font-extrabold text-slate-700 leading-none mt-0.5">
            Matric. Hr. Sec. School | Elampillai - 637502
          </span>
          <span className="block sm:hidden text-[9px] font-bold text-slate-700 leading-none mt-0.5">
            Matric Hr. Sec. School
          </span>
        </div>
      )}
    </div>
  );
};


