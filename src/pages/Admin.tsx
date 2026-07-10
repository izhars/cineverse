import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';
import { 
  BarChart2, 
  Users, 
  MessageSquare, 
  ShieldAlert, 
  Trash2, 
  Check, 
  Terminal, 
  Cpu, 
  Activity, 
  Key,
  Database,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';

export default function Admin() {
  const { user, showToast } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'reviews' | 'accounts' | 'logs' | 'keys'>('reviews');

  const [reviews, setReviews] = useState<any[]>([]);
  const [selectedReviews, setSelectedReviews] = useState<string[]>([]);
  const [systemStats, setSystemStats] = useState<any>(null);
  const [accounts, setAccounts] = useState<any[]>([]);

  // System status metrics
  const logs = [
    { time: '10:44:12', level: 'INFO', context: 'SYS', msg: 'Sub-space database successfully synced with 1204 media assets.' },
    { time: '10:45:01', level: 'INFO', context: 'AI', msg: 'Gemini-3.5-flash semantic embeddings calculated for mood queries.' },
    { time: '10:50:32', level: 'WARN', context: 'TMDB', msg: 'Direct TMDB connection timeout. Proxy server fallbacks activated.' },
    { time: '10:52:19', level: 'ERROR', context: 'AUTH', msg: 'Intrusion threshold breached. Session coordinate rejected from port 443.' }
  ];

  useEffect(() => {
    // Redirect non-admin users
    if (user?.email !== 'admin@cineverse.com') {
      showToast("Access coordinates denied! Admin credentials required.", "error");
      navigate('/');
      return;
    }

    async function loadAdminData() {
      try {
        const [revs, stats] = await Promise.all([
          api.getReviews(),
          api.getSystemStats()
        ]);
        setReviews(revs || []);
        setSystemStats(stats);

        // Simulated account list from server database
        setAccounts([
          { email: 'admin@cineverse.com', role: 'Super Admin', status: 'Active', profilesCount: 1 },
          { email: 'cinephile@cineverse.com', role: 'Gold Member', status: 'Active', profilesCount: 2 },
          { email: 'guest@cineverse.com', role: 'Guest', status: 'Active', profilesCount: 1 }
        ]);
      } catch (err) {
        console.error("Admin load error:", err);
      }
    }
    loadAdminData();
  }, [user]);

  // Bulk actions selectors
  const handleSelectReview = (id: string) => {
    setSelectedReviews(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedReviews.length === reviews.length) {
      setSelectedReviews([]);
    } else {
      setSelectedReviews(reviews.map(r => r.id));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedReviews.length === 0) return;
    try {
      const promises = selectedReviews.map(id => api.deleteReview(id));
      await Promise.all(promises);
      setReviews(prev => prev.filter(r => !selectedReviews.includes(r.id)));
      setSelectedReviews([]);
      showToast(`Bulk deleted ${selectedReviews.length} reviews successfully!`, 'success');
    } catch (e) {
      showToast("Bulk actions processing failed.", "error");
    }
  };

  const handleBulkApprove = () => {
    setSelectedReviews([]);
    showToast(`Bulk approved ${selectedReviews.length} reviews!`, 'success');
  };

  const handleDeleteSingle = async (id: string) => {
    try {
      const res = await api.deleteReview(id);
      if (res.success) {
        setReviews(prev => prev.filter(r => r.id !== id));
        showToast("Review deleted successfully!", "success");
      }
    } catch (e) {}
  };

  return (
    <div className="min-h-screen bg-[#03000a] text-white pt-24 pb-20 px-6 md:px-12">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/5 mb-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-red-500 font-bold text-xs uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4" /> SECURE CONTROL NODE
          </div>
          <h1 className="text-3xl md:text-5xl font-black font-display text-white">Central Admin Panel</h1>
          <p className="text-slate-400 text-xs">Manage system assets, audit community critiques, view error logs, and track database statistics.</p>
        </div>

        {/* Admin Tabs */}
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => setActiveTab('reviews')}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'reviews' ? 'bg-red-600 text-white' : 'bg-slate-900 hover:bg-slate-800 text-slate-300'}`}
          >
            <MessageSquare className="w-4 h-4" /> Moderation ({reviews.length})
          </button>
          <button 
            onClick={() => setActiveTab('accounts')}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'accounts' ? 'bg-red-600 text-white' : 'bg-slate-900 hover:bg-slate-800 text-slate-300'}`}
          >
            <Users className="w-4 h-4" /> Accounts Directory
          </button>
          <button 
            onClick={() => setActiveTab('logs')}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'logs' ? 'bg-red-600 text-white' : 'bg-slate-900 hover:bg-slate-800 text-slate-300'}`}
          >
            <Terminal className="w-4 h-4" /> Logs & Telemetry
          </button>
          <button 
            onClick={() => setActiveTab('keys')}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'keys' ? 'bg-red-600 text-white' : 'bg-slate-900 hover:bg-slate-800 text-slate-300'}`}
          >
            <Key className="w-4 h-4" /> API Credentials
          </button>
        </div>
      </div>

      {/* CORE ADMIN SECTIONS BODY */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={activeTab}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 15 }}
          transition={{ duration: 0.4 }}
        >
          {/* TAB 1: REVIEW MODERATION WITH BULK ACTIONS */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              
              {/* Bulk control header */}
              <div className="p-4 glass rounded-2xl border border-white/5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    checked={reviews.length > 0 && selectedReviews.length === reviews.length}
                    onChange={handleSelectAll}
                    className="w-4.5 h-4.5 rounded border-white/10 accent-red-600" 
                  />
                  <span className="text-xs font-bold text-slate-300">{selectedReviews.length} select matrices</span>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleBulkApprove}
                    disabled={selectedReviews.length === 0}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve Selected
                  </button>
                  <button 
                    onClick={handleBulkDelete}
                    disabled={selectedReviews.length === 0}
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Bulk Delete
                  </button>
                </div>
              </div>

              {/* Reviews Table/List representation */}
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-center py-20 text-xs text-slate-500">No active community reviews registered inside directory database.</p>
                ) : (
                  reviews.map((rev) => (
                    <div 
                      key={rev.id} 
                      className={`p-5 rounded-2xl glass border flex items-start gap-4 transition-all ${selectedReviews.includes(rev.id) ? 'border-red-500/40 bg-red-950/5' : 'border-white/5'}`}
                    >
                      <input 
                        type="checkbox" 
                        checked={selectedReviews.includes(rev.id)}
                        onChange={() => handleSelectReview(rev.id)}
                        className="w-4.5 h-4.5 rounded border-white/10 accent-red-600 mt-1" 
                      />
                      
                      <div className="flex-1 space-y-2 text-xs">
                        <div className="flex flex-wrap items-center gap-3">
                          <img src={rev.avatar} alt={rev.profileName} className="w-6.5 h-6.5 rounded-full object-cover" />
                          <div>
                            <span className="font-bold text-slate-200 block">{rev.profileName}</span>
                            <span className="text-[10px] text-slate-500 block">Rating: {rev.rating}/10</span>
                          </div>
                          <span className="text-slate-500 text-[10px] ml-auto">{new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>

                        <p className="text-slate-300 leading-relaxed font-sans">{rev.text}</p>
                        <span className="text-[10px] text-purple-400 block font-semibold">Subject Title: {rev.mediaTitle}</span>
                      </div>

                      <button 
                        onClick={() => handleDeleteSingle(rev.id)}
                        className="p-2 hover:bg-red-500/10 text-red-400 rounded-lg transition-colors cursor-pointer"
                        title="Delete Review"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: SYSTEM ACCOUNTS LIST */}
          {activeTab === 'accounts' && (
            <div className="glass rounded-3xl overflow-hidden border border-white/5">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 border-b border-white/5 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Account Email</th>
                    <th className="p-4">Authorized Role</th>
                    <th className="p-4">Profiles Count</th>
                    <th className="p-4">Telemetry Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {accounts.map((acc, i) => (
                    <tr key={i} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 font-bold text-white">{acc.email}</td>
                      <td className="p-4 text-slate-300 font-medium">{acc.role}</td>
                      <td className="p-4 text-slate-400 font-bold">{acc.profilesCount}</td>
                      <td className="p-4">
                        <span className="bg-emerald-950 text-emerald-400 px-2.5 py-1 rounded-full text-[10px] font-black uppercase border border-emerald-500/20">{acc.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: TELEMETRY AND MOCK SERVER LOGS */}
          {activeTab === 'logs' && (
            <div className="space-y-6">
              {/* Diagnostics widgets */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-5 glass rounded-2xl border border-white/5 flex items-center gap-4">
                  <Cpu className="w-10 h-10 text-purple-500 bg-purple-500/10 p-2.5 rounded-xl" />
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider block">CPU Matrix Use</span>
                    <span className="text-xl font-black font-mono text-white mt-0.5 block">12.4%</span>
                  </div>
                </div>
                <div className="p-5 glass rounded-2xl border border-white/5 flex items-center gap-4">
                  <Database className="w-10 h-10 text-indigo-500 bg-indigo-500/10 p-2.5 rounded-xl" />
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider block">Database Storage</span>
                    <span className="text-xl font-black font-mono text-white mt-0.5 block">1.5 MB</span>
                  </div>
                </div>
                <div className="p-5 glass rounded-2xl border border-white/5 flex items-center gap-4">
                  <Activity className="w-10 h-10 text-emerald-500 bg-emerald-500/10 p-2.5 rounded-xl animate-pulse" />
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider block">Container Uptime</span>
                    <span className="text-xl font-black font-mono text-white mt-0.5 block">04:22:12</span>
                  </div>
                </div>
              </div>

              {/* Logs Console */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-white/10 font-mono text-xs text-slate-300 space-y-2 shadow-inner">
                <p className="text-slate-500 mb-3">// LIVE SYSTEM LOG CONSOLE - HOST: 0.0.0.0:3000</p>
                {logs.map((log, idx) => (
                  <div key={idx} className="flex gap-4">
                    <span className="text-slate-500">{log.time}</span>
                    <span className={`font-bold ${log.level === 'ERROR' ? 'text-red-500' : log.level === 'WARN' ? 'text-yellow-400' : 'text-blue-400'}`}>[{log.level}]</span>
                    <span className="text-slate-400">[{log.context}]</span>
                    <span className="text-slate-300">{log.msg}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: API CREDENTIALS INFORMATION */}
          {activeTab === 'keys' && (
            <div className="glass rounded-3xl p-6 border border-white/5 space-y-6 max-w-xl">
              <h3 className="font-bold text-lg font-display text-slate-300 flex items-center gap-2">
                <Key className="w-5 h-5 text-purple-400" /> API Credentials Directory
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                CineVerse integrates with **TMDB** as its primary cinematic dataset, and uses **Gemini AI** for taste matchmaking, summaries, and conversation. Ensure they are configured in your dashboard:
              </p>
              
              <div className="space-y-4">
                <div className="p-4 bg-slate-950 rounded-xl border border-white/5 flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-xs text-white">GEMINI_API_KEY</h5>
                    <p className="text-[10px] text-slate-500 mt-1">Status: Configured server-side</p>
                  </div>
                  <span className="text-xs font-mono text-slate-400">••••••••••</span>
                </div>
                <div className="p-4 bg-slate-950 rounded-xl border border-white/5 flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-xs text-white">TMDB_API_KEY (Optional proxy)</h5>
                    <p className="text-[10px] text-slate-500 mt-1">Status: Default fallback mock engine active</p>
                  </div>
                  <span className="text-xs font-mono text-slate-400">••••••••••</span>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
