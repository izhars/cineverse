import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate, Link } from 'react-router-dom';
import { Tv, Sparkles, User, Key, Mail, Github, Users, ShieldCheck, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Login() {
  const { user, login, register, changeProfile, activeProfile, showToast } = useApp();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    try {
      if (isRegister) {
        if (!username.trim()) return;
        const res = await register(email, password, username);
        if (res.success) {
          showToast(`Account registered successfully! Welcome to CineVerse.`, 'success');
        }
      } else {
        const res = await login(email, password);
        if (res.success) {
          showToast(`Welcome back, Commander!`, 'success');
        }
      }
    } catch (err) {
      showToast('Authentication failed. Please verify credentials.', 'error');
    }
  };

  const handleGuestLogin = async () => {
    try {
      const res = await login('cinephile@cineverse.com', 'cinephile');
      if (res.success) {
        showToast("Logged in successfully using Gold Guest coordinates!", "success");
      }
    } catch (e) {}
  };

  const handleGoogleMockLogin = async () => {
    try {
      const res = await login('cinephile@cineverse.com', 'cinephile');
      if (res.success) {
        showToast("Authenticated via secure Google OAuth portal!", "success");
      }
    } catch (e) {}
  };

  return (
    <div className="min-h-screen bg-[#03000a] text-white flex items-center justify-center px-6 md:px-12 relative overflow-hidden pt-20">
      
      {/* Absolute back decoration blurs */}
      <div className="absolute top-[20%] left-[20%] w-80 h-80 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[20%] w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <AnimatePresence mode="wait">
          
          {/* SCENARIO A: User is logged in, show multiple profiles selector! */}
          {user ? (
            <motion.div 
              key="profiles-selector"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-premium rounded-3xl p-8 border border-purple-500/15 text-center space-y-6 shadow-2xl"
            >
              <div className="flex justify-center flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-600 via-violet-500 to-indigo-500 flex items-center justify-center shadow-lg">
                  <Tv className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-black font-display tracking-tight text-white mt-2">Who is exploring tonight?</h2>
                <p className="text-slate-400 text-xs">Switch profiles to customize recommendations, reviews, and library databases.</p>
              </div>

              {/* Profiles grid list */}
              <div className="grid grid-cols-2 gap-4 mt-6">
                {user.profiles.map((p) => (
                  <button 
                    key={p.id}
                    onClick={() => {
                      changeProfile(p.id);
                      showToast(`Switched profile to "${p.name}"!`, 'info');
                      navigate('/');
                    }}
                    className={`p-4 rounded-2xl border flex flex-col items-center gap-3 transition-all cursor-pointer ${p.id === activeProfile?.id ? 'bg-purple-600/20 border-purple-500 shadow-md' : 'glass border-white/5 hover:border-white/20'}`}
                  >
                    <img src={p.avatar} alt={p.name} className="w-16 h-16 rounded-full object-cover border-2 border-purple-500/20" />
                    <span className="font-bold text-xs text-slate-200">{p.name}</span>
                    {p.id === activeProfile?.id && (
                      <span className="text-[8px] bg-purple-950 text-purple-400 px-2 py-0.5 rounded-full font-black uppercase">Active</span>
                    )}
                  </button>
                ))}
              </div>

              {/* Dashboard redirection shortcut */}
              <div className="pt-4 border-t border-white/5 flex justify-center">
                <Link to="/dashboard" className="text-xs font-bold text-purple-400 hover:text-purple-300 underline flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> Manage profiles from Dashboard
                </Link>
              </div>
            </motion.div>
          ) : (
            
            // SCENARIO B: Authentication Login/Register Panel
            <motion.div 
              key="auth-panel"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-premium rounded-3xl p-8 border border-purple-500/15 shadow-2xl space-y-6"
            >
              {/* Header */}
              <div className="text-center space-y-2">
                <div className="flex justify-center mb-1">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-violet-500 to-indigo-500 flex items-center justify-center shadow-md">
                    <Tv className="w-5 h-5 text-white" />
                  </div>
                </div>
                <h2 className="text-2xl font-black font-display tracking-tight text-white">
                  {isRegister ? 'Begin Your Odyssey' : 'Authorized Sign In'}
                </h2>
                <p className="text-slate-400 text-xs">
                  {isRegister ? 'Access customized reviews, achievements, and watch lists.' : 'Synchronize your CineVerse streaming coordinates.'}
                </p>
              </div>

              {/* Form fields */}
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                
                {isRegister && (
                  <div className="space-y-1 relative">
                    <span className="absolute left-3.5 top-9.5 text-slate-400"><User className="w-4 h-4" /></span>
                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-500">Profile Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Cinema Critic" 
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-purple-500 text-white"
                      required
                    />
                  </div>
                )}

                <div className="space-y-1 relative">
                  <span className="absolute left-3.5 top-9.5 text-slate-400"><Mail className="w-4 h-4" /></span>
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-500">Email Address</label>
                  <input 
                    type="email" 
                    placeholder="name@example.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-purple-500 text-white"
                    required
                  />
                </div>

                <div className="space-y-1 relative">
                  <span className="absolute left-3.5 top-9.5 text-slate-400"><Key className="w-4 h-4" /></span>
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-500">Access Key / Password</label>
                  <input 
                    type="password" 
                    placeholder="••••••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-purple-500 text-white"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs shadow-md shadow-purple-500/20 hover:shadow-purple-500/30 transition-all scale-95 hover:scale-100 cursor-pointer"
                >
                  {isRegister ? 'Register Credentials' : 'Authenticate Coordinates'}
                </button>
              </form>

              {/* Toggle isRegister */}
              <p className="text-center text-[11px] text-slate-400 font-medium">
                {isRegister ? 'Already registered inside database?' : 'First time deploying streaming codes?'} &nbsp;
                <button 
                  onClick={() => setIsRegister(!isRegister)}
                  className="text-purple-400 font-bold hover:underline cursor-pointer"
                >
                  {isRegister ? 'Login Instead' : 'Create Account'}
                </button>
              </p>

              {/* Guest / OAuth Sign In alternatives */}
              <div className="relative flex items-center justify-center my-6">
                <div className="border-t border-white/5 w-full absolute" />
                <span className="bg-[#03000a] px-3 text-[10px] text-slate-500 uppercase font-black relative z-10">Or Connect Via</span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <button 
                  onClick={handleGoogleMockLogin}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-900 border border-white/5 hover:border-purple-500/20 text-xs font-bold text-slate-300 hover:text-white transition-all cursor-pointer"
                >
                  <Github className="w-4 h-4" /> Google Oauth
                </button>
                <button 
                  onClick={handleGuestLogin}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-900 border border-white/5 hover:border-purple-500/20 text-xs font-bold text-slate-300 hover:text-white transition-all cursor-pointer"
                >
                  <Users className="w-4 h-4 text-purple-400" /> Guest Login
                </button>
              </div>

              {/* Mock accounts log */}
              <div className="p-3 bg-purple-500/5 rounded-xl border border-purple-500/10 text-[10px] text-slate-400 leading-relaxed text-center space-y-1">
                <p className="font-bold text-slate-300 flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-400" /> Quick Sign In Credentials
                </p>
                <p>Admin Email: <span className="text-purple-300 font-mono">admin@cineverse.com</span> • Pass: <span className="text-purple-300 font-mono">admin</span></p>
                <p>User Email: <span className="text-purple-300 font-mono">cinephile@cineverse.com</span> • Pass: <span className="text-purple-300 font-mono">cinephile</span></p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
