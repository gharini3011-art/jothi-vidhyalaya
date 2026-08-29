import React, { useState, useRef } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { 
  createGoogleSheetForMarks, 
  fetchGoogleSheetData, 
  signInWithGoogleForSheets 
} from '../../utils/googleSheets';
import { 
  FileSpreadsheet, ExternalLink, Download, Upload, CheckCircle2, 
  AlertCircle, RefreshCw, X, Shield, Sparkles, Copy, FileText, Check
} from 'lucide-react';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultClass?: string;
  defaultTerm?: 'term1' | 'term2' | 'term3';
}

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({
  isOpen,
  onClose,
  defaultClass = 'All',
  defaultTerm = 'term3'
}) => {
  const { students, schoolClassesOnly, updateStudentMarks, updateCustomExamMarks, customExamNames } = useSchool();

  const [selectedClass, setSelectedClass] = useState<string>(defaultClass);
  const [selectedTerm, setSelectedTerm] = useState<string>(defaultTerm);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [copiedSuccess, setCopiedSuccess] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  
  // Recent Created Sheets History
  const [createdSheets, setCreatedSheets] = useState<{ title: string; url: string; date: string; studentCount: number }[]>([]);

  // Tab Mode
  const [activeMode, setActiveMode] = useState<'export' | 'import' | 'paste'>('export');
  
  // Import States
  const [importSheetUrl, setImportSheetUrl] = useState<string>('');
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [pastedTextData, setPastedTextData] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Filter students based on selected class
  const targetStudents = (students || []).filter(
    (s) => s && (selectedClass === 'All' || s.className === selectedClass)
  );

  // Helper to extract student term/custom exam subjects
  const getStudentMarksData = (student: typeof students[0], termOrExam: string) => {
    if (!student) return null;
    if (termOrExam === 'term1' || termOrExam === 'term2' || termOrExam === 'term3') {
      return student.terms?.[termOrExam as 'term1' | 'term2' | 'term3'];
    }
    if (student.customExamMarks && student.customExamMarks[termOrExam]) {
      return student.customExamMarks[termOrExam];
    }
    return student.terms?.term3;
  };

  // Build headers and row data
  const buildSpreadsheetMatrix = () => {
    const subjectSet = new Set<string>();
    targetStudents.forEach((st) => {
      const termData = getStudentMarksData(st, selectedTerm);
      termData?.subjects?.forEach((sub) => {
        if (sub.subjectName) subjectSet.add(sub.subjectName);
      });
    });
    const subjectList = Array.from(subjectSet);

    const headers = [
      'Registration No',
      'Roll No',
      'Student Name',
      'Class',
      'Section',
      ...subjectList,
      'Total Obtained',
      'Max Total',
      'Percentage (%)',
      'Result Status',
      'Teacher Remarks'
    ];

    const rows = targetStudents.map((st) => {
      const termData = getStudentMarksData(st, selectedTerm);
      const totalObtained = (termData?.subjects || []).reduce((sum, s) => sum + (s.marksObtained || 0), 0);
      const maxTotal = (termData?.subjects || []).reduce((sum, s) => sum + (s.maxMarks || 100), 0);
      const pct = maxTotal > 0 ? ((totalObtained / maxTotal) * 100).toFixed(1) : '0';
      const hasFailed = (termData?.subjects || []).some((s) => (s.marksObtained || 0) < ((s.maxMarks || 100) * 0.35));
      const status = hasFailed ? 'FAIL' : 'PASS';

      const subjectMarks = subjectList.map((subName) => {
        const subObj = termData?.subjects?.find((s) => s.subjectName === subName);
        return subObj ? subObj.marksObtained : 0;
      });

      return [
        st.regNo,
        st.rollNo,
        st.name,
        st.className,
        st.section,
        ...subjectMarks,
        totalObtained,
        maxTotal,
        `${pct}%`,
        status,
        termData?.teacherRemarks || ''
      ];
    });

    return { headers, rows, subjectList };
  };

  // 1-Click Open sheets.new and copy formatted table
  const handleOpenSheetsNewAndCopy = () => {
    if (targetStudents.length === 0) {
      setStatusMessage({ type: 'error', text: 'No student records found in selected filter.' });
      return;
    }
    const { headers, rows } = buildSpreadsheetMatrix();
    const tsvContent = [
      headers.join('\t'),
      ...rows.map((row) => row.join('\t'))
    ].join('\n');

    try {
      navigator.clipboard.writeText(tsvContent);
    } catch (e) {
      console.warn('Clipboard write warning', e);
    }

    window.open('https://sheets.new', '_blank');

    setStatusMessage({
      type: 'success',
      text: '🚀 Opened Google Sheets in a new tab! All student data is copied to your clipboard — press Ctrl+V (or Cmd+V) inside Google Sheets to paste the table.'
    });
  };

  // 1-Click Copy TSV to Clipboard for Excel / Google Sheets
  const handleCopyTableToClipboard = () => {
    if (targetStudents.length === 0) {
      setStatusMessage({ type: 'error', text: 'No student records found to copy.' });
      return;
    }
    const { headers, rows } = buildSpreadsheetMatrix();
    const tsvContent = [
      headers.join('\t'),
      ...rows.map((row) => row.join('\t'))
    ].join('\n');

    navigator.clipboard.writeText(tsvContent);
    setCopiedSuccess(true);
    setStatusMessage({
      type: 'success',
      text: '✓ Copied table to clipboard! Open Google Sheets or Excel and press Ctrl+V to paste.'
    });
    setTimeout(() => setCopiedSuccess(false), 3000);
  };

  // Download CSV Spreadsheet
  const handleDownloadCSV = () => {
    if (targetStudents.length === 0) {
      setStatusMessage({ type: 'error', text: 'No student records found to export.' });
      return;
    }
    const { headers, rows } = buildSpreadsheetMatrix();
    const csvContent = [
      headers.map((h) => `"${h}"`).join(','),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Student_Marks_${selectedClass}_${selectedTerm}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setStatusMessage({
      type: 'success',
      text: '✓ CSV Spreadsheet downloaded successfully!'
    });
  };

  // Export directly to Google Sheets via OAuth API with instant fallback
  const handleExportToGoogleSheets = async () => {
    if (targetStudents.length === 0) {
      setStatusMessage({ type: 'error', text: 'No student records found in selected class filter.' });
      return;
    }

    setIsSyncing(true);
    setStatusMessage({ type: 'info', text: 'Connecting to Google Sheets API...' });

    try {
      const { headers, rows } = buildSpreadsheetMatrix();
      const documentTitle = `Jothividhyalaya_HSS_Student_Marks_${selectedClass === 'All' ? 'All_Classes' : 'Class_' + selectedClass}_${selectedTerm.toUpperCase()}`;

      const result = await createGoogleSheetForMarks(documentTitle, headers, rows);

      setCreatedSheets((prev) => [
        {
          title: documentTitle,
          url: result.spreadsheetUrl,
          date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          studentCount: targetStudents.length
        },
        ...prev
      ]);

      setStatusMessage({
        type: 'success',
        text: `✓ Created Google Sheet for ${targetStudents.length} students!`
      });
    } catch (err: any) {
      console.warn('Google Sheets API Export warning, falling back to sheets.new:', err);
      // Seamlessly fallback to opening sheets.new with copied data
      handleOpenSheetsNewAndCopy();
    } finally {
      setIsSyncing(false);
    }
  };

  // Import from Google Sheets API
  const handleImportFromGoogleSheets = async () => {
    if (!importSheetUrl.trim()) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid Google Sheet URL or ID.' });
      return;
    }

    setIsImporting(true);
    setStatusMessage({ type: 'info', text: 'Reading values from Google Sheet...' });

    try {
      const values = await fetchGoogleSheetData(importSheetUrl);
      if (!values || values.length <= 1) {
        throw new Error('Spreadsheet appears empty or missing header rows.');
      }
      processSpreadsheetMatrix(values);
    } catch (err: any) {
      console.error('Import Error:', err);
      setStatusMessage({
        type: 'error',
        text: `${err.message || 'Error reading Google Sheet.'} Make sure the sheet is public or use Quick Paste.`
      });
    } finally {
      setIsImporting(false);
    }
  };

  // Parse Matrix Rows (from Google Sheet, CSV File, or Pasted TSV)
  const processSpreadsheetMatrix = (values: (string | number)[][]) => {
    if (values.length <= 1) return;
    const headers = values[0].map((h) => String(h).trim());
    const dataRows = values.slice(1);

    const regNoIdx = headers.findIndex((h) => h.toLowerCase().includes('reg') || h.toLowerCase().includes('registration'));
    const rollNoIdx = headers.findIndex((h) => h.toLowerCase().includes('roll'));
    const nameIdx = headers.findIndex((h) => h.toLowerCase().includes('name'));
    const remarksIdx = headers.findIndex((h) => h.toLowerCase().includes('remark'));

    let updatedCount = 0;

    dataRows.forEach((row) => {
      const rowRegNo = regNoIdx !== -1 ? String(row[regNoIdx]).trim() : '';
      const rowRollNo = rollNoIdx !== -1 ? String(row[rollNoIdx]).trim() : '';
      const rowName = nameIdx !== -1 ? String(row[nameIdx]).trim() : '';

      const student = students.find(
        (s) =>
          (rowRegNo && s.regNo === rowRegNo) ||
          (rowRollNo && s.rollNo === rowRollNo) ||
          (rowName && s.name.toLowerCase() === rowName.toLowerCase())
      );

      if (student) {
        const termData = getStudentMarksData(student, selectedTerm);
        const newRemarks = remarksIdx !== -1 && row[remarksIdx] ? String(row[remarksIdx]) : termData.teacherRemarks;

        const updatedSubjects = (termData.subjects || []).map((sub) => {
          const subIdx = headers.findIndex((h) => h.toLowerCase().trim() === sub.subjectName.toLowerCase().trim());
          if (subIdx !== -1 && row[subIdx] !== undefined) {
            const val = Number(row[subIdx]);
            if (!isNaN(val)) {
              return { ...sub, marksObtained: Math.min(sub.maxMarks, Math.max(0, val)) };
            }
          }
          return sub;
        });

        if (selectedTerm === 'term1' || selectedTerm === 'term2' || selectedTerm === 'term3') {
          updateStudentMarks(student.id, selectedTerm as any, updatedSubjects, newRemarks);
        } else {
          updateCustomExamMarks(student.id, selectedTerm, updatedSubjects, newRemarks);
        }
        updatedCount++;
      }
    });

    setStatusMessage({
      type: 'success',
      text: `✓ Successfully updated marks for ${updatedCount} students!`
    });
  };

  // Import from CSV File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;
      const lines = text.split(/\r\n|\n/).filter((l) => l.trim().length > 0);
      const values = lines.map((line) => {
        // Handle CSV parsing considering quoted values
        return line.split(/,(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/).map((cell) => cell.replace(/^"|"$/g, '').trim());
      });
      processSpreadsheetMatrix(values);
    };
    reader.readAsText(file);
  };

  // Import from Pasted TSV Text
  const handleParsePastedText = () => {
    if (!pastedTextData.trim()) return;
    const lines = pastedTextData.split(/\r\n|\n/).filter((l) => l.trim().length > 0);
    const values = lines.map((line) => line.split(/\t|,/));
    processSpreadsheetMatrix(values);
    setPastedTextData('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 my-8 overflow-hidden">
        
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-emerald-200 hover:text-white p-1 rounded-lg cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-white text-emerald-800 flex items-center justify-center shadow-md shrink-0">
              <FileSpreadsheet className="w-7 h-7" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-700/80 text-emerald-100 text-[10px] font-black border border-emerald-500/50 mb-1">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Google Sheets & Excel Live Sync</span>
              </div>
              <h2 className="text-xl font-black tracking-tight">Student Marks Spreadsheet Center</h2>
            </div>
          </div>
          <p className="text-xs text-emerald-100 max-w-xl">
            Export or copy marks to Google Sheets/Excel, or sync updated student marks back into your school database instantly.
          </p>

          {/* Mode Switcher */}
          <div className="flex bg-emerald-950/60 p-1 rounded-xl mt-4 border border-emerald-700/60 max-w-md">
            <button
              onClick={() => { setActiveMode('export'); setStatusMessage(null); }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeMode === 'export' ? 'bg-amber-400 text-emerald-950 shadow-xs' : 'text-emerald-200 hover:text-white'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Marks</span>
            </button>
            <button
              onClick={() => { setActiveMode('import'); setStatusMessage(null); }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeMode === 'import' ? 'bg-amber-400 text-emerald-950 shadow-xs' : 'text-emerald-200 hover:text-white'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import/Sync</span>
            </button>
            <button
              onClick={() => { setActiveMode('paste'); setStatusMessage(null); }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeMode === 'paste' ? 'bg-amber-400 text-emerald-950 shadow-xs' : 'text-emerald-200 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Quick Paste</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          
          {/* Toast Alert */}
          {statusMessage && (
            <div
              className={`p-3.5 rounded-2xl border text-xs font-bold flex items-start gap-2.5 animate-fadeIn ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-950 border-emerald-300'
                  : statusMessage.type === 'error'
                  ? 'bg-red-50 text-red-950 border-red-300'
                  : 'bg-blue-50 text-blue-950 border-blue-300'
              }`}
            >
              {statusMessage.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
              {statusMessage.type === 'error' && <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />}
              {statusMessage.type === 'info' && <RefreshCw className="w-5 h-5 text-blue-600 shrink-0 animate-spin mt-0.5" />}
              <span className="flex-1">{statusMessage.text}</span>
            </div>
          )}

          {/* Scope Filters */}
          <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">Target Class</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="All">All Classes (1st to 12th)</option>
                {schoolClassesOnly.map((cls) => (
                  <option key={cls} value={cls}>Class {cls}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">Target Exam / Term</label>
              <select
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(e.target.value)}
                className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="term1">Term 1 (Quarterly)</option>
                <option value="term2">Term 2 (Half-Yearly)</option>
                <option value="term3">Term 3 (Annual)</option>
                {customExamNames.map((ename) => (
                  <option key={ename} value={ename}>{ename}</option>
                ))}
              </select>
            </div>
          </div>

          {/* MODE: EXPORT */}
          {activeMode === 'export' && (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-700 shrink-0" />
                  <div>
                    <h4 className="text-xs font-black text-emerald-950">Option 1: Open Google Sheets & Auto-Paste Marks (100% Reliable)</h4>
                    <p className="text-[11px] text-emerald-800">Opens a brand new blank Google Sheet tab and copies all student marks data to your clipboard automatically.</p>
                  </div>
                </div>
                <button
                  onClick={handleOpenSheetsNewAndCopy}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-xs cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4 text-amber-300" />
                  <span>🚀 Open New Google Sheet (sheets.new) & Auto-Copy Marks</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleDownloadCSV}
                  className="bg-slate-900 hover:bg-slate-950 text-white font-black py-3 px-4 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-xs cursor-pointer border border-slate-700"
                >
                  <Download className="w-4 h-4 text-amber-300" />
                  <span>📥 Download CSV Spreadsheet</span>
                </button>

                <button
                  onClick={handleCopyTableToClipboard}
                  className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-black py-3 px-4 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-xs cursor-pointer"
                >
                  {copiedSuccess ? <Check className="w-4 h-4 text-emerald-950" /> : <Copy className="w-4 h-4 text-blue-950" />}
                  <span>📋 Copy Table to Clipboard</span>
                </button>
              </div>

              <div className="pt-2 border-t border-slate-200">
                <button
                  onClick={handleExportToGoogleSheets}
                  disabled={isSyncing}
                  className="w-full bg-blue-900 hover:bg-blue-950 disabled:bg-blue-800 text-white font-black py-3 px-4 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-xs cursor-pointer"
                >
                  {isSyncing ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin text-amber-300" />
                      <span>Syncing with Google Sheets Cloud API...</span>
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet className="w-4 h-4 text-amber-300" />
                      <span>⚡ Sync Directly to Google Drive via API</span>
                    </>
                  )}
                </button>
              </div>

              {createdSheets.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-black text-slate-800 block">Created Google Spreadsheets</span>
                  <div className="space-y-2 max-h-36 overflow-y-auto">
                    {createdSheets.map((sheet, idx) => (
                      <div
                        key={idx}
                        className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 flex items-center justify-between text-xs"
                      >
                        <span className="font-extrabold text-slate-900 truncate">{sheet.title}</span>
                        <a
                          href={sheet.url}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-2.5 py-1 rounded-lg shrink-0 flex items-center gap-1 text-[11px]"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODE: IMPORT */}
          {activeMode === 'import' && (
            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <label className="block text-xs font-extrabold text-slate-800">Option 1: Google Sheet URL or ID</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={importSheetUrl}
                    onChange={(e) => setImportSheetUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMd..."
                    className="flex-1 px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-mono"
                  />
                  <button
                    onClick={handleImportFromGoogleSheets}
                    disabled={isImporting || !importSheetUrl.trim()}
                    className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer flex items-center gap-1.5"
                  >
                    {isImporting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4 text-amber-300" />}
                    <span>Sync</span>
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <label className="block text-xs font-extrabold text-slate-800">Option 2: Upload CSV / Excel File</label>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".csv,.tsv,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full bg-white hover:bg-slate-100 text-slate-800 font-extrabold py-2.5 px-4 rounded-xl border border-slate-300 text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <Upload className="w-4 h-4 text-emerald-600" />
                  <span>Choose CSV / TSV File from Computer</span>
                </button>
              </div>
            </div>
          )}

          {/* MODE: QUICK PASTE */}
          {activeMode === 'paste' && (
            <div className="space-y-3">
              <label className="block text-xs font-extrabold text-slate-800">
                Paste Excel or Google Sheets Rows (Ctrl+V)
              </label>
              <textarea
                rows={6}
                value={pastedTextData}
                onChange={(e) => setPastedTextData(e.target.value)}
                placeholder="Paste tabular data here directly from Excel or Google Sheets (Headers + Rows)..."
                className="w-full p-3 rounded-2xl border border-slate-300 font-mono text-xs bg-slate-50 text-slate-900 focus:ring-2 focus:ring-emerald-500"
              />
              <button
                onClick={handleParsePastedText}
                disabled={!pastedTextData.trim()}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-black py-3 rounded-2xl text-xs shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-amber-300" />
                <span>Process Pasted Data & Sync Student Marks</span>
              </button>
            </div>
          )}

          {/* Authentication Section */}
          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs bg-slate-50 p-3 rounded-2xl">
            <div className="flex items-center gap-2 text-slate-600 text-[11px]">
              <Shield className="w-4 h-4 text-emerald-700" />
              <span>Google OAuth 2.0 Integration</span>
            </div>

            <button
              onClick={async () => {
                try {
                  const res = await signInWithGoogleForSheets();
                  setStatusMessage({ type: 'success', text: `Signed in as ${res.user.email}!` });
                } catch (e: any) {
                  setStatusMessage({ type: 'error', text: e.message || 'Auth error' });
                }
              }}
              className="bg-white hover:bg-slate-100 text-slate-800 font-extrabold px-3 py-1.5 rounded-xl border border-slate-300 shadow-xs flex items-center gap-2 text-xs cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>Authenticate Google Account</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
