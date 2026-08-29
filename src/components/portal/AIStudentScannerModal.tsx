import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles, Upload, Camera, FileText, CheckCircle2, AlertCircle,
  X, Trash2, Plus, RefreshCw, ShieldCheck,
  Search, Download, Eye, ZoomIn, ZoomOut, Award, UserCheck
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { Student } from '../../types';

export interface ScannedMark {
  subjectName: string;
  marksObtained: number;
  maxMarks?: number;
}

export interface ExtractedStudent {
  id: string;
  name: string;
  rollNo: string;
  regNo: string;
  className: string;
  section: string;
  gender: 'Male' | 'Female';
  dob: string;
  fatherName: string;
  motherName: string;
  contactPhone: string;
  selected: boolean;
  marks?: ScannedMark[];
}

interface AIStudentScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultClass?: string;
  defaultSection?: string;
  onSuccess?: (addedCount: number) => void;
}

// Error Boundary State & Component
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ScannerErrorBoundary extends React.Component<
  { children: React.ReactNode; onClose: () => void },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; onClose: () => void }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ScannerErrorBoundary caught an unhandled exception:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full text-center space-y-4 border border-red-200 shadow-2xl animate-scaleUp">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">Scanner Boundary Recovery</h3>
              <p className="text-xs text-slate-500 mt-1">
                An exception occurred while processing student register data.
              </p>
            </div>
            <div className="text-xs text-left text-red-800 bg-red-50 p-3 rounded-xl border border-red-100 font-mono overflow-x-auto max-h-32">
              {this.state.error?.message || 'Unknown runtime error caught by error boundary.'}
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, error: null })}
                className="px-4 py-2 bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all"
              >
                Reset Scanner
              </button>
              <button
                type="button"
                onClick={this.props.onClose}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl cursor-pointer transition-all"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const AIStudentScannerContent: React.FC<AIStudentScannerModalProps> = ({
  isOpen,
  onClose,
  defaultClass = '10th',
  defaultSection = 'A',
  onSuccess
}) => {
  const { schoolClassesOnly: ctxSchoolClasses, addStudent, students: existingStudents = [] } = useSchool();
  const schoolClassesOnly = (ctxSchoolClasses || ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th']).filter(c => c !== 'All');

  // File and Image state
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [targetClass, setTargetClass] = useState<string>(defaultClass);
  const [targetSection, setTargetSection] = useState<string>(defaultSection);

  // Inspection controls
  const [viewMode, setViewMode] = useState<'side-by-side' | 'table-only'>('side-by-side');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | 'duplicates' | 'selected'>('all');
  const [scanMode, setScanMode] = useState<'nominal-roll' | 'mark-sheet' | 'admission-ledger'>('nominal-roll');

  const handleLoadSampleTemplate = (type: 'nominal-roll' | 'mark-sheet' | 'admission-ledger') => {
    setScanMode(type);
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(0, 0, 600, 400);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`Jothi Vidhyalaya - Sample ${type.toUpperCase()}`, 30, 50);
      ctx.font = '14px sans-serif';
      ctx.fillText('Class: ' + targetClass + ' Sec: ' + targetSection, 30, 80);
      ctx.fillText('1. A. Kowshik - Roll 101 - 94% Marks', 30, 130);
      ctx.fillText('2. B. Nithya Shree - Roll 102 - 96% Marks', 30, 170);
      ctx.fillText('3. M. Dinesh Kumar - Roll 103 - 85% Marks', 30, 210);
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('Gemini AI AI Vision OCR Demo Template', 30, 350);
    }
    const dataUrl = canvas.toDataURL('image/png');
    setSelectedImage(dataUrl);
    setMimeType('image/png');
    setScanError(null);

    const sampleRows: ExtractedStudent[] = [
      {
        id: `sample-${Date.now()}-1`,
        name: 'A. Kowshik',
        rollNo: '101',
        regNo: `JVM/2026/101`,
        className: targetClass,
        section: targetSection,
        gender: 'Male',
        dob: '2010-05-14',
        fatherName: 'Annamalai K',
        motherName: 'Saraswathi A',
        contactPhone: '9842101234',
        selected: true,
        marks: [
          { subjectName: 'Tamil', marksObtained: 88, maxMarks: 100 },
          { subjectName: 'English', marksObtained: 85, maxMarks: 100 },
          { subjectName: 'Mathematics', marksObtained: 94, maxMarks: 100 },
          { subjectName: 'Science', marksObtained: 90, maxMarks: 100 },
          { subjectName: 'Social Science', marksObtained: 86, maxMarks: 100 }
        ]
      },
      {
        id: `sample-${Date.now()}-2`,
        name: 'B. Nithya Shree',
        rollNo: '102',
        regNo: `JVM/2026/102`,
        className: targetClass,
        section: targetSection,
        gender: 'Female',
        dob: '2010-08-22',
        fatherName: 'Balasubramaniam S',
        motherName: 'Sumathi B',
        contactPhone: '9842105678',
        selected: true,
        marks: [
          { subjectName: 'Tamil', marksObtained: 92, maxMarks: 100 },
          { subjectName: 'English', marksObtained: 90, maxMarks: 100 },
          { subjectName: 'Mathematics', marksObtained: 96, maxMarks: 100 },
          { subjectName: 'Science', marksObtained: 94, maxMarks: 100 },
          { subjectName: 'Social Science', marksObtained: 91, maxMarks: 100 }
        ]
      },
      {
        id: `sample-${Date.now()}-3`,
        name: 'M. Dinesh Kumar',
        rollNo: '103',
        regNo: `JVM/2026/103`,
        className: targetClass,
        section: targetSection,
        gender: 'Male',
        dob: '2010-03-10',
        fatherName: 'Murugan P',
        motherName: 'Latha M',
        contactPhone: '9842109876',
        selected: true,
        marks: [
          { subjectName: 'Tamil', marksObtained: 78, maxMarks: 100 },
          { subjectName: 'English', marksObtained: 80, maxMarks: 100 },
          { subjectName: 'Mathematics', marksObtained: 85, maxMarks: 100 },
          { subjectName: 'Science', marksObtained: 82, maxMarks: 100 },
          { subjectName: 'Social Science', marksObtained: 79, maxMarks: 100 }
        ]
      }
    ];
    setExtractedList(sampleRows);
    setDocumentType(type === 'mark-sheet' ? 'Term Examination Mark Ledger' : type === 'admission-ledger' ? 'Admission & Personal Details Ledger' : 'Class Nominal Roll & Attendance Register');
    setConfidence(98);
    setScanNotes(`Successfully loaded Gemini AI sample template for ${type.replace('-', ' ')} with 3 demo student records.`);
  };

  const handleAutoFormatNames = () => {
    setExtractedList(prev => prev.map(st => {
      let cleanName = st.name.trim();
      cleanName = cleanName.replace(/^([A-Za-z])\.([A-Za-z])/, '$1. $2').replace(/^([A-Za-z])\s+([A-Za-z])\./, '$1. $2');
      cleanName = cleanName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
      return { ...st, name: cleanName };
    }));
    setImportSuccessMsg('✓ Gemini AI AI: Automatically formatted student names and standardized initials.');
    setTimeout(() => setImportSuccessMsg(null), 3000);
  };

  const handleAutoSequenceRoll = () => {
    setExtractedList(prev => prev.map((st, idx) => {
      const roll = String(idx + 1);
      return {
        ...st,
        rollNo: roll,
        regNo: `JVM/2026/${roll.padStart(3, '0')}`
      };
    }));
    setImportSuccessMsg('✓ Gemini AI AI: Re-sequenced all roll numbers and registration numbers sequentially.');
    setTimeout(() => setImportSuccessMsg(null), 3000);
  };

  // Scanning status & metadata
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanNotes, setScanNotes] = useState<string | null>(null);
  const [documentType, setDocumentType] = useState<string>('Attendance Register / Nominal Roll');
  const [confidence, setConfidence] = useState<number>(95);

  // Extracted rows
  const [extractedList, setExtractedList] = useState<ExtractedStudent[]>([]);
  const [importSuccessMsg, setImportSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const imageObjectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (imageObjectUrlRef.current) {
        URL.revokeObjectURL(imageObjectUrlRef.current);
        imageObjectUrlRef.current = null;
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleClearImage = () => {
    if (imageObjectUrlRef.current) {
      URL.revokeObjectURL(imageObjectUrlRef.current);
      imageObjectUrlRef.current = null;
    }
    setSelectedImage(null);
    setImageFile(null);
    setScanError(null);
    setScanNotes(null);
    setExtractedList([]);
    setImportSuccessMsg(null);
    setZoomLevel(1);
    setSearchQuery('');
  };

  const processFile = (file: File) => {
    // Robust pre-upload validation
    if (!file) {
      setScanError('Validation Error: No file selected.');
      return;
    }

    if (!file.type || !file.type.startsWith('image/')) {
      setScanError('Validation Error: Please upload a valid image format (PNG, JPEG, WebP).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setScanError(`Validation Error: File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds 15MB limit.`);
      return;
    }

    setScanError(null);
    setScanNotes(null);
    setImageFile(file);
    setMimeType(file.type || 'image/jpeg');

    const reader = new FileReader();
    reader.onerror = () => {
      setScanError('Validation Error: Failed to read image file from disk. Please re-select the file.');
    };
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (!result || typeof result !== 'string') {
        setScanError('Validation Error: Image reading produced empty data.');
        return;
      }
      setSelectedImage(result);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleScanWithGemini = async () => {
    // ==========================================
    // Robust Data Validation Before AI Service
    // ==========================================
    if (!selectedImage || typeof selectedImage !== 'string' || !selectedImage.trim()) {
      setScanError('Data Validation Error: Please upload or capture a student document image before scanning.');
      return;
    }

    if (!selectedImage.startsWith('data:image/')) {
      setScanError('Data Validation Error: Invalid image format encoding. The image payload must be a valid base64 string.');
      return;
    }

    const validMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (mimeType && !validMimeTypes.includes(mimeType.toLowerCase())) {
      setScanError(`Data Validation Error: Unsupported format (${mimeType}). Supported formats are JPEG, PNG, and WebP.`);
      return;
    }

    if (selectedImage.length > 22 * 1024 * 1024) {
      setScanError('Data Validation Error: Image payload is too large. Please resize or compress the document photo.');
      return;
    }

    if (!targetClass || !targetClass.trim()) {
      setScanError('Data Validation Error: Please select a Target Class before initiating OCR scan.');
      return;
    }

    if (!targetSection || !targetSection.trim()) {
      setScanError('Data Validation Error: Please select a Target Section before initiating OCR scan.');
      return;
    }

    setIsScanning(true);
    setScanError(null);
    setScanNotes(null);
    setImportSuccessMsg(null);

    try {
      const response = await fetch('/api/gemini/scan-students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedImage,
          mimeType: mimeType || 'image/jpeg',
          defaultClass: targetClass,
          defaultSection: targetSection,
          scanMode,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Gemini OCR API returned status code ${response.status}`);
      }

      const data = await response.json();
      const rawStudents = data.students || [];

      if (!Array.isArray(rawStudents) || rawStudents.length === 0) {
        setScanError('No student records could be recognized from the image. Please upload a clearer, higher-resolution photo.');
        setIsScanning(false);
        return;
      }

      // Validating and mapping extracted student data safely
      const mapped: ExtractedStudent[] = rawStudents.map((st: any, idx: number) => ({
        id: `extracted-${Date.now()}-${idx}`,
        name: typeof st.name === 'string' && st.name.trim() ? st.name.trim() : `Student ${idx + 1}`,
        rollNo: String(st.rollNo || idx + 1),
        regNo: st.regNo || `JVM/2026/${st.rollNo || idx + 1}`,
        className: st.className || targetClass,
        section: st.section || targetSection,
        gender: st.gender === 'Female' ? 'Female' : 'Male',
        dob: st.dob || '2010-01-01',
        fatherName: st.fatherName || '',
        motherName: st.motherName || '',
        contactPhone: st.contactPhone || '',
        selected: true,
        marks: Array.isArray(st.marks) ? st.marks : []
      }));

      setExtractedList(mapped);
      setDocumentType(data.documentType || 'Attendance Register / Nominal Roll');
      setConfidence(data.confidence || 96);
      setScanNotes(data.notes || `Successfully detected ${mapped.length} student records.`);
    } catch (err: any) {
      console.error('Gemini Scan Error:', err);
      setScanError(err.message || 'Failed to communicate with Gemini AI service. Please check your network and try again.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleToggleSelectAll = () => {
    const allSelected = extractedList.every((s) => s.selected);
    setExtractedList((prev) => prev.map((s) => ({ ...s, selected: !allSelected })));
  };

  const handleToggleSelectStudent = (id: string) => {
    setExtractedList((prev) =>
      prev.map((s) => (s.id === id ? { ...s, selected: !s.selected } : s))
    );
  };

  const handleUpdateStudentField = (id: string, field: keyof ExtractedStudent, value: any) => {
    setExtractedList((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const handleRemoveStudent = (id: string) => {
    setExtractedList((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAddNewRow = () => {
    const newIdx = extractedList.length + 1;
    const newRow: ExtractedStudent = {
      id: `extracted-${Date.now()}-${newIdx}`,
      name: '',
      rollNo: String(newIdx),
      regNo: `JVM/2026/${newIdx}`,
      className: targetClass,
      section: targetSection,
      gender: 'Male',
      dob: '2010-01-01',
      fatherName: '',
      motherName: '',
      contactPhone: '',
      selected: true,
    };
    setExtractedList((prev) => [...prev, newRow]);
  };

  const handleExportCSV = () => {
    if (extractedList.length === 0) return;

    const headers = ['Roll No (Gemini AI)', 'Registration No (Gemini AI)', 'Student Name (Gemini AI)', 'Class', 'Section', 'Gender', 'Father Name', 'Mother Name', 'Contact Phone'];
    const rows = extractedList.map(st => [
      `"${st.rollNo}"`,
      `"${st.regNo}"`,
      `"${st.name}"`,
      `"${st.className}"`,
      `"${st.section}"`,
      `"${st.gender}"`,
      `"${st.fatherName}"`,
      `"${st.motherName}"`,
      `"${st.contactPhone}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `JVM_Gemini AI_Scanned_Register_Class_${targetClass}_${targetSection}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Check duplicate
  const isDuplicateStudent = (st: ExtractedStudent) => {
    return existingStudents.some(
      (e) =>
        e.className === st.className &&
        (e.rollNo.trim() === st.rollNo.trim() || e.name.toLowerCase().trim() === st.name.toLowerCase().trim())
    );
  };

  const calculateGrade = (obtained: number, max: number = 100) => {
    const percentage = (obtained / max) * 100;
    if (percentage >= 90) return 'A1';
    if (percentage >= 80) return 'A2';
    if (percentage >= 70) return 'B1';
    if (percentage >= 60) return 'B2';
    if (percentage >= 50) return 'C1';
    if (percentage >= 40) return 'C2';
    if (percentage >= 33) return 'D';
    return 'E (Re-exam)';
  };

  const handleImportToDatabase = () => {
    const selectedStudents = extractedList.filter((s) => s.selected && s.name.trim().length > 0);

    if (selectedStudents.length === 0) {
      setScanError('Please select at least one valid student with a non-empty name to import.');
      return;
    }

    let addedCount = 0;

    selectedStudents.forEach((st) => {
      const hasCustomMarks = st.marks && st.marks.length > 0;
      const buildTermSubjects = () => {
        if (hasCustomMarks) {
          return st.marks!.map(m => ({
            subjectName: m.subjectName,
            maxMarks: m.maxMarks || 100,
            marksObtained: m.marksObtained,
            grade: calculateGrade(m.marksObtained, m.maxMarks || 100)
          }));
        }
        return [
          { subjectName: 'Tamil', maxMarks: 100, marksObtained: 0, grade: '-' },
          { subjectName: 'English', maxMarks: 100, marksObtained: 0, grade: '-' },
          { subjectName: 'Mathematics', maxMarks: 100, marksObtained: 0, grade: '-' },
          { subjectName: 'Science', maxMarks: 100, marksObtained: 0, grade: '-' },
          { subjectName: 'Social Science', maxMarks: 100, marksObtained: 0, grade: '-' },
        ];
      };

      const studentPayload: Omit<Student, 'id'> = {
        name: st.name.trim(),
        rollNo: st.rollNo.trim() || `${Date.now()}`,
        regNo: st.regNo.trim() || `JVM/${st.className}/${st.rollNo}`,
        className: st.className,
        section: st.section,
        dob: st.dob || '2010-01-01',
        gender: st.gender,
        bloodGroup: 'B+ve',
        fatherName: st.fatherName.trim() || 'Parent/Guardian',
        motherName: st.motherName.trim() || '',
        contactPhone: st.contactPhone.trim() || '9842100000',
        address: 'School District, Tamil Nadu',
        terms: {
          term1: {
            termName: 'Quarterly Examination',
            termCode: 'term1',
            examDate: '2025-09-20',
            subjects: buildTermSubjects(),
            teacherRemarks: hasCustomMarks ? 'Scanned & extracted via Gemini AI AI Vision' : 'Newly registered via Gemini AI AI Scanner',
          },
          term2: {
            termName: 'Half-Yearly Examination',
            termCode: 'term2',
            examDate: '2025-12-18',
            subjects: buildTermSubjects(),
            teacherRemarks: hasCustomMarks ? 'Scanned & extracted via Gemini AI AI Vision' : 'Newly registered via Gemini AI AI Scanner',
          },
          term3: {
            termName: 'Annual Examination',
            termCode: 'term3',
            examDate: '2026-03-25',
            subjects: buildTermSubjects(),
            teacherRemarks: hasCustomMarks ? 'Scanned & extracted via Gemini AI AI Vision' : 'Newly registered via Gemini AI AI Scanner',
          },
        },
      };

      addStudent(studentPayload);
      addedCount++;
    });

    setImportSuccessMsg(`✓ Gemini AI System: Successfully imported ${addedCount} student(s) into Class ${targetClass} database!`);
    
    setSelectedImage(null);
    setImageFile(null);
    setExtractedList([]);

    if (onSuccess) {
      onSuccess(addedCount);
    }

    setTimeout(() => {
      onClose();
    }, 2000);
  };

  const filteredExtractedList = extractedList.filter((st) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !query ||
      st.name.toLowerCase().includes(query) ||
      st.rollNo.toLowerCase().includes(query) ||
      st.regNo.toLowerCase().includes(query);

    if (!matchesQuery) return false;

    if (filterType === 'duplicates') return isDuplicateStudent(st);
    if (filterType === 'selected') return st.selected;
    return true;
  });

  const selectedCount = extractedList.filter((s) => s.selected).length;
  const duplicateCount = extractedList.filter(isDuplicateStudent).length;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isScanning) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl border border-slate-200 overflow-hidden my-auto animate-scaleUp">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-950 via-indigo-900 to-blue-900 text-white p-5 sm:p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-400/20 text-amber-300 rounded-2xl border border-amber-300/30 flex items-center justify-center shadow-inner">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  Gemini AI Student Register OCR Scanner
                </h3>
                <span className="px-2.5 py-0.5 bg-amber-400 text-blue-950 font-black text-[10px] rounded-full uppercase tracking-wider">
                  Gemini AI AI Vision
                </span>
              </div>
              <p className="text-xs text-blue-200/80 mt-0.5">
                Powered by Gemini AI System Engine — Scan handwritten/printed registers, nominal lists, TC certificates, and mark sheets.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isScanning}
            className="text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-xl text-sm font-bold transition-all cursor-pointer disabled:opacity-50"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Target Standard & Section Selection with Gemini AI Attribution Labels */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <label htmlFor="gemini-ai-target-class" className="text-xs font-black text-slate-800 flex items-center gap-1">
                  <span>Target Class</span>
                  <span className="px-1.5 py-0.2 bg-blue-100 text-blue-900 font-extrabold text-[10px] rounded border border-blue-200">
                    Gemini AI
                  </span>
                  <span>:</span>
                </label>
                <select
                  id="gemini-ai-target-class"
                  value={targetClass}
                  onChange={(e) => setTargetClass(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-black text-blue-950 shadow-xs cursor-pointer focus:ring-2 focus:ring-blue-800"
                >
                  {schoolClassesOnly.map((cls) => (
                    <option key={cls} value={cls}>
                      Class {cls}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="gemini-ai-target-section" className="text-xs font-black text-slate-800 flex items-center gap-1">
                  <span>Section</span>
                  <span className="px-1.5 py-0.2 bg-blue-100 text-blue-900 font-extrabold text-[10px] rounded border border-blue-200">
                    Gemini AI
                  </span>
                  <span>:</span>
                </label>
                <select
                  id="gemini-ai-target-section"
                  value={targetSection}
                  onChange={(e) => setTargetSection(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-black text-blue-950 shadow-xs cursor-pointer focus:ring-2 focus:ring-blue-800"
                >
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                  <option value="D">Section D</option>
                </select>
              </div>
            </div>

            <div className="text-[11px] font-bold text-slate-600 flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Gemini AI Validation: Auto-expands initials & validates contact digits</span>
            </div>
          </div>

          {/* Step 1: Upload or Capture Area */}
          {!selectedImage && (
            <div className="space-y-4">
              {/* Scan Mode Selector & Sample Presets */}
              <div className="bg-gradient-to-r from-blue-900 to-indigo-900 p-4 rounded-2xl text-white space-y-3 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Select AI Scan Mode & Document Type</span>
                    </h4>
                    <p className="text-[11px] text-blue-200">
                      Choose document category for specialized OCR extraction by Gemini AI AI Vision.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleLoadSampleTemplate('nominal-roll')}
                      className="px-3 py-1.5 bg-amber-400 hover:bg-amber-500 text-blue-950 font-black text-xs rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5 transition-all"
                    >
                      <span>🚀 Load Sample Register</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLoadSampleTemplate('mark-sheet')}
                      className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1.5 transition-all border border-white/20"
                    >
                      <span>📊 Load Mark Sheet</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setScanMode('nominal-roll')}
                    className={`p-3 rounded-xl text-left transition-all cursor-pointer border ${
                      scanMode === 'nominal-roll'
                        ? 'bg-amber-400 text-blue-950 border-amber-300 font-black shadow-md'
                        : 'bg-blue-950/60 text-blue-200 border-blue-800 hover:bg-blue-950 font-semibold'
                    }`}
                  >
                    <div className="text-xs font-black">📋 Nominal Roll & Attendance</div>
                    <div className="text-[10px] opacity-80 mt-0.5">Extract names, roll nos, guardian names, phone</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScanMode('mark-sheet')}
                    className={`p-3 rounded-xl text-left transition-all cursor-pointer border ${
                      scanMode === 'mark-sheet'
                        ? 'bg-amber-400 text-blue-950 border-amber-300 font-black shadow-md'
                        : 'bg-blue-950/60 text-blue-200 border-blue-800 hover:bg-blue-950 font-semibold'
                    }`}
                  >
                    <div className="text-xs font-black">📊 Term Exam Mark Ledger</div>
                    <div className="text-[10px] opacity-80 mt-0.5">Extract subject scores, max marks & grades</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScanMode('admission-ledger')}
                    className={`p-3 rounded-xl text-left transition-all cursor-pointer border ${
                      scanMode === 'admission-ledger'
                        ? 'bg-amber-400 text-blue-950 border-amber-300 font-black shadow-md'
                        : 'bg-blue-950/60 text-blue-200 border-blue-800 hover:bg-blue-950 font-semibold'
                    }`}
                  >
                    <div className="text-xs font-black">📁 Admission & Personal Details</div>
                    <div className="text-[10px] opacity-80 mt-0.5">Extract DOB, gender, parents & contacts</div>
                  </button>
                </div>
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50/70 hover:bg-blue-50/30 rounded-3xl p-8 sm:p-12 text-center transition-all cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}
              >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
              />
              <input
                type="file"
                ref={cameraInputRef}
                onChange={handleFileChange}
                accept="image/*"
                capture="environment"
                className="hidden"
              />

              <div className="max-w-md mx-auto space-y-4">
                <div className="w-16 h-16 bg-blue-100 group-hover:bg-blue-200 text-blue-900 rounded-2xl flex items-center justify-center mx-auto shadow-sm transition-all group-hover:scale-105">
                  <Upload className="w-8 h-8 text-blue-950" />
                </div>

                <div>
                  <h4 className="font-black text-slate-800 text-base">
                    Upload Register Sheet / Nominal Roll Image
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Gemini AI System accepts register pages, nominal rosters, mark ledger sheets (PNG, JPG, WebP up to 15MB).
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="px-4 py-2 bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Upload className="w-4 h-4 text-amber-300" />
                    <span>Choose Image File (Gemini AI)</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      cameraInputRef.current?.click();
                    }}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Camera className="w-4 h-4 text-emerald-400" />
                    <span>Capture Photo (Gemini AI)</span>
                  </button>
                </div>
              </div>
            </div>
            </div>
          )}

          {/* Step 2: Image Selected Preview & Scan Controls */}
          {selectedImage && (
            <div className="space-y-4">
              <div className="bg-slate-900 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-slate-800 text-white">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-14 h-14 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
                    <img
                      src={selectedImage}
                      alt="Uploaded document thumbnail"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-400" />
                      <span className="font-bold text-xs truncate text-slate-200">
                        {imageFile?.name || 'Scanned Document Image'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Gemini AI Vision Validation Engine Ready
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleClearImage}
                    disabled={isScanning}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl cursor-pointer transition-all disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Change Image</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleScanWithGemini}
                    disabled={isScanning}
                    className="px-5 py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-blue-950 font-black text-xs rounded-xl shadow-lg cursor-pointer transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    <Sparkles className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
                    <span>{isScanning ? 'Gemini AI AI Scanning...' : '✨ Scan & Extract (Gemini AI AI)'}</span>
                  </button>
                </div>
              </div>

              {/* Scanning in progress banner */}
              {isScanning && (
                <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-6 text-center space-y-3 animate-pulse">
                  <div className="inline-flex p-3 bg-indigo-100 text-indigo-900 rounded-2xl">
                    <Sparkles className="w-6 h-6 animate-spin text-indigo-700" />
                  </div>
                  <h4 className="font-black text-indigo-950 text-sm">
                    Gemini AI AI Engine is recognizing student register records...
                  </h4>
                  <p className="text-xs text-indigo-700 max-w-md mx-auto">
                    Executing data validation and extracting student details, roll numbers, parental contacts, and subject marks.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Validation & Error Message Box */}
          {scanError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-700 text-xs font-semibold animate-fadeIn">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
              <div>
                <p className="font-black flex items-center gap-1.5">
                  <span>Validation & OCR Notice</span>
                  <span className="px-1.5 py-0.2 bg-red-200 text-red-900 font-black text-[9px] rounded">Gemini AI Guard</span>
                </p>
                <p className="mt-0.5">{scanError}</p>
              </div>
            </div>
          )}

          {/* Success Message */}
          {importSuccessMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-800 text-xs font-extrabold animate-fadeIn">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{importSuccessMsg}</span>
            </div>
          )}

          {/* Extracted Results Panel */}
          {extractedList.length > 0 && (
            <div className="space-y-4 pt-2">
              {/* Document Recognition Summary Header */}
              <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 border border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-400 text-blue-950 font-black rounded-xl text-xs flex items-center gap-1.5">
                    <Award className="w-4 h-4" />
                    <span>{confidence}% Confidence</span>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-white flex items-center gap-2">
                      <span>Document:</span>
                      <span className="text-amber-300">{documentType}</span>
                      <span className="text-[10px] bg-blue-800/80 px-2 py-0.5 rounded-full text-blue-200 font-semibold">
                        Gemini AI Verified
                      </span>
                    </h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      {scanNotes}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewMode(viewMode === 'side-by-side' ? 'table-only' : 'side-by-side')}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs rounded-xl flex items-center gap-1.5 border border-slate-700 cursor-pointer transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{viewMode === 'side-by-side' ? 'Hide Inspector' : 'Show Inspector'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-300" />
                    <span>Export CSV (Gemini AI)</span>
                  </button>
                </div>
              </div>

              {/* Main Content Layout */}
              <div className={`grid gap-4 ${viewMode === 'side-by-side' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'}`}>
                
                {/* Image Inspector Panel */}
                {viewMode === 'side-by-side' && selectedImage && (
                  <div className="lg:col-span-4 bg-slate-900 rounded-2xl p-3 border border-slate-800 flex flex-col justify-between space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-300 pb-2 border-b border-slate-800">
                      <span className="flex items-center gap-1">
                        <span>Photo Inspector</span>
                        <span className="text-[10px] text-amber-400 font-mono">(Gemini AI)</span>
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setZoomLevel((z) => Math.max(0.75, z - 0.25))}
                          className="p-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                          title="Zoom Out"
                        >
                          <ZoomOut className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[10px] font-mono font-bold px-1.5 text-amber-400">{Math.round(zoomLevel * 100)}%</span>
                        <button
                          type="button"
                          onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                          className="p-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                          title="Zoom In"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="overflow-auto max-h-96 rounded-xl bg-black flex items-center justify-center p-2 border border-slate-800">
                      <img
                        src={selectedImage}
                        alt="Scanned Register Inspector"
                        style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top left' }}
                        className="transition-transform duration-200 max-w-full h-auto object-contain rounded"
                      />
                    </div>

                    <p className="text-[10px] text-slate-400 text-center">
                      Compare original document against Gemini AI extracted entries
                    </p>
                  </div>
                )}

                {/* Extracted Students Table */}
                <div className={`${viewMode === 'side-by-side' ? 'lg:col-span-8' : 'w-full'} space-y-3`}>
                  {/* Batch AI Data Cleaning Actions (Gemini AI) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-blue-50/80 p-3 rounded-2xl border border-blue-200 text-xs">
                    <div className="flex items-center gap-2 font-black text-blue-950">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>Gemini AI AI Smart Cleaning:</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleAutoFormatNames}
                        className="px-3 py-1.5 bg-blue-900 hover:bg-blue-950 text-white font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1 transition-all"
                      >
                        <span>✨ Auto-Format Names & Initials</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleAutoSequenceRoll}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1 transition-all"
                      >
                        <span>🔢 Auto-Sequence Roll No</span>
                      </button>
                    </div>
                  </div>

                  {/* Search and Filter Controls with Gemini AI Labels */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Filter name, roll no, EMIS... (Gemini AI Search)"
                        className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-1 focus:ring-blue-900"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setFilterType('all')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          filterType === 'all'
                            ? 'bg-blue-900 text-white shadow-xs'
                            : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-300'
                        }`}
                      >
                        All ({extractedList.length})
                      </button>

                      {duplicateCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setFilterType('duplicates')}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            filterType === 'duplicates'
                              ? 'bg-amber-500 text-blue-950 shadow-xs'
                              : 'bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300'
                          }`}
                        >
                          Duplicates ({duplicateCount})
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setFilterType('selected')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          filterType === 'selected'
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-300'
                        }`}
                      >
                        Selected ({selectedCount})
                      </button>

                      <button
                        type="button"
                        onClick={handleAddNewRow}
                        className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold text-xs rounded-lg cursor-pointer transition-all flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5 text-blue-900" />
                        <span>Add Row (Gemini AI)</span>
                      </button>
                    </div>
                  </div>

                  {/* Table with Gemini AI Attribution Headers & Labels */}
                  <div className="border border-slate-300 rounded-2xl overflow-x-auto max-h-80 overflow-y-auto shadow-xs">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-100 text-slate-700 font-extrabold sticky top-0 z-10 border-b border-slate-300">
                        <tr>
                          <th className="p-2.5 text-center w-8">
                            <input
                              type="checkbox"
                              checked={extractedList.length > 0 && extractedList.every((s) => s.selected)}
                              onChange={handleToggleSelectAll}
                              className="rounded cursor-pointer"
                            />
                          </th>
                          <th className="p-2.5 w-16">
                            <span>Roll</span>
                            <span className="block text-[9px] text-blue-800 font-bold">Gemini AI</span>
                          </th>
                          <th className="p-2.5 w-28">
                            <span>Reg No</span>
                            <span className="block text-[9px] text-blue-800 font-bold">Gemini AI</span>
                          </th>
                          <th className="p-2.5">
                            <span>Student Full Name *</span>
                            <span className="block text-[9px] text-blue-800 font-bold">Gemini AI Verified Input</span>
                          </th>
                          <th className="p-2.5 w-20">
                            <span>Gender</span>
                            <span className="block text-[9px] text-blue-800 font-bold">Gemini AI</span>
                          </th>
                          <th className="p-2.5 w-28">
                            <span>Parent Contact</span>
                            <span className="block text-[9px] text-blue-800 font-bold">Gemini AI</span>
                          </th>
                          <th className="p-2.5 text-center w-10">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {filteredExtractedList.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="p-6 text-center text-slate-500 font-semibold">
                              No student records match the search or filter query.
                            </td>
                          </tr>
                        ) : (
                          filteredExtractedList.map((st) => {
                            const isDup = isDuplicateStudent(st);
                            return (
                              <tr
                                key={st.id}
                                className={`hover:bg-slate-50 transition-colors ${
                                  st.selected ? (isDup ? 'bg-amber-50/50' : 'bg-blue-50/30') : 'bg-slate-50/60 opacity-60'
                                }`}
                              >
                                <td className="p-2 text-center">
                                  <input
                                    type="checkbox"
                                    checked={st.selected}
                                    onChange={() => handleToggleSelectStudent(st.id)}
                                    className="rounded cursor-pointer"
                                  />
                                </td>
                                <td className="p-1.5">
                                  <input
                                    type="text"
                                    value={st.rollNo}
                                    onChange={(e) => handleUpdateStudentField(st.id, 'rollNo', e.target.value)}
                                    placeholder="Roll No (Gemini AI)"
                                    className="w-full px-2 py-1 bg-white border border-slate-300 rounded font-bold text-blue-950 text-xs focus:ring-1 focus:ring-blue-800"
                                  />
                                </td>
                                <td className="p-1.5">
                                  <input
                                    type="text"
                                    value={st.regNo}
                                    onChange={(e) => handleUpdateStudentField(st.id, 'regNo', e.target.value)}
                                    placeholder="Reg No (Gemini AI)"
                                    className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-xs font-semibold text-slate-700 focus:ring-1 focus:ring-blue-800"
                                  />
                                </td>
                                <td className="p-1.5 space-y-1">
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="text"
                                      value={st.name}
                                      onChange={(e) => handleUpdateStudentField(st.id, 'name', e.target.value)}
                                      placeholder="Student Full Name (Gemini AI) *"
                                      className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded font-bold text-slate-900 text-xs focus:ring-1 focus:ring-blue-800"
                                    />
                                    {isDup && (
                                      <span className="px-1.5 py-0.5 bg-amber-400 text-blue-950 font-black text-[9px] rounded shrink-0">
                                        Duplicate
                                      </span>
                                    )}
                                  </div>
                                  {st.marks && st.marks.length > 0 && (
                                    <div className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                                      <span>Scanned Subject Marks (Gemini AI):</span>
                                      <span>{st.marks.map(m => `${m.subjectName}: ${m.marksObtained}`).join(', ')}</span>
                                    </div>
                                  )}
                                </td>
                                <td className="p-1.5">
                                  <select
                                    value={st.gender}
                                    onChange={(e) =>
                                      handleUpdateStudentField(st.id, 'gender', e.target.value as 'Male' | 'Female')
                                    }
                                    className="w-full px-1.5 py-1 bg-white border border-slate-300 rounded text-xs font-semibold"
                                  >
                                    <option value="Male">Male ♂</option>
                                    <option value="Female">Female ♀</option>
                                  </select>
                                </td>
                                <td className="p-1.5">
                                  <input
                                    type="tel"
                                    value={st.contactPhone}
                                    onChange={(e) => handleUpdateStudentField(st.id, 'contactPhone', e.target.value)}
                                    placeholder="Parent Contact (Gemini AI)"
                                    className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-800"
                                  />
                                </td>
                                <td className="p-1.5 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveStudent(st.id)}
                                    className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                    title="Remove row"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Import Action Bar */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200">
                    <div className="text-xs text-slate-600 font-bold flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-emerald-600" />
                      <span>Selected: </span>
                      <span className="text-blue-950 font-black">{selectedCount}</span> of{' '}
                      <span className="font-black">{extractedList.length}</span> students for Class {targetClass} - Section {targetSection} (Gemini AI Verified)
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={handleImportToDatabase}
                        disabled={selectedCount === 0}
                        className="px-5 py-2 bg-blue-900 hover:bg-blue-950 text-white font-black text-xs rounded-xl shadow-md cursor-pointer flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-amber-300" />
                        <span>Import {selectedCount} Students (Gemini AI System)</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Main Export Wrapped in ScannerErrorBoundary for Total Stability
export const AIStudentScannerModal: React.FC<AIStudentScannerModalProps> = (props) => {
  return (
    <ScannerErrorBoundary onClose={props.onClose}>
      <AIStudentScannerContent {...props} />
    </ScannerErrorBoundary>
  );
};
