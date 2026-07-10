import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Globe, 
  Compass, 
  ArrowRight, 
  Lock, 
  UserCheck, 
  RefreshCw,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Login() {
  const { 
    user, 
    login, 
    guestLogin,
    showToast,
    tmdbSessionId,
    tmdbAccount,
    requestTmdbToken,
    authenticateTmdbSession,
    authenticateTmdbMockSession,
    logoutTmdb
  } = useApp();
  const navigate = useNavigate();

  // Step-by-step TMDB auth states
  const [tmdbStep, setTmdbStep] = useState<1 | 2 | 3>(1);
  const [currentRequestToken, setCurrentRequestToken] = useState<string | null>(null);
  const [tmdbAuthLoading, setTmdbAuthLoading] = useState(false);
  const [tmdbError, setTmdbError] = useState<string | null>(null);

  // Auto-navigate to dashboard if fully synchronized
  useEffect(() => {
    const autoRedirect = async () => {
      if (tmdbSessionId && tmdbAccount) {
        if (!user) {
          // Log in guest profile on CineVerse to allow full dashboard features
          await guestLogin();
        }
        navigate('/dashboard');
      }
    };
    autoRedirect();
  }, [user, tmdbSessionId, tmdbAccount, navigate]);

  // TMDB Authorization Handshake Steps
  const handleTmdbStep1 = async () => {
    setTmdbAuthLoading(true);
    setTmdbError(null);
    try {
      const token = await requestTmdbToken();
      if (token) {
        setCurrentRequestToken(token);
        setTmdbStep(2);
        showToast('Temporary TMDB request token acquired!', 'success');
      }
    } catch (error) {
      showToast('Could not initiate token handshake.', 'error');
    } finally {
      setTmdbAuthLoading(false);
    }
  };

  const handleTmdbStep3 = async () => {
    if (!currentRequestToken) return;
    setTmdbAuthLoading(true);
    setTmdbError(null);
    try {
      const success = await authenticateTmdbSession(currentRequestToken);
      if (success) {
        if (!user) {
          await guestLogin();
        }
        showToast('TMDB Identity successfully integrated!', 'success');
        navigate('/dashboard');
      } else {
        setTmdbError("TMDB rejected the session request (Error code: 17). This indicates the temporary token has not yet been approved on TMDB's web interface.");
      }
    } catch (error: any) {
      setTmdbError(error?.message || "Communication failure during TMDB session conversion.");
      showToast('Authentication handshake error. Try authorizing again.', 'error');
    } finally {
      setTmdbAuthLoading(false);
    }
  };

  const handleTmdbMockSession = async () => {
    setTmdbAuthLoading(true);
    setTmdbError(null);
    try {
      const success = await authenticateTmdbMockSession();
      if (success) {
        if (!user) {
          await guestLogin();
        }
        navigate('/dashboard');
      }
    } catch (e) {
      showToast('Failed to bypass TMDB authentication.', 'error');
    } finally {
      setTmdbAuthLoading(false);
    }
  };

  const resetTmdbAuth = () => {
    setCurrentRequestToken(null);
    setTmdbStep(1);
    showToast('TMDB Authentication wizard reset.', 'info');
  };

  return (
    <div className="min-h-screen bg-[#03000a] text-white flex items-center justify-center px-6 md:px-12 relative overflow-hidden pt-20">
      
      {/* Absolute back decoration blurs */}
      <div className="absolute top-[20%] left-[20%] w-80 h-80 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[20%] w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <AnimatePresence mode="wait">
          
          <motion.div 
            key="tmdb-auth-panel"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass-premium rounded-3xl p-8 border border-purple-500/15 shadow-2xl space-y-6"
          >
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-tr from-purple-600 via-violet-500 to-indigo-500 flex items-center justify-center shadow-lg">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-xl md:text-2.5xl font-black font-display tracking-tight text-white uppercase mt-2 flex items-center justify-center gap-2">
                TMDB Sync Wizard
              </h2>
              <p className="text-slate-400 text-xs">
                Synchronize your watchlist, review ratings, and streaming library directly with your official TMDB account.
              </p>
            </div>

            {/* Connected profile confirmation if already connected */}
            {tmdbSessionId && tmdbAccount ? (
              <div className="p-4 bg-purple-950/20 rounded-2xl border border-purple-500/20 space-y-4 text-center">
                <div className="flex items-center gap-3 justify-center">
                  <div className="w-12 h-12 rounded-full border border-purple-500 overflow-hidden flex items-center justify-center bg-slate-900">
                    {tmdbAccount.avatar?.tmdb?.avatar_path ? (
                      <img 
                        src={`https://image.tmdb.org/t/p/w150${tmdbAccount.avatar.tmdb.avatar_path}`} 
                        alt={tmdbAccount.username} 
                        className="w-full h-full object-cover" 
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="text-base font-bold text-purple-400 uppercase">{tmdbAccount.username.slice(0, 2)}</span>
                    )}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-black text-white">@{tmdbAccount.username}</p>
                    <p className="text-[10px] text-emerald-400 font-mono uppercase tracking-wider font-bold">🟢 Active TMDB Session</p>
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={async () => {
                      if (!user) {
                        await guestLogin();
                      }
                      navigate('/dashboard');
                    }}
                    className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md shadow-purple-500/20"
                  >
                    Proceed to Dashboard
                  </button>
                  <button
                    onClick={logoutTmdb}
                    className="px-4 py-2.5 bg-red-950/40 hover:bg-red-900/50 text-red-200 text-[11px] font-bold rounded-xl transition-all border border-red-500/20 cursor-pointer"
                  >
                    Disconnect
                  </button>
                </div>
              </div>
            ) : (
              /* STEP-BY-STEP PROGRESS PIPELINE */
              <div className="space-y-6">
                {/* Step Progress bar indicators */}
                <div className="flex items-center justify-between px-2 relative">
                  <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-white/5 -translate-y-1/2 z-0" />
                  <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-purple-500 -translate-y-1/2 z-0 transition-all duration-300" style={{ width: `${((tmdbStep - 1) / 2) * 100}%` }} />
                  
                  {[1, 2, 3].map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => {
                        // Let user jump steps backwards if they already have token
                        if (step === 1 || (step === 2 && currentRequestToken) || (step === 3 && currentRequestToken)) {
                          setTmdbStep(step as 1 | 2 | 3);
                        }
                      }}
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold z-10 border transition-all ${
                        tmdbStep === step 
                          ? 'bg-purple-600 border-purple-400 text-white font-black ring-4 ring-purple-600/20' 
                          : tmdbStep > step 
                          ? 'bg-slate-900 border-purple-500 text-purple-400' 
                          : 'bg-slate-950 border-white/5 text-slate-500'
                      }`}
                    >
                      {step}
                    </button>
                  ))}
                </div>

                {/* Step Panels */}
                <div className="bg-slate-950/60 p-5 rounded-2xl border border-white/5 space-y-4">
                  {tmdbStep === 1 && (
                    <div className="space-y-4">
                      <div className="flex items-start gap-2.5">
                        <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 mt-0.5"><Lock className="w-4 h-4" /></span>
                        <div>
                          <h4 className="font-bold text-xs text-white">Step 1: Obtain Request Token</h4>
                          <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                            Generate a temporary authorization code from TMDB's secure handshake servers.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleTmdbStep1}
                        disabled={tmdbAuthLoading}
                        className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-black uppercase text-[10px] tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {tmdbAuthLoading ? (
                          <>
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            Acquiring Handshake...
                          </>
                        ) : (
                          <>
                            Acquire Temporary Token
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {tmdbStep === 2 && (
                    <div className="space-y-4">
                      <div className="flex items-start gap-2.5">
                        <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 mt-0.5"><Compass className="w-4 h-4" /></span>
                        <div>
                          <h4 className="font-bold text-xs text-white">Step 2: Grant CineVerse Permissions</h4>
                          <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                            Approve the connection request on TMDB's official web portal.
                          </p>
                        </div>
                      </div>

                      <div className="p-3 bg-purple-500/5 rounded-xl border border-purple-500/15 flex items-start gap-2">
                        <Info className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
                        <p className="text-[10px] text-slate-400 leading-normal">
                          Click the link below, authorize, and then return to this page to finalize.
                        </p>
                      </div>

                      <div className="flex flex-col gap-2">
                        <a
                          href={`https://www.themoviedb.org/authenticate/${currentRequestToken}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full text-center py-2.5 bg-slate-900 hover:bg-slate-800 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-wider text-purple-300 hover:text-white transition-all cursor-pointer flex items-center justify-center gap-1.5"
                          onClick={() => showToast('Redirecting to TMDB secure portal...', 'info')}
                        >
                          1. Authorize on TMDB ↗
                        </a>
                        <button
                          type="button"
                          onClick={() => setTmdbStep(3)}
                          className="w-full py-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 hover:text-white rounded-xl text-[10px] font-bold transition-all cursor-pointer"
                        >
                          2. I have Approved →
                        </button>
                      </div>
                    </div>
                  )}

                  {tmdbStep === 3 && (
                    <div className="space-y-4">
                      <div className="flex items-start gap-2.5">
                        <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 mt-0.5"><UserCheck className="w-4 h-4" /></span>
                        <div>
                          <h4 className="font-bold text-xs text-white">Step 3: Convert to Session</h4>
                          <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                            CineVerse converts the authorized request token into a secure TMDB user session ID.
                          </p>
                        </div>
                      </div>

                      {tmdbError && (
                        <div className="p-3.5 bg-red-950/20 border border-red-500/25 rounded-2xl text-left space-y-2">
                          <p className="text-[10px] text-red-200 leading-normal font-medium">
                            <span className="font-bold uppercase tracking-wider text-red-400">Handshake Rejected:</span> {tmdbError}
                          </p>
                          <p className="text-[9px] text-slate-400 leading-relaxed">
                            This occurs when you haven't clicked "Approve" on TMDB's page yet, or if security sandboxing prevents cookies. You can bypass this with a simulated demo session.
                          </p>
                          <button
                            type="button"
                            onClick={handleTmdbMockSession}
                            className="w-full py-2 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 rounded-xl text-[10px] font-black text-purple-300 transition-colors cursor-pointer uppercase tracking-wider"
                          >
                            Bypass & Connect Simulated Session
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleTmdbStep3}
                        disabled={tmdbAuthLoading || !currentRequestToken}
                        className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black uppercase text-[10px] tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {tmdbAuthLoading ? (
                          <>
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            Establishing Connection...
                          </>
                        ) : (
                          <>
                            Finalize Session Integration
                            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Troubleshooting info / Reset */}
                <div className="flex items-center justify-between text-[9px] font-mono text-slate-500">
                  <span>Cached Session Storage Secured 🔒</span>
                  {currentRequestToken && (
                    <button
                      type="button"
                      onClick={resetTmdbAuth}
                      className="hover:text-slate-300 hover:underline bg-transparent border-none p-0 cursor-pointer"
                    >
                      Reset Auth Wizard
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
          
        </AnimatePresence>
      </div>
    </div>
  );
}
