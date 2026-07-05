import { useState } from 'react';
import { Sparkles, FileText, Download, Check, HelpCircle, Loader2, ArrowRight, Plus, Trash2, Printer } from 'lucide-react';
import { UserProfile, TailoredResume, SavedResume } from '../types';

interface ResumeGeneratorProps {
  user: UserProfile;
  savedResumes: SavedResume[];
  setSavedResumes: (resumes: SavedResume[]) => void;
  onSaveSkill: (skills: string[]) => void;
}

export default function ResumeGenerator({
  user,
  savedResumes,
  setSavedResumes,
  onSaveSkill,
}: ResumeGeneratorProps) {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('Software Engineer');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<TailoredResume | null>(null);

  // User input states (starting with reasonable defaults that the AI will build upon)
  const [skills, setSkills] = useState(['React', 'Node.js', 'Python', 'SQL']);
  const [newSkill, setNewSkill] = useState('');
  const [education, setEducation] = useState([{ degree: 'B.E. Computer Science', school: 'Anna University', year: '2026' }]);
  const [projects, setProjects] = useState([{ title: 'E-Commerce Platform', description: 'Built full stack node store', technologies: ['React', 'Node.js'] }]);
  const [experience, setExperience] = useState([{ role: 'Frontend Intern', company: 'TCS', duration: '3 Months', highlights: ['Optimized responsive interfaces', 'Created charts'] }]);

  const handleAddSkill = () => {
    if (newSkill.trim()) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleGenerate = async () => {
    if (!company.trim() || !role.trim()) {
      alert('Please fill in the company name and target job role!');
      return;
    }
    setGenerating(true);
    setResult(null);

    try {
      const response = await fetch('/api/generate-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company,
          role,
          skills,
          education,
          projects,
          experience,
        }),
      });

      if (!response.ok) {
        let errorMsg = 'Failed to generate tailored resume.';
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

      const tailored: TailoredResume = await response.json();
      setResult(tailored);

      // Save to skills context
      if (tailored.technicalSkills) {
        onSaveSkill(tailored.technicalSkills);
      }

      // Add to saved documents
      const newSaved: SavedResume = {
        id: 'res_' + Date.now(),
        title: `${tailored.company} tailored ${tailored.role} Resume`,
        company: tailored.company,
        role: tailored.role,
        content: JSON.stringify(tailored),
        createdAt: Date.now(),
      };
      setSavedResumes([newSaved, ...savedResumes]);
    } catch (err: any) {
      console.error(err);
      alert(`Could not generate resume: ${err?.message || 'Please verify your Gemini connection.'}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPDF = () => {
    // Elegant way: open a print-optimized window and trigger browser print (produces pixel-perfect PDF)
    const printWindow = window.open('', '_blank');
    if (!printWindow || !result) return;

    const resumeHtml = `
      <html>
        <head>
          <title>${result.company}_Tailored_${result.role}_Resume</title>
          <style>
            body { font-family: 'Arial', sans-serif; color: #333; line-height: 1.5; margin: 40px; }
            h1 { font-size: 26px; color: #1a365d; text-transform: uppercase; margin-bottom: 5px; }
            h2 { font-size: 18px; color: #2b6cb0; border-bottom: 2px solid #e2e8f0; padding-bottom: 5px; margin-top: 25px; text-transform: uppercase; }
            .subtitle { font-size: 14px; color: #4a5568; font-weight: bold; margin-bottom: 20px; }
            .section-content { margin-left: 10px; font-size: 13px; }
            .badge-container { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 5px; }
            .badge { background: #f7fafc; border: 1px solid #cbd5e0; border-radius: 4px; padding: 3px 8px; font-size: 11px; }
            .project-title, .exp-title { font-weight: bold; font-size: 14px; color: #2d3748; margin-top: 10px; }
            .project-tech { font-style: italic; color: #718096; font-size: 11px; }
            ul { margin: 5px 0 10px 18px; padding: 0; }
            li { margin-bottom: 4px; }
          </style>
        </head>
        <body>
          <h1>${user.displayName || 'Applicant'}</h1>
          <div class="subtitle">${result.role} • Specially Tailored for ${result.company}</div>
          
          <h2>Career Objective</h2>
          <div class="section-content">${result.objective}</div>

          <h2>Technical Competencies</h2>
          <div class="section-content badge-container">
            ${result.technicalSkills.map(s => `<span class="badge">${s}</span>`).join('')}
          </div>

          <h2>Soft Skills</h2>
          <div class="section-content badge-container">
            ${result.softSkills.map(s => `<span class="badge">${s}</span>`).join('')}
          </div>

          <h2>Key Projects</h2>
          <div class="section-content">
            ${result.projects.map(p => `
              <div class="project-title">${p.title}</div>
              <div class="project-tech">Technologies: ${p.technologies.join(', ')}</div>
              <p style="margin: 4px 0 12px 0;">${p.description}</p>
            `).join('')}
          </div>

          <h2>Professional Experience</h2>
          <div class="section-content">
            ${result.experience.map(e => `
              <div class="exp-title">${e.role} at ${e.company} (${e.duration})</div>
              <ul>
                ${e.highlights.map(h => `<li>${h}</li>`).join('')}
              </ul>
            `).join('')}
          </div>

          <h2>Academic History</h2>
          <div class="section-content">
            ${result.education.map(ed => `
              <p style="margin: 4px 0;"><strong>${ed.degree}</strong> - ${ed.school} (${ed.year})</p>
            `).join('')}
          </div>

          <h2>Certifications</h2>
          <div class="section-content">
            <ul>
              ${result.certifications.map(c => `<li>${c}</li>`).join('')}
            </ul>
          </div>

          <h2>Key Achievements</h2>
          <div class="section-content">
            <ul>
              ${result.achievements.map(a => `<li>${a}</li>`).join('')}
            </ul>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(resumeHtml);
    printWindow.document.close();
    printWindow.print();
  };

  const handleDownloadDOCX = () => {
    if (!result) return;
    // Download as a perfectly-styled plain HTML text document that MS Word opens automatically
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><title>Resume</title></head><body>`;
    const footer = `</body></html>`;
    const body = `
      <h2>${user.displayName || 'Applicant'}</h2>
      <p><strong>Role:</strong> ${result.role} | <strong>Tailored for:</strong> ${result.company}</p>
      <hr />
      <h3>Career Objective</h3>
      <p>${result.objective}</p>
      
      <h3>Technical Skills</h3>
      <p>${result.technicalSkills.join(', ')}</p>

      <h3>Projects</h3>
      ${result.projects.map(p => `<p><strong>${p.title}</strong><br/>${p.description}</p>`).join('')}

      <h3>Experience</h3>
      ${result.experience.map(e => `<p><strong>${e.role}</strong> at ${e.company} (${e.duration})<br/>${e.highlights.join('; ')}</p>`).join('')}
    `;

    const docSource = header + body + footer;
    const blob = new Blob([docSource], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.company}_tailored_${result.role}_resume.doc`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      <div className="space-y-2">
        <h1 className="text-2xl font-black text-white tracking-tight">AI Resume Generator & Tailor</h1>
        <p className="text-xs text-slate-350">
          We construct tailored, ATS-friendly documents targeting company standards (e.g., TCS, Infosys, Zoho) based on latest market expectations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Form panel */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-3xl p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-slate-200">Interview Target Parameters</h3>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Company</label>
              <input
                type="text"
                placeholder="e.g. TCS, Infosys, Zoho, Google"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-blue-400 placeholder-slate-500 backdrop-blur-sm transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Job Role</label>
              <input
                type="text"
                placeholder="e.g. Frontend Engineer, Systems Analyst"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-blue-400 placeholder-slate-500 backdrop-blur-sm transition-all"
              />
            </div>

            {/* Quick Skills tagger */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Core Skills</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add skill..."
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                  className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-blue-400 placeholder-slate-500 backdrop-blur-sm transition-all"
                />
                <button
                  onClick={handleAddSkill}
                  className="p-2.5 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl text-slate-200 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {skills.map((s, idx) => (
                  <span key={idx} className="px-2 py-0.5 bg-white/5 border border-white/10 text-[10px] font-bold text-slate-300 rounded-lg flex items-center gap-1.5 backdrop-blur-sm">
                    {s}
                    <button onClick={() => setSkills(skills.filter((sk) => sk !== s))} className="text-red-400 hover:text-red-300 font-black cursor-pointer">×</button>
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={generating}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 text-xs cursor-pointer disabled:opacity-50"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  Analyzing trends & creating resume...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-white" />
                  Generate tailored ATS Resume
                </>
              )}
            </button>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-3">
          {result ? (
            <div className="space-y-6">
              {/* Action Bar */}
              <div className="p-4 glass-card rounded-3xl flex items-center justify-between shadow-xl">
                <span className="text-xs font-bold text-slate-200">Generated tailored profile for {result.company}</span>
                <div className="flex gap-2">
                  <button
                    onClick={handleDownloadPDF}
                    className="p-2 bg-white/5 hover:bg-white/15 text-slate-200 border border-white/10 rounded-xl flex items-center gap-1.5 text-[11px] font-bold transition-all cursor-pointer backdrop-blur-sm"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                  </button>
                  <button
                    onClick={handleDownloadDOCX}
                    className="p-2 bg-white/5 hover:bg-white/15 text-slate-200 border border-white/10 rounded-xl flex items-center gap-1.5 text-[11px] font-bold transition-all cursor-pointer backdrop-blur-sm"
                  >
                    <Download className="w-3.5 h-3.5" /> Word (Doc)
                  </button>
                </div>
              </div>

              {/* Styled ATS Resume preview sheet */}
              <div className="bg-white text-slate-800 p-8 rounded-3xl shadow-2xl space-y-6 border border-slate-200 max-h-[550px] overflow-y-auto custom-scrollbar">
                <div className="text-center border-b border-slate-200 pb-4">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">{user.displayName || 'Applicant Name'}</h2>
                  <p className="text-xs text-blue-600 font-bold mt-1 uppercase tracking-wider">{result.role} — Tailored for {result.company}</p>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xs font-black text-slate-900 uppercase border-b border-slate-200 tracking-wide pb-1">Career Objective</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{result.objective}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-xs font-black text-slate-900 uppercase border-b border-slate-200 tracking-wide pb-1">Technical Skills</h3>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {result.technicalSkills.map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-slate-100 text-[10px] font-bold rounded text-slate-700 border border-slate-200">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-slate-900 uppercase border-b border-slate-200 tracking-wide pb-1">Soft Skills</h3>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {result.softSkills.map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-slate-100 text-[10px] font-bold rounded text-slate-700 border border-slate-200">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-black text-slate-900 uppercase border-b border-slate-200 tracking-wide pb-1">Projects</h3>
                  {result.projects.map((p, idx) => (
                    <div key={idx} className="space-y-1">
                      <p className="text-xs font-bold text-slate-800">{p.title}</p>
                      <p className="text-[10px] text-slate-500">Technologies: {p.technologies.join(', ')}</p>
                      <p className="text-xs text-slate-600 leading-relaxed">{p.description}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-black text-slate-900 uppercase border-b border-slate-200 tracking-wide pb-1">Experience</h3>
                  {result.experience.map((e, idx) => (
                    <div key={idx} className="space-y-1">
                      <p className="text-xs font-bold text-slate-800">{e.role} at {e.company} ({e.duration})</p>
                      <ul className="list-disc list-inside text-xs text-slate-600 pl-2 space-y-1">
                        {e.highlights.map((h, i) => <li key={i}>{h}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-black text-slate-900 uppercase border-b border-slate-200 tracking-wide pb-1">Certifications</h3>
                  <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
                    {result.certifications.map((c, idx) => <li key={idx}>{c}</li>)}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-black text-slate-900 uppercase border-b border-slate-200 tracking-wide pb-1">Achievements</h3>
                  <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
                    {result.achievements.map((a, idx) => <li key={idx}>{a}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full border border-dashed border-white/10 bg-white/5 rounded-3xl flex flex-col items-center justify-center text-center p-8 text-slate-400 min-h-[400px] backdrop-blur-sm">
              <FileText className="w-12 h-12 text-slate-500 mb-3" />
              <p className="text-sm font-semibold text-slate-300">Resume Builder Preview Area</p>
              <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">Specify target company & role to generate tailored contents instantaneously.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
