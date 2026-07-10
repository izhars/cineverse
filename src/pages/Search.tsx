import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import { Movie, TVShow } from '../types';
import MovieCard from '../components/MovieCard';
import { 
  Search as SearchIcon, 
  Mic, 
  MicOff, 
  SlidersHorizontal, 
  X, 
  TrendingUp, 
  Clock, 
  Star, 
  Filter,
  User as UserIcon,
  Video,
  ListFilter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Webkit Speech recognition definition
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';

  const [query, setQuery] = useState(queryParam);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Search Type Filter Chip
  const [searchType, setSearchType] = useState<'all' | 'movie' | 'tv' | 'person'>('all');

  // Advanced Filter States
  const [releaseYear, setReleaseYear] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [sortBy, setSortBy] = useState('popularity.desc');
  const [adultContent, setAdultContent] = useState(false);

  // Voice Search states
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Recent/Trending searches
  const [recentSearches, setRecentSearches] = useState<string[]>(['Interstellar', 'Dune', 'Breaking Bad', 'Nolan']);
  const trendingSearches = ['Oppenheimer', 'Stranger Things', 'Attack on Titan', 'Brad Pitt'];

  // Sync state with URL parameter
  useEffect(() => {
    setQuery(queryParam);
    if (queryParam) {
      handleSearch(queryParam);
    } else {
      setResults([]);
    }
  }, [queryParam, searchType, releaseYear, selectedGenre, sortBy, adultContent]);

  const handleSearch = async (searchVal: string) => {
    if (!searchVal.trim()) return;
    setLoading(true);
    try {
      const res = await api.searchMulti(searchVal);
      let list = res.results || [];

      // Apply Frontend Filter Chips
      if (searchType !== 'all') {
        list = list.filter((item: any) => {
          if (searchType === 'movie') return item.media_type === 'movie' || 'title' in item;
          if (searchType === 'tv') return item.media_type === 'tv' || 'name' in item;
          if (searchType === 'person') return item.media_type === 'person' || 'biography' in item;
          return true;
        });
      }

      // Apply Advanced filter overlays
      if (releaseYear) {
        list = list.filter((item: any) => {
          const date = item.release_date || item.first_air_date || '';
          return date.startsWith(releaseYear);
        });
      }

      setResults(list);

      // Save to recent searches
      if (!recentSearches.includes(searchVal)) {
        setRecentSearches(prev => [searchVal, ...prev.slice(0, 4)]);
      }
    } catch (err) {
      console.error("Multi Search fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ q: query });
  };

  // HTML5 speech recognition engine
  const startSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice search is not supported by your current browser. Please try Chrome or Safari.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-US';

    rec.onstart = () => {
      setIsListening(true);
    };

    rec.onerror = (e: any) => {
      console.error("Speech recognition error:", e);
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    rec.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setQuery(text);
      setSearchParams({ q: text });
    };

    recognitionRef.current = rec;
    rec.start();
  };

  const handleRecentClick = (term: string) => {
    setQuery(term);
    setSearchParams({ q: term });
  };

  const clearFilters = () => {
    setReleaseYear('');
    setSelectedGenre('');
    setSortBy('popularity.desc');
    setAdultContent(false);
  };

  const genres = [
    { id: '28', name: 'Action' },
    { id: '12', name: 'Adventure' },
    { id: '16', name: 'Animation' },
    { id: '35', name: 'Comedy' },
    { id: '80', name: 'Crime' },
    { id: '99', name: 'Documentary' },
    { id: '18', name: 'Drama' },
    { id: '10751', name: 'Family' },
    { id: '14', name: 'Fantasy' },
    { id: '36', name: 'History' },
    { id: '27', name: 'Horror' },
    { id: '878', name: 'Sci-Fi' }
  ];

  return (
    <div className="min-h-screen bg-[#03000a] text-white pt-24 pb-20 px-6 md:px-12 relative">
      
      {/* 1. MAIN SEARCH BAR HERO */}
      <div className="max-w-4xl mx-auto space-y-6 text-center py-8">
        <h1 className="text-3xl md:text-5xl font-black font-display tracking-tight bg-gradient-to-r from-white via-slate-100 to-purple-400 bg-clip-text text-transparent">
          Explore CineVerse Database
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Instantly search through thousands of movies, TV shows, and legendary actor filmographies with smart voice recognition and filters.
        </p>

        {/* Input Bar */}
        <form onSubmit={handleQuerySubmit} className="relative max-w-2xl mx-auto flex items-center">
          <div className="absolute left-5 text-slate-400">
            <SearchIcon className="w-5 h-5" />
          </div>
          <input 
            type="text" 
            placeholder="Search by title, director, keyword, or actor name..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-slate-900/60 border-2 border-purple-900/30 hover:border-purple-500/30 focus:border-purple-500/80 rounded-2xl py-4.5 pl-14 pr-24 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500/50 text-white shadow-xl backdrop-blur-md transition-all font-medium"
          />

          {/* Action Buttons inside Input */}
          <div className="absolute right-3 flex items-center gap-1.5">
            <button 
              type="button"
              onClick={startSpeechRecognition}
              className={`p-2.5 rounded-xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10'}`}
              title="Voice Search"
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <button 
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2.5 rounded-xl transition-all ${showFilters ? 'bg-purple-600 text-white' : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10'}`}
              title="Advanced Filters"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </form>

        {/* Listen status popup banner */}
        {isListening && (
          <div className="text-sm text-red-400 font-bold flex items-center justify-center gap-2 animate-pulse mt-3">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
            Listening to your movie coordinates... Speak clearly now.
          </div>
        )}
      </div>

      {/* 2. RECENT & TRENDING KEYWORDS */}
      {!queryParam && (
        <div className="max-w-2xl mx-auto mt-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 glass rounded-2xl border border-white/5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-slate-300 font-bold text-xs">
                <Clock className="w-4 h-4 text-purple-400" /> Recent Searches
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {recentSearches.map((term, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleRecentClick(term)}
                    className="px-3 py-1.5 text-[11px] font-semibold bg-white/5 rounded-lg text-slate-300 hover:bg-purple-500/20 hover:text-purple-300 transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-slate-300 font-bold text-xs">
                <TrendingUp className="w-4 h-4 text-pink-400 animate-bounce" /> Trending Searches
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {trendingSearches.map((term, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleRecentClick(term)}
                    className="px-3 py-1.5 text-[11px] font-semibold bg-white/5 rounded-lg text-slate-300 hover:bg-pink-500/20 hover:text-pink-300 transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. FILTER DRAWER / SETTINGS PANEL */}
      <AnimatePresence>
        {showFilters && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="max-w-4xl mx-auto mt-4 glass-premium rounded-2xl p-6 border border-purple-500/10 overflow-hidden relative"
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/5">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Filter className="w-4 h-4 text-purple-400" /> Advanced Media Coordinates
              </div>
              <button 
                onClick={clearFilters}
                className="text-[11px] text-slate-400 hover:text-white underline font-semibold cursor-pointer"
              >
                Reset All Coordinates
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
              {/* Year Filter */}
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Release Year</label>
                <input 
                  type="number" 
                  placeholder="e.g. 2024" 
                  value={releaseYear}
                  onChange={(e) => setReleaseYear(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-purple-500 text-slate-200 font-medium"
                />
              </div>

              {/* Genre Selector */}
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Genre Sector</label>
                <select 
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-purple-500 text-slate-200 font-medium"
                >
                  <option value="">All Sectors</option>
                  {genres.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>

              {/* Sort Coordinates */}
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Sort Matrix</label>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-purple-500 text-slate-200 font-medium"
                >
                  <option value="popularity.desc">Popularity Desc</option>
                  <option value="vote_average.desc">Rating Desc</option>
                  <option value="release_date.desc">Release Date Desc</option>
                </select>
              </div>

              {/* Adult contents toggle */}
              <div className="flex flex-col justify-end pb-1.5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={adultContent}
                    onChange={(e) => setAdultContent(e.target.checked)}
                    className="w-4.5 h-4.5 accent-purple-500 rounded border-white/10 bg-slate-950" 
                  />
                  <span>Exclude Adult Sector</span>
                </label>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. CHIP SELECTORS (All, Movie, TV, Person) */}
      {queryParam && (
        <div className="max-w-4xl mx-auto flex items-center gap-2 mt-12 pb-6 overflow-x-auto no-scrollbar border-b border-white/5">
          <button 
            onClick={() => setSearchType('all')}
            className={`px-4.5 py-2 rounded-full text-xs font-bold transition-all ${searchType === 'all' ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
          >
            All Coordinates ({results.length})
          </button>
          <button 
            onClick={() => setSearchType('movie')}
            className={`px-4.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${searchType === 'movie' ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
          >
            <Video className="w-3.5 h-3.5" /> Movies
          </button>
          <button 
            onClick={() => setSearchType('tv')}
            className={`px-4.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${searchType === 'tv' ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
          >
            <ListFilter className="w-3.5 h-3.5" /> TV Series
          </button>
          <button 
            onClick={() => setSearchType('person')}
            className={`px-4.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${searchType === 'person' ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
          >
            <UserIcon className="w-3.5 h-3.5" /> Actors / Crew
          </button>
        </div>
      )}

      {/* 5. SEARCH RESULTS GRID */}
      {queryParam && (
        <div className="max-w-7xl mx-auto mt-10">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <div 
                  key={i} 
                  className="w-full h-72 rounded-2xl animate-shimmer bg-slate-800/40 border border-white/5"
                />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-24 space-y-4 max-w-md mx-auto">
              <div className="p-4 bg-slate-900 rounded-full w-fit mx-auto text-slate-500">
                <SearchIcon className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold font-display text-white">No Coordinates Located</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                We scanned our entire system registry for **"{queryParam}"** but found nothing. Try adjusting your filter matrix or talking to our AI Chat Concierge in the lower right corner.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {results.map((item) => {
                const isPerson = item.media_type === 'person' || 'biography' in item;

                if (isPerson) {
                  // Render Actor Card
                  const avatar = item.profile_path 
                    ? (item.profile_path.startsWith('http') ? item.profile_path : `https://image.tmdb.org/t/p/w500${item.profile_path}`)
                    : 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80';
                  return (
                    <motion.div 
                      key={item.id}
                      whileHover={{ scale: 1.03, y: -4 }}
                      className="glass rounded-2xl p-4 border border-white/5 flex flex-col items-center justify-center text-center group cursor-pointer"
                    >
                      <Link to={`/detail/person/${item.id}`} className="w-full">
                        <img 
                          src={avatar} 
                          alt={item.name} 
                          className="w-24 h-24 rounded-full object-cover border-2 border-purple-500/20 group-hover:border-purple-500 transition-colors mx-auto" 
                        />
                        <h4 className="font-bold text-sm text-white mt-4 font-display group-hover:text-purple-400 transition-colors">{item.name}</h4>
                        <p className="text-[10px] text-slate-500 capitalize mt-1">Known for {item.known_for_department || 'Acting'}</p>
                      </Link>
                    </motion.div>
                  );
                }

                // Render standard Movie/TV Card
                return (
                  <div key={item.id} className="flex justify-center">
                    <MovieCard item={item} mediaType={item.media_type} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
