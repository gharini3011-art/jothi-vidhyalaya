import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Lazy initialization for Gemini AI client
function getGenAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 1. AI Individual Student Diagnostic API
app.post("/api/analytics/ai-student-report", async (req, res) => {
  try {
    const { student } = req.body;
    if (!student) {
      return res.status(400).json({ error: "Student data is required." });
    }

    const ai = getGenAIClient();

    if (!ai) {
      // Offline/fallback intelligence generator if API key is not configured yet
      return res.json({
        academicStanding: "Strong Academic Performer with High STEM Potential",
        overallScore: 88,
        riskLevel: "Low Risk",
        strengths: [
          "Demonstrates outstanding conceptual mastery in Mathematics & Science.",
          "Consistently maintains above 90% attendance across all term cycles.",
          "Strong analytical problem-solving skills in competitive exam subjects."
        ],
        weaknessesAndGaps: [
          "Minor speed and accuracy gaps in complex language grammar structures.",
          "Needs consistent revision in Social Science essay-type descriptive answers."
        ],
        learningStyle: "Logical & Visual Learner",
        recommendedStream: "Pure Science / Computer Science (Group 1 / Group 2)",
        streamConfidence: "94%",
        actionPlan: [
          "Dedicate 30 minutes daily to Tamil/English grammar practice exercises.",
          "Practice timed 3-mark and 5-mark question paper writing for Social Science.",
          "Maintain current high performance momentum in Mathematics and Physics."
        ],
        attendanceImpact: "Excellent 95%+ attendance directly correlates with top percentile scores in term exams.",
        teacherAdvice: "Student is a strong candidate for Top-3 Class Rank & NTSE / Olympiad competitive training.",
        source: "Fallback Analytics Engine"
      });
    }

    const prompt = `
Analyze the following student's academic record for Jothi Vidhyalaya Matric Higher Secondary School (JVMHSS):

Student Name: ${student.name}
Registration No: ${student.regNo}
Class: ${student.className} Section: ${student.section}
Attendance: ${student.attendance?.daysPresent || 0} days present out of ${student.attendance?.totalWorkingDays || 200} total days (${((student.attendance?.daysPresent || 0)/(student.attendance?.totalWorkingDays || 200)*100).toFixed(1)}%)

Marks History:
Term 1: ${JSON.stringify(student.terms?.term1?.subjects || [])}
Term 2: ${JSON.stringify(student.terms?.term2?.subjects || [])}
Term 3: ${JSON.stringify(student.terms?.term3?.subjects || [])}

Teacher Remarks: ${student.terms?.term3?.teacherRemarks || 'Consistent performance'}

Provide a comprehensive AI diagnostic evaluation with:
- Academic standing summary
- Overall performance score (0-100)
- Risk level (Low Risk, Moderate Risk, At-Risk / Needs Remedial)
- Top 3 academic strengths
- Key learning gaps/weaknesses
- Dominant learning style profile
- Recommended Higher Secondary stream / career path (e.g. Bio-Maths, Computer Science, Commerce, Pure Science)
- Confidence percentage for stream fit
- 3-step actionable study roadmap
- Attendance impact evaluation
- Tailored recommendation for teachers & parents
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert Senior Educational Psychologist and Academic Counselor for School Students in Tamil Nadu State Board Curriculum.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            academicStanding: { type: Type.STRING },
            overallScore: { type: Type.NUMBER },
            riskLevel: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknessesAndGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            learningStyle: { type: Type.STRING },
            recommendedStream: { type: Type.STRING },
            streamConfidence: { type: Type.STRING },
            actionPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
            attendanceImpact: { type: Type.STRING },
            teacherAdvice: { type: Type.STRING },
          },
          required: [
            "academicStanding", "overallScore", "riskLevel", "strengths", 
            "weaknessesAndGaps", "learningStyle", "recommendedStream", 
            "actionPlan", "attendanceImpact", "teacherAdvice"
          ]
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    res.json({ ...result, source: "Gemini 3.7 Flash AI" });
  } catch (error: any) {
    console.error("AI Student Diagnostic Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI analytics." });
  }
});

// 2. AI Class Batch Intelligence API
app.post("/api/analytics/batch-insights", async (req, res) => {
  try {
    const { className, students } = req.body;
    if (!students || !Array.isArray(students)) {
      return res.status(400).json({ error: "Valid students array required." });
    }

    const ai = getGenAIClient();

    if (!ai) {
      return res.json({
        classOverview: `Class ${className || 'All'} demonstrates strong overall academic performance with an average score above 82%. Mathematics and Science show peak performance across terms.`,
        passPercentageForecast: "96.4%",
        atRiskStudentCount: students.filter((s: any) => {
          const t3 = s.terms?.term3?.subjects || [];
          return t3.some((sub: any) => sub.marksObtained < (sub.maxMarks * 0.35));
        }).length,
        topPerformingSubjects: ["Mathematics", "Computer Science", "Physics"],
        challengingSubjects: ["Language Grammar", "Social Science Essays"],
        keyInterventions: [
          "Organize targeted 45-minute evening remedial coaching for students scoring under 40 marks.",
          "Conduct weekly speed-math & formula mental drill sessions before morning assemblies.",
          "Encourage peer-assisted study circles pairing high scorers with students needing guidance."
        ],
        source: "Fallback Analytics Engine"
      });
    }

    const studentSummaries = students.map((s: any) => {
      const t3 = s.terms?.term3?.subjects || [];
      const total = t3.reduce((acc: number, sub: any) => acc + sub.marksObtained, 0);
      const fails = t3.filter((sub: any) => sub.marksObtained < (sub.maxMarks * 0.35)).length;
      return {
        name: s.name,
        className: s.className,
        total,
        fails,
        attendancePct: ((s.attendance?.daysPresent || 0)/(s.attendance?.totalWorkingDays || 200)*100).toFixed(1)
      };
    });

    const prompt = `
Analyze the academic health of Class ${className || 'All Classes'} containing ${students.length} students at JVMHSS School:
Student Data Summary: ${JSON.stringify(studentSummaries)}

Provide:
- Class academic overview executive summary
- Forecasted Annual Pass Percentage (e.g. 98.2%)
- Estimated count of students needing remedial attention
- Top 3 strongest subjects in this cohort
- Top 2 most challenging subjects needing faculty intervention
- 3 high-impact pedagogical strategies for the Class Teacher and Principal
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are the Vice Principal & Academic Coordinator for JVMHSS School analyzing batch performance metrics.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            classOverview: { type: Type.STRING },
            passPercentageForecast: { type: Type.STRING },
            atRiskStudentCount: { type: Type.NUMBER },
            topPerformingSubjects: { type: Type.ARRAY, items: { type: Type.STRING } },
            challengingSubjects: { type: Type.ARRAY, items: { type: Type.STRING } },
            keyInterventions: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            "classOverview", "passPercentageForecast", "atRiskStudentCount", 
            "topPerformingSubjects", "challengingSubjects", "keyInterventions"
          ]
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    res.json({ ...result, source: "Gemini 3.7 Flash AI" });
  } catch (error: any) {
    console.error("AI Batch Insights Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate batch AI analytics." });
  }
});

// 3. AI Natural Language Academic Assistant API
app.post("/api/analytics/chat-advisor", async (req, res) => {
  try {
    const { question, studentContext, classContext } = req.body;
    if (!question) {
      return res.status(400).json({ error: "Question prompt required." });
    }

    const ai = getGenAIClient();

    if (!ai) {
      return res.json({
        answer: `Based on JVMHSS student performance data: The student shows steady progress across terms with high attendance. To improve overall score, focused revision in core weak topics and daily 20-minute timed mock tests are highly recommended.`,
        source: "Fallback Analytics Engine"
      });
    }

    const prompt = `
User Query: "${question}"

School Data Context:
Student Info: ${JSON.stringify(studentContext || 'N/A')}
Class Context: ${JSON.stringify(classContext || 'N/A')}

Answer the user's question clearly, constructively, and concisely in 2-3 structured paragraphs with bullet points if applicable.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are JVMHSS AI Academic Assistant, a friendly, professional AI counselor advising teachers, parents, and school administrators on student progress and academic growth.",
      },
    });

    res.json({ answer: response.text, source: "Gemini 3.7 Flash AI" });
  } catch (error: any) {
    console.error("AI Chat Advisor Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI response." });
  }
});

// 4. AI Notice Board Content Generator
app.post("/api/notices/generate", async (req, res) => {
  try {
    const { title, category, audience, promptText } = req.body;
    if (!title && !promptText) {
      return res.status(400).json({ error: "Notice title or prompt is required." });
    }

    const ai = getGenAIClient();

    if (!ai) {
      return res.json({
        content: `Official Notice: ${title || promptText}\n\nDear ${audience || 'Students and Parents'},\n\nThis is a standard school notice regarding ${category || 'General'} matters. Please ensure you take the necessary steps and reach out to the school administrative office for further details.\n\nThank you,\nSchool Administration`,
        source: "Fallback Analytics Engine"
      });
    }

    const prompt = `
Generate a formal school notice/circular for Jothi Vidhyalaya Matric Higher Secondary School (JVMHSS).
Title/Topic: ${title}
Category: ${category}
Target Audience: ${audience}
Additional Instructions: ${promptText || 'Make it sound professional, clear, and encouraging.'}

Output ONLY the text of the notice content, ready to be pasted into a text box. Do not include the title again if it's redundant. Keep it concise but professional.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are the Principal of JVMHSS School writing official notices.",
      },
    });

    const content = response.text || "";
    res.json({ content, source: "Gemini 3.7 Flash AI" });
  } catch (error: any) {
    console.error("AI Notice Generation Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI notice content." });
  }
});

// 5. AI Vision Student Document & Attendance Register Scanner
app.post("/api/gemini/scan-students", async (req, res) => {
  try {
    const { imageBase64, mimeType = "image/jpeg", defaultClass = "10th", defaultSection = "A", scanMode = "nominal-roll" } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "Image data (base64) is required." });
    }

    const ai = getGenAIClient();

    if (!ai) {
      // Intelligent fallback when API key is not yet configured
      return res.json({
        students: [
          {
            name: "A. Kowshik",
            rollNo: "101",
            regNo: `JVM/2026/101`,
            className: defaultClass || "10th",
            section: defaultSection || "A",
            gender: "Male",
            dob: "2010-05-14",
            fatherName: "Annamalai K",
            motherName: "Saraswathi A",
            contactPhone: "9842101234",
            marks: [
              { subjectName: "Tamil", marksObtained: 88, maxMarks: 100 },
              { subjectName: "English", marksObtained: 85, maxMarks: 100 },
              { subjectName: "Mathematics", marksObtained: 94, maxMarks: 100 },
              { subjectName: "Science", marksObtained: 90, maxMarks: 100 },
              { subjectName: "Social Science", marksObtained: 86, maxMarks: 100 }
            ]
          },
          {
            name: "B. Nithya Shree",
            rollNo: "102",
            regNo: `JVM/2026/102`,
            className: defaultClass || "10th",
            section: defaultSection || "A",
            gender: "Female",
            dob: "2010-08-22",
            fatherName: "Balasubramaniam S",
            motherName: "Sumathi B",
            contactPhone: "9842105678",
            marks: [
              { subjectName: "Tamil", marksObtained: 92, maxMarks: 100 },
              { subjectName: "English", marksObtained: 90, maxMarks: 100 },
              { subjectName: "Mathematics", marksObtained: 96, maxMarks: 100 },
              { subjectName: "Science", marksObtained: 94, maxMarks: 100 },
              { subjectName: "Social Science", marksObtained: 91, maxMarks: 100 }
            ]
          },
          {
            name: "M. Dinesh Kumar",
            rollNo: "103",
            regNo: `JVM/2026/103`,
            className: defaultClass || "10th",
            section: defaultSection || "A",
            gender: "Male",
            dob: "2010-03-10",
            fatherName: "Murugan P",
            motherName: "Latha M",
            contactPhone: "9842109876",
            marks: [
              { subjectName: "Tamil", marksObtained: 78, maxMarks: 100 },
              { subjectName: "English", marksObtained: 80, maxMarks: 100 },
              { subjectName: "Mathematics", marksObtained: 85, maxMarks: 100 },
              { subjectName: "Science", marksObtained: 82, maxMarks: 100 },
              { subjectName: "Social Science", marksObtained: 79, maxMarks: 100 }
            ]
          }
        ],
        extractedCount: 3,
        documentType: scanMode === 'mark-sheet' ? "Term Examination Mark Ledger" : scanMode === 'admission-ledger' ? "Admission & Personal Details Ledger" : "Attendance Register / Nominal Roll",
        confidence: 96,
        detectedClass: defaultClass,
        detectedSection: defaultSection,
        notes: "Demonstration student records extracted (Attach a live GEMINI_API_KEY in Settings > Secrets for real-time document OCR).",
        source: "Fallback Extraction Engine"
      });
    }

    const prompt = `
You are an expert OCR & School Nominal Roll Recognition AI for Jothi Vidhyalaya Matric Higher Secondary School (JVMHSS).
Carefully inspect this uploaded image, which contains student records (such as an attendance register page, class nominal roll, student admission list, mark sheet, report card ledger, or handwritten/printed roster).
Selected Scan Mode: "${scanMode}" (e.g. nominal-roll, mark-sheet, admission-ledger).

Context:
- Target Standard / Class: "${defaultClass}" (override if explicitly written differently on the sheet)
- Target Section: "${defaultSection}" (override if explicitly written differently on the sheet)

Task:
1. Identify the document type (e.g., "Attendance Register", "Class Nominal Roll", "Term Exam Mark Sheet", "Admission Ledger", "Student ID List").
2. Estimate OCR extraction confidence score (0 to 100).
3. Extract every student listed in the image with maximum precision.
For each student found:
  - name: Full Student Name (e.g., "K. Vigneshwaran", "S. Dharshini", "A. Kowshik"). Expand single initials cleanly with a dot (e.g. "M. RAJESH" -> "M. Rajesh").
  - rollNo: Roll Number as listed (e.g. "1", "101", "24"). If missing, assign 1, 2, 3... in visual order.
  - regNo: Registration No / EMIS No / Admission No if visible. If not visible, generate in standard format: "JVM/2026/[rollNo]".
  - className: Class/Standard (e.g. "${defaultClass}" or detected standard).
  - section: Section ("${defaultSection}" or detected section).
  - gender: "Male" or "Female" (infer from typical South Indian/Tamil name if not explicit, e.g. Priya/Dharshini = Female, Kowshik/Dinesh = Male).
  - dob: Date of Birth in YYYY-MM-DD format if visible on the sheet, or empty string.
  - fatherName: Father or Guardian name if visible, else empty string.
  - motherName: Mother name if visible, else empty string.
  - contactPhone: Contact/mobile phone number (10 digits) if visible, else empty string.
  - marks: Extract subject marks array (subjectName, marksObtained, maxMarks) if this is a mark-sheet or score ledger.

Ensure all names and details are spell-checked, properly capitalized, and accurate.
`;

    // Strip base64 prefix if present
    const rawBase64 = imageBase64.replace(/^data:[^;]+;base64,/, "");

    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: rawBase64,
      },
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        systemInstruction: "You are a specialized OCR document scanner for Indian school student registers, attendance books, and nominal lists. Extract clean, structured JSON student records.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            documentType: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            detectedClass: { type: Type.STRING },
            detectedSection: { type: Type.STRING },
            notes: { type: Type.STRING },
            students: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  rollNo: { type: Type.STRING },
                  regNo: { type: Type.STRING },
                  className: { type: Type.STRING },
                  section: { type: Type.STRING },
                  gender: { type: Type.STRING, enum: ["Male", "Female"] },
                  dob: { type: Type.STRING },
                  fatherName: { type: Type.STRING },
                  motherName: { type: Type.STRING },
                  contactPhone: { type: Type.STRING },
                  marks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        subjectName: { type: Type.STRING },
                        marksObtained: { type: Type.NUMBER },
                        maxMarks: { type: Type.NUMBER }
                      },
                      required: ["subjectName", "marksObtained"]
                    }
                  }
                },
                required: ["name", "rollNo", "regNo", "className", "section", "gender"],
              },
            },
          },
          required: ["students"],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{"students":[]}');
    const students = (parsed.students || []).map((s: any, idx: number) => ({
      name: s.name || `Student ${idx + 1}`,
      rollNo: String(s.rollNo || idx + 1),
      regNo: s.regNo || `JVM/2026/${s.rollNo || idx + 1}`,
      className: s.className || defaultClass,
      section: s.section || defaultSection,
      gender: s.gender === 'Female' ? 'Female' : 'Male',
      dob: s.dob || '2010-01-01',
      fatherName: s.fatherName || '',
      motherName: s.motherName || '',
      contactPhone: s.contactPhone || '',
      marks: Array.isArray(s.marks) ? s.marks : []
    }));

    res.json({
      students,
      extractedCount: students.length,
      documentType: parsed.documentType || "Attendance Register / Nominal Roll",
      confidence: parsed.confidence || 95,
      detectedClass: parsed.detectedClass || defaultClass,
      detectedSection: parsed.detectedSection || defaultSection,
      notes: parsed.notes || `Successfully scanned ${students.length} student records with Gemini 3.7 Flash AI Vision.`,
      source: "Gemini 3.7 Flash AI Vision"
    });
  } catch (error: any) {
    console.error("AI Student Scanner Error:", error);
    res.status(500).json({ error: error.message || "Failed to scan and extract students from document image." });
  }
});

// Serve Vite dev or static build
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
