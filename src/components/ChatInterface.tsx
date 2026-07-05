import { useState, useRef, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, doc, updateDoc, getDocs, query, where, orderBy } from 'firebase/firestore';
import { Send, Mic, MicOff, ThumbsUp, ThumbsDown, Copy, RefreshCw, ArrowRight, Download, BookMarked, Bookmark, Search, Trash2, Sparkles, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { UserProfile, ChatSession, Message, AppSettings } from '../types';

interface ChatInterfaceProps {
  user: UserProfile;
  currentSession: ChatSession | null;
  setCurrentSession: (session: ChatSession | null) => void;
  sessions: ChatSession[];
  setSessions: (sessions: ChatSession[]) => void;
  selectedCompany?: string;
  resumeContext?: string;
  settings: AppSettings;
  onNavigateTab?: (tab: string, subtab?: 'build' | 'analyze') => void;
}

export default function ChatInterface({
  user,
  currentSession,
  setCurrentSession,
  sessions,
  setSessions,
  selectedCompany,
  resumeContext,
  settings,
  onNavigateTab,
}: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentSession?.messages, loading]);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;

      // Set correct language code based on user settings
      if (settings.language === 'Tamil') {
        rec.lang = 'ta-IN';
      } else if (settings.language === 'Hinglish') {
        rec.lang = 'hi-IN'; // Uses Indian English or Hindi for hinglish phonetics
      } else if (settings.language === 'Thanglish') {
        rec.lang = 'ta-IN'; // Phonetic Tamil matching English letters
      } else {
        rec.lang = 'en-US';
      }

      rec.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setInput((prev) => (prev ? prev + ' ' + text : text));
        setListening(false);
      };

      rec.onerror = (e: any) => {
        console.error('Speech recognition error', e);
        setListening(false);
      };

      rec.onend = () => {
        setListening(false);
      };

      recognitionRef.current = rec;
    }
  }, [settings.language]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition is not supported or permitted in this browser framework. Try opening in a new tab.');
      return;
    }

    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      setListening(true);
      recognitionRef.current.start();
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const queryText = textToSend || input;
    if (!queryText.trim() || loading) return;

    if (!textToSend) {
      setInput('');
    }

    let updatedSession = currentSession;

    // Create session if none active
    if (!updatedSession) {
      const newSess: ChatSession = {
        id: 'session_' + Date.now(),
        userId: user.uid,
        title: queryText.slice(0, 30) + '...',
        company: selectedCompany,
        createdAt: Date.now(),
        messages: [],
      };
      updatedSession = newSess;
      setSessions([newSess, ...sessions]);
      setCurrentSession(newSess);
    }

    // Add user message
    const userMsg: Message = {
      id: 'msg_' + Date.now(),
      role: 'user',
      content: queryText,
      timestamp: Date.now(),
    };

    const nextMessages = [...updatedSession.messages, userMsg];
    updatedSession = { ...updatedSession, messages: nextMessages };
    setCurrentSession(updatedSession);
    setLoading(true);

    try {
      // Call server backend proxy endpoint
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages,
          company: selectedCompany,
          language: settings.language,
          resumeContext: resumeContext,
        }),
      });

      if (!response.ok) {
        let errorMsg = 'Failed to fetch from Ask_Me AI Service';
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            errorMsg = errData.error;
          }
        } catch {
          errorMsg = `Server returned status ${response.status} ${response.statusText}`;
        }
        throw new Error(errorMsg);
      }

      const data = await response.json();
      const modelMsg: Message = {
        id: 'msg_' + (Date.now() + 1),
        role: 'model',
        content: data.content,
        timestamp: Date.now(),
        triggerTab: data.triggerTab || null,
        triggerSubtab: data.triggerSubtab || null,
      };

      const finalMessages = [...nextMessages, modelMsg];
      const finalSession = { ...updatedSession, messages: finalMessages };
      
      // Save to sessions state
      setSessions(sessions.map((s) => (s.id === finalSession.id ? finalSession : s)));
      setCurrentSession(finalSession);

      // Persist to Firebase Firestore if logged in
      if (!user.isAnonymous) {
        const sessionRef = doc(db, 'chat_sessions', finalSession.id);
        await addDoc(collection(db, 'chats_history'), {
          sessionId: finalSession.id,
          userId: user.uid,
          messages: finalMessages,
          company: selectedCompany || null,
          title: finalSession.title,
          updatedAt: Date.now(),
        });
      }
    } catch (err: any) {
      console.error(err);
      // Fallback message error
      const errorMsg: Message = {
        id: 'msg_err_' + Date.now(),
        role: 'model',
        content: `⚠️ **Error calling Ask_Me API**: ${err?.message || 'Server error. Please ensure your Gemini API key is verified.'}`,
        timestamp: Date.now(),
      };
      const finalSession = { ...updatedSession, messages: [...nextMessages, errorMsg] };
      setCurrentSession(finalSession);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyResponse = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Response copied to clipboard!');
  };

  const handleLikeDislike = (msgId: string, like: boolean) => {
    if (!currentSession) return;
    const updatedMessages = currentSession.messages.map((m) => {
      if (m.id === msgId) {
        return { ...m, liked: like, disliked: !like };
      }
      return m;
    });
    const updatedSession = { ...currentSession, messages: updatedMessages };
    setCurrentSession(updatedSession);
    setSessions(sessions.map((s) => (s.id === currentSession.id ? updatedSession : s)));
  };

  const handleBookmark = (msgId: string) => {
    if (!currentSession) return;
    const updatedMessages = currentSession.messages.map((m) => {
      if (m.id === msgId) {
        return { ...m, bookmarked: !m.bookmarked };
      }
      return m;
    });
    const updatedSession = { ...currentSession, messages: updatedMessages };
    setCurrentSession(updatedSession);
    setSessions(sessions.map((s) => (s.id === currentSession.id ? updatedSession : s)));
  };

  const handleRegenerate = () => {
    if (!currentSession || currentSession.messages.length === 0) return;
    const lastUserMessage = [...currentSession.messages]
      .reverse()
      .find((m) => m.role === 'user');

    if (lastUserMessage) {
      // Remove last response
      const index = currentSession.messages.lastIndexOf(lastUserMessage);
      const trimmedMessages = currentSession.messages.slice(0, index + 1);
      const updatedSession = { ...currentSession, messages: trimmedMessages };
      setCurrentSession(updatedSession);
      handleSendMessage(lastUserMessage.content);
    }
  };

  const handleContinue = () => {
    if (!currentSession || currentSession.messages.length === 0) return;
    handleSendMessage('Please continue where you left off in your previous answer.');
  };

  const handleExport = () => {
    if (!currentSession) return;
    const formattedText = currentSession.messages
      .map((m) => `[${m.role === 'user' ? 'USER' : 'AI'}]\n${m.content}\n`)
      .join('\n---\n\n');

    const blob = new Blob([formattedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ask_Me_Chat_${selectedCompany || 'General'}_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredSessions = sessions.filter((s) =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-[calc(100vh-140px)] gap-6 animate-fade-in font-sans">
      {/* Sidebar - Sessions history */}
      <div className="w-64 shrink-0 glass-card rounded-3xl p-4 flex flex-col justify-between hidden md:flex shadow-xl">
        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450" />
            <input
              type="text"
              placeholder="Search chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-400 placeholder-slate-500 backdrop-blur-sm transition-all"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar">
            <h3 className="text-[10px] font-bold tracking-wider text-slate-450 uppercase px-1">Conversations</h3>
            {filteredSessions.length > 0 ? (
              filteredSessions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setCurrentSession(s)}
                  className={`w-full text-left p-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-between gap-2 cursor-pointer border ${
                    currentSession?.id === s.id
                      ? 'bg-blue-500/20 border-blue-500/30 text-blue-300'
                      : 'hover:bg-white/5 text-slate-450 hover:text-slate-200 border-transparent hover:border-white/5'
                  }`}
                >
                  <span className="truncate flex-1">{s.title}</span>
                  {s.company && (
                    <span className="px-1.5 py-0.5 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded font-black text-[9px]">
                      {s.company}
                    </span>
                  )}
                </button>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic p-1">No chats found.</p>
            )}
          </div>
        </div>

        {user.isAnonymous && (
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-400 font-semibold backdrop-blur-sm">
            <AlertCircle className="w-4 h-4 inline mr-1 text-amber-400" />
            Guest chats are not saved between sessions.
          </div>
        )}
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 glass-card rounded-3xl flex flex-col justify-between overflow-hidden shadow-2xl relative">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-white/10 bg-white/5 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-xl text-white shadow-md shadow-blue-500/20">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Ask_Me Co-Pilot</h2>
              <p className="text-[10px] text-slate-400">
                {selectedCompany ? `Preparing for ${selectedCompany}` : 'General Career Guidance Mode'} • {settings.language}
              </p>
            </div>
          </div>
          {currentSession && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleExport}
                className="p-2 hover:bg-white/10 text-slate-400 hover:text-slate-200 rounded-xl border border-transparent hover:border-white/10 transition-all cursor-pointer"
                title="Export Conversation"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Message Panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-white/[0.02]">
          {!currentSession || currentSession.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-4">
              <div className="p-4 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-2xl text-white shadow-xl shadow-blue-500/20">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-200">How can I help you prepare today?</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Ask anything about placement prep, specific company parameters, expected questions, resume tips, or behavioral frameworks!
              </p>
              <div className="grid grid-cols-2 gap-2 w-full pt-4">
                {[
                  `"I am attending an interview at TCS"`,
                  `"Suggest OOP concepts for Zoho"`,
                  `"Analyze my formatting standard"`,
                  `"How to crack Accenture technical?"`,
                ].map((sample) => (
                  <button
                    key={sample}
                    onClick={() => handleSendMessage(sample.replace(/"/g, ''))}
                    className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-350 text-xs font-semibold rounded-xl text-left transition-all truncate cursor-pointer backdrop-blur-sm"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {currentSession.messages.map((m) => {
                const isAI = m.role === 'model';
                return (
                  <div key={m.id} className={`flex gap-4 ${isAI ? 'justify-start' : 'justify-end'}`}>
                    {isAI && (
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-black shrink-0 shadow-md">
                        AI
                      </div>
                    )}
                    <div className={`max-w-[85%] rounded-2xl p-4 border shadow-md backdrop-blur-sm ${
                      isAI
                        ? 'bg-white/5 border-white/10 text-slate-200'
                        : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white border-white/10 font-medium'
                    }`}>
                      <div className="prose prose-invert prose-sm max-w-none text-xs leading-relaxed">
                        <ReactMarkdown>{m.content}</ReactMarkdown>
                      </div>

                      {isAI && m.triggerTab && onNavigateTab && (
                        <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fade-in">
                          <div className="space-y-0.5">
                            <p className="text-[11px] font-bold text-blue-300">
                              {m.triggerTab === 'resume-builder'
                                ? m.triggerSubtab === 'analyze'
                                  ? '🔍 Optimize with Resume Analyzer'
                                  : '✍️ Build with Resume Creator'
                                : m.triggerTab === 'interview-prep'
                                ? '📚 Review Company Interview Prep'
                                : '🎯 Launch Live Mock Interview'}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              Would you like to open the dedicated placement tool?
                            </p>
                          </div>
                          <button
                            onClick={() => onNavigateTab(m.triggerTab!, m.triggerSubtab || undefined)}
                            className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white font-bold text-[11px] rounded-lg transition-all shadow-md cursor-pointer shrink-0 self-end sm:self-auto"
                          >
                            Open Tool 🚀
                          </button>
                        </div>
                      )}

                      {isAI && (
                        <div className="flex items-center justify-between mt-4 pt-2.5 border-t border-white/10">
                          <span className="text-[9px] text-slate-500 font-medium">
                            {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleBookmark(m.id)}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${m.bookmarked ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                            >
                              {m.bookmarked ? <BookMarked className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              onClick={() => handleLikeDislike(m.id, true)}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${m.liked ? 'text-blue-400 bg-blue-500/10 border border-blue-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleLikeDislike(m.id, false)}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${m.disliked ? 'text-red-400 bg-red-500/10 border border-red-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                            >
                              <ThumbsDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleCopyResponse(m.content)}
                              className="p-1.5 text-slate-500 hover:text-slate-300 rounded-lg transition-colors cursor-pointer"
                              title="Copy"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {loading && (
                <div className="flex gap-4 justify-start">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-black shrink-0 animate-pulse">
                    AI
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-2 backdrop-blur-sm">
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></span>
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Dock */}
        <div className="p-4 border-t border-white/10 bg-white/5 backdrop-blur-md">
          {currentSession && currentSession.messages.length > 0 && (
            <div className="flex items-center gap-2 mb-3">
              <button
                onClick={handleRegenerate}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-slate-400 hover:text-white rounded-lg flex items-center gap-1.5 transition-all cursor-pointer backdrop-blur-sm"
              >
                <RefreshCw className="w-3 h-3 text-slate-400" /> Regenerate Response
              </button>
              <button
                onClick={handleContinue}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-slate-400 hover:text-white rounded-lg flex items-center gap-1.5 transition-all cursor-pointer backdrop-blur-sm"
              >
                <ArrowRight className="w-3 h-3 text-slate-400" /> Continue Response
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={toggleListening}
              className={`p-3 rounded-xl border transition-all shrink-0 cursor-pointer ${
                listening
                  ? 'bg-red-500/20 border-red-500/30 text-red-400 animate-pulse'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
              title={listening ? 'Listening...' : 'Speech to Text'}
            >
              {listening ? <MicOff className="w-4 h-4 text-red-400" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              placeholder={listening ? 'Listening...' : selectedCompany ? `Ask Ask_Me about ${selectedCompany}...` : 'Ask anything about interviews, resumes...'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              disabled={loading}
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-400 backdrop-blur-sm transition-all"
            />

            <button
              onClick={() => handleSendMessage()}
              disabled={loading || !input.trim()}
              className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white rounded-xl transition-all cursor-pointer shadow-lg shadow-blue-500/20 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <Send className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
