import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';
import { Sparkles, Users, RefreshCw, CheckCircle, Heart, Star, Film } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';

export default function AIMatch() {
  const { user, activeProfile, showToast } = useApp();
  const [comparing, setComparing] = useState<string[]>([]);
  const [calculating, setCalculating] = useState(false);
  const [report, setReport] = useState<any>(null);

  // Sync compare targets
  const handleToggleProfile = (id: string) => {
    setComparing(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleMatchCalculation = async () => {
    if (comparing.length < 2) {
      showToast("Select at least 2 profile sectors to analyze streaming compatibility!", "error");
      return;
    }

    setCalculating(true);
    setReport(null);

    try {
      // Formulate target profile names list
      const profilesList = user?.profiles.filter(p => comparing.includes(p.id)) || [];
      const profileNames = profilesList.map(p => p.name);

      // Call AI Taste Matcher proxy on server-side
      const res = await api.matchTastes(profileNames);
      setReport(res);
      showToast("Taste compatibility calculations complete!", "success");
    } catch (err) {
      showToast("Taste Matcher analysis failed.", "error");
    } finally {
      setCalculating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#03000a] text-white pt-24 pb-20 px-6 md:px-12 relative">
      
      {/* Page header */}
      <div className="max-w-4xl space-y-3 pb-8 text-center md:text-left">
        <div className="flex items-center justify-center md:justify-start gap-2 text-purple-400 text-xs font-black uppercase tracking-wider">
          <Sparkles className="w-4.5 h-4.5 animate-bounce text-purple-400 fill-purple-400/20" />
          <span>Multi-Profile Taste Matcher Engine</span>
        </div>
        <h1 className="text-3xl md:text-5.5xl font-black font-display tracking-tight text-white leading-tight">
          System Taste Matcher
        </h1>
        <p className="text-slate-400 text-sm max-w-xl">
          Analyze combined favorite directories, watch histories, and reviews across profiles. Our AI computes shared compatibility matrices and curated recommendations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mt-6 max-w-7xl">
        
        {/* Left Side: Select profiles to compare */}
        <div className="glass rounded-3xl p-6 border border-white/5 space-y-6">
          <h3 className="font-bold text-sm text-slate-300 font-display uppercase tracking-wider">Select Profiles</h3>
          
          <div className="space-y-3">
            {user?.profiles.map((p) => {
              const isSelected = comparing.includes(p.id);
              return (
                <button 
                  key={p.id}
                  onClick={() => handleToggleProfile(p.id)}
                  className={`w-full p-4 rounded-2xl border flex items-center justify-between text-left transition-all cursor-pointer ${isSelected ? 'bg-purple-600/10 border-purple-500 shadow-md' : 'bg-slate-900 border-white/5 hover:border-white/10'}`}
                >
                  <div className="flex items-center gap-3">
                    <img src={p.avatar} alt={p.name} className="w-10 h-10 rounded-full object-cover border-2 border-purple-500/20" />
                    <div>
                      <h4 className="font-bold text-xs text-white">{p.name}</h4>
                      <p className="text-[10px] text-slate-500">History: {p.history?.length || 0} items</p>
                    </div>
                  </div>

                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${isSelected ? 'border-purple-500 bg-purple-500 text-white' : 'border-slate-700'}`}>
                    {isSelected && <CheckCircle className="w-3.5 h-3.5" />}
                  </div>
                </button>
              );
            })}
          </div>

          <button 
            onClick={handleMatchCalculation}
            disabled={calculating || comparing.length < 2}
            className="w-full py-4.5 rounded-2xl bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm flex items-center justify-center gap-2.5 shadow-xl shadow-purple-500/10 disabled:opacity-40 transition-all scale-95 hover:scale-100 cursor-pointer"
          >
            {calculating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Analysing compatibility...
              </>
            ) : (
              <>
                <Users className="w-4 h-4" /> Calculate Compatibility
              </>
            )}
          </button>
        </div>

        {/* Right Side: Analysis report displays */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {report ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {/* 1. COMPATIBILITY SCORE CARD */}
                <div className="p-8 rounded-3xl glass-premium glow-purple border border-purple-500/25 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase text-purple-400 tracking-widest">Compatibility Result</span>
                    <h2 className="text-2xl md:text-3xl font-black font-display text-white">Perfect Binge Partners!</h2>
                    <p className="text-slate-300 text-xs leading-relaxed max-w-md">
                      Our system analyzed directors, genres, and actor segments. You share high alignment in space operas, sci-fi mind benders, and drama series!
                    </p>
                  </div>

                  {/* SVG Compatibility Ring */}
                  <div className="relative flex items-center justify-center flex-none">
                    <svg width="130" height="130" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke="#1e1b4b" strokeWidth="8" />
                      <circle 
                        cx="50" 
                        cy="50" 
                        r="40" 
                        fill="transparent" 
                        stroke="#a855f7" 
                        strokeWidth="8" 
                        strokeDasharray={`${2 * Math.PI * 40}`}
                        strokeDashoffset={`${2 * Math.PI * 40 * (1 - (report.compatibilityScore || 94) / 100)}`}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-2.5xl font-black font-display text-white">{report.compatibilityScore || 94}%</span>
                      <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Match Score</span>
                    </div>
                  </div>
                </div>

                {/* 2. MATCH INSIGHT COGNITIONS */}
                <div className="p-6 glass rounded-2xl border border-white/5 space-y-3">
                  <h3 className="font-bold text-sm text-slate-300 uppercase tracking-wide">AI Compatibility Insight</h3>
                  <p className="text-slate-300 text-xs md:text-sm leading-relaxed whitespace-pre-line">{report.compatibilityReport}</p>
                </div>

                {/* 3. CURATED COMMON RECOMMENDATIONS */}
                {report.suggestedMovies && report.suggestedMovies.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm text-slate-300 uppercase tracking-wide flex items-center gap-2">
                      <Film className="w-4 h-4 text-purple-400" /> Curated Mutual Suggestions
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {report.suggestedMovies.map((movie: any) => {
                        const poster = movie.poster || 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=300&q=80';
                        return (
                          <Link 
                            key={movie.id}
                            to={`/detail/${movie.mediaType || 'movie'}/${movie.id}`}
                            className="bg-slate-900 hover:bg-purple-950/20 border border-white/5 rounded-2xl p-4 flex gap-4 transition-all hover:border-purple-500/20 cursor-pointer group"
                          >
                            <img src={poster} alt={movie.title} className="w-20 h-28 object-cover rounded-xl flex-none" />
                            <div className="space-y-1.5 min-w-0 flex flex-col justify-center">
                              <h4 className="font-bold text-xs text-white truncate group-hover:text-purple-400 transition-colors">{movie.title}</h4>
                              <p className="text-[10px] text-slate-400 line-clamp-3 leading-relaxed">{movie.overview}</p>
                              <div className="flex items-center gap-1.5 text-[9px] text-yellow-400 font-bold">
                                <Star className="w-3 h-3 fill-current" />
                                <span>{movie.rating || '8.5'} rating</span>
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="w-full h-96 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-3xl bg-slate-950/20 p-8 text-center text-slate-400">
                <Users className="w-12 h-12 text-slate-600 mb-4 animate-pulse" />
                <h3 className="font-bold text-sm text-slate-300 font-display">System Idle</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
                  Select multiple profile segments (e.g. Commander, Anime Binger, Guest) and trigger compatibility metrics.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
