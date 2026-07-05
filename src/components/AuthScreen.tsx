import { useState } from 'react';
import { auth, googleProvider, signInWithPopup } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { Sparkles, Mail, Lock, User, LogIn, AlertCircle } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthScreenProps {
  onLogin: (user: UserProfile) => void;
  onEnterGuest: () => void;
}

export default function AuthScreen({ onLogin, onEnterGuest }: AuthScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: fullName });
        onLogin({
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: fullName,
          isAnonymous: false,
        });
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        onLogin({
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: userCredential.user.displayName,
          isAnonymous: false,
        });
      }
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'auth/operation-not-allowed' || err?.message?.includes('operation-not-allowed')) {
        setError('operation-not-allowed');
      } else {
        setError(err?.message || 'Authentication failed. Please verify credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      onLogin({
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: userCredential.user.displayName,
        isAnonymous: false,
        photoURL: userCredential.user.photoURL || undefined,
      });
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'auth/operation-not-allowed' || err?.message?.includes('operation-not-allowed')) {
        setError('operation-not-allowed-google');
      } else {
        setError(err?.message || 'Google sign-in failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-white flex flex-col justify-center items-center px-4 relative overflow-hidden font-sans bg-[#020512]">
      {/* Background gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/10 blur-[120px]" />

      <div className="w-full max-w-md glass-card rounded-3xl p-8 shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-2xl mb-4 shadow-lg shadow-blue-500/20">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 id="app-title" className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
            Ask_Me
          </h1>
          <p className="text-xs text-slate-350 mt-2">
            Your Ultimate AI Interview & Resume Suite
          </p>
        </div>

        {error === 'operation-not-allowed' && (
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl flex flex-col gap-2 text-yellow-400 text-xs backdrop-blur-sm">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-yellow-400" />
              <div>
                <span className="font-extrabold text-sm block mb-1">🔑 Enable Email/Password Auth</span>
                <span className="text-slate-300">Email & Password authentication is not enabled on your Firebase project yet. To fix this:</span>
              </div>
            </div>
            <ol className="list-decimal pl-5 space-y-1.5 mt-2 text-slate-300">
              <li>Open the <a href="https://console.firebase.google.com/project/quixotic-atlas-b09p9/authentication/providers" target="_blank" rel="noopener noreferrer" className="text-yellow-400 underline font-extrabold hover:text-yellow-300">Firebase Auth Console</a>.</li>
              <li>Click <strong>Add new provider</strong> (or <strong>Get Started</strong>) and select <strong>Email/Password</strong>.</li>
              <li>Toggle the switch to <strong>Enable</strong> and click <strong>Save</strong>.</li>
              <li>Once saved, return here and sign in/up instantly!</li>
            </ol>
          </div>
        )}

        {error === 'operation-not-allowed-google' && (
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl flex flex-col gap-2 text-yellow-400 text-xs backdrop-blur-sm">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-yellow-400" />
              <div>
                <span className="font-extrabold text-sm block mb-1">🔑 Enable Google Sign-In</span>
                <span className="text-slate-300">Google Sign-In has not been enabled on your Firebase project yet. To fix this:</span>
              </div>
            </div>
            <ol className="list-decimal pl-5 space-y-1.5 mt-2 text-slate-300">
              <li>Open the <a href="https://console.firebase.google.com/project/quixotic-atlas-b09p9/authentication/providers" target="_blank" rel="noopener noreferrer" className="text-yellow-400 underline font-extrabold hover:text-yellow-300">Firebase Auth Console</a>.</li>
              <li>Click <strong>Add new provider</strong> and select <strong>Google</strong>.</li>
              <li>Toggle the switch to <strong>Enable</strong>, enter your project support email, and click <strong>Save</strong>.</li>
              <li>Once saved, return here and try Google Sign-In again!</li>
            </ol>
          </div>
        )}

        {error && error !== 'operation-not-allowed' && error !== 'operation-not-allowed-google' && (
          <div className="mb-6 p-4 bg-red-500/15 border border-red-500/30 rounded-xl flex items-start gap-3 text-red-400 text-xs backdrop-blur-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleEmailAuth} className="space-y-4">
          {isSignUp && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-450 uppercase tracking-widest">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450" />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-400 backdrop-blur-sm transition-all text-xs"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-450 uppercase tracking-widest">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450" />
              <input
                type="email"
                required
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-400 backdrop-blur-sm transition-all text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-450 uppercase tracking-widest">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-400 backdrop-blur-sm transition-all text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 text-xs disabled:opacity-50 cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-white" />
            {loading ? 'Processing...' : isSignUp ? 'Create Premium Account' : 'Sign In'}
          </button>
        </form>

        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/10"></div>
          </div>
          <span className="relative bg-[#020512] px-3 text-[10px] font-bold text-slate-500 tracking-wider">OR CONTINUE WITH</span>
        </div>

        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full py-3 px-4 bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 font-bold rounded-xl flex items-center justify-center gap-2.5 transition-all text-xs mb-4 backdrop-blur-sm cursor-pointer"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          Google Sign-In
        </button>

        <div className="flex justify-between items-center text-[11px] mt-6 text-slate-400">
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="hover:text-blue-400 font-semibold transition-colors cursor-pointer"
          >
            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
          <button
            onClick={onEnterGuest}
            className="text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            Guest Mode (Free) &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}
