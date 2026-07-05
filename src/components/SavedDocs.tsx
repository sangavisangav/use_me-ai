import { useState } from 'react';
import { Bookmark, FileText, Trash2, Eye, Printer, Download } from 'lucide-react';
import { UserProfile, SavedResume } from '../types';

interface SavedDocsProps {
  user: UserProfile;
  savedResumes: SavedResume[];
  setSavedResumes: (resumes: SavedResume[]) => void;
}

export default function SavedDocs({
  user,
  savedResumes,
  setSavedResumes,
}: SavedDocsProps) {
  const [selectedResume, setSelectedResume] = useState<SavedResume | null>(null);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this resume version?')) {
      setSavedResumes(savedResumes.filter((r) => r.id !== id));
      if (selectedResume?.id === id) {
        setSelectedResume(null);
      }
    }
  };

  const handlePrint = (contentStr: string) => {
    try {
      const result = JSON.parse(contentStr);
      const printWindow = window.open('', '_blank');
      if (!printWindow) return;

      const resumeHtml = `
        <html>
          <head>
            <title>${result.company}_Resume</title>
            <style>
              body { font-family: sans-serif; color: #333; line-height: 1.5; margin: 40px; }
              h1 { font-size: 24px; color: #1a365d; }
              h2 { font-size: 16px; color: #2b6cb0; border-bottom: 2px solid #edf2f7; padding-bottom: 5px; }
              .item { margin-bottom: 12px; font-size: 13px; }
            </style>
          </head>
          <body>
            <h1>${user.displayName || 'Applicant'}</h1>
            <p>${result.role} — Tailored for ${result.company}</p>
            <h2>Objective</h2>
            <p class="item">${result.objective}</p>
            <h2>Skills</h2>
            <p class="item"><strong>Technical:</strong> ${result.technicalSkills.join(', ')}</p>
            <p class="item"><strong>Soft:</strong> ${result.softSkills.join(', ')}</p>
          </body>
        </html>
      `;
      printWindow.document.write(resumeHtml);
      printWindow.document.close();
      printWindow.print();
    } catch (e) {
      alert('Error rendering printable resume.');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      <div className="space-y-2">
        <h1 className="text-2xl font-black text-white tracking-tight">Saved Documents Portal</h1>
        <p className="text-xs text-slate-350">
          Access all company-specific resume iterations and generated portfolios saved to your profile workspace.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Document list side */}
        <div className="lg:col-span-1 space-y-4">
          <div className="glass-card rounded-3xl p-4 space-y-2 max-h-[450px] overflow-y-auto custom-scrollbar shadow-xl">
            <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider px-2 mb-3">Saved Resumes ({savedResumes.length})</h3>
            
            {savedResumes.length > 0 ? (
              savedResumes.map((res) => (
                <button
                  key={res.id}
                  onClick={() => setSelectedResume(res)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 cursor-pointer relative group ${
                    selectedResume?.id === res.id
                      ? 'bg-purple-500/20 border-purple-500/30 text-purple-300 shadow-sm'
                      : 'bg-white/5 border-white/10 hover:border-white/20 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileText className="w-5 h-5 text-purple-400 mt-0.5 shrink-0" />
                  <div className="overflow-hidden pr-6">
                    <p className="text-xs font-bold text-slate-200 truncate">{res.title}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{res.company} • {res.role}</p>
                    <p className="text-[9px] text-slate-500 mt-1">{new Date(res.createdAt).toLocaleDateString()}</p>
                  </div>

                  <button
                    onClick={(e) => handleDelete(res.id, e)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded-lg opacity-0 group-hover:opacity-100 transition-all cursor-pointer border border-transparent hover:border-red-500/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </button>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic px-2 py-4">No documents saved yet.</p>
            )}
          </div>
        </div>

        {/* View Details sheet side */}
        <div className="lg:col-span-2">
          {selectedResume ? (
            <div className="space-y-6">
              {/* Document toolbar */}
              <div className="p-4 glass-card rounded-3xl flex items-center justify-between shadow-xl">
                <span className="text-xs font-bold text-slate-200">{selectedResume.title}</span>
                <button
                  onClick={() => handlePrint(selectedResume.content)}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-white rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer backdrop-blur-sm"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Sheet
                </button>
              </div>

              {/* Parsed JSON sheet preview */}
              <div className="p-6 glass-card rounded-3xl text-xs space-y-4 max-h-[450px] overflow-y-auto custom-scrollbar shadow-xl">
                {(() => {
                  try {
                    const parsed = JSON.parse(selectedResume.content);
                    return (
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-bold uppercase tracking-widest text-[10px] text-purple-400">Target Objectives:</h4>
                          <p className="text-slate-350 leading-relaxed mt-1">{parsed.objective}</p>
                        </div>
                        <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-bold uppercase tracking-widest text-[10px] text-purple-400">Technical Competencies:</h4>
                            <p className="text-slate-350 leading-relaxed mt-1">{parsed.technicalSkills?.join(', ')}</p>
                          </div>
                          <div>
                            <h4 className="font-bold uppercase tracking-widest text-[10px] text-purple-400">Soft Skills:</h4>
                            <p className="text-slate-350 leading-relaxed mt-1">{parsed.softSkills?.join(', ')}</p>
                          </div>
                        </div>
                        {parsed.projects && (
                          <div className="pt-3 border-t border-white/10">
                            <h4 className="font-bold uppercase tracking-widest text-[10px] text-purple-400">Tailored Projects:</h4>
                            <div className="space-y-3 mt-2">
                              {parsed.projects.map((p: any, idx: number) => (
                                <div key={idx} className="p-3 bg-white/5 border border-white/10 rounded-xl backdrop-blur-sm">
                                  <p className="font-bold text-slate-250">{p.title}</p>
                                  <p className="text-[10px] text-slate-500 font-medium">Tech: {p.technologies?.join(', ')}</p>
                                  <p className="text-slate-350 mt-1 leading-relaxed">{p.description}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  } catch (e) {
                    return <p className="text-slate-500 italic">Could not parse details content.</p>;
                  }
                })()}
              </div>
            </div>
          ) : (
            <div className="h-full border border-dashed border-white/10 bg-white/5 rounded-3xl flex flex-col items-center justify-center text-center p-8 text-slate-400 min-h-[350px] backdrop-blur-sm">
              <Bookmark className="w-12 h-12 text-slate-500 mb-3" />
              <p className="text-sm font-semibold text-slate-300">Saved Resumes Showcase Area</p>
              <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">Select any tailored document from the sidebar to review formatting and download.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
