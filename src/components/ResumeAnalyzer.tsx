import { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle, AlertTriangle, HelpCircle, ArrowRight, Loader } from 'lucide-react';
import { UserProfile, UploadedFile, ResumeAnalysis } from '../types';

interface ResumeAnalyzerProps {
  user: UserProfile;
  uploadedFiles: UploadedFile[];
  setUploadedFiles: (files: UploadedFile[]) => void;
  onAnalysisComplete: (score: number, analysis: ResumeAnalysis, rawText?: string) => void;
}

export default function ResumeAnalyzer({
  user,
  uploadedFiles,
  setUploadedFiles,
  onAnalysisComplete,
}: ResumeAnalyzerProps) {
  const [dragActive, setDragActive] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ResumeAnalysis | null>(null);
  const [currentFile, setCurrentFile] = useState<UploadedFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    if (!file) return;
    setDragActive(false);
    setAnalyzing(true);
    setAnalysisResult(null);

    // Read file via FileReader
    const reader = new FileReader();
    
    // For TXT or CSV we read as text, for binary we can read as Data URL (base64)
    const isBinary = !['text/plain', 'text/csv', 'application/json'].includes(file.type);
    
    reader.onload = async (e) => {
      const result = e.target?.result as string;
      const fileData: UploadedFile = {
        id: 'file_' + Date.now(),
        name: file.name,
        size: file.size,
        type: file.type || file.name.split('.').pop() || 'unknown',
        uploadedAt: Date.now(),
        parsedText: isBinary ? undefined : result,
      };

      setCurrentFile(fileData);

      try {
        // Submit payload to the server-side proxy
        const response = await fetch('/api/analyze-resume', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            fileType: fileData.type,
            fileData: isBinary ? result : undefined, // Base64 Data URL for PDF/images
            parsedText: isBinary ? undefined : result,
          }),
        });

        if (!response.ok) {
          let errorMsg = 'Failed to analyze the resume.';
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

        const analysis: ResumeAnalysis = await response.json();
        setAnalysisResult(analysis);
        setUploadedFiles([fileData, ...uploadedFiles]);
        onAnalysisComplete(analysis.atsScore, analysis, isBinary ? undefined : result);
      } catch (err: any) {
        console.error(err);
        alert(`Could not complete resume analysis: ${err?.message || 'Please ensure the Gemini key is active.'}`);
      } finally {
        setAnalyzing(false);
      }
    };

    if (isBinary) {
      reader.readAsDataURL(file); // Reads file to base64
    } else {
      reader.readAsText(file); // Reads file as plain text
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      <div className="space-y-2">
        <h1 className="text-2xl font-black text-white tracking-tight">ATS Resume Analyzer</h1>
        <p className="text-xs text-slate-350">
          Upload your existing CV or resume. Get detailed scores, keyword recommendations, and formatting insights instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Container */}
        <div className="lg:col-span-1 space-y-4">
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`h-80 border-2 border-dashed rounded-3xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all backdrop-blur-md ${
              dragActive
                ? 'border-blue-400 bg-blue-500/10'
                : 'border-white/10 bg-white/5 hover:bg-white/10'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleInputChange}
              accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.csv,.ppt,.pptx,image/*"
              className="hidden"
            />
            {analyzing ? (
              <div className="space-y-4 animate-pulse">
                <Loader className="w-12 h-12 text-blue-400 animate-spin mx-auto" />
                <div>
                  <p className="text-sm font-bold text-slate-200">Analyzing Profile...</p>
                  <p className="text-xs text-slate-450 mt-1">Extracting technical qualifications & formatting parameters</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-white/5 border border-white/10 rounded-full w-fit mx-auto text-blue-300">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-200">Drag & drop your resume file</p>
                  <p className="text-[11px] text-slate-450 mt-1">Supports PDF, DOCX, TXT, Excel, PPT or Images</p>
                </div>
                <button
                  type="button"
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 border border-white/10 rounded-xl transition-all cursor-pointer"
                >
                  Browse Files
                </button>
              </div>
            )}
          </div>

          {currentFile && (
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3 backdrop-blur-sm animate-fade-in">
              <FileText className="w-8 h-8 text-blue-300" />
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-slate-200 truncate">{currentFile.name}</p>
                <p className="text-[10px] text-slate-400">{(currentFile.size / 1024).toFixed(1)} KB • {currentFile.type}</p>
              </div>
            </div>
          )}
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2">
          {analysisResult ? (
            <div className="space-y-6">
              {/* Score breakdown metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-6 glass-card rounded-3xl text-center space-y-2 shadow-xl">
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">ATS Score</span>
                  <div className="text-3xl font-black text-blue-300">{analysisResult.atsScore}/100</div>
                  <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-blue-400 h-full" style={{ width: `${analysisResult.atsScore}%` }} />
                  </div>
                </div>
                <div className="p-6 glass-card rounded-3xl text-center space-y-2 shadow-xl">
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Grammar Score</span>
                  <div className="text-3xl font-black text-purple-300">{analysisResult.grammarScore}/100</div>
                  <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-purple-400 h-full" style={{ width: `${analysisResult.grammarScore}%` }} />
                  </div>
                </div>
                <div className="p-6 glass-card rounded-3xl text-center space-y-2 shadow-xl">
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Formatting Score</span>
                  <div className="text-3xl font-black text-amber-300">{analysisResult.formattingScore}/100</div>
                  <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-amber-400 h-full" style={{ width: `${analysisResult.formattingScore}%` }} />
                  </div>
                </div>
              </div>

              {/* Suggestions Cards */}
              <div className="p-6 glass-card rounded-3xl space-y-4 shadow-xl">
                <h3 className="text-sm font-bold text-slate-200">Strength Overview</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{analysisResult.strengthOverview}</p>
                <p className="text-[11px] text-slate-450 italic">Comparison: {analysisResult.industryComparison}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-6 glass-card rounded-3xl space-y-4 shadow-xl">
                  <h3 className="text-xs font-black text-blue-300 uppercase tracking-wider">Actionable suggestions</h3>
                  <ul className="space-y-2.5">
                    {analysisResult.suggestions.map((s, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-2 leading-relaxed">
                        <CheckCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 glass-card rounded-3xl space-y-4 shadow-xl">
                  <h3 className="text-xs font-black text-purple-400 uppercase tracking-wider">Missing keywords & Skills</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {analysisResult.missingSkills.map((s, idx) => (
                      <span key={idx} className="px-2 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-lg text-[10px] font-bold">
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-white/10">
                    <h4 className="text-xs font-bold text-red-400 mb-2">Weak spots identified:</h4>
                    <ul className="space-y-2">
                      {analysisResult.weakPoints.map((w, idx) => (
                        <li key={idx} className="text-xs text-slate-350 flex items-start gap-2 leading-relaxed">
                          <AlertTriangle className="w-4 h-4 text-red-400/80 shrink-0 mt-0.5" />
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full border border-dashed border-white/10 bg-white/5 rounded-3xl flex flex-col items-center justify-center text-center p-8 text-slate-400 min-h-[350px] backdrop-blur-sm">
              <FileText className="w-12 h-12 text-slate-500 mb-3" />
              <p className="text-sm font-semibold text-slate-300">Ready for Review</p>
              <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">Upload an existing resume file to kick off your ATS review metrics.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
