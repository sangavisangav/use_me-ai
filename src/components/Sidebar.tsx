import { Home, MessageSquarePlus, History, FileSpreadsheet, Briefcase, FolderOpen, Bookmark, Settings as SettingsIcon, User as UserIcon, LogOut, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  user: UserProfile;
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onLogout: () => void;
  onStartNewChat: () => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export default function Sidebar({
  user,
  currentTab,
  setCurrentTab,
  onLogout,
  onStartNewChat,
  isCollapsed,
  setIsCollapsed,
}: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'chat', label: 'AI Assistance', icon: MessageSquarePlus, action: onStartNewChat },
    { id: 'chat-history', label: 'Chat History', icon: History, premium: true },
    { id: 'resume-builder', label: 'Resume Builder', icon: FileSpreadsheet },
    { id: 'interview-prep', label: 'Interview Prep', icon: Briefcase },
    { id: 'file-manager', label: 'File Manager', icon: FolderOpen, premium: true },
    { id: 'saved-docs', label: 'Saved Documents', icon: Bookmark },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <aside className={`glass-sidebar flex flex-col justify-between transition-all duration-300 relative ${isCollapsed ? 'w-20' : 'w-64'}`}>
      {/* Collapse Trigger */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute right-[-14px] top-8 bg-white/10 border border-white/10 hover:bg-white/20 rounded-full p-1 text-slate-300 hover:text-white z-50 shadow-md cursor-pointer transition-colors backdrop-blur-md"
      >
        {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      {/* Brand Header */}
      <div>
        <div className={`p-6 flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="p-2 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-xl text-white shadow-lg shadow-blue-500/20">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          {!isCollapsed && (
            <div>
              <h2 className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-200 via-purple-200 to-indigo-100 font-display">
                Ask_Me
              </h2>
              <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                AI Suite
              </span>
            </div>
          )}
        </div>

        {/* Navigation Menu */}
        <nav className="px-3 space-y-1 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            const isPremiumBlocked = item.premium && user.isAnonymous;

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (isPremiumBlocked) return;
                  if (item.action) item.action();
                  setCurrentTab(item.id);
                }}
                disabled={isPremiumBlocked}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group relative cursor-pointer ${
                  isActive
                    ? 'bg-white/10 border-l-4 border-blue-400 text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                } ${isPremiumBlocked ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-blue-300' : 'text-slate-400 group-hover:text-slate-300'}`} />
                  {!isCollapsed && <span className="font-sans text-xs">{item.label}</span>}
                </div>

                {/* Premium tag or blocker indicator */}
                {!isCollapsed && isPremiumBlocked && (
                  <span className="text-[9px] font-bold tracking-wider px-1.5 py-0.5 bg-purple-500/20 text-purple-300 rounded-md border border-purple-500/30">
                    PRO
                  </span>
                )}

                {/* Tooltip on Collapsed */}
                {isCollapsed && (
                  <div className="absolute left-full ml-4 px-2 py-1 bg-slate-900/90 border border-white/10 text-white text-xs rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap shadow-lg backdrop-blur-md">
                    {item.label} {isPremiumBlocked ? '(Premium Only)' : ''}
                  </div>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User profile & controls */}
      <div className="p-4 border-t border-white/10">
        <div className={`flex items-center gap-3 mb-4 p-2 rounded-xl bg-white/5 border border-white/5 ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-extrabold shadow-inner relative">
            {user.photoURL ? (
              <img src={user.photoURL} referrerPolicy="no-referrer" alt={user.displayName || 'User'} className="w-full h-full rounded-full object-cover" />
            ) : (
              <UserIcon className="w-5 h-5 text-white/85" />
            )}
            {user.isAnonymous && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-amber-500 border-2 border-slate-950 rounded-full" />
            )}
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-200 truncate">
                {user.displayName || 'Guest User'}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {user.isAnonymous ? 'Free Limited Tier' : user.email}
              </p>
            </div>
          )}
        </div>

        <button
          onClick={onLogout}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-red-300 hover:bg-red-500/15 transition-all cursor-pointer ${isCollapsed ? 'justify-center' : ''}`}
        >
          <LogOut className="w-4 h-4 shrink-0 text-red-400" />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}
