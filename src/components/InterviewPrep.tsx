import { useState, useEffect } from 'react';
import { Search, Sparkles, BookOpen, Clock, Code, HelpCircle, ArrowRight, Loader2, Bookmark, Compass, Award, ExternalLink } from 'lucide-react';
import { UserProfile, CompanyPrepData } from '../types';

interface InterviewPrepProps {
  user: UserProfile;
  companySearchQuery: string;
  setCompanySearchQuery: (q: string) => void;
  recentCompanies: string[];
  setRecentCompanies: (companies: string[]) => void;
}

export default function InterviewPrep({
  user,
  companySearchQuery,
  setCompanySearchQuery,
  recentCompanies,
  setRecentCompanies,
}: InterviewPrepProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<CompanyPrepData | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'technical' | 'coding' | 'domain' | 'aptitude' | 'hr'>('overview');

  const fetchPrepData = async (comp: string) => {
    if (!comp.trim()) return;
    setLoading(true);
    setData(null);

    try {
      const response = await fetch('/api/interview-prep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company: comp }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch prep info.');
      }

      const prep: CompanyPrepData = await response.json();
      setData(prep);

      // Save to recent searches
      if (!recentCompanies.includes(prep.name)) {
        setRecentCompanies([prep.name, ...recentCompanies]);
      }
    } catch (err) {
      console.error(err);
      alert('Could not retrieve company information. Please ensure your Gemini key is active.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (companySearchQuery) {
      fetchPrepData(companySearchQuery);
    }
  }, [companySearchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPrepData(companySearchQuery);
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      {/* Header Search Banner */}
      <div className="p-8 glass-panel rounded-3xl relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="max-w-xl space-y-4 relative z-10">
          <h1 className="text-2xl font-black text-white tracking-tight">Company Preparation Suite</h1>
          <p className="text-xs text-slate-350">
            Search any tech firm or services giant (TCS, Infosys, Zoho, Microsoft, Google) to build a robust prep handbook instantly.
          </p>

          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450" />
              <input
                type="text"
                placeholder="e.g. Zoho, Accenture, Microsoft..."
                value={companySearchQuery}
                onChange={(e) => setCompanySearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-blue-400 placeholder-slate-500 backdrop-blur-sm transition-all"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-lg shadow-blue-500/20 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-12 h-12 text-blue-400 animate-spin" />
          <p className="text-xs text-slate-400 font-bold">Assembling complete preparation handbook & domain roadmaps...</p>
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left panel options sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <div className="glass-card rounded-3xl p-4 space-y-1.5 shadow-xl">
              <div className="p-3 border-b border-white/10 mb-2 text-center">
                <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Preparation Guide</span>
                <h3 className="text-lg font-black text-white mt-1">{data.name}</h3>
                <span className="inline-block mt-2 px-2.5 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-md text-[10px] font-bold">
                  Difficulty: {data.difficultyLevel}
                </span>
              </div>

              {[
                { id: 'overview', label: 'Company Overview', icon: Compass },
                { id: 'technical', label: 'Technical & HR Questions', icon: HelpCircle },
                { id: 'coding', label: 'Coding Playground', icon: Code },
                { id: 'domain', label: 'Language & OS Domain', icon: BookOpen },
                { id: 'aptitude', label: 'Aptitude & Logic', icon: Award },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-white/10 border-l-4 border-blue-400 text-blue-300'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right main panel display */}
          <div className="lg:col-span-3 space-y-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="p-6 glass-card rounded-3xl space-y-3 shadow-xl">
                  <h3 className="text-sm font-bold text-slate-200">About the Company</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{data.overview}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-6 glass-card rounded-3xl space-y-4 shadow-xl">
                    <h3 className="text-xs font-black text-blue-400 uppercase tracking-wider">Interview Process</h3>
                    <ul className="space-y-2.5">
                      {data.interviewProcess.map((round, idx) => (
                        <li key={idx} className="text-xs text-slate-300 flex items-start gap-2.5 leading-relaxed">
                          <span className="w-5 h-5 rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center justify-center font-bold text-[10px] shrink-0">
                            {idx + 1}
                          </span>
                          <span>{round}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-6 glass-card rounded-3xl space-y-4 shadow-xl">
                    <h3 className="text-xs font-black text-purple-400 uppercase tracking-wider">Eligibility Criteria & Pattern</h3>
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Academic Standards:</span>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">{data.eligibilityCriteria}</p>
                      </div>
                      <div className="pt-2 border-t border-white/10">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hiring Pattern details:</span>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">{data.latestHiringPattern}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preparation Roadmaps */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-6 glass-card rounded-3xl space-y-4 shadow-xl">
                    <h3 className="text-xs font-black text-amber-400 uppercase tracking-wider">Preparation Roadmap</h3>
                    <ul className="space-y-2">
                      {data.preparationRoadmap.map((step, idx) => (
                        <li key={idx} className="text-xs text-slate-300 flex gap-2 items-start leading-relaxed">
                          <span className="text-amber-400 font-bold shrink-0">&rarr;</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-6 glass-card rounded-3xl space-y-4 shadow-xl">
                    <h3 className="text-xs font-black text-teal-400 uppercase tracking-wider">Last Minute tips</h3>
                    <ul className="space-y-2">
                      {data.lastMinuteTips.map((tip, idx) => (
                        <li key={idx} className="text-xs text-slate-300 flex gap-2 items-start leading-relaxed">
                          <span className="w-1.5 h-1.5 bg-teal-500 rounded-full shrink-0 mt-1.5" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'technical' && (
              <div className="space-y-6">
                <div className="glass-card rounded-3xl p-6 space-y-4 shadow-xl">
                  <h3 className="text-sm font-black text-slate-200">Common Interview Questions</h3>
                  <div className="space-y-4">
                    {data.technicalQuestions.map((q, idx) => (
                      <div key={idx} className="p-4 bg-white/5 border border-white/5 rounded-2xl space-y-2 backdrop-blur-sm">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] px-2 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded font-bold">{q.topic}</span>
                        </div>
                        <p className="text-xs font-bold text-slate-200">Q: {q.question}</p>
                        <p className="text-xs text-slate-400 leading-relaxed mt-1">A: {q.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-card rounded-3xl p-6 space-y-4 shadow-xl">
                  <h3 className="text-xs font-black text-purple-400 uppercase tracking-wider">HR & Behavioral STAR Framework</h3>
                  <div className="space-y-4">
                    {data.hrQuestions.map((q, idx) => (
                      <div key={idx} className="p-4 bg-white/5 border border-white/5 rounded-2xl space-y-2 backdrop-blur-sm">
                        <p className="text-xs font-bold text-slate-200">Q: {q.question}</p>
                        <p className="text-xs text-slate-400 leading-relaxed">Strategy: {q.answer}</p>
                      </div>
                    ))}
                    {data.behavioralQuestions.map((bq, idx) => (
                      <div key={idx} className="p-4 bg-white/5 border border-white/5 rounded-2xl space-y-2 backdrop-blur-sm">
                        <p className="text-xs font-bold text-amber-300">Behavioral: {bq.question}</p>
                        <p className="text-xs text-slate-400 leading-relaxed">STAR Format: {bq.framework}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'coding' && (
              <div className="space-y-6">
                {data.codingQuestions.map((cq, idx) => (
                  <div key={idx} className="glass-card rounded-3xl p-6 space-y-4 shadow-xl">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-black text-blue-300 uppercase tracking-wider">Coding Challenge {idx + 1}</h4>
                      <span className="px-2 py-0.5 bg-white/10 border border-white/10 text-[10px] font-bold text-slate-200 rounded uppercase">{cq.language}</span>
                    </div>
                    <p className="text-xs font-bold text-slate-250">{cq.question}</p>
                    
                    <div className="p-4 bg-black/40 border border-white/10 rounded-2xl font-mono text-xs text-slate-300 overflow-x-auto">
                      <pre><code>{cq.solution}</code></pre>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed"><strong className="text-slate-300">Logic & Approach:</strong> {cq.explanation}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'domain' && (
              <div className="space-y-6">
                {/* Tabular display for Java, Python, SQL, DBMS, OS, Networking */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Python / Java questions */}
                  <div className="glass-card rounded-3xl p-6 space-y-4 shadow-xl">
                    <h3 className="text-xs font-black text-blue-300 uppercase tracking-wider">Programming Languages (Python & Java)</h3>
                    <div className="space-y-4">
                      {data.domainQuestions.python.map((pq, idx) => (
                        <div key={idx} className="space-y-1">
                          <p className="text-xs font-bold text-slate-200">Python: {pq.question}</p>
                          <p className="text-xs text-slate-400 leading-relaxed">{pq.answer}</p>
                        </div>
                      ))}
                      {data.domainQuestions.java.map((jq, idx) => (
                        <div key={idx} className="space-y-1">
                          <p className="text-xs font-bold text-slate-200">Java: {jq.question}</p>
                          <p className="text-xs text-slate-400 leading-relaxed">{jq.answer}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* SQL & DBMS questions */}
                  <div className="glass-card rounded-3xl p-6 space-y-4 shadow-xl">
                    <h3 className="text-xs font-black text-purple-300 uppercase tracking-wider">Database Systems (SQL & DBMS)</h3>
                    <div className="space-y-4">
                      {data.domainQuestions.sql.map((sq, idx) => (
                        <div key={idx} className="space-y-1">
                          <p className="text-xs font-bold text-slate-200">SQL: {sq.question}</p>
                          <p className="text-xs text-slate-400 leading-relaxed">{sq.answer}</p>
                        </div>
                      ))}
                      {data.domainQuestions.dbms.map((dq, idx) => (
                        <div key={idx} className="space-y-1">
                          <p className="text-xs font-bold text-slate-200">DBMS: {dq.question}</p>
                          <p className="text-xs text-slate-400 leading-relaxed">{dq.answer}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* OS & Networking questions */}
                  <div className="glass-card rounded-3xl p-6 space-y-4 md:col-span-2 shadow-xl">
                    <h3 className="text-xs font-black text-amber-300 uppercase tracking-wider">Core Engineering Fundamentals (OS & Networking)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                      <div className="space-y-3">
                        {data.domainQuestions.os.map((oq, idx) => (
                          <div key={idx} className="space-y-1">
                            <p className="text-xs font-bold text-slate-200">OS: {oq.question}</p>
                            <p className="text-xs text-slate-450 leading-relaxed">{oq.answer}</p>
                          </div>
                        ))}
                      </div>
                      <div className="space-y-3">
                        {data.domainQuestions.networking.map((nq, idx) => (
                          <div key={idx} className="space-y-1">
                            <p className="text-xs font-bold text-slate-200">Networking: {nq.question}</p>
                            <p className="text-xs text-slate-450 leading-relaxed">{nq.answer}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'aptitude' && (
              <div className="space-y-6">
                <div className="glass-card rounded-3xl p-6 space-y-4 shadow-xl">
                  <h3 className="text-sm font-black text-slate-200">Aptitude & Reasoning Challenges</h3>
                  <div className="space-y-4">
                    {data.aptitudeQuestions.map((aq, idx) => (
                      <div key={idx} className="p-4 bg-white/5 border border-white/5 rounded-2xl space-y-2 backdrop-blur-sm">
                        <p className="text-xs font-bold text-slate-250">Q: {aq.question}</p>
                        <p className="text-xs text-blue-300 font-bold">Answer: {aq.answer}</p>
                        <p className="text-xs text-slate-400 leading-relaxed mt-1"><strong className="text-slate-350">Explanation:</strong> {aq.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
