import { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged, signOut, signInAnonymously } from 'firebase/auth';
import { Sparkles, Bell, Menu, User, LogOut, CheckCircle, Search, AlertCircle, FileText, ChevronDown } from 'lucide-react';
import { UserProfile, ChatSession, UploadedFile, SavedResume, AppSettings, SystemNotification, ResumeAnalysis } from './types';

// Component imports
import AuthScreen from './components/AuthScreen';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ChatInterface from './components/ChatInterface';
import ResumeAnalyzer from './components/ResumeAnalyzer';
import ResumeGenerator from './components/ResumeGenerator';
import InterviewPrep from './components/InterviewPrep';
import SavedDocs from './components/SavedDocs';
import Settings from './components/Settings';
import MockInterview from './components/MockInterview';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // States for stats & analytics (saved in memory, optionally persistent)
  const [resumeScore, setResumeScore] = useState(0);
  const [mockInterviewScore, setMockInterviewScore] = useState(0);
  const [skills, setSkills] = useState<string[]>([]);
  const [recentCompanies, setRecentCompanies] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [savedResumes, setSavedResumes] = useState<SavedResume[]>([]);
  const [companySearchQuery, setCompanySearchQuery] = useState('');

  // Conversations sessions state
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);

  // Sub-tabs for specific workflows
  const [resumeBuilderSubtab, setResumeBuilderSubtab] = useState<'build' | 'analyze'>('build');

  // Notifications state
  const [notifications, setNotifications] = useState<SystemNotification[]>([
    {
      id: 'n_1',
      title: 'Welcome to Ask_Me!',
      message: 'Configure your target company parameters and begin placement preparation.',
      type: 'info',
      timestamp: Date.now(),
      read: false,
    }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Global App Settings
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'dark',
    language: 'English',
    voiceEngine: 'Default AI',
    voiceSpeed: 1.0,
  });

  // Handle Firebase Auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || (firebaseUser.isAnonymous ? 'Guest Student' : 'Candidate'),
          isAnonymous: firebaseUser.isAnonymous,
          photoURL: firebaseUser.photoURL || undefined,
        });
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleEnterGuestMode = async () => {
    setAuthLoading(true);
    try {
      await signInAnonymously(auth);
    } catch (err) {
      console.error('Error entering guest mode', err);
      // Fallback local mock user in case Firebase is offline
      setUser({
        uid: 'guest_' + Date.now(),
        email: null,
        displayName: 'Guest Student',
        isAnonymous: true,
      });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      // Reset state variables
      setSessions([]);
      setCurrentSession(null);
      setResumeScore(0);
      setMockInterviewScore(0);
      setSkills([]);
      setRecentCompanies([]);
      setUploadedFiles([]);
      setSavedResumes([]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAnalysisComplete = (score: number, analysis: ResumeAnalysis, rawText?: string) => {
    setResumeScore(score);
    if (analysis.missingSkills) {
      // Add missing skills to learn or skills tracker
      const newSkills = Array.from(new Set([...skills, ...analysis.missingSkills.slice(0, 5)]));
      setSkills(newSkills);
    }
    // Add custom success notification
    setNotifications([
      {
        id: 'n_res_' + Date.now(),
        title: 'ATS Analysis Complete!',
        message: `Your resume scored ${score}/100. Check keywords recommendations.`,
        type: 'success',
        timestamp: Date.now(),
        read: false,
      },
      ...notifications,
    ]);
  };

  const handleSaveSkill = (newSkills: string[]) => {
    const updated = Array.from(new Set([...skills, ...newSkills]));
    setSkills(updated);
  };

  const handleClearChats = () => {
    setSessions([]);
    setCurrentSession(null);
  };

  const handleMockSessionComplete = (score: number) => {
    setMockInterviewScore(score);
    setNotifications([
      {
        id: 'n_mock_' + Date.now(),
        title: 'Mock Interview complete!',
        message: `Evaluation completed with an overall score of ${score}%.`,
        type: 'success',
        timestamp: Date.now(),
        read: false,
      },
      ...notifications,
    ]);
  };

  // Start fresh chat session
  const handleStartNewChat = () => {
    setCurrentSession(null);
    setCurrentTab('chat');
  };

  // Theme support
  const isDark = settings.theme === 'dark';

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="p-4 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-3xl text-white animate-pulse">
          <Sparkles className="w-10 h-10" />
        </div>
        <p className="text-xs text-slate-500 font-bold tracking-widest uppercase animate-pulse">
          Initializing Ask_Me Intelligence Platform...
        </p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onLogin={setUser} onEnterGuest={handleEnterGuestMode} />;
  }

  return (
    <div className="min-h-screen flex relative overflow-hidden font-sans text-slate-100" style={{ background: 'radial-gradient(circle at top right, #3b0764, #1e1b4b, #0f172a)' }}>
      {/* Decorative blurred glow circles from the theme */}
      <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-blue-600/15 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-purple-600/15 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none"></div>
      
      {/* Sidebar Navigation */}
      <Sidebar
        user={user}
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onLogout={handleLogout}
        onStartNewChat={handleStartNewChat}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        
        {/* Universal Application Header */}
        <header className="px-8 py-4 border-b border-white/10 bg-white/5 backdrop-blur-md flex items-center justify-between relative z-40">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-black tracking-widest text-blue-300">Placement Hub</span>
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          </div>

          <div className="flex items-center gap-4 relative">
            {/* Notification Drawer Button */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white relative transition-all cursor-pointer backdrop-blur-md"
              >
                <Bell className="w-4 h-4" />
                {notifications.some(n => !n.read) && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                )}
              </button>

              {/* Notification overlay panel */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 rounded-2xl border border-white/15 bg-slate-900/90 backdrop-blur-xl p-4 shadow-2xl z-50 animate-fade-in">
                  <div className="flex justify-between items-center border-b border-white/10 pb-2 mb-3">
                    <h4 className="text-xs font-black tracking-tight text-slate-200">Workspace Updates</h4>
                    <button
                      onClick={() => {
                        setNotifications(notifications.map(n => ({ ...n, read: true })));
                        setShowNotifications(false);
                      }}
                      className="text-[10px] font-bold text-blue-300 hover:text-blue-200"
                    >
                      Clear alerts
                    </button>
                  </div>
                  <div className="space-y-3.5 max-h-60 overflow-y-auto custom-scrollbar">
                    {notifications.map((n) => (
                      <div key={n.id} className="text-xs leading-relaxed border-b border-white/5 pb-2 last:border-b-0 last:pb-0">
                        <p className="font-bold text-slate-200">{n.title}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile pill identifier */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-extrabold text-xs shadow-md border border-white/10">
                {user.displayName?.charAt(0) || 'U'}
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Route views mounting inside fluid scrollable area */}
        <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          
          {currentTab === 'dashboard' && (
            <Dashboard
              user={user}
              resumeScore={resumeScore}
              mockInterviewScore={mockInterviewScore}
              skills={skills}
              recentCompanies={recentCompanies}
              uploadedFiles={uploadedFiles}
              savedResumes={savedResumes}
              setCurrentTab={setCurrentTab}
              setCompanySearchQuery={setCompanySearchQuery}
            />
          )}

          {currentTab === 'chat' && (
            <ChatInterface
              user={user}
              currentSession={currentSession}
              setCurrentSession={setCurrentSession}
              sessions={sessions}
              setSessions={setSessions}
              selectedCompany={companySearchQuery || undefined}
              resumeContext={uploadedFiles[0]?.parsedText || undefined}
              settings={settings}
              onNavigateTab={(tab, subtab) => {
                setCurrentTab(tab);
                if (subtab) {
                  setResumeBuilderSubtab(subtab);
                }
              }}
            />
          )}

          {currentTab === 'resume-builder' && (
            <div className="space-y-6">
              {/* Dual Tab Navigator */}
              <div className="flex gap-2 p-1 bg-slate-900/40 border border-slate-900 rounded-2xl w-fit">
                <button
                  onClick={() => setResumeBuilderSubtab('build')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    resumeBuilderSubtab === 'build'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Tailor / Build Resume
                </button>
                <button
                  onClick={() => setResumeBuilderSubtab('analyze')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    resumeBuilderSubtab === 'analyze'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Analyze Existing / ATS
                </button>
              </div>

              {resumeBuilderSubtab === 'build' ? (
                <ResumeGenerator
                  user={user}
                  savedResumes={savedResumes}
                  setSavedResumes={setSavedResumes}
                  onSaveSkill={handleSaveSkill}
                />
              ) : (
                <ResumeAnalyzer
                  user={user}
                  uploadedFiles={uploadedFiles}
                  setUploadedFiles={setUploadedFiles}
                  onAnalysisComplete={handleAnalysisComplete}
                />
              )}
            </div>
          )}

          {currentTab === 'interview-prep' && (
            <div className="space-y-8">
              {/* Dual purpose screen: Handbook + Mock Simulator */}
              <div className="flex gap-4 border-b border-slate-900 pb-4">
                <button
                  onClick={() => setCurrentTab('interview-prep')}
                  className="text-xs font-black text-blue-400 tracking-wider uppercase border-b-2 border-blue-500 pb-2"
                >
                  Handbook Preparation
                </button>
                <button
                  onClick={() => setCurrentTab('mock-interview')}
                  className="text-xs font-black text-slate-500 hover:text-slate-300 tracking-wider uppercase pb-2"
                >
                  Live Mock Interview
                </button>
              </div>

              <InterviewPrep
                user={user}
                companySearchQuery={companySearchQuery}
                setCompanySearchQuery={setCompanySearchQuery}
                recentCompanies={recentCompanies}
                setRecentCompanies={setRecentCompanies}
              />
            </div>
          )}

          {currentTab === 'mock-interview' && (
            <div className="space-y-8">
              <div className="flex gap-4 border-b border-slate-900 pb-4">
                <button
                  onClick={() => setCurrentTab('interview-prep')}
                  className="text-xs font-black text-slate-500 hover:text-slate-300 tracking-wider uppercase pb-2"
                >
                  Handbook Preparation
                </button>
                <button
                  onClick={() => setCurrentTab('mock-interview')}
                  className="text-xs font-black text-blue-400 tracking-wider uppercase border-b-2 border-blue-500 pb-2"
                >
                  Live Mock Interview
                </button>
              </div>

              <MockInterview
                user={user}
                selectedCompany={companySearchQuery || undefined}
                onSessionComplete={handleMockSessionComplete}
              />
            </div>
          )}

          {currentTab === 'saved-docs' && (
            <SavedDocs
              user={user}
              savedResumes={savedResumes}
              setSavedResumes={setSavedResumes}
            />
          )}

          {currentTab === 'settings' && (
            <Settings
              user={user}
              settings={settings}
              setSettings={setSettings}
              onClearChats={handleClearChats}
            />
          )}

        </main>
      </div>
    </div>
  );
}
