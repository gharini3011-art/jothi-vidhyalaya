import { Student } from '../types';

export interface ClassTopper {
  student: Student;
  rank: number;
  totalObtained: number;
  totalMaxMarks: number;
  percentage: number;
  className: string;
}

export const getClassToppers = (
  students: Student[] = [],
  classNameFilter: string = 'All',
  termCode: 'term1' | 'term2' | 'term3' = 'term3'
): ClassTopper[] => {
  if (!students || !Array.isArray(students)) return [];

  // Filter by class if specified
  const filtered = classNameFilter === 'All'
    ? students
    : students.filter((s) => s && s.className === classNameFilter);

  // Map each student to their term aggregate
  const computed: ClassTopper[] = filtered.map((s) => {
    const term = s.terms?.[termCode];
    const totalMax = term?.subjects ? term.subjects.reduce((sum, sub) => sum + (sub.maxMarks || 0), 0) : 0;
    const totalObt = term?.subjects ? term.subjects.reduce((sum, sub) => sum + (sub.marksObtained || 0), 0) : 0;
    const pct = totalMax > 0 ? Number(((totalObt / totalMax) * 100).toFixed(1)) : 0;

    return {
      student: s,
      rank: 0,
      totalObtained: totalObt,
      totalMaxMarks: totalMax,
      percentage: pct,
      className: s.className || '',
    };
  });

  // Sort descending by totalObtained
  computed.sort((a, b) => b.totalObtained - a.totalObtained);

  // Assign ranks
  computed.forEach((item, index) => {
    item.rank = index + 1;
  });

  return computed;
};
