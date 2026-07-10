import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';
import { MessageSquare, ThumbsUp, Star, Users, Sparkles, Flame, Search, Heart, Film, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export default function Community() {
  const { activeProfile, showToast, deleteReviewAction } = useApp();
  const [reviews, setReviews] = useState<any[]>([]);
  const [customLists, setCustomLists] = useState<any[]>([]);
  const [activeSegment, setActiveSegment] = useState<'reviews' | 'lists'>('reviews');
  const [searchTerm, setSearchTerm] = useState('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Reset page when tab/filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeSegment, searchTerm]);

  useEffect(() => {
    async function loadCommunityAssets() {
      try {
        const [revs, lists] = await Promise.all([
          api.getReviews(),
          api.getCustomLists()
        ]);
        setReviews(revs || []);
        setCustomLists(lists || []);
      } catch (e) {
        console.error("Community data fetch fail:", e);
      }
    }
    loadCommunityAssets();
  }, []);

  const handleLikeReview = async (reviewId: string) => {
    if (!activeProfile) {
      showToast("Please sign in to upvote reviews!", "error");
      return;
    }
    try {
      const res = await api.likeReview({ reviewId, profileId: activeProfile.id });
      if (res.success) {
        setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, likes: res.likes, likedBy: res.likedBy } : r));
        showToast("Upvote logged in database!", "success");
      }
    } catch (e) {}
  };

  const handleDeleteReview = async (reviewId: string) => {
    const success = await deleteReviewAction(reviewId);
    if (success) {
      setReviews(prev => prev.filter(r => r.id !== reviewId));
    }
  };

  // Search filter
  const filteredReviews = reviews.filter(r => 
    r.text.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.mediaTitle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredLists = customLists.filter(l => 
    l.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#03000a] text-white pt-24 pb-20 px-6 md:px-12">
      
      {/* Header banner */}
      <div className="max-w-4xl space-y-3 pb-8">
        <div className="flex items-center gap-2 text-purple-400 text-xs font-black uppercase tracking-wider">
          <Users className="w-5 h-5 text-purple-400 fill-purple-400/10" />
          <span>CineVerse Critique Network</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">
          Community Hub
        </h1>
        <p className="text-slate-400 text-sm max-w-xl">
          Browse real, dynamic movie critiques, director debates, and shared watchlist lists compiled by gold curators.
        </p>
      </div>

      {/* Selector & Search Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/5 mb-10">
        
        {/* Toggle selector */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setActiveSegment('reviews')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${activeSegment === 'reviews' ? 'bg-purple-600 text-white shadow-lg' : 'bg-slate-900 text-slate-300'}`}
          >
            <MessageSquare className="w-4 h-4" /> Global Critiques ({reviews.length})
          </button>
          <button 
            onClick={() => setActiveSegment('lists')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${activeSegment === 'lists' ? 'bg-purple-600 text-white shadow-lg' : 'bg-slate-900 text-slate-300'}`}
          >
            <Film className="w-4 h-4" /> Public Watchlists ({customLists.length})
          </button>
        </div>

        {/* Community Search */}
        <div className="relative w-full md:w-80">
          <input 
            type="text" 
            placeholder="Search reviews, titles, or shared lists..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/60 border border-white/5 rounded-xl py-2 px-4 pl-10 text-xs focus:outline-none focus:border-purple-500 text-white font-medium"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* CORE SEGMENT CONTENTS */}
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Reviews segment */}
        {activeSegment === 'reviews' && (
          filteredReviews.length === 0 ? (
            <div className="text-center py-20 text-slate-500 text-xs">No matching critiques registered.</div>
          ) : (
            filteredReviews.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((rev) => {
              const hasLiked = rev.likedBy?.includes(activeProfile?.id || '');
              return (
                <div key={rev.id} className="p-6 glass rounded-2xl border border-white/5 space-y-4 text-xs hover:border-purple-500/20 transition-colors">
                  
                  {/* Review Header */}
                  <div className="flex items-center gap-3">
                    <img src={rev.avatar} alt={rev.profileName} className="w-8.5 h-8.5 rounded-full object-cover" />
                    <div>
                      <h4 className="font-bold text-xs text-white">{rev.profileName}</h4>
                      <span className="text-[10px] text-slate-500">{new Date(rev.createdAt).toLocaleDateString()}</span>
                    </div>

                    <div className="ml-auto flex items-center gap-2">
                      {rev.profileId === activeProfile?.id && (
                        <button
                          onClick={() => handleDeleteReview(rev.id)}
                          className="p-1.5 bg-red-950/30 hover:bg-red-900/50 text-red-400 hover:text-red-300 rounded-lg border border-red-500/10 transition-all cursor-pointer"
                          title="Delete Critique"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <Link to={`/detail/${rev.mediaType || 'movie'}/${rev.mediaId}`} className="group flex items-center gap-2 bg-slate-950/60 hover:bg-purple-950/30 px-3 py-1.5 rounded-xl border border-white/5 transition-all text-[11px] font-bold">
                        <span className="text-slate-300 truncate max-w-40">{rev.mediaTitle}</span>
                        <span className="text-purple-400 group-hover:translate-x-1 transition-transform">→</span>
                      </Link>
                    </div>
                  </div>

                  {/* Review Text */}
                  <p className="text-slate-300 leading-relaxed font-sans">{rev.text}</p>

                  {/* Action row footer */}
                  <div className="flex items-center gap-4 text-[10px] text-slate-400 font-bold border-t border-white/5 pt-3">
                    <button 
                      onClick={() => handleLikeReview(rev.id)}
                      className={`flex items-center gap-1.5 transition-colors cursor-pointer ${hasLiked ? 'text-purple-400' : 'hover:text-white'}`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" /> Upvote Critique ({rev.likes})
                    </button>
                    <span>•</span>
                    <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> Comments ({rev.comments?.length || 0})</span>
                    
                    <span className="ml-auto text-yellow-400 flex items-center gap-1 bg-yellow-500/5 px-2 py-0.5 rounded-lg border border-yellow-500/10 font-black">
                      <Star className="w-3 h-3 fill-current" /> {rev.rating}/10 Rating
                    </span>
                  </div>
                </div>
              );
            })
          )
        )}

        {/* Public watchlists segment */}
        {activeSegment === 'lists' && (
          filteredLists.length === 0 ? (
            <div className="text-center py-20 text-slate-500 text-xs">No custom watchlists shared inside community.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredLists.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((list) => (
                <div key={list.id} className="p-6 glass rounded-2xl border border-white/5 space-y-3 hover:border-purple-500/20 transition-all relative group">
                  <h4 className="font-display font-bold text-sm text-white truncate">{list.name}</h4>
                  <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">{list.description || 'No description provided.'}</p>
                  
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold border-t border-white/5 pt-3 mt-1">
                    <span>{list.items?.length || 0} Titles Saved</span>
                    <span>Created by Curator Node</span>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* Unified Pagination Controller */}
        {((activeSegment === 'reviews' ? filteredReviews.length : filteredLists.length) > itemsPerPage) && (
          <div className="flex items-center justify-center gap-3 mt-12 pt-6 border-t border-white/5">
            <button
              onClick={() => {
                setCurrentPage(prev => Math.max(prev - 1, 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              disabled={currentPage === 1}
              className="p-2.5 rounded-xl border border-white/5 bg-slate-900/60 text-slate-300 hover:text-white transition-all hover:bg-purple-950/20 disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-1.5 text-xs font-bold"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>

            <div className="flex items-center gap-1.5 bg-slate-950/60 p-1.5 rounded-xl border border-white/5">
              {Array.from({ 
                length: Math.ceil((activeSegment === 'reviews' ? filteredReviews.length : filteredLists.length) / itemsPerPage) 
              }).map((_, idx) => {
                const pageNum = idx + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => {
                      setCurrentPage(pageNum);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-8.5 h-8.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currentPage === pageNum 
                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' 
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => {
                const totalPages = Math.ceil(
                  (activeSegment === 'reviews' ? filteredReviews.length : filteredLists.length) / itemsPerPage
                );
                setCurrentPage(prev => Math.min(prev + 1, totalPages));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              disabled={
                currentPage === Math.ceil(
                  (activeSegment === 'reviews' ? filteredReviews.length : filteredLists.length) / itemsPerPage
                )
              }
              className="p-2.5 rounded-xl border border-white/5 bg-slate-900/60 text-slate-300 hover:text-white transition-all hover:bg-purple-950/20 disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-1.5 text-xs font-bold"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
