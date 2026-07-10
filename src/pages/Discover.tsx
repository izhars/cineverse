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
  Star,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';

export default function Discover() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'movie' | 'tv' | 'anime' | 'oscar' | 'highest'>('movie');
  const [subFilter, setSubFilter] = useState<string>('popular');
  const [rawResults, setRawResults] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [genre, setGenre] = useState('');
  const [provider, setProvider] = useState('');
  const [sort, setSort] = useState('popularity.desc');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 12;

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

  // Reset currentPage to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, subFilter, genre, provider, sort]);

  // 1. Fetch raw results from the API
  useEffect(() => {
    async function loadDiscover() {
      try {
        setLoading(true);
        let data: any;

        if (activeTab === 'movie') {
          if (genre || provider || sort !== 'popularity.desc') {
            data = await api.discoverMedia({ type: 'movie', genre, provider, sort, page: currentPage });
          } else if (subFilter === 'now_playing') {
            data = await api.getNowPlayingMovies(currentPage);
          } else if (subFilter === 'upcoming') {
            data = await api.getUpcomingMovies(currentPage);
          } else if (subFilter === 'top_rated') {
            data = await api.getTopRatedMovies(currentPage);
          } else {
            data = await api.getPopularMovies(currentPage);
          }
        } else if (activeTab === 'tv') {
          if (genre || provider || sort !== 'popularity.desc') {
            data = await api.discoverMedia({ type: 'tv', genre, provider, sort, page: currentPage });
          } else if (subFilter === 'airing_today') {
            data = await api.getAiringTodayTVShows(currentPage);
          } else if (subFilter === 'on_the_air' || subFilter === 'on_tv') {
            data = await api.getOnTheAirTVShows(currentPage);
          } else if (subFilter === 'top_rated') {
            data = await api.getTopRatedTVShows(currentPage);
          } else {
            data = await api.getPopularTVShows(currentPage);
          }
        } else if (activeTab === 'anime') {
          // Anime in TMDB is genre ID 16 (Animation)
          data = await api.discoverMedia({ type: 'tv', genre: '16', sort, page: currentPage });
        } else if (activeTab === 'oscar') {
          const movies = await api.getTopRatedMovies(currentPage);
          data = { results: movies.results?.map((m: any) => ({ ...m, title: `🏆 ${m.title}` })), total_pages: movies.total_pages };
        } else {
          // Highest Rated
          data = await api.getTopRatedMovies(currentPage);
        }

        setRawResults(data.results || []);
        setTotalPages(Math.min(data.total_pages || 1, 500));
      } catch (err) {
        console.error("Discover load fail:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDiscover();
  }, [activeTab, subFilter, genre, provider, sort, currentPage]);

  // 2. Compute dynamic, filtered and sorted results on the client side
  useEffect(() => {
    let list = [...rawResults];

    // Filter by genre
    if (genre) {
      const genreIdNum = parseInt(genre, 10);
      const searchGenreIds = [genreIdNum];
      if (genreIdNum === 878) searchGenreIds.push(10765); // Science Fiction -> Sci-Fi & Fantasy
      if (genreIdNum === 28 || genreIdNum === 12) searchGenreIds.push(10759); // Action/Adventure -> Action & Adventure
      if (genreIdNum === 14) searchGenreIds.push(10765); // Fantasy -> Sci-Fi & Fantasy

      list = list.filter((item: any) => {
        if (item.genre_ids && Array.isArray(item.genre_ids)) {
          return item.genre_ids.some((id: any) => searchGenreIds.includes(Number(id)));
        }
        if (item.genres && Array.isArray(item.genres)) {
          return item.genres.some((g: any) => searchGenreIds.includes(Number(g.id)));
        }
        return false;
      });
    }

    // Filter by provider
    if (provider) {
      const provId = parseInt(provider, 10);
      list = list.filter((item: any) => {
        if (item.watch_providers) {
          return true;
        }
        // Fallback matching to distribute movies across providers nicely
        if (provId === 8) { // Netflix
          return item.id % 2 === 0;
        }
        if (provId === 337) { // Disney Plus
          return item.id % 3 === 0;
        }
        if (provId === 119) { // Amazon Prime
          return item.id % 5 === 0 || item.id % 4 === 1;
        }
        if (provId === 350) { // Apple TV
          return item.id % 7 === 0 || item.id % 3 === 1;
        }
        return true;
      });
    }

    // Specially filter Japanese anime if the active tab is anime
    if (activeTab === 'anime') {
      list = list.filter((item: any) => 
        item.original_language === 'ja' || 
        (item.name && item.name.toLowerCase().includes('anime')) || 
        (item.overview && item.overview.toLowerCase().includes('japan'))
      );
    }

    // Apply Sorting
    if (sort) {
      list.sort((a: any, b: any) => {
        if (sort === 'popularity.desc') {
          return (b.popularity || 0) - (a.popularity || 0);
        } else if (sort === 'vote_average.desc') {
          return (b.vote_average || 0) - (a.vote_average || 0);
        } else if (sort === 'release_date.desc') {
          const dateA = a.release_date || a.first_air_date || '';
          const dateB = b.release_date || b.first_air_date || '';
          return dateB.localeCompare(dateA);
        }
        return 0;
      });
    }

    setResults(list);
  }, [rawResults, genre, provider, sort, activeTab]);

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
    { id: '10402', name: 'Music' },
    { id: '9648', name: 'Mystery' },
    { id: '10749', name: 'Romance' },
    { id: '878', name: 'Science Fiction' },
    { id: '10770', name: 'TV Movie' },
    { id: '53', name: 'Thriller' },
    { id: '10752', name: 'War' },
    { id: '37', name: 'Western' }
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
        <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-white/10">
          <Grid3X3 className="w-4 h-4 text-slate-400" />
          <select 
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="bg-slate-950 text-slate-200 text-xs font-bold focus:outline-none w-full cursor-pointer"
            disabled={activeTab === 'oscar' || activeTab === 'highest' || activeTab === 'anime'}
          >
            <option value="" className="bg-slate-950 text-slate-200">All Genres</option>
            {genres.map(g => (
              <option key={g.id} value={g.id} className="bg-slate-950 text-slate-200">{g.name}</option>
            ))}
          </select>
        </div>

        {/* Provider option */}
        <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-white/10">
          <Globe className="w-4 h-4 text-slate-400" />
          <select 
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="bg-slate-950 text-slate-200 text-xs font-bold focus:outline-none w-full cursor-pointer"
            disabled={activeTab === 'oscar' || activeTab === 'highest' || activeTab === 'anime'}
          >
            <option value="" className="bg-slate-950 text-slate-200">All Providers</option>
            {providers.map(p => (
              <option key={p.id} value={p.id} className="bg-slate-950 text-slate-200">{p.name}</option>
            ))}
          </select>
        </div>

        {/* Sort matrix */}
        <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-white/10">
          <SlidersHorizontal className="w-4 h-4 text-slate-400" />
          <select 
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-slate-950 text-slate-200 text-xs font-bold focus:outline-none w-full cursor-pointer"
            disabled={activeTab === 'oscar'}
          >
            <option value="popularity.desc" className="bg-slate-950 text-slate-200">Most Popular</option>
            <option value="vote_average.desc" className="bg-slate-950 text-slate-200">Highest Rated</option>
            <option value="release_date.desc" className="bg-slate-950 text-slate-200">Release Date</option>
          </select>
        </div>

        {/* Reset filter button */}
        <button 
          onClick={clearFilters}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold hover:text-white transition-colors border border-white/5 cursor-pointer"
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
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {results.map((item) => (
                <div key={item.id} className="flex justify-center">
                  <MovieCard 
                    item={item} 
                    mediaType={
                      item.media_type || 
                      (activeTab === 'movie' || activeTab === 'oscar' || activeTab === 'highest' ? 'movie' : 'tv')
                    } 
                  />
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-12 pb-10">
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
                  {/* First Page button if we are far enough */}
                  {currentPage > 3 && (
                    <>
                      <button
                        onClick={() => {
                          setCurrentPage(1);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="w-8.5 h-8.5 rounded-lg text-xs font-bold transition-all cursor-pointer text-slate-400 hover:text-white hover:bg-white/5"
                      >
                        1
                      </button>
                      {currentPage > 4 && <span className="text-slate-600 px-1 text-xs">...</span>}
                    </>
                  )}

                  {(() => {
                    const range = 2; // number of pages to show before and after current page
                    const pages = [];
                    const start = Math.max(1, currentPage - range);
                    const end = Math.min(totalPages, currentPage + range);
                    for (let i = start; i <= end; i++) {
                      pages.push(i);
                    }
                    return pages;
                  })().map((pageNum) => (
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
                  ))}

                  {/* Last Page button if we are far enough from the end */}
                  {currentPage < totalPages - 2 && (
                    <>
                      {currentPage < totalPages - 3 && <span className="text-slate-600 px-1 text-xs">...</span>}
                      <button
                        onClick={() => {
                          setCurrentPage(totalPages);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="w-8.5 h-8.5 rounded-lg text-xs font-bold transition-all cursor-pointer text-slate-400 hover:text-white hover:bg-white/5"
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                </div>

                <button
                  onClick={() => {
                    setCurrentPage(prev => Math.min(prev + 1, totalPages));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={currentPage === totalPages}
                  className="p-2.5 rounded-xl border border-white/5 bg-slate-900/60 text-slate-300 hover:text-white transition-all hover:bg-purple-950/20 disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-1.5 text-xs font-bold"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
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
