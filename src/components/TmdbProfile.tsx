import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Star, 
  Film, 
  Tv, 
  ExternalLink, 
  Bookmark, 
  LogOut, 
  Search, 
  RefreshCw, 
  BarChart2, 
  CheckCircle,
  Clock,
  Heart
} from 'lucide-react';
import { api } from '../utils/api';

interface TmdbProfileProps {
  tmdbSessionId: string;
  tmdbAccount: any;
  onLogout: () => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export default function TmdbProfile({ tmdbSessionId, tmdbAccount, onLogout, showToast }: TmdbProfileProps) {
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [ratings, setRatings] = useState<any[]>([]);
  const [loadingWatchlist, setLoadingWatchlist] = useState(true);
  const [loadingRatings, setLoadingRatings] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<'watchlist' | 'ratings'>('watchlist');
  const [filterQuery, setFilterQuery] = useState('');

  // Fetch Watchlist
  const fetchWatchlist = async () => {
    setLoadingWatchlist(true);
    try {
      const res = await api.getTmdbWatchlist(tmdbSessionId, tmdbAccount.id);
      if (res.success && res.results) {
        setWatchlist(res.results);
      } else {
        showToast(res.error || 'Failed to fetch TMDB watchlist', 'error');
      }
    } catch (e) {
      showToast('Connection error retrieving watchlist', 'error');
    } finally {
      setLoadingWatchlist(false);
    }
  };

  // Fetch Ratings
  const fetchRatings = async () => {
    setLoadingRatings(true);
    try {
      const res = await api.getTmdbRatings(tmdbSessionId, tmdbAccount.id);
      if (res.success && res.results) {
        setRatings(res.results);
      } else {
        showToast(res.error || 'Failed to fetch TMDB ratings', 'error');
      }
    } catch (e) {
      showToast('Connection error retrieving ratings', 'error');
    } finally {
      setLoadingRatings(false);
    }
  };

  useEffect(() => {
    fetchWatchlist();
    fetchRatings();
  }, [tmdbSessionId, tmdbAccount.id]);

  // Statistics Computations
  const stats = useMemo(() => {
    const movieWatchlistCount = watchlist.filter(item => item.media_type === 'movie').length;
    const tvWatchlistCount = watchlist.filter(item => item.media_type === 'tv').length;
    
    const ratedMovies = ratings.filter(item => item.media_type === 'movie');
    const ratedTv = ratings.filter(item => item.media_type === 'tv');
    
    const totalRated = ratings.length;
    const avgRating = totalRated > 0 
      ? (ratings.reduce((sum, item) => sum + (item.rating || 0), 0) / totalRated).toFixed(1)
      : '0.0';

    return {
      totalWatchlist: watchlist.length,
      movieWatchlistCount,
      tvWatchlistCount,
      totalRated,
      ratedMoviesCount: ratedMovies.length,
      ratedTvCount: ratedTv.length,
      avgRating
    };
  }, [watchlist, ratings]);

  // Combined and filtered view items
  const filteredItems = useMemo(() => {
    const targetList = activeSubTab === 'watchlist' ? watchlist : ratings;
    if (!filterQuery.trim()) return targetList;
    
    const lowerQuery = filterQuery.toLowerCase();
    return targetList.filter(item => {
      const title = item.title || item.name || '';
      const overview = item.overview || '';
      return title.toLowerCase().includes(lowerQuery) || overview.toLowerCase().includes(lowerQuery);
    });
  }, [watchlist, ratings, activeSubTab, filterQuery]);

  const handleRefresh = () => {
    fetchWatchlist();
    fetchRatings();
    showToast('Synchronized live profiles with TMDB databases', 'success');
  };

  return (
    <div className="space-y-6" id="tmdb-profile-component">
      {/* Header Account Information Banner */}
      <div className="glass rounded-3xl p-6 border border-white/5 bg-gradient-to-br from-purple-950/20 via-slate-950/40 to-indigo-950/20 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute -top-12 -left-12 w-40 h-40 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-40 h-40 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row items-center gap-5 relative z-10">
          <div className="w-20 h-20 rounded-full bg-slate-900 border-2 border-purple-500 overflow-hidden shadow-2xl flex items-center justify-center">
            {tmdbAccount.avatar?.tmdb?.avatar_path ? (
              <img 
                src={`https://image.tmdb.org/t/p/w185${tmdbAccount.avatar.tmdb.avatar_path}`} 
                alt={tmdbAccount.username} 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 uppercase font-display">
                {tmdbAccount.username.slice(0, 2)}
              </span>
            )}
          </div>
          <div className="text-center sm:text-left space-y-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h3 className="text-xl font-black font-display text-white tracking-wide">{tmdbAccount.name || tmdbAccount.username}</h3>
              <span className="text-[9px] font-mono font-black uppercase bg-purple-500/15 border border-purple-500/30 text-purple-300 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle className="w-2.5 h-2.5 text-purple-400" /> Connected Profile
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              TMDB Username: <span className="text-purple-300 font-bold font-mono">@{tmdbAccount.username}</span> • Account ID: <span className="font-mono text-slate-200">{tmdbAccount.id}</span>
            </p>
            {tmdbAccount.iso_3166_1 && (
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Region Context: {tmdbAccount.iso_3166_1} 🌎</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 relative z-10 self-center sm:self-auto">
          <button
            onClick={handleRefresh}
            className="p-2.5 bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white rounded-xl transition-all hover:scale-105 flex items-center justify-center gap-2 text-xs font-bold cursor-pointer"
            title="Refresh Sync"
          >
            <RefreshCw className="w-4 h-4 text-purple-400" />
            <span className="hidden sm:inline">Sync Live</span>
          </button>
          <button
            onClick={onLogout}
            className="p-2.5 bg-red-950/30 hover:bg-red-950 border border-red-500/20 text-red-200 hover:text-white rounded-xl transition-all hover:scale-105 flex items-center justify-center gap-2 text-xs font-bold cursor-pointer"
            title="Disconnect TMDB Account"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Disconnect</span>
          </button>
        </div>
      </div>

      {/* Analytics Bento Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass rounded-2xl p-5 border border-white/5 space-y-1 relative overflow-hidden">
          <div className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-purple-500/5 flex items-center justify-center">
            <Bookmark className="w-4 h-4 text-purple-400" />
          </div>
          <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-slate-500">Total Watchlist</span>
          <h4 className="text-2xl font-black font-display text-white">{stats.totalWatchlist}</h4>
          <p className="text-[10px] text-slate-400 font-medium">
            <span className="text-purple-400 font-bold">{stats.movieWatchlistCount}</span> movies • <span className="text-purple-400 font-bold">{stats.tvWatchlistCount}</span> TV series
          </p>
        </div>

        <div className="glass rounded-2xl p-5 border border-white/5 space-y-1 relative overflow-hidden">
          <div className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-yellow-500/5 flex items-center justify-center">
            <Star className="w-4 h-4 text-yellow-400" />
          </div>
          <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-slate-500">Rated Items</span>
          <h4 className="text-2xl font-black font-display text-white">{stats.totalRated}</h4>
          <p className="text-[10px] text-slate-400 font-medium">
            <span className="text-yellow-400 font-bold">{stats.ratedMoviesCount}</span> movies • <span className="text-yellow-400 font-bold">{stats.ratedTvCount}</span> TV shows
          </p>
        </div>

        <div className="glass rounded-2xl p-5 border border-white/5 space-y-1 relative overflow-hidden">
          <div className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-pink-500/5 flex items-center justify-center">
            <BarChart2 className="w-4 h-4 text-pink-400" />
          </div>
          <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-slate-500">Average Rating Given</span>
          <h4 className="text-2xl font-black font-display text-white">{stats.avgRating} <span className="text-xs text-slate-500">/ 10</span></h4>
          <p className="text-[10px] text-slate-400 font-medium">Across all rated titles on TMDB</p>
        </div>

        <div className="glass rounded-2xl p-5 border border-white/5 space-y-1 relative overflow-hidden">
          <div className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-emerald-500/5 flex items-center justify-center">
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-slate-500">Synchronization Status</span>
          <h4 className="text-sm font-black font-mono text-emerald-400 uppercase pt-2">🟢 Connected</h4>
          <p className="text-[10px] text-slate-400 font-medium mt-0.5">Two-way real-time handshake</p>
        </div>
      </div>

      {/* Main Tabbed Grid */}
      <div className="space-y-4">
        {/* Toggle + Filter bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/5 pb-3">
          <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-white/5 gap-1 self-stretch sm:self-auto">
            <button
              onClick={() => setActiveSubTab('watchlist')}
              className={`flex-1 sm:flex-none px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${activeSubTab === 'watchlist' ? 'bg-purple-600 text-white shadow-lg' : 'hover:bg-white/5 text-slate-400 hover:text-slate-200'}`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              Watchlist ({watchlist.length})
            </button>
            <button
              onClick={() => setActiveSubTab('ratings')}
              className={`flex-1 sm:flex-none px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${activeSubTab === 'ratings' ? 'bg-purple-600 text-white shadow-lg' : 'hover:bg-white/5 text-slate-400 hover:text-slate-200'}`}
            >
              <Star className="w-3.5 h-3.5 text-yellow-400" />
              Ratings ({ratings.length})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search synced records..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
            />
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
          </div>
        </div>

        {/* Content Lists */}
        {(() => {
          const isLoading = activeSubTab === 'watchlist' ? loadingWatchlist : loadingRatings;
          
          if (isLoading) {
            return (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-mono text-slate-400 tracking-wider">Acquiring TMDB Profile Ledger...</p>
              </div>
            );
          }

          if (filteredItems.length === 0) {
            return (
              <div className="text-center py-20 border border-dashed border-white/5 rounded-3xl space-y-3">
                <p className="text-slate-400 text-xs font-medium">
                  {filterQuery ? 'No matching records in search results.' : `Your TMDB ${activeSubTab} is empty or currently non-indexed.`}
                </p>
                {!filterQuery && (
                  <p className="text-[10px] text-slate-500 max-w-sm mx-auto leading-relaxed font-mono">
                    You can add titles to your watchlist, favorite lists, or rate them directly on media pages, and they will automatically reflect here.
                  </p>
                )}
              </div>
            );
          }

          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredItems.map((item) => {
                const titleText = item.title || item.name || 'Untitled Entry';
                const dateText = item.release_date || item.first_air_date || 'Unknown Date';
                const typeIcon = item.media_type === 'movie' ? Film : Tv;
                const posterUrl = item.poster_path 
                  ? `https://image.tmdb.org/t/p/w342${item.poster_path}`
                  : 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=342&h=513&fit=crop';

                return (
                  <motion.div
                    key={`${item.media_type}-${item.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass rounded-2xl border border-white/5 bg-slate-950/20 hover:border-purple-500/20 overflow-hidden shadow-lg hover:shadow-xl transition-all group flex h-40"
                  >
                    {/* Poster Column */}
                    <div className="w-28 relative overflow-hidden flex-shrink-0">
                      <img 
                        src={posterUrl} 
                        alt={titleText} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-2 left-2 p-1.5 rounded-lg bg-slate-950/80 backdrop-blur-md border border-white/10">
                        {React.createElement(typeIcon, { className: "w-3 h-3 text-purple-400" })}
                      </div>
                    </div>

                    {/* Meta Column */}
                    <div className="flex-1 p-4 flex flex-col justify-between overflow-hidden">
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-1">
                          <h5 className="font-bold text-xs text-white line-clamp-2 leading-snug group-hover:text-purple-400 transition-colors">
                            {titleText}
                          </h5>
                          <a
                            href={`https://www.themoviedb.org/${item.media_type}/${item.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-500 hover:text-white p-0.5"
                            title="Open on TMDB ↗"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                        <p className="text-[10px] font-mono font-bold text-slate-500">{dateText.split('-')[0]}</p>
                        <p className="text-[10px] text-slate-400 line-clamp-3 leading-relaxed mt-1">
                          {item.overview || 'No descriptive overview registered.'}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/5 pt-2">
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400/20" />
                          <span className="text-[10px] font-bold text-slate-200">{item.vote_average?.toFixed(1) || '0.0'}</span>
                          <span className="text-[8px] font-mono text-slate-500">({item.vote_count})</span>
                        </div>

                        {activeSubTab === 'ratings' && item.rating && (
                          <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-900/20 border border-purple-500/25">
                            <span className="text-[8px] font-bold font-mono text-slate-400 uppercase tracking-wider">My rating:</span>
                            <span className="text-[9px] font-black text-purple-400 font-mono">{item.rating}/10</span>
                          </div>
                        )}

                        <Link
                          to={`/detail/${item.media_type}/${item.id}`}
                          className="text-[9px] font-black font-mono text-purple-400 hover:text-purple-300 hover:underline flex items-center gap-0.5 uppercase tracking-wider"
                        >
                          View Detail ↗
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
