import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { Movie, TVShow } from '../types';
import HeroSlider from '../components/HeroSlider';
import MovieCard from '../components/MovieCard';
import { 
  Flame, 
  Sparkles, 
  Film, 
  Tv, 
  Star, 
  Compass, 
  Award, 
  Play, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  TrendingUp 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Home() {
  const [heroMovies, setHeroMovies] = useState<Movie[]>([]);
  const [heroLoading, setHeroLoading] = useState(true);

  // 1. Trending state
  const [trendingTime, setTrendingTime] = useState<'day' | 'week'>('day');
  const [trendingItems, setTrendingItems] = useState<(Movie | TVShow)[]>([]);
  const [trendingLoading, setTrendingLoading] = useState(true);

  // 2. Latest state
  const [latestTab, setLatestTab] = useState<'trailers' | 'popular' | 'streaming' | 'on_tv' | 'for_rent' | 'in_theaters'>('trailers');
  const [latestItems, setLatestItems] = useState<any[]>([]);
  const [latestLoading, setLatestLoading] = useState(true);

  // 3. What's Popular state
  const [popularTab, setPopularTab] = useState<'streaming' | 'on_tv' | 'for_rent' | 'in_theaters'>('streaming');
  const [popularItems, setPopularItems] = useState<any[]>([]);
  const [popularLoading, setPopularLoading] = useState(true);

  // 4. Free to Watch state
  const [freeTab, setFreeTab] = useState<'movies' | 'tv'>('movies');
  const [freeItems, setFreeItems] = useState<any[]>([]);
  const [freeLoading, setFreeLoading] = useState(true);

  // Trailer Player overlay state
  const [activeTrailerKey, setActiveTrailerKey] = useState<string | null>(null);
  const [activeTrailerTitle, setActiveTrailerTitle] = useState<string | null>(null);

  // Carousel Row Refs
  const trendingRowRef = useRef<HTMLDivElement>(null);
  const latestRowRef = useRef<HTMLDivElement>(null);
  const popularRowRef = useRef<HTMLDivElement>(null);
  const freeRowRef = useRef<HTMLDivElement>(null);

  // Scroll Helper
  const handleScroll = (rowRef: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth * 0.75 : clientWidth * 0.75;
      rowRef.current.scrollTo({
        left: scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Fetch Hero Billboard list once
  useEffect(() => {
    async function fetchHero() {
      try {
        setHeroLoading(true);
        const res = await api.getPopularMovies();
        setHeroMovies(res.results?.slice(0, 5) || []);
      } catch (err) {
        console.error("Hero fetch error", err);
      } finally {
        setHeroLoading(false);
      }
    }
    fetchHero();
  }, []);

  // Fetch Trending data on change
  useEffect(() => {
    async function fetchTrending() {
      try {
        setTrendingLoading(true);
        const res = await api.getTrending('all', trendingTime);
        setTrendingItems(res.results || []);
      } catch (err) {
        console.error("Trending fetch error", err);
      } finally {
        setTrendingLoading(false);
      }
    }
    fetchTrending();
  }, [trendingTime]);

  // Fetch Latest data on change
  useEffect(() => {
    async function fetchLatest() {
      try {
        setLatestLoading(true);
        let results: any[] = [];
        if (latestTab === 'trailers') {
          const res = await api.getLatestTrailers();
          results = res.results || [];
        } else if (latestTab === 'popular') {
          const res = await api.getPopularMovies();
          results = res.results || [];
        } else if (latestTab === 'streaming') {
          const res = await api.discoverMedia({ type: 'movie', provider: '8|337|119|350', sort: 'popularity.desc' });
          results = res.results || [];
        } else if (latestTab === 'on_tv') {
          const res = await api.getOnTheAirTVShows();
          results = res.results || [];
        } else if (latestTab === 'for_rent') {
          const res = await api.discoverMedia({ type: 'movie', monetization: 'rent', sort: 'popularity.desc' });
          results = res.results || [];
        } else if (latestTab === 'in_theaters') {
          const res = await api.getNowPlayingMovies();
          results = res.results || [];
        }
        setLatestItems(results);
      } catch (err) {
        console.error("Latest fetch error", err);
      } finally {
        setLatestLoading(false);
      }
    }
    fetchLatest();
  }, [latestTab]);

  // Fetch What's Popular on change
  useEffect(() => {
    async function fetchPopular() {
      try {
        setPopularLoading(true);
        let results: any[] = [];
        if (popularTab === 'streaming') {
          const res = await api.discoverMedia({ type: 'movie', provider: '8|337|119|350', sort: 'popularity.desc' });
          results = res.results || [];
        } else if (popularTab === 'on_tv') {
          const res = await api.getOnTheAirTVShows();
          results = res.results || [];
        } else if (popularTab === 'for_rent') {
          const res = await api.discoverMedia({ type: 'movie', monetization: 'rent', sort: 'popularity.desc' });
          results = res.results || [];
        } else if (popularTab === 'in_theaters') {
          const res = await api.getNowPlayingMovies();
          results = res.results || [];
        }
        setPopularItems(results);
      } catch (err) {
        console.error("Popular fetch error", err);
      } finally {
        setPopularLoading(false);
      }
    }
    fetchPopular();
  }, [popularTab]);

  // Fetch Free to Watch on change
  useEffect(() => {
    async function fetchFree() {
      try {
        setFreeLoading(true);
        let results: any[] = [];
        if (freeTab === 'movies') {
          const res = await api.discoverMedia({ type: 'movie', monetization: 'free', sort: 'popularity.desc' });
          results = res.results || [];
        } else if (freeTab === 'tv') {
          const res = await api.discoverMedia({ type: 'tv', monetization: 'free', sort: 'popularity.desc' });
          results = res.results || [];
        }
        setFreeItems(results);
      } catch (err) {
        console.error("Free fetch error", err);
      } finally {
        setFreeLoading(false);
      }
    }
    fetchFree();
  }, [freeTab]);

  return (
    <div className="min-h-screen bg-[#03000a] pb-24 text-white">
      {/* 1. HERO BILLBOARD AREA */}
      {!heroLoading && heroMovies.length > 0 && (
        <HeroSlider movies={heroMovies} />
      )}

      {/* Ambient background blur circles */}
      <div className="absolute top-[40vh] left-[5%] w-72 h-72 bg-purple-700/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-[120vh] right-[5%] w-96 h-96 bg-indigo-700/5 rounded-full blur-[120px] pointer-events-none" />

      {/* 2. PREMIUM SECTIONS CONTAINER */}
      <div className="space-y-16 mt-12 relative z-10">
        
        {/* ================= 🔥 TRENDING SECTION ================= */}
        <div className="space-y-4 px-6 md:px-12 relative group/row">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <div className="flex items-center gap-2">
                <Flame className="w-6 h-6 text-purple-400 fill-purple-400/20" />
                <h2 className="text-xl md:text-2.5xl font-black font-display text-white tracking-tight">Trending</h2>
              </div>
              
              {/* Daily / Weekly Toggle */}
              <div className="flex items-center p-1 bg-slate-900/80 rounded-xl border border-white/5">
                <button
                  onClick={() => setTrendingTime('day')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all ${trendingTime === 'day' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Today
                </button>
                <button
                  onClick={() => setTrendingTime('week')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all ${trendingTime === 'week' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  This Week
                </button>
              </div>
            </div>

            <Link 
              to={`/discover?type=highest`}
              className="w-fit px-4 py-2 text-xs font-bold text-slate-400 hover:text-purple-400 bg-slate-900 hover:bg-slate-800 rounded-xl border border-white/5 transition-all flex items-center gap-1.5"
            >
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Trending Carousel container */}
          <div className="relative">
            <button 
              onClick={() => handleScroll(trendingRowRef, 'left')}
              className="absolute -left-4 md:-left-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-950/80 hover:bg-purple-600/90 text-white backdrop-blur-md opacity-0 group-hover/row:opacity-100 transition-all duration-300 hover:scale-105 shadow-xl border border-white/5"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div 
              ref={trendingRowRef}
              className="flex items-center gap-5 overflow-x-auto no-scrollbar scroll-smooth py-3 px-1.5"
            >
              {trendingLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex-none w-44 md:w-52 h-64 md:h-76 rounded-2xl animate-shimmer bg-slate-800/40 border border-white/5" />
                ))
              ) : trendingItems.length === 0 ? (
                <div className="w-full h-40 flex items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/5">
                  <p className="text-sm text-slate-400 font-display">No media files available in this coordinate.</p>
                </div>
              ) : (
                trendingItems.map((item) => (
                  <MovieCard 
                    key={item.id} 
                    item={item} 
                    mediaType={'title' in item ? 'movie' : 'tv'} 
                  />
                ))
              )}
            </div>

            <button 
              onClick={() => handleScroll(trendingRowRef, 'right')}
              className="absolute -right-4 md:-right-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-950/80 hover:bg-purple-600/90 text-white backdrop-blur-md opacity-0 group-hover/row:opacity-100 transition-all duration-300 hover:scale-105 shadow-xl border border-white/5"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ================= 🎬 LATEST SECTION (Including Trailers) ================= */}
        <div className="space-y-4 px-6 md:px-12 relative group/row">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-white/5 pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-indigo-400" />
                <h2 className="text-xl md:text-2.5xl font-black font-display text-white tracking-tight">Latest</h2>
              </div>

              {/* Filtering tabs */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-900/80 rounded-xl border border-white/5 w-fit">
                {[
                  { id: 'trailers', label: 'Latest Trailers' },
                  { id: 'popular', label: 'Popular' },
                  { id: 'streaming', label: 'Streaming' },
                  { id: 'on_tv', label: 'On TV' },
                  { id: 'for_rent', label: 'For Rent' },
                  { id: 'in_theaters', label: 'In Theaters' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setLatestTab(tab.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${latestTab === tab.id ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <Link 
              to={`/discover?type=${latestTab === 'on_tv' ? 'tv' : 'movie'}`}
              className="w-fit px-4 py-2 text-xs font-bold text-slate-400 hover:text-purple-400 bg-slate-900 hover:bg-slate-800 rounded-xl border border-white/5 transition-all flex items-center gap-1.5"
            >
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Latest Carousel container */}
          <div className="relative">
            <button 
              onClick={() => handleScroll(latestRowRef, 'left')}
              className="absolute -left-4 md:-left-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-950/80 hover:bg-purple-600/90 text-white backdrop-blur-md opacity-0 group-hover/row:opacity-100 transition-all duration-300 hover:scale-105 shadow-xl border border-white/5"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div 
              ref={latestRowRef}
              className="flex items-center gap-5 overflow-x-auto no-scrollbar scroll-smooth py-3 px-1.5"
            >
              {latestLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className={`flex-none ${latestTab === 'trailers' ? 'w-72 md:w-80 aspect-video' : 'w-44 md:w-52 h-64 md:h-76'} rounded-2xl animate-shimmer bg-slate-800/40 border border-white/5`} />
                ))
              ) : latestItems.length === 0 ? (
                <div className="w-full h-40 flex items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/5">
                  <p className="text-sm text-slate-400 font-display">No matching media entries in this vector.</p>
                </div>
              ) : latestTab === 'trailers' ? (
                latestItems.map((item) => {
                  const backdrop = item.backdrop_path 
                    ? (item.backdrop_path.startsWith('http') ? item.backdrop_path : `https://image.tmdb.org/t/p/w780${item.backdrop_path}`)
                    : 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=780&q=80';
                  return (
                    <motion.div
                      key={item.id}
                      whileHover={{ scale: 1.03 }}
                      onClick={() => {
                        if (item.trailer_key) {
                          setActiveTrailerKey(item.trailer_key);
                          setActiveTrailerTitle(item.title);
                        }
                      }}
                      className="flex-none w-72 md:w-80 aspect-video rounded-2xl overflow-hidden relative group/trailer cursor-pointer border border-white/5 shadow-lg bg-slate-900"
                    >
                      <img 
                        src={backdrop} 
                        alt={item.title} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover/trailer:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4">
                        <h4 className="font-bold text-sm text-white font-display truncate">{item.title}</h4>
                        <p className="text-[10px] text-purple-400 font-semibold tracking-wide mt-0.5">Watch Trailer</p>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center opacity-60 group-hover/trailer:opacity-100 group-hover/trailer:scale-110 transition-all duration-300">
                        <div className="w-12 h-12 rounded-full bg-purple-600/95 flex items-center justify-center text-white shadow-xl shadow-purple-500/30">
                          <Play className="w-5 h-5 fill-current ml-0.5 text-white" />
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                latestItems.map((item) => (
                  <MovieCard 
                    key={item.id} 
                    item={item} 
                    mediaType={latestTab === 'on_tv' ? 'tv' : 'movie'} 
                  />
                ))
              )}
            </div>

            <button 
              onClick={() => handleScroll(latestRowRef, 'right')}
              className="absolute -right-4 md:-right-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-950/80 hover:bg-purple-600/90 text-white backdrop-blur-md opacity-0 group-hover/row:opacity-100 transition-all duration-300 hover:scale-105 shadow-xl border border-white/5"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ================= ⭐ WHAT'S POPULAR SECTION ================= */}
        <div className="space-y-4 px-6 md:px-12 relative group/row">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/5 pb-4">
            <div className="flex flex-wrap items-center gap-3.5">
              <div className="flex items-center gap-2">
                <Star className="w-6 h-6 text-yellow-400 fill-yellow-400/20" />
                <h2 className="text-xl md:text-2.5xl font-black font-display text-white tracking-tight">What's Popular</h2>
              </div>

              {/* Filter tabs */}
              <div className="flex items-center p-1 bg-slate-900/80 rounded-xl border border-white/5">
                {[
                  { id: 'streaming', label: 'Streaming' },
                  { id: 'on_tv', label: 'On TV' },
                  { id: 'for_rent', label: 'For Rent' },
                  { id: 'in_theaters', label: 'In Theaters' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setPopularTab(tab.id as any)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all ${popularTab === tab.id ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <Link 
              to={`/discover?type=${popularTab === 'on_tv' ? 'tv' : 'movie'}&filter=popular`}
              className="w-fit px-4 py-2 text-xs font-bold text-slate-400 hover:text-purple-400 bg-slate-900 hover:bg-slate-800 rounded-xl border border-white/5 transition-all flex items-center gap-1.5"
            >
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Popular Carousel container */}
          <div className="relative">
            <button 
              onClick={() => handleScroll(popularRowRef, 'left')}
              className="absolute -left-4 md:-left-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-950/80 hover:bg-purple-600/90 text-white backdrop-blur-md opacity-0 group-hover/row:opacity-100 transition-all duration-300 hover:scale-105 shadow-xl border border-white/5"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div 
              ref={popularRowRef}
              className="flex items-center gap-5 overflow-x-auto no-scrollbar scroll-smooth py-3 px-1.5"
            >
              {popularLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex-none w-44 md:w-52 h-64 md:h-76 rounded-2xl animate-shimmer bg-slate-800/40 border border-white/5" />
                ))
              ) : popularItems.length === 0 ? (
                <div className="w-full h-40 flex items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/5">
                  <p className="text-sm text-slate-400 font-display">No media titles found.</p>
                </div>
              ) : (
                popularItems.map((item) => (
                  <MovieCard 
                    key={item.id} 
                    item={item} 
                    mediaType={popularTab === 'on_tv' ? 'tv' : 'movie'} 
                  />
                ))
              )}
            </div>

            <button 
              onClick={() => handleScroll(popularRowRef, 'right')}
              className="absolute -right-4 md:-right-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-950/80 hover:bg-purple-600/90 text-white backdrop-blur-md opacity-0 group-hover/row:opacity-100 transition-all duration-300 hover:scale-105 shadow-xl border border-white/5"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Curated AI Spot Banner */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="mx-6 md:mx-12 py-10 px-8 md:px-12 rounded-3xl glass-premium glow-purple flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden"
        >
          <div className="absolute -right-24 -bottom-24 w-80 h-80 rounded-full border border-purple-500/10 pointer-events-none" />
          <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full border border-purple-500/20 pointer-events-none" />

          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2 text-purple-400 text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-4.5 h-4.5 animate-pulse fill-purple-400/20" />
              <span>AI Cinematic Concierge</span>
            </div>
            <h3 className="text-2xl md:text-3.5xl font-black font-display text-white leading-tight">
              Struggling to select your next binge? Let CineVerse AI decide.
            </h3>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed">
              Tell our virtual critic about your mood, your preferred themes, or match tastes between multiple profiles in your home. We'll search the galaxies of media to find the perfect match.
            </p>
          </div>
          <button 
            onClick={() => {
              const chatbotBtn = document.querySelector('.fixed.bottom-6.right-6 button') as HTMLButtonElement;
              if (chatbotBtn) chatbotBtn.click();
            }}
            className="px-6 py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm flex items-center gap-2.5 shadow-xl shadow-purple-500/20 hover:shadow-purple-500/30 transition-all scale-95 hover:scale-100 flex-none"
          >
            <Compass className="w-4 h-4 animate-spin-slow" /> Begin Matchmaking
          </button>
        </motion.div>

        {/* ================= 🆓 FREE TO WATCH SECTION ================= */}
        <div className="space-y-4 px-6 md:px-12 relative group/row">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
            <div className="flex flex-wrap items-center gap-3.5">
              <div className="flex items-center gap-2">
                <Award className="w-6 h-6 text-emerald-400" />
                <h2 className="text-xl md:text-2.5xl font-black font-display text-white tracking-tight">Free to Watch</h2>
              </div>

              {/* Movies vs TV filter tabs */}
              <div className="flex items-center p-1 bg-slate-900/80 rounded-xl border border-white/5">
                <button
                  onClick={() => setFreeTab('movies')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all ${freeTab === 'movies' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Movies
                </button>
                <button
                  onClick={() => setFreeTab('tv')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all ${freeTab === 'tv' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  TV Shows
                </button>
              </div>
            </div>

            <Link 
              to={`/discover?type=${freeTab === 'movies' ? 'movie' : 'tv'}&sort=vote_average.desc`}
              className="w-fit px-4 py-2 text-xs font-bold text-slate-400 hover:text-purple-400 bg-slate-900 hover:bg-slate-800 rounded-xl border border-white/5 transition-all flex items-center gap-1.5"
            >
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Free Carousel container */}
          <div className="relative">
            <button 
              onClick={() => handleScroll(freeRowRef, 'left')}
              className="absolute -left-4 md:-left-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-950/80 hover:bg-purple-600/90 text-white backdrop-blur-md opacity-0 group-hover/row:opacity-100 transition-all duration-300 hover:scale-105 shadow-xl border border-white/5"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div 
              ref={freeRowRef}
              className="flex items-center gap-5 overflow-x-auto no-scrollbar scroll-smooth py-3 px-1.5"
            >
              {freeLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex-none w-44 md:w-52 h-64 md:h-76 rounded-2xl animate-shimmer bg-slate-800/40 border border-white/5" />
                ))
              ) : freeItems.length === 0 ? (
                <div className="w-full h-40 flex items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/5">
                  <p className="text-sm text-slate-400 font-display">No free media assets available right now.</p>
                </div>
              ) : (
                freeItems.map((item) => (
                  <MovieCard 
                    key={item.id} 
                    item={item} 
                    mediaType={freeTab === 'movies' ? 'movie' : 'tv'} 
                  />
                ))
              )}
            </div>

            <button 
              onClick={() => handleScroll(freeRowRef, 'right')}
              className="absolute -right-4 md:-right-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-950/80 hover:bg-purple-600/90 text-white backdrop-blur-md opacity-0 group-hover/row:opacity-100 transition-all duration-300 hover:scale-105 shadow-xl border border-white/5"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

      </div>

      {/* ================= 📺 YOUTUBE VIDEO MODAL OVERLAY ================= */}
      <AnimatePresence>
        {activeTrailerKey && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-lg">
            {/* Click backdrop to close */}
            <div 
              className="absolute inset-0 cursor-crosshair" 
              onClick={() => {
                setActiveTrailerKey(null);
                setActiveTrailerTitle(null);
              }}
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-4xl aspect-video rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-black z-10"
            >
              {/* Close button */}
              <button 
                onClick={() => {
                  setActiveTrailerKey(null);
                  setActiveTrailerTitle(null);
                }}
                className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-slate-950/85 hover:bg-red-600 text-white transition-all border border-white/15 hover:scale-105 active:scale-95"
              >
                <X className="w-5 h-5" />
              </button>

              <iframe
                src={`https://www.youtube.com/embed/${activeTrailerKey}?autoplay=1&rel=0`}
                title={activeTrailerTitle || "Movie Trailer"}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
