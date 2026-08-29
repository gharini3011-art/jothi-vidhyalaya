import jsPDF from 'jspdf';
import { Student, SchoolInfo } from '../types';

export const createReportCardPdfDoc = (
  student: Student,
  termCode: 'term1' | 'term2' | 'term3',
  schoolInfo: SchoolInfo,
  classRank: string | number
): jsPDF => {
  const termData = student.terms?.[termCode] || { subjects: [], teacherRemarks: '' };
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const termTitle = termCode === 'term1' ? 'Term 1 (Quarterly Examination)' :
                    termCode === 'term2' ? 'Term 2 (Half-Yearly Examination)' :
                    'Term 3 (Annual Examination)';

  // Page dimensions: 210 x 297 mm
  // Draw top header banner
  doc.setFillColor(15, 23, 42); // deep navy #0f172a
  doc.rect(0, 0, 210, 32, 'F');

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(schoolInfo.name.toUpperCase(), 105, 11, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(226, 232, 240);
  doc.text(`${schoolInfo.address}, ${schoolInfo.district} - ${schoolInfo.pincode}, Tamil Nadu`, 105, 17, { align: 'center' });
  doc.text(`Phone: ${schoolInfo.phones.join(' | ')} | Web: ${schoolInfo.website}`, 105, 22, { align: 'center' });
  doc.text(schoolInfo.affiliation, 105, 27, { align: 'center' });

  // Document Title Banner
  doc.setFillColor(245, 158, 11); // amber / gold
  doc.rect(15, 34, 180, 7, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`OFFICIAL STUDENT PROGRESS REPORT & TRANSCRIPT - 2025-2026`, 105, 38.5, { align: 'center' });

  // Student Info Box
  let y = 44;
  doc.setLineWidth(0.3);
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(15, y, 180, 28, 2, 2, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text(`Student Name:`, 20, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.text(`${student.name}`, 52, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.text(`Class & Section:`, 110, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.text(`${student.className} - ${student.section}`, 145, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.text(`Reg No / Roll No:`, 20, y + 12);
  doc.setFont('helvetica', 'normal');
  doc.text(`${student.regNo} (Roll #${student.rollNo})`, 52, y + 12);

  doc.setFont('helvetica', 'bold');
  doc.text(`Class Rank Position:`, 110, y + 12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(217, 119, 6);
  doc.text(`Rank #${classRank} in Class ${student.className}`, 145, y + 12);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text(`Guardian Name:`, 20, y + 18);
  doc.setFont('helvetica', 'normal');
  doc.text(`${student.fatherName || student.motherName || 'Parent / Guardian'}`, 52, y + 18);

  doc.setFont('helvetica', 'bold');
  doc.text(`Contact Phone:`, 110, y + 18);
  doc.setFont('helvetica', 'normal');
  doc.text(`${student.contactPhone}`, 145, y + 18);

  doc.setFont('helvetica', 'bold');
  doc.text(`Exam Term:`, 20, y + 24);
  doc.setFont('helvetica', 'normal');
  doc.text(`${termTitle}`, 52, y + 24);

  doc.setFont('helvetica', 'bold');
  doc.text(`Blood Group:`, 110, y + 24);
  doc.setFont('helvetica', 'normal');
  doc.text(`${student.bloodGroup || 'N/A'}`, 145, y + 24);

  // Subject Marks Table Header
  y = 75;
  doc.setFillColor(15, 23, 42);
  doc.rect(15, y, 180, 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);

  doc.text('S.No', 19, y + 4.8);
  doc.text('Subject Name', 35, y + 4.8);
  doc.text('Max Marks', 100, y + 4.8, { align: 'center' });
  doc.text('Obtained', 130, y + 4.8, { align: 'center' });
  doc.text('Grade', 160, y + 4.8, { align: 'center' });
  doc.text('Status', 185, y + 4.8, { align: 'center' });

  y += 7;
  const subjects = termData.subjects || [];
  let totalMax = 0;
  let totalObtained = 0;

  subjects.forEach((sub, idx) => {
    totalMax += sub.maxMarks;
    totalObtained += sub.marksObtained;
    const isPass = sub.marksObtained >= sub.maxMarks * 0.35;

    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(15, y, 180, 6.5, 'F');
    }

    doc.setDrawColor(226, 232, 240);
    doc.line(15, y + 6.5, 195, y + 6.5);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);

    doc.text(String(idx + 1), 19, y + 4.5);
    doc.setFont('helvetica', 'bold');
    doc.text(sub.subjectName, 35, y + 4.5);
    doc.setFont('helvetica', 'normal');
    doc.text(String(sub.maxMarks), 100, y + 4.5, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.text(String(sub.marksObtained), 130, y + 4.5, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.text(sub.grade, 160, y + 4.5, { align: 'center' });

    if (isPass) {
      doc.setTextColor(21, 128, 61); // green
      doc.text('PASS', 185, y + 4.5, { align: 'center' });
    } else {
      doc.setTextColor(185, 28, 28); // red
      doc.text('FAIL', 185, y + 4.5, { align: 'center' });
    }

    y += 6.5;
  });

  // Table Summary Footer Row
  const pct = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : '0';
  const hasFailed = subjects.some(s => s.marksObtained < s.maxMarks * 0.35);
  const resultStatus = hasFailed ? 'FAIL' : 'PASS';

  doc.setFillColor(226, 232, 240);
  doc.rect(15, y, 180, 8, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('GRAND TOTAL & PERCENTAGE:', 19, y + 5.2);
  doc.text(`${totalMax}`, 100, y + 5.2, { align: 'center' });
  doc.text(`${totalObtained}`, 130, y + 5.2, { align: 'center' });
  doc.text(`${pct}%`, 160, y + 5.2, { align: 'center' });

  if (resultStatus === 'PASS') {
    doc.setTextColor(21, 128, 61);
  } else {
    doc.setTextColor(185, 28, 28);
  }
  doc.text(resultStatus, 185, y + 5.2, { align: 'center' });

  y += 12;
  // Remarks Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(15, y, 180, 20, 2, 2, 'FD');
  
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('CLASS TEACHER REMARKS:', 20, y + 6);
  doc.setFont('helvetica', 'oblique');
  const remarksText = termData.teacherRemarks || 'Good academic performance and steady progress.';
  const wrappedRemarks = doc.splitTextToSize(`"${remarksText}"`, 170);
  doc.text(wrappedRemarks, 20, y + 10);

  y += 28;

  // Signatures Section
  doc.setDrawColor(148, 163, 184);
  doc.line(15, y + 12, 50, y + 12);
  doc.line(60, y + 12, 95, y + 12);
  doc.line(105, y + 12, 140, y + 12);
  doc.line(150, y + 12, 185, y + 12);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('Parent Signature', 32.5, y + 17, { align: 'center' });
  doc.text('Teacher Signature', 77.5, y + 17, { align: 'center' });
  doc.text('Coordinator', 122.5, y + 17, { align: 'center' });
  doc.text('Principal / Seal', 167.5, y + 17, { align: 'center' });

  return doc;
};

export const generateReportCardPdf = (
  student: Student,
  termCode: 'term1' | 'term2' | 'term3',
  schoolInfo: SchoolInfo,
  classRank: string | number
) => {
  const doc = createReportCardPdfDoc(student, termCode, schoolInfo, classRank);
  doc.save(`${student.name.replace(/\s+/g, '_')}_ReportCard_${termCode.toUpperCase()}.pdf`);
};
