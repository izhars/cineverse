import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';
import { 
  User as UserIcon, 
  Heart, 
  Bookmark, 
  History, 
  Sparkles, 
  BarChart3, 
  Award, 
  Settings as SettingsIcon,
  Plus,
  Share2,
  Trash2,
  Check,
  Download,
  Calendar,
  Grid,
  Globe,
  Tv
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import TmdbProfile from '../components/TmdbProfile';

export default function Dashboard() {
  const { 
    user, 
    activeProfile, 
    createNewProfile, 
    toggleFavorite, 
    toggleWatchlist, 
    showToast,
    tmdbSessionId,
    tmdbAccount,
    requestTmdbToken,
    authenticateTmdbSession,
    logoutTmdb,
    displayAdultContent,
    setDisplayAdultContent
  } = useApp();
  const [activeTab, setActiveTab] = useState<'library' | 'stats' | 'achievements' | 'settings' | 'tmdb'>('library');

  // TMDB connection temporary states
  const [tmdbAuthLoading, setTmdbAuthLoading] = useState(false);
  const [currentRequestToken, setCurrentRequestToken] = useState<string | null>(null);

  // Custom lists states
  const [customLists, setCustomLists] = useState<any[]>([]);
  const [listName, setListName] = useState('');
  const [listDesc, setListDesc] = useState('');
  const [newListOpen, setNewListOpen] = useState(false);

  // Profile management settings states
  const [newProfileName, setNewProfileName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80');

  // Stats / analytics states from server backend
  const [systemStats, setSystemStats] = useState<any>(null);

  const avatars = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80'
  ];

  useEffect(() => {
    // Load custom lists and system stats
    api.getCustomLists().then(data => {
      setCustomLists(data.filter(l => l.createdBy === activeProfile?.id));
    });
    api.getSystemStats().then(data => {
      setSystemStats(data);
    });
  }, [activeProfile]);

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfile || !listName.trim()) return;

    try {
      const res = await api.createCustomList({
        name: listName,
        description: listDesc,
        items: activeProfile.watchlist.slice(0, 2).map(w => ({ id: w.id, mediaType: w.mediaType })),
        isPublic: true,
        createdBy: activeProfile.id
      });

      if (res.success) {
        setCustomLists(prev => [...prev, res.customList]);
        setListName('');
        setListDesc('');
        setNewListOpen(false);
        showToast(`Created Custom List: "${res.customList.name}"!`, 'success');
      }
    } catch (e) {
      showToast('Failed to generate list', 'error');
    }
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newProfileName.trim()) return;

    await createNewProfile(newProfileName, selectedAvatar);
    setNewProfileName('');
  };

  const handleExportList = (list: any) => {
    const listData = JSON.stringify(list, null, 2);
    const blob = new Blob([listData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${list.name.toLowerCase().replace(/\s+/g, '_')}_list.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported "${list.name}" list!`, 'success');
  };

  const handleShareList = (list: any) => {
    const shareUrl = `${window.location.origin}/discover?list=${list.id}`;
    navigator.clipboard.writeText(shareUrl);
    showToast(`Copied sharable URL for "${list.name}"!`, 'info');
  };

  // Achievements master logs
  const achievements = [
    { id: 'ach1', title: 'CineVerse Founding Member', description: 'Selected a customized profile icon and initialized search coordinates.', icon: '🎓', unlocked: true },
    { id: 'ach_fav', title: 'Curator Extraordinaire', description: 'Added your first movie or show to your Favorites archive.', icon: '❤️', unlocked: activeProfile?.favorites?.length ? activeProfile.favorites.length > 0 : false },
    { id: 'ach_critic', title: 'Master Film Critic', description: 'Wrote and published an official review inside our community directory.', icon: '✍️', unlocked: activeProfile?.reviews?.length ? activeProfile.reviews.length > 0 : false },
    { id: 'ach_binge', title: 'Marathon Runner', description: 'Watched and completed at least 5 titles inside your History logs.', icon: '🍿', unlocked: activeProfile?.history?.length ? activeProfile.history.length >= 5 : false }
  ];

  if (!activeProfile) {
    return (
      <div className="min-h-screen bg-[#03000a] text-white pt-24 pb-20 px-6 md:px-12 flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-xl font-black font-display text-purple-400">Please Sign In to Access Your Dashboard</h2>
          <Link to="/login" className="inline-block px-5 py-2.5 bg-purple-600 rounded-xl font-bold text-xs mt-4">Login Screen</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#03000a] text-white pt-24 pb-20 px-6 md:px-12">
      
      {/* Dynamic profile banner */}
      <div className="relative rounded-3xl glass-premium p-6 md:p-10 border border-purple-500/10 flex flex-col md:flex-row items-center gap-6 md:gap-8 overflow-hidden mb-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-purple-600/10 to-transparent rounded-full blur-[80px] pointer-events-none" />

        <img src={activeProfile.avatar} alt={activeProfile.name} className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover border-4 border-purple-500/20 shadow-xl" />
        <div className="space-y-2 text-center md:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <h1 className="text-3xl md:text-5.5xl font-black font-display tracking-tight text-white">{activeProfile.name}</h1>
            <span className="bg-purple-900/30 text-purple-400 border border-purple-500/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
              {achievements.filter(a => a.unlocked).length} Milestones Unlocked
            </span>
          </div>
          <p className="text-slate-400 text-xs font-medium">Logged in from: {user?.email} • Account Rank: Silver Cinephile</p>
        </div>

        {/* Dashboard quick navigation links */}
        <div className="flex flex-wrap gap-2 justify-center">
          <button 
            onClick={() => setActiveTab('library')}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'library' ? 'bg-purple-600 text-white' : 'bg-slate-900 hover:bg-slate-800 text-slate-300'}`}
          >
            <Grid className="w-4 h-4" /> Personal Library
          </button>
          <button 
            onClick={() => setActiveTab('stats')}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'stats' ? 'bg-purple-600 text-white' : 'bg-slate-900 hover:bg-slate-800 text-slate-300'}`}
          >
            <BarChart3 className="w-4 h-4" /> Analytics & Charts
          </button>
          <button 
            onClick={() => setActiveTab('achievements')}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'achievements' ? 'bg-purple-600 text-white' : 'bg-slate-900 hover:bg-slate-800 text-slate-300'}`}
          >
            <Award className="w-4 h-4 text-yellow-400" /> Milestones
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'settings' ? 'bg-purple-600 text-white' : 'bg-slate-900 hover:bg-slate-800 text-slate-300'}`}
          >
            <SettingsIcon className="w-4 h-4" /> Profile Matrix
          </button>
          <button 
            onClick={() => setActiveTab('tmdb')}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'tmdb' ? 'bg-purple-600 text-white' : 'bg-slate-900 hover:bg-slate-800 text-slate-300'}`}
          >
            <Globe className="w-4 h-4 text-purple-400" /> TMDB Connection
          </button>
        </div>
      </div>

      {/* TABS CONTENT BODY */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={activeTab}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 15 }}
          transition={{ duration: 0.4 }}
        >
          {/* TAB 1: LIBRARY (Favorites, Watchlist, Custom lists) */}
          {activeTab === 'library' && (
            <div className="space-y-12">
              
              {/* Watch History Progress indicators */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-purple-400 animate-spin-slow" />
                  <h3 className="text-xl font-black font-display">Continue Watching Progress</h3>
                </div>
                {activeProfile.history && activeProfile.history.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {activeProfile.history.map((hist: any, i) => (
                      <Link key={i} to={`/detail/${hist.mediaType}/${hist.id}`} className="glass rounded-2xl p-4 border border-white/5 flex gap-4 hover:border-purple-500/20 transition-all group">
                        <img src={hist.poster} alt={hist.title} className="w-16 h-22 object-cover rounded-xl" />
                        <div className="flex-1 space-y-1.5 min-w-0 flex flex-col justify-center">
                          <h4 className="font-bold text-xs text-white truncate group-hover:text-purple-400 transition-colors">{hist.title}</h4>
                          <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block">
                            {hist.lastEpisode || 'Featured Movie'}
                          </span>
                          
                          {/* Progress bar */}
                          <div className="space-y-1 pt-1">
                            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-purple-600 h-full" style={{ width: `${hist.progress}%` }} />
                            </div>
                            <span className="text-[9px] font-bold text-slate-400 block">{hist.progress}% Completed</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-3">No active watching logs. Stream your first episode to track watch levels!</p>
                )}
              </div>

              {/* Personal Watchlist & Favorites split columns */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Watchlist */}
                <div className="space-y-4 p-6 glass rounded-2xl border border-white/5">
                  <div className="flex items-center justify-between pb-3 border-b border-white/5">
                    <h3 className="font-bold text-sm text-white font-display uppercase tracking-wide flex items-center gap-2">
                      <Bookmark className="w-4 h-4 text-purple-400 fill-current" /> Watchlist Directory
                    </h3>
                    <span className="text-[10px] bg-purple-950 text-purple-400 font-bold px-2.5 py-0.5 rounded-full">
                      {activeProfile.watchlist?.length || 0} Saved
                    </span>
                  </div>
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                    {activeProfile.watchlist && activeProfile.watchlist.length > 0 ? (
                      activeProfile.watchlist.map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between p-2.5 hover:bg-white/5 rounded-xl transition-all">
                          <Link to={`/detail/${item.mediaType}/${item.id}`} className="flex items-center gap-3.5 flex-1 min-w-0">
                            <img src={item.poster} alt={item.title} className="w-10 h-14 object-cover rounded-lg" />
                            <div className="min-w-0">
                              <h4 className="font-bold text-xs text-white truncate">{item.title}</h4>
                              <p className="text-[9px] text-slate-500 capitalize mt-0.5">{item.mediaType}</p>
                            </div>
                          </Link>
                          <button 
                            onClick={() => toggleWatchlist(item)}
                            className="p-2 hover:bg-red-500/10 text-red-400 hover:text-red-300 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 py-12 text-center">Your Watchlist is empty. Add movies from home cards!</p>
                    )}
                  </div>
                </div>

                {/* Favorites */}
                <div className="space-y-4 p-6 glass rounded-2xl border border-white/5">
                  <div className="flex items-center justify-between pb-3 border-b border-white/5">
                    <h3 className="font-bold text-sm text-white font-display uppercase tracking-wide flex items-center gap-2">
                      <Heart className="w-4 h-4 text-purple-400 fill-current" /> Saved Favorites
                    </h3>
                    <span className="text-[10px] bg-purple-950 text-purple-400 font-bold px-2.5 py-0.5 rounded-full">
                      {activeProfile.favorites?.length || 0} Saved
                    </span>
                  </div>
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                    {activeProfile.favorites && activeProfile.favorites.length > 0 ? (
                      activeProfile.favorites.map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between p-2.5 hover:bg-white/5 rounded-xl transition-all">
                          <Link to={`/detail/${item.mediaType}/${item.id}`} className="flex items-center gap-3.5 flex-1 min-w-0">
                            <img src={item.poster} alt={item.title} className="w-10 h-14 object-cover rounded-lg" />
                            <div className="min-w-0">
                              <h4 className="font-bold text-xs text-white truncate">{item.title}</h4>
                              <p className="text-[9px] text-slate-500 capitalize mt-0.5">{item.mediaType}</p>
                            </div>
                          </Link>
                          <button 
                            onClick={() => toggleFavorite(item)}
                            className="p-2 hover:bg-red-500/10 text-red-400 hover:text-red-300 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 py-12 text-center">No favorites saved yet. Lock your favorite movies today.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Shared Custom Lists Matrix */}
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-white/5">
                  <h3 className="text-xl font-black font-display flex items-center gap-2">
                    <Plus className="w-5 h-5 text-purple-400" /> Sharable Custom Lists
                  </h3>
                  <button 
                    onClick={() => setNewListOpen(!newListOpen)}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> New custom list
                  </button>
                </div>

                {/* Create Custom list panel popup form */}
                <AnimatePresence>
                  {newListOpen && (
                    <motion.form 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      onSubmit={handleCreateList}
                      className="p-5 glass rounded-2xl border border-purple-500/20 max-w-xl space-y-4"
                    >
                      <h4 className="font-bold text-sm text-white">Create Curated Movie List</h4>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-slate-500">List Title</label>
                        <input 
                          type="text" 
                          placeholder="e.g. My Favorite Nolan Mind Benders" 
                          value={listName}
                          onChange={(e) => setListName(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-purple-500 text-white"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-slate-500">List Description</label>
                        <textarea 
                          placeholder="Describe the cinematic vibe..." 
                          value={listDesc}
                          onChange={(e) => setListDesc(e.target.value)}
                          rows={2}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-purple-500 text-white"
                        />
                      </div>
                      <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl">Save List Matrix</button>
                    </motion.form>
                  )}
                </AnimatePresence>

                {/* Custom Lists displays */}
                {customLists.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {customLists.map((list) => (
                      <div key={list.id} className="p-5 glass rounded-2xl border border-white/5 space-y-3 relative group">
                        <h4 className="font-bold text-sm text-white font-display truncate pr-20">{list.name}</h4>
                        <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">{list.description || 'No descriptive context given.'}</p>
                        
                        <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold border-t border-white/5 pt-3 mt-1">
                          <span>{list.items?.length || 0} Titles Saved</span>
                          <span>Created {new Date(list.createdAt).toLocaleDateString()}</span>
                        </div>

                        {/* Export and Share interactive actions */}
                        <div className="absolute right-4 top-4 flex items-center gap-1">
                          <button 
                            onClick={() => handleShareList(list)}
                            className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-purple-400 transition-colors"
                            title="Copy Sharable Link"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleExportList(list)}
                            className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-emerald-400 transition-colors"
                            title="Export List to JSON"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">You haven't generated custom public lists yet. Create your first list to share across platforms!</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ANALYTICS & STATS (SVG Interactive Graphs representation) */}
          {activeTab === 'stats' && (
            <div className="space-y-8">
              <h3 className="text-xl font-black font-display flex items-center gap-2 pb-2 border-b border-white/5">
                <BarChart3 className="w-5 h-5 text-purple-400 animate-pulse" /> Cinematic Streaming Analytics
              </h3>

              {/* Bento Grid Analytics */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Popularity/Genre Split Pie Distribution (Glowy Custom SVG Chart) */}
                <div className="glass rounded-3xl p-6 border border-white/5 space-y-4">
                  <h4 className="font-bold text-sm font-display text-slate-300">Genre Preference Distribution</h4>
                  <div className="h-64 flex items-center justify-center relative">
                    <svg width="200" height="200" viewBox="0 0 200 200" className="rotate-[-90deg]">
                      {/* Sci-Fi slice 45% */}
                      <circle cx="100" cy="100" r="80" fill="transparent" stroke="#8b5cf6" strokeWidth="20" strokeDasharray={`${2 * Math.PI * 80 * 0.45} ${2 * Math.PI * 80}`} />
                      {/* Drama slice 25% */}
                      <circle cx="100" cy="100" r="80" fill="transparent" stroke="#4f46e5" strokeWidth="20" strokeDasharray={`${2 * Math.PI * 80 * 0.25} ${2 * Math.PI * 80}`} strokeDashoffset={`-${2 * Math.PI * 80 * 0.45}`} />
                      {/* Action slice 15% */}
                      <circle cx="100" cy="100" r="80" fill="transparent" stroke="#06b6d4" strokeWidth="20" strokeDasharray={`${2 * Math.PI * 80 * 0.15} ${2 * Math.PI * 80}`} strokeDashoffset={`-${2 * Math.PI * 80 * 0.70}`} />
                      {/* Other slice 15% */}
                      <circle cx="100" cy="100" r="80" fill="transparent" stroke="#f43f5e" strokeWidth="20" strokeDasharray={`${2 * Math.PI * 80 * 0.15} ${2 * Math.PI * 80}`} strokeDashoffset={`-${2 * Math.PI * 80 * 0.85}`} />
                    </svg>
                    {/* Centered label */}
                    <div className="absolute flex flex-col items-center">
                      <span className="text-2xl font-black font-display text-white">45%</span>
                      <span className="text-[9px] font-black text-purple-400 uppercase tracking-widest">Sci-Fi Leader</span>
                    </div>
                  </div>
                  {/* Legends */}
                  <div className="grid grid-cols-2 gap-3 text-[10px] font-bold text-slate-400">
                    <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-purple-500 rounded-md" /> Sci-Fi (45%)</div>
                    <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-indigo-600 rounded-md" /> Drama (25%)</div>
                    <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-cyan-500 rounded-md" /> Action (15%)</div>
                    <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-rose-500 rounded-md" /> Comedy/Other (15%)</div>
                  </div>
                </div>

                {/* Box Office Global charts (SVG bar charts representation) */}
                <div className="lg:col-span-2 glass rounded-3xl p-6 border border-white/5 space-y-4">
                  <h4 className="font-bold text-sm font-display text-slate-300">Box Office Revenue metrics</h4>
                  <div className="space-y-4 pt-2">
                    {systemStats?.boxOffice?.map((box: any, idx: number) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-slate-200">
                          <span>{idx+1}. {box.title}</span>
                          <span className="font-mono text-purple-400">{box.amount} <span className="text-slate-500 text-[10px]">({box.week}w)</span></span>
                        </div>
                        {/* Bar fill */}
                        <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden relative border border-white/5">
                          <div 
                            className="bg-gradient-to-r from-purple-600 to-indigo-600 h-full rounded-full" 
                            style={{ width: idx === 0 ? '100%' : idx === 1 ? '85%' : idx === 2 ? '72%' : '40%' }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MILESTONES / ACHIEVEMENTS */}
          {activeTab === 'achievements' && (
            <div className="space-y-6">
              <h3 className="text-xl font-black font-display flex items-center gap-2 pb-2 border-b border-white/5">
                <Award className="w-5 h-5 text-yellow-400" /> Milestone logs & Achievements
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {achievements.map((ach) => (
                  <div 
                    key={ach.id} 
                    className={`p-5 rounded-2xl border flex items-center gap-5 transition-all ${ach.unlocked ? 'glass border-purple-500/20' : 'bg-slate-950/40 border-white/5 opacity-50'}`}
                  >
                    <div className="text-4xl p-3 bg-slate-900 rounded-xl shadow">{ach.icon}</div>
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-sm text-white font-display">{ach.title}</h4>
                        {ach.unlocked ? (
                          <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold uppercase">Unlocked</span>
                        ) : (
                          <span className="text-[9px] bg-slate-900 text-slate-500 px-2 py-0.5 rounded-full font-bold uppercase">Locked</span>
                        )}
                      </div>
                      <p className="text-slate-400 text-xs leading-relaxed">{ach.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: PROFILE SETTINGS */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Profile Editor & Content Preferences */}
              <div className="lg:col-span-2 space-y-6">
                <div className="glass rounded-3xl p-6 border border-white/5 space-y-6">
                  <h3 className="font-bold text-lg font-display text-slate-300">Generate Secondary Profile</h3>
                  
                  <form onSubmit={handleCreateProfile} className="space-y-5">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-500">Profile Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Anime Binger" 
                        value={newProfileName}
                        onChange={(e) => setNewProfileName(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:border-purple-500 text-white"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-500">Avatar selection</label>
                      <div className="flex gap-4">
                        {avatars.map((av, idx) => (
                          <button 
                            key={idx}
                            type="button"
                            onClick={() => setSelectedAvatar(av)}
                            className={`w-14 h-14 rounded-full overflow-hidden border-2 transition-all ${selectedAvatar === av ? 'border-purple-500 scale-105' : 'border-transparent hover:border-white/20'}`}
                          >
                            <img src={av} alt="avatar option" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                    >
                      Add profile
                    </button>
                  </form>
                </div>

                <div className="glass rounded-3xl p-6 border border-white/5 space-y-4">
                  <h3 className="font-bold text-lg font-display text-slate-300">Search & Content Preferences</h3>
                  <div className="flex items-center justify-between p-4 bg-slate-950/60 rounded-2xl border border-white/5">
                    <div>
                      <h4 className="font-bold text-xs text-white">Display Adult Content</h4>
                      <p className="text-slate-400 text-[10px] mt-1">If enabled, movie and TV show searches and listings will include adult-rated content.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={displayAdultContent} 
                        onChange={(e) => {
                          setDisplayAdultContent(e.target.checked);
                          showToast(e.target.checked ? "Adult content display enabled" : "Adult content display disabled", "info");
                        }}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600 peer-checked:after:bg-white" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Quick instructions logs */}
              <div className="glass rounded-3xl p-6 border border-white/5 space-y-4 text-xs text-slate-300 leading-relaxed">
                <h3 className="font-bold text-sm text-white font-display uppercase tracking-wider">CineVerse Settings Directory</h3>
                <p>1. Multiple profile creations are preserved inside server database files securely.</p>
                <p>2. Achievements milestones are scanned and dynamically synced upon favorable actions.</p>
                <p>3. Export directories compile watchlist listings into standard compliant JSON sheets instantly.</p>
              </div>
            </div>
          )}

          {/* TAB 5: TMDB CONNECTION INTEGRATION */}
          {activeTab === 'tmdb' && (
            <div className="w-full space-y-6">
              {tmdbSessionId && tmdbAccount ? (
                <TmdbProfile 
                  tmdbSessionId={tmdbSessionId}
                  tmdbAccount={tmdbAccount}
                  onLogout={logoutTmdb}
                  showToast={showToast}
                />
              ) : (
                <div className="max-w-3xl mx-auto glass rounded-3xl p-8 border border-purple-500/15 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />
                  
                  {/* Header info */}
                  <div className="border-b border-white/5 pb-5 mb-6 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-900/40 border border-purple-500/30 flex items-center justify-center">
                      <Globe className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black font-display text-white uppercase tracking-wider">TMDB Account Integration</h3>
                      <p className="text-slate-400 text-xs mt-0.5">Link your official TMDB profile to submit real ratings, reviews, and manage directories.</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <p className="text-slate-300 text-xs leading-relaxed">
                      CineVerse supports full synchronization using TMDB's secure session authentication. 
                      By connecting your account, you can submit star ratings, toggle favorites, and keep track of watchlists that sync back to your real TMDB profile.
                    </p>

                    {!currentRequestToken ? (
                      /* STEP 1: REQUEST TOKEN */
                      <div className="p-5 bg-slate-900/40 border border-white/5 rounded-2xl text-center space-y-4">
                        <p className="text-xs text-slate-400 font-medium">Click the button below to retrieve a secure, temporary request token from the TMDB network.</p>
                        <button
                          onClick={async () => {
                            setTmdbAuthLoading(true);
                            const token = await requestTmdbToken();
                            if (token) {
                              setCurrentRequestToken(token);
                            }
                            setTmdbAuthLoading(false);
                          }}
                          disabled={tmdbAuthLoading}
                          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md shadow-purple-500/20 hover:shadow-purple-500/30 scale-95 hover:scale-100 disabled:opacity-50 cursor-pointer inline-flex items-center gap-2"
                        >
                          {tmdbAuthLoading ? (
                            <>
                              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              Contacting TMDB...
                            </>
                          ) : 'Begin Integration Flow'}
                        </button>
                      </div>
                    ) : (
                      /* STEP 2: AUTHORIZE & VERIFY */
                      <div className="space-y-6">
                        <div className="p-5 bg-purple-500/5 border border-purple-500/15 rounded-2xl space-y-4">
                          <h4 className="font-bold text-xs uppercase tracking-wider text-purple-400 font-mono">Authentication Instructions</h4>
                          
                          <ol className="list-decimal pl-4 space-y-2 text-xs text-slate-300">
                            <li>
                              Click the <span className="font-bold text-white">Authorize Access</span> link below to authorize CineVerse on the official TMDB website.
                            </li>
                            <li>
                              Once on TMDB, click <span className="font-bold text-white">"Approve"</span> to grant secure read/write permission.
                            </li>
                            <li>
                              Return to this page and click <span className="font-bold text-white">"Complete Session Connection"</span> to finalize the secure handshake!
                            </li>
                          </ol>

                          <div className="pt-2 flex flex-col sm:flex-row gap-3">
                            <a
                              href={`https://www.themoviedb.org/authenticate/${currentRequestToken}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 text-center py-3 bg-slate-900 hover:bg-slate-800 border border-white/10 rounded-xl text-xs font-bold text-purple-300 hover:text-white transition-all cursor-pointer"
                            >
                              1. Authorize Access ↗
                            </a>
                            <button
                              onClick={async () => {
                                setTmdbAuthLoading(true);
                                const success = await authenticateTmdbSession(currentRequestToken);
                                if (success) {
                                  setCurrentRequestToken(null);
                                }
                                setTmdbAuthLoading(false);
                              }}
                              disabled={tmdbAuthLoading}
                              className="flex-1 py-3 bg-purple-600 hover:bg-purple-500 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                            >
                              {tmdbAuthLoading ? (
                                <>
                                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                  Creating Session...
                                </>
                              ) : '2. Complete Connection'}
                            </button>
                          </div>
                        </div>

                        <div className="flex justify-start">
                          <button
                            onClick={() => setCurrentRequestToken(null)}
                            className="text-[10px] font-mono text-slate-500 hover:text-slate-300 hover:underline cursor-pointer"
                          >
                            Cancel & Reset Authentication
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
