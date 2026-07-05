import { Sparkles, FileText, Briefcase, FileCheck, Layers, HelpCircle, Activity, ChevronRight, Play, UploadCloud } from 'lucide-react';
import { UserProfile, UploadedFile, SavedResume, CompanyPrepData } from '../types';

interface DashboardProps {
  user: UserProfile;
  resumeScore: number;
  mockInterviewScore: number;
  skills: string[];
  recentCompanies: string[];
  uploadedFiles: UploadedFile[];
  savedResumes: SavedResume[];
  setCurrentTab: (tab: string) => void;
  setCompanySearchQuery: (q: string) => void;
}

export default function Dashboard({
  user,
  resumeScore,
  mockInterviewScore,
  skills,
  recentCompanies,
  uploadedFiles,
  savedResumes,
  setCurrentTab,
  setCompanySearchQuery,
}: DashboardProps) {

  const progressSteps = [
    { label: 'Upload Resume', completed: uploadedFiles.length > 0, desc: 'Analyze ATS score & feedback' },
    { label: 'Tailor for Company', completed: savedResumes.length > 0, desc: 'Generate customized resume versions' },
    { label: 'Prepare Company Prep', completed: recentCompanies.length > 0, desc: 'Read Interview Process & technical roadmaps' },
    { label: 'Perform AI Mock Interview', completed: mockInterviewScore > 0, desc: 'Get interactive communication scoring' },
  ];

  const handleQuickCompany = (company: string) => {
    setCompanySearchQuery(company);
    setCurrentTab('interview-prep');
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-8 glass-panel rounded-3xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-full text-[10px] font-bold tracking-wider uppercase backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Core Interview Suite
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight font-display">
            Welcome back, <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-300 via-purple-300 to-indigo-200">{user.displayName || 'Candidate'}</span>!
          </h1>
          <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
            Prepare, tailor, and polish your job profile using real-time company insights and cutting-edge Gemini 3.5 Flash intelligence.
          </p>
        </div>
        <div className="flex gap-3 shrink-0 relative z-10">
          <button
            onClick={() => setCurrentTab('resume-builder')}
            className="px-5 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white font-bold rounded-2xl flex items-center gap-2.5 shadow-lg shadow-blue-500/20 text-xs transition-all cursor-pointer hover:scale-[1.02]"
          >
            <FileText className="w-4 h-4" /> Tailor Resume
          </button>
          <button
            onClick={() => setCurrentTab('chat')}
            className="px-5 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold rounded-2xl text-xs transition-all cursor-pointer backdrop-blur-md"
          >
            Open Chat
          </button>
        </div>
      </div>

      {/* Main Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Resume Score Glass Card */}
        <div className="glass-card rounded-3xl p-6 flex flex-col justify-between shadow-xl hover:border-white/15 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-500/15 rounded-2xl text-blue-300 border border-blue-500/20">
              <FileCheck className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Resume Health</span>
          </div>
          <div className="flex items-center gap-6 my-2">
            {/* Circular Progress Ring */}
            <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90">
                <circle cx="48" cy="48" r="40" className="stroke-white/10 fill-none" strokeWidth="8" />
                <circle
                  cx="48" cy="48" r="40"
                  className="stroke-blue-400 fill-none transition-all duration-1000"
                  strokeWidth="8"
                  strokeDasharray="251"
                  strokeDashoffset={251 - (251 * (resumeScore || 0)) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-2xl font-black text-white">{resumeScore || 0}%</span>
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-200">ATS Rating</h3>
              <p className="text-xs text-slate-400 mt-1 leading-normal">
                {resumeScore >= 80 ? 'Excellent profile strength.' : resumeScore >= 50 ? 'Needs slight keywords optimization.' : 'Analyze your resume to get feedback.'}
              </p>
              <button
                onClick={() => setCurrentTab('resume-builder')}
                className="text-xs text-blue-300 hover:text-blue-200 font-bold mt-2 flex items-center gap-1 cursor-pointer transition-colors"
              >
                Optimize Now <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mock Interview Score Card */}
        <div className="glass-card rounded-3xl p-6 flex flex-col justify-between shadow-xl hover:border-white/15 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-500/15 rounded-2xl text-purple-300 border border-purple-500/20">
              <Briefcase className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Interview Readiness</span>
          </div>
          <div className="flex items-center gap-6 my-2">
            <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90">
                <circle cx="48" cy="48" r="40" className="stroke-white/10 fill-none" strokeWidth="8" />
                <circle
                  cx="48" cy="48" r="40"
                  className="stroke-purple-400 fill-none transition-all duration-1000"
                  strokeWidth="8"
                  strokeDasharray="251"
                  strokeDashoffset={251 - (251 * (mockInterviewScore || 0)) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-2xl font-black text-white">{mockInterviewScore || 0}%</span>
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-200">Mock Score</h3>
              <p className="text-xs text-slate-400 mt-1 leading-normal">
                {mockInterviewScore >= 80 ? 'Superb communication delivery!' : mockInterviewScore >= 50 ? 'Good focus. Refine tech responses.' : 'Begin simulated practice to evaluate.'}
              </p>
              <button
                onClick={() => setCurrentTab('interview-prep')}
                className="text-xs text-purple-300 hover:text-purple-200 font-bold mt-2 flex items-center gap-1 cursor-pointer transition-colors"
              >
                Practice Interview <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Active Core Skills Card */}
        <div className="glass-card rounded-3xl p-6 flex flex-col shadow-xl hover:border-white/15 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-amber-500/15 rounded-2xl text-amber-300 border border-amber-500/20">
              <Layers className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Core Competencies</span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-1 max-h-[100px] overflow-y-auto custom-scrollbar">
            {skills.length > 0 ? (
              skills.map((skill, index) => (
                <span key={index} className="px-2 py-0.5 bg-white/5 text-slate-300 text-[10px] rounded-md border border-white/5 font-medium">
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500 italic leading-relaxed">No skills recorded yet. Upload a resume to populate skills automatically!</span>
            )}
          </div>
          <button
            onClick={() => setCurrentTab('resume-builder')}
            className="text-xs text-amber-300 hover:text-amber-200 font-bold mt-auto pt-4 flex items-center gap-1 cursor-pointer transition-colors"
          >
            Manage Skills <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Progress tracker & quick companies */}
        <div className="lg:col-span-2 space-y-6">
          {/* Progress Tracker Card */}
          <div className="glass-card rounded-3xl p-6 shadow-xl">
            <h2 className="text-base font-bold text-slate-200 flex items-center gap-2 mb-6 font-display">
              <Activity className="w-5 h-5 text-blue-400" /> Placement Progress Tracker
            </h2>
            <div className="space-y-6 relative before:absolute before:left-5 before:top-2 before:bottom-2 before:w-[2px] before:bg-white/10">
              {progressSteps.map((step, index) => (
                <div key={index} className="flex gap-4 relative z-10 items-start">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${
                    step.completed
                      ? 'bg-blue-500/20 border-blue-400 text-blue-300 shadow-lg shadow-blue-500/20'
                      : 'bg-white/5 border-white/10 text-slate-500'
                  } backdrop-blur-sm`}>
                    {step.completed ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <span className="text-xs font-black">{index + 1}</span>
                    )}
                  </div>
                  <div>
                    <h4 className={`text-sm font-bold ${step.completed ? 'text-slate-200' : 'text-slate-500'}`}>
                      {step.label}
                    </h4>
                    <p className="text-xs text-slate-450 mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Company Selection Grid */}
          <div className="glass-card rounded-3xl p-6 shadow-xl">
            <h2 className="text-base font-bold text-slate-200 flex items-center gap-2 mb-4 font-display">
              <Briefcase className="w-5 h-5 text-purple-400" /> Popular Premium Companies
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {['TCS', 'Infosys', 'Accenture', 'Wipro', 'Capgemini', 'Zoho', 'Microsoft', 'Google'].map((company) => {
                const colors: Record<string, string> = {
                  Google: 'border-red-500/20 text-red-300 hover:bg-red-500/10 hover:border-red-500/40',
                  Microsoft: 'border-blue-500/20 text-blue-300 hover:bg-blue-500/10 hover:border-blue-500/40',
                  Zoho: 'border-amber-500/20 text-amber-300 hover:bg-amber-500/10 hover:border-amber-500/40',
                  TCS: 'border-teal-500/20 text-teal-300 hover:bg-teal-500/10 hover:border-teal-500/40',
                  Accenture: 'border-purple-500/20 text-purple-300 hover:bg-purple-500/10 hover:border-purple-500/40',
                  Infosys: 'border-indigo-500/20 text-indigo-300 hover:bg-indigo-500/10 hover:border-indigo-500/40',
                };
                const style = colors[company] || 'border-white/10 text-slate-300 bg-white/5 hover:bg-white/10 hover:border-white/20';
                return (
                  <button
                    key={company}
                    onClick={() => handleQuickCompany(company)}
                    className={`p-3 border rounded-2xl text-xs font-bold transition-all text-center flex flex-col items-center gap-1 hover:scale-[1.02] cursor-pointer backdrop-blur-sm ${style}`}
                  >
                    <span className="text-sm font-extrabold">{company}</span>
                    <span className="text-[10px] text-slate-400 font-medium">Prep Handbook</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column: Recent Items list */}
        <div className="space-y-6">
          {/* Recent Files list */}
          <div className="glass-card rounded-3xl p-6 shadow-xl">
            <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2 mb-4 font-display">
              <UploadCloud className="w-5 h-5 text-blue-400" /> Uploaded Documents
            </h2>
            <div className="space-y-3">
              {uploadedFiles.length > 0 ? (
                uploadedFiles.slice(0, 3).map((file) => (
                  <div key={file.id} className="p-3 bg-white/5 border border-white/5 hover:border-white/15 rounded-xl flex items-center justify-between gap-3 transition-colors backdrop-blur-sm">
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-slate-300 truncate">{file.name}</p>
                      <p className="text-[10px] text-slate-500">{(file.size / 1024).toFixed(1)} KB • {new Date(file.uploadedAt).toLocaleDateString()}</p>
                    </div>
                    <button
                      onClick={() => setCurrentTab('resume-builder')}
                      className="text-[10px] font-bold text-blue-300 hover:text-white px-2.5 py-1.5 bg-blue-500/10 rounded-lg border border-blue-500/20 cursor-pointer transition-colors"
                    >
                      Review
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 border border-dashed border-white/10 rounded-2xl">
                  <p className="text-xs text-slate-500">No documents uploaded.</p>
                </div>
              )}
            </div>
          </div>

          {/* Saved Resumes list */}
          <div className="glass-card rounded-3xl p-6 shadow-xl">
            <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2 mb-4 font-display">
              <FileText className="w-5 h-5 text-purple-400" /> Saved Tailored Resumes
            </h2>
            <div className="space-y-3">
              {savedResumes.length > 0 ? (
                savedResumes.slice(0, 3).map((res) => (
                  <div key={res.id} className="p-3 bg-white/5 border border-white/5 hover:border-white/15 rounded-xl flex items-center justify-between gap-3 transition-colors backdrop-blur-sm">
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-slate-300 truncate">{res.title}</p>
                      <p className="text-[10px] text-slate-500">{res.company} • {res.role}</p>
                    </div>
                    <button
                      onClick={() => setCurrentTab('saved-docs')}
                      className="text-[10px] font-bold text-purple-300 hover:text-white px-2.5 py-1.5 bg-purple-500/10 rounded-lg border border-purple-500/20 cursor-pointer transition-colors"
                    >
                      View
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 border border-dashed border-white/10 rounded-2xl">
                  <p className="text-xs text-slate-500">No tailored resumes saved.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
