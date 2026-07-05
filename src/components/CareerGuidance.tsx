import { useState } from 'react';
import { Sparkles, Map, Award, BookOpen, Layers, CheckCircle2, Loader2, Play } from 'lucide-react';
import { UserProfile, CareerGuidance as CareerGuidanceType } from '../types';

interface CareerGuidanceProps {
  user: UserProfile;
  skills: string[];
}

export default function CareerGuidance({ user, skills }: CareerGuidanceProps) {
  const [aspirations, setAspirations] = useState('Full Stack Web Developer / AI Engineer');
  const [loading, setLoading] = useState(false);
  const [guidance, setGuidance] = useState<CareerGuidanceType | null>(null);

  const fetchGuidance = async () => {
    setLoading(true);
    setGuidance(null);

    try {
      const response = await fetch('/api/career-guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skills,
          education: [{ degree: 'B.E. Computer Science' }],
          projects: [],
          aspirations,
        }),
      });

      if (!response.ok) {
        let errorMsg = 'Failed to retrieve career recommendations.';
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

      const guidanceData: CareerGuidanceType = await response.json();
      setGuidance(guidanceData);
    } catch (err: any) {
      console.error(err);
      alert(`Could not complete guidance request: ${err?.message || 'Please verify your Gemini connection.'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      <div className="space-y-2">
        <h1 className="text-2xl font-black text-white tracking-tight">AI Career Guidance Co-Pilot</h1>
        <p className="text-xs text-slate-350">
          Obtain customized certified courses, milestone roadmaps, and recommended project specifications aligned with market expectations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Setup Parameters Panel */}
        <div className="lg:col-span-1">
          <div className="glass-card rounded-3xl p-6 space-y-4 shadow-xl">
            <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider">Aspirations & Goals</h3>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Career Path</label>
              <textarea
                rows={3}
                placeholder="e.g. Full Stack Web Developer / Machine Learning Engineer..."
                value={aspirations}
                onChange={(e) => setAspirations(e.target.value)}
                className="w-full p-3.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-blue-400 placeholder-slate-500 backdrop-blur-sm transition-all custom-scrollbar"
              />
            </div>

            <div className="p-3.5 bg-white/5 border border-white/10 rounded-xl space-y-1.5 text-xs backdrop-blur-sm">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Registered Background</span>
              <div className="flex flex-wrap gap-1">
                {skills.length > 0 ? (
                  skills.map((s, idx) => (
                    <span key={idx} className="px-1.5 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-md text-[10px] font-bold">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-[10px] text-slate-500 italic">No skills loaded yet.</span>
                )}
              </div>
            </div>

            <button
              onClick={fetchGuidance}
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 text-xs transition-all cursor-pointer shadow-lg shadow-blue-500/20"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  Analyzing roadmaps...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-white" />
                  Analyze Career Path
                </>
              )}
            </button>
          </div>
        </div>

        {/* Output Panel */}
        <div className="lg:col-span-3">
          {guidance ? (
            <div className="space-y-6">
              {/* Role match gauge */}
              <div className="p-6 glass-card rounded-3xl space-y-4 shadow-xl">
                <h3 className="text-xs font-black text-blue-400 uppercase tracking-wider">Recommended Career Roles</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {guidance.recommendedRoles.map((role, idx) => (
                    <div key={idx} className="p-4 bg-white/5 border border-white/10 rounded-2xl flex justify-between items-start gap-4 backdrop-blur-sm">
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">{role.title}</h4>
                        <p className="text-[11px] text-slate-405 mt-1 leading-relaxed">{role.description}</p>
                      </div>
                      <span className="px-2 py-0.5 bg-green-500/20 text-green-300 border border-green-500/30 rounded font-black text-[10px] shrink-0">
                        {role.matchPercentage}% Match
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Coursework & Certs */}
                <div className="p-6 glass-card rounded-3xl space-y-4 shadow-xl">
                  <h3 className="text-xs font-black text-purple-400 uppercase tracking-wider">Certified Courses & Platforms</h3>
                  <div className="space-y-3">
                    {guidance.certifications.map((cert, idx) => (
                      <div key={idx} className="flex gap-2 items-start text-xs text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-slate-200">{cert.name}</p>
                          <p className="text-[10px] text-slate-500">{cert.platform}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Boost Projects */}
                <div className="p-6 glass-card rounded-3xl space-y-4 shadow-xl">
                  <h3 className="text-xs font-black text-amber-400 uppercase tracking-wider">Suggested Resume Boost Projects</h3>
                  <div className="space-y-3">
                    {guidance.projects.map((proj, idx) => (
                      <div key={idx} className="space-y-1 text-xs">
                        <div className="flex justify-between items-center">
                          <p className="font-bold text-slate-200">{proj.title}</p>
                          <span className="text-[9px] px-1.5 py-0.5 bg-white/10 text-slate-300 border border-white/10 rounded uppercase">{proj.difficulty}</span>
                        </div>
                        <p className="text-[11px] text-slate-405 leading-relaxed">{proj.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Progress roadmap list */}
              <div className="p-6 glass-card rounded-3xl space-y-4 shadow-xl">
                <h3 className="text-xs font-black text-teal-400 uppercase tracking-wider">Milestone Roadmap</h3>
                <ul className="space-y-2.5">
                  {guidance.roadmap.map((step, idx) => (
                    <li key={idx} className="text-xs text-slate-300 flex gap-3 items-start leading-relaxed">
                      <span className="w-5 h-5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30 flex items-center justify-center font-bold text-[10px] shrink-0">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="h-full border border-dashed border-white/10 bg-white/5 rounded-3xl flex flex-col items-center justify-center text-center p-8 text-slate-400 min-h-[350px] backdrop-blur-sm">
              <Layers className="w-12 h-12 text-slate-500 mb-3" />
              <p className="text-sm font-semibold text-slate-300">Career Guidance Roadmap Panel</p>
              <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">Configure your target career goal and analyze skills to synthesize customized certified pathways.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
