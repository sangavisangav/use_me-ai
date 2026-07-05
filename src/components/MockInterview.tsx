import { useState, useRef, useEffect } from 'react';
import { Sparkles, Play, StopCircle, RefreshCw, Send, Mic, MicOff, CheckCircle2, ChevronRight, Award, Loader2, AlertCircle } from 'lucide-react';
import { UserProfile, MockInterviewSession } from '../types';

interface MockInterviewProps {
  user: UserProfile;
  selectedCompany?: string;
  onSessionComplete: (score: number) => void;
}

export default function MockInterview({
  user,
  selectedCompany,
  onSessionComplete,
}: MockInterviewProps) {
  const [company, setCompany] = useState(selectedCompany || 'Zoho');
  const [role, setRole] = useState('Software Engineer');
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  
  // Current session details
  const [session, setSession] = useState<MockInterviewSession | null>(null);
  const [evaluation, setEvaluation] = useState<any>(null);
  const recognitionRef = useRef<any>(null);

  // Speech-to-text setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setUserAnswer((prev) => (prev ? prev + ' ' + text : text));
        setListening(false);
      };

      rec.onerror = (e: any) => {
        console.error(e);
        setListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition is not supported or permitted in this environment. Try typing instead!');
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

  const handleStartInterview = async () => {
    if (!company.trim()) return;
    setLoading(true);

    // Initial mock questions list
    const sampleQuestions = [
      `How do you handle memory management in Python, and what is the difference between garbage collection and reference counting?`,
      `Explain a scenario where you would use a NoSQL database over a relational database like PostgreSQL or MySQL.`,
      `Describe a challenging programming project you built. What were the core constraints, and how did you resolve them?`,
      `Why do you wish to join ${company}, and how does your personal background align with our culture?`,
    ];

    const newSession: MockInterviewSession = {
      id: 'mock_' + Date.now(),
      company,
      role,
      currentQuestionIndex: 0,
      questions: sampleQuestions,
      answers: [],
      completed: false,
      createdAt: Date.now(),
    };

    setSession(newSession);
    setActive(true);
    setLoading(false);
    setEvaluation(null);
    setUserAnswer('');
  };

  const handleSubmitAnswer = async () => {
    if (!session || !userAnswer.trim() || loading) return;
    setLoading(true);

    const currentQuestion = session.questions[session.currentQuestionIndex];

    try {
      const response = await fetch('/api/evaluate-mock-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company: session.company,
          role: session.role,
          question: currentQuestion,
          answer: userAnswer,
        }),
      });

      if (!response.ok) {
        let errorMsg = 'Failed to evaluate answer';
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

      const evalData = await response.json();
      setEvaluation(evalData);

      // Save answer response to session
      const updatedAnswers = [
        ...session.answers,
        {
          question: currentQuestion,
          answer: userAnswer,
          feedback: evalData.feedback,
          score: evalData.score,
        },
      ];

      const updatedSession = {
        ...session,
        answers: updatedAnswers,
      };

      setSession(updatedSession);
    } catch (err: any) {
      console.error(err);
      alert(`Error scoring answer: ${err?.message || 'Please verify server connection.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleNextQuestion = () => {
    if (!session) return;
    const nextIndex = session.currentQuestionIndex + 1;
    const isCompleted = nextIndex >= session.questions.length;

    if (isCompleted) {
      // Calculate total score
      const total = session.answers.reduce((sum, a) => sum + (a.score || 0), 0);
      const finalScore = Math.round(total / session.answers.length);
      
      const updatedSession = {
        ...session,
        currentQuestionIndex: nextIndex,
        completed: true,
        overallScore: finalScore,
        confidenceAnalysis: evaluation?.confidenceFeedback || 'Good articulation pacing.',
        communicationFeedback: evaluation?.communicationFeedback || 'Clear logic structure.',
      };
      
      setSession(updatedSession);
      onSessionComplete(finalScore);
    } else {
      const updatedSession = {
        ...session,
        currentQuestionIndex: nextIndex,
      };
      setSession(updatedSession);
      setEvaluation(null);
      setUserAnswer('');
    }
  };

  const handleReset = () => {
    setActive(false);
    setSession(null);
    setEvaluation(null);
    setUserAnswer('');
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      <div className="space-y-2">
        <h1 className="text-2xl font-black text-white tracking-tight">AI Interactive Mock Interview</h1>
        <p className="text-xs text-slate-350">
          Simulate a real-time question-by-question technical and cultural interview. Deliver voice/text responses and receive instant HR feedback.
        </p>
      </div>

      {!active ? (
        <div className="max-w-md mx-auto glass-card rounded-3xl p-8 space-y-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="text-center relative z-10">
            <div className="inline-flex items-center justify-center p-3 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-2xl mb-4">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-md font-bold text-slate-200">Set Up Your Simulation</h3>
            <p className="text-xs text-slate-500 mt-1">Select parameters to kick off the customized mock session.</p>
          </div>

          <div className="space-y-4 relative z-10">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Company</label>
              <input
                type="text"
                placeholder="e.g. TCS, Infosys, Zoho..."
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-blue-400 placeholder-slate-500 backdrop-blur-sm transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Job Role</label>
              <input
                type="text"
                placeholder="e.g. Software Engineer..."
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-blue-400 placeholder-slate-500 backdrop-blur-sm transition-all"
              />
            </div>

            <button
              onClick={handleStartInterview}
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 text-xs cursor-pointer"
            >
              <Play className="w-4 h-4 text-white animate-pulse" /> Start Interview Round
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Question & Answer panel */}
          <div className="lg:col-span-2 space-y-6">
            {session && !session.completed && (
              <div className="glass-card rounded-3xl p-6 space-y-6 shadow-xl">
                {/* Question Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Interactive Mock Session</span>
                    <h3 className="text-sm font-bold text-slate-200 mt-1">{session.company} • {session.role}</h3>
                  </div>
                  <span className="px-3 py-1 bg-blue-500/20 text-blue-305 border border-blue-500/30 rounded-lg text-xs font-bold">
                    Q {session.currentQuestionIndex + 1} of {session.questions.length}
                  </span>
                </div>

                {/* The Active Question */}
                <div className="p-5 bg-white/5 border border-white/10 rounded-2xl relative overflow-hidden backdrop-blur-sm">
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-500" />
                  <p className="text-sm font-bold text-slate-100 leading-relaxed">
                    "{session.questions[session.currentQuestionIndex]}"
                  </p>
                </div>

                {/* Answer Inputs */}
                {!evaluation && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Your Response</label>
                        <button
                          onClick={toggleListening}
                          className={`text-xs font-bold px-3 py-1 border rounded-lg flex items-center gap-1 cursor-pointer transition-all ${
                            listening
                              ? 'bg-red-500/20 border-red-500/30 text-red-400 animate-pulse'
                              : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                          {listening ? 'Stop Recording' : 'Speak Answer'}
                        </button>
                      </div>
                      <textarea
                        rows={5}
                        placeholder={listening ? 'Vocal capture active. Deliver your solution...' : 'Type your detailed answer response here...'}
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-400 backdrop-blur-sm transition-all custom-scrollbar"
                      />
                    </div>

                    <button
                      onClick={handleSubmitAnswer}
                      disabled={loading || !userAnswer.trim()}
                      className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 text-xs cursor-pointer disabled:opacity-40"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          Evaluating solution metrics...
                        </>
                      ) : (
                        'Submit Answer & Get Score'
                      )}
                    </button>
                  </div>
                )}

                {/* Answer Feedback Display */}
                {evaluation && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl space-y-4 backdrop-blur-md">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                           <CheckCircle2 className="w-4 h-4 text-green-400" /> Answer Evaluated
                        </h4>
                        <span className="text-lg font-black text-green-400">{evaluation.score}/100</span>
                      </div>

                      <div className="space-y-3 text-xs leading-relaxed">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Core Critique:</span>
                          <p className="text-slate-305 mt-0.5">{evaluation.feedback}</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Confidence analysis:</span>
                            <p className="text-slate-350 mt-0.5">{evaluation.confidenceFeedback || 'Good articulation pacing.'}</p>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Communication insights:</span>
                            <p className="text-slate-350 mt-0.5">{evaluation.communicationFeedback || 'Clear logic structure.'}</p>
                          </div>
                        </div>
                        <div className="pt-2 border-t border-white/10">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Model sample Answer (100/100):</span>
                          <p className="text-slate-300 italic mt-0.5">{evaluation.suggestedImprovement}</p>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleNextQuestion}
                      className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/10 text-white font-semibold rounded-xl flex items-center justify-center gap-1.5 text-xs transition-colors cursor-pointer"
                    >
                      {session.currentQuestionIndex === session.questions.length - 1 ? (
                        <>Finish & View Performance Summary 🏆</>
                      ) : (
                        <>Proceed to next Question <ChevronRight className="w-4 h-4" /></>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Compiled Results View */}
            {session && session.completed && (
              <div className="glass-card rounded-3xl p-8 text-center space-y-6 shadow-2xl animate-fade-in relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-2xl pointer-events-none" />
                <div className="inline-flex items-center justify-center p-4 bg-gradient-to-tr from-green-500 to-emerald-600 rounded-full shadow-lg relative z-10">
                  <Award className="w-8 h-8 text-white animate-bounce" />
                </div>
                <div className="relative z-10">
                  <h3 className="text-lg font-bold text-slate-200">Interview Round Complete!</h3>
                  <p className="text-xs text-slate-500 mt-1">Here is your customized placement readiness report.</p>
                </div>

                <div className="p-6 bg-white/5 border border-white/10 rounded-2xl max-w-sm mx-auto backdrop-blur-sm relative z-10">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Aggregate Score</span>
                  <div className="text-4xl font-black text-blue-400 mt-2">{session.overallScore}%</div>
                  <p className="text-xs text-slate-400 mt-2">
                    {session.overallScore && session.overallScore >= 80 ? 'Outstanding! Ready for active rounds.' : 'Solid focus. Refine answers slightly.'}
                  </p>
                </div>

                <div className="text-left space-y-4 max-w-md mx-auto relative z-10">
                  <div className="p-4 bg-white/5 border border-white/10 rounded-xl backdrop-blur-sm">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Vocal Delivery Profile</span>
                    <p className="text-xs text-slate-300 mt-1">{session.confidenceAnalysis}</p>
                  </div>
                  <div className="p-4 bg-white/5 border border-white/10 rounded-xl backdrop-blur-sm">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Grammar & Articulation Feedback</span>
                    <p className="text-xs text-slate-300 mt-1">{session.communicationFeedback}</p>
                  </div>
                </div>

                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/10 text-slate-200 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Configure new Session
                </button>
              </div>
            )}
          </div>

          {/* Right column sidebar stats */}
          <div className="lg:col-span-1">
            <div className="glass-card rounded-3xl p-6 space-y-4 shadow-xl">
              <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider">Session parameters</h3>
              <div className="space-y-3.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Target:</span>
                  <span className="font-bold text-slate-200">{company}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Position:</span>
                  <span className="font-bold text-slate-200">{role}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Status:</span>
                  <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${active ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'bg-white/5 text-slate-500 border border-white/10'}`}>
                    {active ? 'IN PROGRESS' : 'INACTIVE'}
                  </span>
                </div>
              </div>

              {active && session && (
                <div className="pt-4 border-t border-white/10">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Topic Checklist</span>
                  <div className="space-y-2">
                    {session.questions.map((q, idx) => {
                      const answered = idx < session.currentQuestionIndex;
                      const activeItem = idx === session.currentQuestionIndex;
                      return (
                        <div key={idx} className="flex gap-2.5 items-center text-xs">
                          <div className={`w-2.5 h-2.5 rounded-full ${
                            answered ? 'bg-green-400' : activeItem ? 'bg-blue-400 animate-pulse' : 'bg-white/10'
                          }`} />
                          <span className={`truncate ${answered ? 'text-slate-550 line-through' : activeItem ? 'text-slate-200 font-bold' : 'text-slate-500'}`}>
                            Question {idx + 1}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
