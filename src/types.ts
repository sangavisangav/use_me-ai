export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  isAnonymous: boolean;
  photoURL?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  liked?: boolean;
  disliked?: boolean;
  bookmarked?: boolean;
  triggerTab?: string | null;
  triggerSubtab?: 'build' | 'analyze' | null;
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  company?: string;
  createdAt: number;
  messages: Message[];
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: number;
  summary?: string;
  analysis?: string;
  parsedText?: string;
}

export interface ResumeAnalysis {
  atsScore: number;
  grammarScore: number;
  formattingScore: number;
  suggestions: string[];
  missingSkills: string[];
  weakPoints: string[];
  strengthOverview: string;
  industryComparison: string;
}

export interface TailoredResume {
  company: string;
  role: string;
  objective: string;
  technicalSkills: string[];
  softSkills: string[];
  projects: {
    title: string;
    description: string;
    technologies: string[];
  }[];
  experience: {
    role: string;
    company: string;
    duration: string;
    highlights: string[];
  }[];
  education: {
    degree: string;
    school: string;
    year: string;
  }[];
  certifications: string[];
  achievements: string[];
}

export interface CompanyPrepData {
  name: string;
  overview: string;
  interviewProcess: string[];
  eligibilityCriteria: string;
  latestHiringPattern: string;
  technicalQuestions: { question: string; answer: string; topic: string }[];
  hrQuestions: { question: string; answer: string }[];
  codingQuestions: { question: string; solution: string; language: string; explanation: string }[];
  domainQuestions: {
    python: { question: string; answer: string }[];
    java: { question: string; answer: string }[];
    sql: { question: string; answer: string }[];
    dbms: { question: string; answer: string }[];
    os: { question: string; answer: string }[];
    networking: { question: string; answer: string }[];
  };
  aptitudeQuestions: { question: string; answer: string; explanation: string }[];
  behavioralQuestions: { question: string; framework: string }[];
  preparationRoadmap: string[];
  lastMinuteTips: string[];
  difficultyLevel: 'Easy' | 'Medium' | 'Hard';
}

export interface MockInterviewSession {
  id: string;
  company: string;
  role: string;
  currentQuestionIndex: number;
  questions: string[];
  answers: { question: string; answer: string; feedback?: string; score?: number }[];
  overallScore?: number;
  confidenceAnalysis?: string;
  communicationFeedback?: string;
  completed: boolean;
  createdAt: number;
}

export interface CareerGuidance {
  recommendedRoles: { title: string; matchPercentage: number; description: string }[];
  skillsToLearn: string[];
  certifications: { name: string; platform: string; url?: string }[];
  courses: { name: string; source: string }[];
  projects: { title: string; description: string; difficulty: string }[];
  roadmap: string[];
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  timestamp: number;
  read: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  language: 'English' | 'Tamil' | 'Hinglish' | 'Thanglish';
  voiceEngine: string;
  voiceSpeed: number;
}

export interface SavedResume {
  id: string;
  title: string;
  company: string;
  role: string;
  content: string;
  createdAt: number;
}
