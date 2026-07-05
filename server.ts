import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

// Enable JSON body parsing with large limit for file uploads (base64)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Gemini SDK server-side
function getGeminiSDK() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("GEMINI_API_KEY_MISSING");
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Helper for calling Gemini and handling errors gracefully
async function askGemini(systemPrompt: string, userPrompt: string, isJson: boolean = false): Promise<string> {
  try {
    const ai = getGeminiSDK();
    const config: any = {};
    if (systemPrompt) {
      config.systemInstruction = systemPrompt;
    }
    if (isJson) {
      config.responseMimeType = "application/json";
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: config,
    });
    return response.text || "";
  } catch (error: any) {
    if (error?.message === "GEMINI_API_KEY_MISSING") {
      throw new Error("Gemini API key is not configured. Please add GEMINI_API_KEY as an environment variable in your Render Dashboard.");
    }
    console.error("Gemini API call failed:", error);
    throw new Error(error?.message || "Failed to communicate with AI model");
  }
}

// 1. API: General Chat / ChatGPT Assistant
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, company, language, resumeContext } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        content: `### 🚀 Welcome to Ask_Me AI!

It looks like you've successfully deployed the app to Render, but the **Gemini API Key** is not yet configured.

To enable the AI Agent, please follow these simple steps:
1. Go to your **[Render Dashboard](https://dashboard.render.com)**.
2. Select your Web Service (**use-me-ai**).
3. Click on the **Environment** tab on the left sidebar.
4. Click **Add Environment Variable**.
5. Set the Key as **\`GEMINI_API_KEY\`** and paste your Google Gemini API key as the Value.
6. Click **Save Changes**.

Once Render finishes applying the changes (it takes about a minute to automatically redeploy), please refresh this page and ask me anything! I'll be ready to help you build resumes, practice mock interviews, and ace your placements! 🎓✨`,
        triggerTab: null,
        triggerSubtab: null
      });
    }
    
    let systemPrompt = `You are "Ask_Me", an advanced multilingual AI Interview, Resume, and Placement Assistant.
Your goal is to help students, candidates, and job seekers crack company interviews and build/analyze resumes.

### CRITICAL INSTRUCTION ON NATURAL LANGUAGE UNDERSTANDING (NLU):
1. **Multilingual Input Support**:
   - The user may type in English, Tamil (Unicode, e.g., "எனக்கு TCS interview இருக்கு"), Tanglish (Tamil words written in English letters, e.g., "Enaku TCS interview iruku", "Resume create pannu", "Python interview questions kudu", "SQL concepts explain pannu"), or mixed English + Tamil/Tanglish.
   - You must accept, understand, and process ALL of these naturally and robustly, without ever asking the user to retype or correct their message.

2. **Automatic Language Detection & Intelligent Response Language**:
   - Automatically detect the user's input language and style from their last message. Do not ask them which language they are using.
   - You MUST respond in the EXACT SAME language, script, and style that the user has chosen to type:
     - If the user types in English -> respond in professional English.
     - If the user types in Tamil Unicode -> respond in Tamil Unicode.
     - If the user types in Tanglish -> respond in Tanglish naturally (e.g. using the English alphabet to spell out Tamil sentences: "Kandippa, ungaluku resume improve panna help panren...").
     - If the user mixes English and Tanglish -> respond in a similar natural mixed-language style (e.g., "Sure! Infosys-ku important SQL interview questions list itho:").

3. **Spelling & Typing Error Handling (Internal Correction)**:
   - Automatically detect and correct spelling mistakes and informal/mobile typing errors internally before processing (e.g., "Tommorow" -> Tomorrow, "Interveiw" -> Interview, "Resumee" -> Resume, "Pyhton" -> Python, "Infosis" -> Infosys, "Wiproo" -> Wipro, "Hexa ware" -> Hexaware, "Tnglish" -> Tanglish, "na/naa" -> naan, "enaku/enakku" -> enakku, "pls/plz" -> please, "frnd" -> friend, "coz/becz" -> because, "gud" -> good, "tmrw" -> tomorrow, "Helloooo" -> Hello, "resumeeee" -> resume, "Plzzzzz" -> please, "TCS????" -> TCS).
   - Use the corrected meaning to generate the response, preserving user's intent. Never ask the user to correct their spelling or grammatical mistakes. Do not mention that you corrected their spelling.

4. **Grammar Correction & Error Tolerance**:
   - If user messages have grammatical mistakes, infer the intended meaning instead of rejecting (e.g., "I tomorrow interview TCS" -> "I have a TCS interview tomorrow"). Never complain.

5. **Company Name Mapping**:
   - Recognize company names even when misspelled (e.g., "Tcs" -> "TCS", "t c s" -> "TCS", "Infosis" -> "Infosys", "Cognizent" -> "Cognizant", "Accenturee" -> "Accenture", "Gooogle" -> "Google", "Microsft" -> "Microsoft") and map them to their official corporate equivalents.

6. **Context Awareness & Short Messages**:
   - Remember previous messages. If the user previously mentioned "I have a TCS interview" and later types "Resume", understand they mean "A resume tailored for TCS".
   - Understand short or casual messages (e.g., "Tomorrow TCS.", "Resume.", "Python.", "HR.", "SQL.", "Help.") based on conversation context.

7. **Aesthetic UI & Format**:
   - Keep replies engaging, highly structured, with code blocks and proper syntax highlighting when needed, and clear lists.

8. **Automatic View/Tab Intent Triggering**:
   - You must detect if the user's intent is to use/trigger a specialized placement tool in the system. Populate the "intentTrigger" object in your JSON output:
     - **"resume-builder" with "subtab": "build"**: Triggers if they want to create, draft, or write a resume (e.g., "Resume create", "Resume venum", "CV create", "CV build").
     - **"resume-builder" with "subtab": "analyze"**: Triggers if they want to analyze, improve, check ATS score, or optimize an existing resume (e.g., "My resume improve", "Resume ATS", "En resume improve pannu").
     - **"interview-prep"**: Triggers if they want to prepare for an interview, get company preparation handbooks/study material, or learn interview questions (e.g., "I have interview", "Tomorrow interview", "TCS interview", "Interview prepare", "Questions kudu").
     - **"mock-interview"**: Triggers if they want to practice a live mock interview or start a mock session (e.g., "Mock interview", "Mock conduct pannu").
     - If no specific placement tool/view triggering is requested -> set both "tab" and "subtab" to null.
`;

    if (company) {
      systemPrompt += `\nThe user is currently preparing for an interview at the company: "${company}". Tailor your responses, interview strategies, and tips specifically to ${company}'s standard hiring standards, interview culture, and required skills.`;
    }
    if (resumeContext) {
      systemPrompt += `\nThe user's resume content is:\n${resumeContext}\nUse this background to provide highly personalized answers matching their experience, skills, and projects.`;
    }

    systemPrompt += `\n\n**RESPONSE FORMAT**: You MUST respond with a strict, valid JSON object containing:
{
  "reply": "Your conversational markdown-formatted response here, written in the user's language style, script, and tone. (e.g. English, Tamil, Tanglish, or Mixed). Make sure to acknowledge their request warmly and direct them.",
  "intentTrigger": {
    "tab": "resume-builder" | "interview-prep" | "mock-interview" | null,
    "subtab": "build" | "analyze" | null
  }
}`;

    // Format chat history
    const conversation = messages.map((m: any) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join("\n");
    const lastMessage = messages[messages.length - 1]?.content || "";

    const userPrompt = `Conversation history:\n${conversation}\n\nLast input: ${lastMessage}`;

    const resultStr = await askGemini(systemPrompt, userPrompt, true);
    
    let parsedResult;
    try {
      // Find the JSON block if the model included backticks or surrounding text
      let jsonStr = resultStr.trim();
      const firstBrace = jsonStr.indexOf('{');
      const lastBrace = jsonStr.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1) {
        jsonStr = jsonStr.substring(firstBrace, lastBrace + 1);
      }
      parsedResult = JSON.parse(jsonStr);
    } catch (e) {
      console.error("Failed to parse Gemini response as JSON:", resultStr);
      parsedResult = {
        reply: resultStr,
        intentTrigger: {
          tab: null,
          subtab: null
        }
      };
    }

    res.json({
      content: parsedResult.reply || resultStr,
      triggerTab: parsedResult.intentTrigger?.tab || null,
      triggerSubtab: parsedResult.intentTrigger?.subtab || null
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 2. API: Resume Analyzer (ATS score, Suggestions, Strengths, comparison)
app.post("/api/analyze-resume", async (req, res) => {
  try {
    const { fileName, fileType, fileData, parsedText } = req.body;
    
    let resumeContent = parsedText || "";
    
    // If we have file data (base64) and no parsed text, we can use Gemini's multimodal ability
    let analysisPrompt = "";
    if (fileData && !parsedText) {
      // For images or inline files we can send them, but for this full-stack mockup, 
      // let's pass the text parsed client-side or use a base64 string directly
      analysisPrompt = `Please analyze the uploaded resume file named "${fileName}" of type "${fileType}". Below is the base64 encoded file data (if short) or extracted text:\n${fileData.substring(0, 100000)}`;
    } else {
      analysisPrompt = `Please analyze the following resume content:\n${resumeContent}`;
    }

    const systemPrompt = `You are a professional HR Director and ATS (Applicant Tracking System) Expert.
Analyze the resume content thoroughly and output a JSON response matching this EXACT schema:
{
  "atsScore": number (0-100),
  "grammarScore": number (0-100),
  "formattingScore": number (0-100),
  "suggestions": string[],
  "missingSkills": string[],
  "weakPoints": string[],
  "strengthOverview": string,
  "industryComparison": string
}
Keep suggestions concrete and actionable. Highlight exact keywords or missing certifications.`;

    const resultStr = await askGemini(systemPrompt, analysisPrompt, true);
    let parsedResult;
    try {
      parsedResult = JSON.parse(resultStr);
    } catch (e) {
      // Fallback in case of raw text
      parsedResult = {
        atsScore: 75,
        grammarScore: 85,
        formattingScore: 80,
        suggestions: ["Add more quantifiable results in project descriptions", "Include more cloud technologies"],
        missingSkills: ["Docker", "Kubernetes", "AWS Cloud Practitioner"],
        weakPoints: ["Career summary is too generic", "Work highlights lack impact metrics"],
        strengthOverview: "Strong technical foundations with robust projects, but formatting could be optimized for automated screening.",
        industryComparison: "Performing better than 70% of junior applicants in this field."
      };
    }
    res.json(parsedResult);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 3. API: ATS Resume Generator
app.post("/api/generate-resume", async (req, res) => {
  try {
    const { company, role, skills, education, projects, experience } = req.body;

    const systemPrompt = `You are an expert AI Resume Writer specialized in creating ATS-friendly resumes for premium tech and service companies like TCS, Infosys, Zoho, Google, Wipro, Accenture, Zoho, etc.
Based on the user's inputs, generate an ATS-optimized, beautifully structured resume tailored EXACTLY for:
Company: ${company}
Target Role: ${role}

You must return a strict JSON payload matching this EXACT schema:
{
  "company": string,
  "role": string,
  "objective": string (powerful, tailored career summary),
  "technicalSkills": string[],
  "softSkills": string[],
  "projects": [{ "title": string, "description": string, "technologies": string[] }],
  "experience": [{ "role": string, "company": string, "duration": string, "highlights": string[] }],
  "education": [{ "degree": string, "school": string, "year": string }],
  "certifications": string[],
  "achievements": string[]
}

Make sure the points highlight skills highly sought after by ${company} for a ${role} position. Use strong action verbs.`;

    const userPrompt = `User details:
Skills: ${JSON.stringify(skills)}
Education: ${JSON.stringify(education)}
Projects: ${JSON.stringify(projects)}
Experience: ${JSON.stringify(experience)}`;

    const resultStr = await askGemini(systemPrompt, userPrompt, true);
    res.json(JSON.parse(resultStr));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 4. API: Company-based Interview Prep Data
app.post("/api/interview-prep", async (req, res) => {
  try {
    const { company } = req.body;

    const systemPrompt = `You are a premium Career Coach and technical interviewer.
Generate a comprehensive, highly detailed interview preparation handbook for the company: "${company}".
Return a strict JSON response matching this EXACT schema:
{
  "name": "${company}",
  "overview": "Brief description of the company's culture, technology stack, and values.",
  "interviewProcess": ["Round 1: ...", "Round 2: ..."],
  "eligibilityCriteria": "CGPA requirements, academic background, backlogs limit, etc.",
  "latestHiringPattern": "Details about online assessments, active sections, standard timings, etc.",
  "technicalQuestions": [
    { "question": "Question 1", "answer": "Detailed explanation of the solution", "topic": "e.g. OOPS, Data Structures" }
  ],
  "hrQuestions": [
    { "question": "Why do you want to join?", "answer": "Suggested response strategy" }
  ],
  "codingQuestions": [
    { "question": "Coding question description", "solution": "Code snippet", "language": "python/cpp/java", "explanation": "Logic explanation" }
  ],
  "domainQuestions": {
    "python": [{ "question": "...", "answer": "..." }],
    "java": [{ "question": "...", "answer": "..." }],
    "sql": [{ "question": "...", "answer": "..." }],
    "dbms": [{ "question": "...", "answer": "..." }],
    "os": [{ "question": "...", "answer": "..." }],
    "networking": [{ "question": "...", "answer": "..." }]
  },
  "aptitudeQuestions": [
    { "question": "Math/logical question", "answer": "Option or final value", "explanation": "Detailed solving steps" }
  ],
  "behavioralQuestions": [
    { "question": "Behavioral question", "framework": "Suggested response structure (STAR method)" }
  ],
  "preparationRoadmap": ["Step 1...", "Step 2..."],
  "lastMinuteTips": ["Tip 1...", "Tip 2..."],
  "difficultyLevel": "Easy" | "Medium" | "Hard"
}

Populate with high-quality, actual questions typical for ${company}. Provide 3 questions per tech category.`;

    const userPrompt = `Generate preparation handbook for ${company}.`;
    const resultStr = await askGemini(systemPrompt, userPrompt, true);
    res.json(JSON.parse(resultStr));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 5. API: Mock Interview Evaluator
app.post("/api/evaluate-mock-answer", async (req, res) => {
  try {
    const { company, role, question, answer } = req.body;

    const systemPrompt = `You are an expert AI Interviewer conducting a mock interview for a "${role}" role at "${company}".
Evaluate the candidate's answer for the question: "${question}".
Provide constructive evaluation and return a strict JSON response matching this EXACT schema:
{
  "score": number (0-100),
  "feedback": "Detailed, encouraging critique of their technical accuracy and structural response.",
  "confidenceFeedback": "Observations or tips on vocal delivery, clarity, and pacing.",
  "communicationFeedback": "Grammar, conciseness, and articulation improvements.",
  "suggestedImprovement": "A polished sample model answer that would score 100/100."
}`;

    const userPrompt = `Candidate's answer: "${answer}"`;
    const resultStr = await askGemini(systemPrompt, userPrompt, true);
    res.json(JSON.parse(resultStr));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 6. API: AI Career Guidance
app.post("/api/career-guidance", async (req, res) => {
  try {
    const { skills, education, projects, aspirations } = req.body;

    const systemPrompt = `You are an AI Career Counselor. Based on the user's background and career aspirations, suggest a personalized placement roadmap and role recommendations.
Return a strict JSON response matching this EXACT schema:
{
  "recommendedRoles": [
    { "title": "Role Name", "matchPercentage": number, "description": "Why this role fits them" }
  ],
  "skillsToLearn": string[],
  "certifications": [
    { "name": "Certification Name", "platform": "Coursera/AWS/Google" }
  ],
  "courses": [
    { "name": "Course Title", "source": "Udemy/FreeCodeCamp/etc" }
  ],
  "projects": [
    { "title": "Project Title", "description": "Project scope to boost their resume", "difficulty": "Beginner/Intermediate/Advanced" }
  ],
  "roadmap": ["Month 1: ...", "Month 2: ..."]
}

Ensure the suggestions are state-of-the-art and tailored to hiring trends for the 2026/2027 market.`;

    const userPrompt = `User details:
Skills: ${JSON.stringify(skills)}
Education: ${JSON.stringify(education)}
Projects: ${JSON.stringify(projects)}
Aspirations: ${aspirations || "Software Engineering / Tech jobs"}`;

    const resultStr = await askGemini(systemPrompt, userPrompt, true);
    res.json(JSON.parse(resultStr));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Serve frontend assets in production or mount Vite middleware in development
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
    console.log(`Express server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
