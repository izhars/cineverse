import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../utils/api';
import MovieCard from '../components/MovieCard';
import { 
  Sparkles, 
  Film, 
  Tv, 
  Award, 
  Tv2, 
  SlidersHorizontal,
  Flame,
  Globe,
  Grid3X3,
  Play,
  Calendar,
  Star
} from 'lucide-react';
import { motion } from 'motion/react';

export default function Discover() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'movie' | 'tv' | 'anime' | 'oscar' | 'highest'>('movie');
  const [subFilter, setSubFilter] = useState<string>('popular');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [genre, setGenre] = useState('');
  const [provider, setProvider] = useState('');
  const [sort, setSort] = useState('popularity.desc');

  // Sync state with URL search parameters
  useEffect(() => {
    const typeParam = searchParams.get('type');
    const filterParam = searchParams.get('filter');
    const genreParam = searchParams.get('genre');
    const providerParam = searchParams.get('provider');

    if (typeParam === 'movie' || typeParam === 'tv' || typeParam === 'anime' || typeParam === 'oscar' || typeParam === 'highest') {
      setActiveTab(typeParam);
    }
    if (filterParam) {
      setSubFilter(filterParam);
    } else {
      setSubFilter('popular');
    }
    if (genreParam) {
      setGenre(genreParam);
    }
    if (providerParam) {
      setProvider(providerParam);
    }
  }, [searchParams]);

  useEffect(() => {
    async function loadDiscover() {
      try {
        setLoading(true);
        let data: any;

        if (activeTab === 'movie') {
          if (subFilter === 'now_playing') {
            data = await api.getNowPlayingMovies();
          } else if (subFilter === 'upcoming') {
            data = await api.getUpcomingMovies();
          } else if (subFilter === 'top_rated') {
            data = await api.getTopRatedMovies();
          } else {
            // Check if there are active filters
            if (genre || provider || sort !== 'popularity.desc') {
              data = await api.discoverMedia({ type: 'movie', genre, provider, sort });
            } else {
              data = await api.getPopularMovies();
            }
          }
        } else if (activeTab === 'tv') {
          if (subFilter === 'airing_today') {
            data = await api.getAiringTodayTVShows();
          } else if (subFilter === 'on_the_air' || subFilter === 'on_tv') {
            data = await api.getOnTheAirTVShows();
          } else if (subFilter === 'top_rated') {
            data = await api.getTopRatedTVShows();
          } else {
            if (genre || provider || sort !== 'popularity.desc') {
              data = await api.discoverMedia({ type: 'tv', genre, provider, sort });
            } else {
              data = await api.getPopularTVShows();
            }
          }
        } else if (activeTab === 'anime') {
          // Anime in TMDB is genre ID 16 (Animation) and original language Japanese
          data = await api.discoverMedia({ type: 'tv', genre: '16', sort });
          if (data.results) {
            data.results = data.results.filter((i: any) => i.original_language === 'ja' || i.name?.includes('Anime') || i.overview?.includes('Japan'));
          }
        } else if (activeTab === 'oscar') {
          // Oscar Winners mock coordinates
          const movies = await api.getTopRatedMovies();
          data = { results: movies.results?.slice(0, 8).map(m => ({ ...m, title: `🏆 ${m.title}` })) };
        } else {
          // Highest Rated
          data = await api.getTopRatedMovies();
        }

        setResults(data.results || []);
      } catch (err) {
        console.error("Discover load fail:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDiscover();
  }, [activeTab, subFilter, genre, provider, sort]);

  const genres = [
    { id: '28', name: 'Action' },
    { id: '12', name: 'Adventure' },
    { id: '16', name: 'Animation' },
    { id: '35', name: 'Comedy' },
    { id: '80', name: 'Crime' },
    { id: '18', name: 'Drama' },
    { id: '878', name: 'Sci-Fi' }
  ];

  const providers = [
    { id: '8', name: 'Netflix' },
    { id: '337', name: 'Disney Plus' },
    { id: '119', name: 'Amazon Prime' },
    { id: '350', name: 'Apple TV' }
  ];

  return (
    <div className="min-h-screen bg-[#03000a] text-white pt-24 pb-20 px-6 md:px-12">
      
      {/* Page Header */}
      <div className="max-w-4xl space-y-3 pb-8">
        <div className="flex items-center gap-2 text-purple-400 text-xs font-black uppercase tracking-wider">
          <Sparkles className="w-4 h-4 animate-spin-slow" />
          <span>Curated Discover matrix</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black font-display tracking-tight text-white">
          Media Portals & Sectors
        </h1>
        <p className="text-slate-400 text-sm max-w-xl">
          Bypass traditional algorithms. Filter through custom visual nodes, Oscar award logs, Japanese Anime cells, or filter by streaming service.
        </p>
      </div>

      {/* Tabs list selector */}
      <div className="flex flex-wrap items-center gap-2.5 border-b border-white/5 pb-6 overflow-x-auto no-scrollbar">
        <button 
          onClick={() => { setActiveTab('movie'); setSubFilter('popular'); clearFilters(); setSearchParams({ type: 'movie', filter: 'popular' }); }}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'movie' ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
        >
          <Film className="w-4 h-4" /> Feature Movies
        </button>
        <button 
          onClick={() => { setActiveTab('tv'); setSubFilter('popular'); clearFilters(); setSearchParams({ type: 'tv', filter: 'popular' }); }}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'tv' ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
        >
          <Tv className="w-4 h-4" /> TV Broadcasts
        </button>
        <button 
          onClick={() => { setActiveTab('anime'); clearFilters(); setSearchParams({ type: 'anime' }); }}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'anime' ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
        >
          <Tv2 className="w-4 h-4" /> Japanese Anime
        </button>
        <button 
          onClick={() => { setActiveTab('oscar'); clearFilters(); setSearchParams({ type: 'oscar' }); }}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'oscar' ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
        >
          <Award className="w-4 h-4 text-yellow-400" /> Oscar Winners
        </button>
        <button 
          onClick={() => { setActiveTab('highest'); clearFilters(); setSearchParams({ type: 'highest' }); }}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'highest' ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
        >
          <Flame className="w-4 h-4 text-pink-400" /> Highest Rated
        </button>
      </div>

      {/* Sub-Filters / Categories selection for Movies and TV */}
      {(activeTab === 'movie' || activeTab === 'tv') && (
        <div className="flex items-center gap-2.5 mt-4 py-3 px-4 rounded-2xl bg-slate-950/40 border border-white/5 w-fit max-w-full overflow-x-auto no-scrollbar">
          <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider mr-2 hidden sm:inline">Category:</span>
          {activeTab === 'movie' ? (
            <>
              {[
                { id: 'popular', name: 'Popular', icon: <Flame className="w-3.5 h-3.5" /> },
                { id: 'now_playing', name: 'Now Playing', icon: <Play className="w-3.5 h-3.5" /> },
                { id: 'upcoming', name: 'Upcoming', icon: <Calendar className="w-3.5 h-3.5" /> },
                { id: 'top_rated', name: 'Top Rated', icon: <Star className="w-3.5 h-3.5 text-yellow-500" /> }
              ].map(sub => (
                <button
                  key={sub.id}
                  onClick={() => {
                    setSubFilter(sub.id);
                    setSearchParams({ type: 'movie', filter: sub.id });
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${subFilter === sub.id ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30 shadow-sm' : 'bg-transparent text-slate-400 hover:text-white border border-transparent'}`}
                >
                  {sub.icon}
                  {sub.name}
                </button>
              ))}
            </>
          ) : (
            <>
              {[
                { id: 'popular', name: 'Popular', icon: <Flame className="w-3.5 h-3.5" /> },
                { id: 'airing_today', name: 'Airing Today', icon: <Play className="w-3.5 h-3.5" /> },
                { id: 'on_tv', name: 'On TV', icon: <Calendar className="w-3.5 h-3.5" /> },
                { id: 'top_rated', name: 'Top Rated', icon: <Star className="w-3.5 h-3.5 text-yellow-500" /> }
              ].map(sub => (
                <button
                  key={sub.id}
                  onClick={() => {
                    setSubFilter(sub.id);
                    setSearchParams({ type: 'tv', filter: sub.id });
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${subFilter === sub.id ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30 shadow-sm' : 'bg-transparent text-slate-400 hover:text-white border border-transparent'}`}
                >
                  {sub.icon}
                  {sub.name}
                </button>
              ))}
            </>
          )}
        </div>
      )}

      {/* Discover Filter bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 py-6 border-b border-white/5 bg-slate-950/20">
        
        {/* Genre option */}
        <div className="flex items-center gap-2 bg-slate-900/60 p-2 rounded-xl border border-white/5">
          <Grid3X3 className="w-4 h-4 text-slate-400" />
          <select 
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="bg-transparent text-xs font-bold focus:outline-none w-full text-slate-200"
            disabled={activeTab === 'oscar' || activeTab === 'highest' || activeTab === 'anime'}
          >
            <option value="">All Genres</option>
            {genres.map(g => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </div>

        {/* Provider option */}
        <div className="flex items-center gap-2 bg-slate-900/60 p-2 rounded-xl border border-white/5">
          <Globe className="w-4 h-4 text-slate-400" />
          <select 
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="bg-transparent text-xs font-bold focus:outline-none w-full text-slate-200"
            disabled={activeTab === 'oscar' || activeTab === 'highest' || activeTab === 'anime'}
          >
            <option value="">All Providers</option>
            {providers.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        {/* Sort matrix */}
        <div className="flex items-center gap-2 bg-slate-900/60 p-2 rounded-xl border border-white/5">
          <SlidersHorizontal className="w-4 h-4 text-slate-400" />
          <select 
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-transparent text-xs font-bold focus:outline-none w-full text-slate-200"
            disabled={activeTab === 'oscar'}
          >
            <option value="popularity.desc">Most Popular</option>
            <option value="vote_average.desc">Highest Rated</option>
            <option value="release_date.desc">Release Date</option>
          </select>
        </div>

        {/* Reset filter button */}
        <button 
          onClick={clearFilters}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold hover:text-white transition-colors border border-white/5"
        >
          Clear Grid Filter
        </button>
      </div>

      {/* Grid Results */}
      <div className="mt-10">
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
          <div className="text-center py-20 text-slate-500 text-sm">
            No entries located in this coordinate sector. Try clearing your grid filters.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {results.map((item) => (
              <div key={item.id} className="flex justify-center">
                <MovieCard item={item} mediaType={activeTab === 'movie' ? 'movie' : 'tv'} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  function clearFilters() {
    setGenre('');
    setProvider('');
    setSort('popularity.desc');
  }
}
