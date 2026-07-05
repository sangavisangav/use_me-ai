import { useState } from 'react';
import { Settings as SettingsIcon, Sun, Moon, Volume2, Globe, Trash2, Download, Check } from 'lucide-react';
import { AppSettings, UserProfile } from '../types';

interface SettingsProps {
  user: UserProfile;
  settings: AppSettings;
  setSettings: (settings: AppSettings) => void;
  onClearChats: () => void;
}

export default function Settings({
  user,
  settings,
  setSettings,
  onClearChats,
}: SettingsProps) {
  const [voiceSpeed, setVoiceSpeed] = useState(settings.voiceSpeed);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleLanguageChange = (lang: AppSettings['language']) => {
    setSettings({ ...settings, language: lang });
  };

  const handleThemeChange = (theme: AppSettings['theme']) => {
    setSettings({ ...settings, theme: theme });
  };

  const handleVoiceSpeedChange = (speed: number) => {
    setVoiceSpeed(speed);
    setSettings({ ...settings, voiceSpeed: speed });
  };

  const handleDownloadAllData = () => {
    setDownloadSuccess(true);
    const mockData = {
      user: {
        email: user.email,
        displayName: user.displayName,
        isAnonymous: user.isAnonymous,
      },
      settings,
      timestamp: Date.now(),
    };

    const blob = new Blob([JSON.stringify(mockData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ask_Me_Data_Archive_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    setTimeout(() => setDownloadSuccess(false), 2500);
  };

  const handleDeleteAllChats = () => {
    if (confirm('Are you absolutely sure you want to permanently delete all your chat sessions and local historical transcripts? This action is irreversible.')) {
      onClearChats();
      alert('All chat histories cleared successfully.');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      <div className="space-y-2">
        <h1 className="text-2xl font-black text-white tracking-tight">System Configuration & Settings</h1>
        <p className="text-xs text-slate-350">
          Personalize global interface themes, speech engines, locale translations, and manage profile telemetry parameters.
        </p>
      </div>

      <div className="max-w-2xl glass-card rounded-3xl p-8 space-y-8 shadow-xl">
        {/* Theme Settings */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Sun className="w-5 h-5 text-blue-400" /> Style Customization (Theme)
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleThemeChange('dark')}
              className={`p-4 rounded-2xl border text-xs font-bold transition-all text-center flex items-center justify-center gap-2 cursor-pointer ${
                settings.theme === 'dark'
                  ? 'bg-blue-500/20 border-blue-500/30 text-blue-300 shadow-sm'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Moon className="w-4 h-4" /> Dark Mode
            </button>
            <button
              onClick={() => handleThemeChange('light')}
              className={`p-4 rounded-2xl border text-xs font-bold transition-all text-center flex items-center justify-center gap-2 cursor-pointer ${
                settings.theme === 'light'
                  ? 'bg-blue-500/20 border-blue-500/30 text-blue-300 shadow-sm'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sun className="w-4 h-4" /> Light Mode
            </button>
          </div>
        </div>

        {/* Language Options */}
        <div className="space-y-4 pt-6 border-t border-white/10">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Globe className="w-5 h-5 text-purple-400" /> Localization & Language (Speech / Prompting Format)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(['English', 'Tamil', 'Hinglish', 'Thanglish'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => handleLanguageChange(lang)}
                className={`p-3 rounded-xl border text-xs font-semibold transition-all text-center cursor-pointer ${
                  settings.language === lang
                    ? 'bg-purple-500/20 border-purple-500/30 text-purple-300 font-bold shadow-sm'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Vocal Adjustments */}
        <div className="space-y-4 pt-6 border-t border-white/10">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-amber-450" /> Audio Voice Engine Settings
          </h3>
          <div className="space-y-2.5">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Speech Speed Rate:</span>
              <span className="font-bold text-slate-200">{voiceSpeed}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={voiceSpeed}
              onChange={(e) => handleVoiceSpeedChange(parseFloat(e.target.value))}
              className="w-full accent-blue-400 bg-white/10 rounded-lg appearance-none h-1.5 cursor-pointer"
            />
          </div>
        </div>

        {/* Data Management options */}
        <div className="space-y-4 pt-6 border-t border-white/10">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-red-400" /> Data Control & Privacy
          </h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleDownloadAllData}
              className="px-5 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer backdrop-blur-sm"
            >
              {downloadSuccess ? <Check className="w-4 h-4 text-green-400" /> : <Download className="w-4 h-4" />}
              {downloadSuccess ? 'Downloaded!' : 'Export Workspace Data'}
            </button>
            <button
              onClick={handleDeleteAllChats}
              className="px-5 py-3 bg-red-500/15 hover:bg-red-500/25 border border-red-500/25 text-red-400 hover:text-red-300 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer backdrop-blur-sm"
            >
              <Trash2 className="w-4 h-4" /> Purge Chat History
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
