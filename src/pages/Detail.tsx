import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';
import { 
  Play, 
  Star, 
  Calendar, 
  Clock, 
  Heart, 
  Bookmark, 
  DollarSign, 
  Tv, 
  Award,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  ThumbsUp,
  Share2,
  Film,
  User,
  Building,
  Globe,
  Languages,
  Image as ImageIcon,
  Video,
  Layers,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import MediaRow from '../components/MediaRow';

export default function Detail() {
  const { type, id } = useParams<{ type: string; id: string }>();
  const mediaId = parseInt(id || '0', 10);
  const { 
    user, 
    activeProfile, 
    toggleFavorite, 
    toggleWatchlist, 
    updateHistoryProgress, 
    showToast,
    tmdbSessionId,
    toggleTmdbFavoriteAction,
    toggleTmdbWatchlistAction,
    rateTmdbMediaAction,
    deleteReviewAction
  } = useApp();

  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeSeason, setActiveSeason] = useState(1);
  const [seasonData, setSeasonData] = useState<any>(null);
  const [seasonLoading, setSeasonLoading] = useState(false);
  const [expandedEpisodes, setExpandedEpisodes] = useState<Record<number, boolean>>({});
  const [actorCredits, setActorCredits] = useState<any[]>([]);
  const [filmographyFilter, setFilmographyFilter] = useState<'all' | 'movie' | 'tv'>('all');
  const [filmographySort, setFilmographySort] = useState<'date' | 'rating' | 'popularity'>('date');
  const [filmographyQuery, setFilmographyQuery] = useState('');

  // Collection & Company state
  const [collectionImages, setCollectionImages] = useState<any>(null);
  const [collectionTranslations, setCollectionTranslations] = useState<any[]>([]);
  const [selectedTranslation, setSelectedTranslation] = useState<string>('en');
  const [companyAltNames, setCompanyAltNames] = useState<any[]>([]);
  const [companyImages, setCompanyImages] = useState<any[]>([]);
  const [companyWorks, setCompanyWorks] = useState<any[]>([]);
  const [companyWorksLoading, setCompanyWorksLoading] = useState(false);

  // Community Reviews & Ratings state
  const [reviews, setReviews] = useState<any[]>([]);
  const [userRating, setUserRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState('');
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  // Media Section & Extended Review states
  const [reviewSource, setReviewSource] = useState<'all' | 'community' | 'tmdb'>('all');
  const [activeMediaTab, setActiveMediaTab] = useState<'videos' | 'backdrops' | 'posters'>('videos');
  const [selectedMediaUrl, setSelectedMediaUrl] = useState<string | null>(null);

  // Pagination states for media section
  const [videoPage, setVideoPage] = useState(1);
  const [backdropPage, setBackdropPage] = useState(1);
  const [posterPage, setPosterPage] = useState(1);

  const [videosPerPage, setVideosPerPage] = useState(6);
  const [backdropsPerPage, setBackdropsPerPage] = useState(8);
  const [postersPerPage, setPostersPerPage] = useState(12);

  // Watch providers region selection state
  const [selectedRegion, setSelectedRegion] = useState<string>('US');

  const mediaContainerRef = useRef<HTMLDivElement>(null);

  // Fallback selectedRegion when detail.watch_providers loads
  useEffect(() => {
    if (detail?.watch_providers?.results) {
      const results = detail.watch_providers.results;
      const keys = Object.keys(results);
      if (keys.length > 0 && !results[selectedRegion]) {
        if (results['US']) {
          setSelectedRegion('US');
        } else {
          setSelectedRegion(keys[0]);
        }
      }
    }
  }, [detail]);

  const getPageNumbers = (current: number, total: number) => {
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 3) return [1, 2, 3, 4, total];
    if (current >= total - 2) return [1, total - 3, total - 2, total - 1, total];
    return [1, current - 1, current, current + 1, total];
  };

  const scrollMedia = (direction: 'left' | 'right') => {
    if (mediaContainerRef.current) {
      const { scrollLeft, clientWidth } = mediaContainerRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth * 0.75 : clientWidth * 0.75;
      mediaContainerRef.current.scrollTo({
        left: scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    async function loadData() {
      if (!type || !id) return;
      try {
        setLoading(true);
        let data: any = null;
        let revs: any[] = [];

        if (type === 'collection') {
          const [collDetails, collImgs, collTrans] = await Promise.all([
            api.getCollectionDetails(mediaId).catch(() => null),
            api.getCollectionImages(mediaId).catch(() => null),
            api.getCollectionTranslations(mediaId).catch(() => null)
          ]);
          data = collDetails;
          setCollectionImages(collImgs);
          setCollectionTranslations(collTrans?.translations || []);
        } else if (type === 'company') {
          setCompanyWorksLoading(true);
          const [compDetails, compAlts, compImgs, compMovies] = await Promise.all([
            api.getCompanyDetails(mediaId).catch(() => null),
            api.getCompanyAlternativeNames(mediaId).catch(() => null),
            api.getCompanyImages(mediaId).catch(() => null),
            api.discoverMedia({ company: id, sort: 'popularity.desc' }).catch(() => null)
          ]);
          data = compDetails;
          setCompanyAltNames(compAlts?.results || []);
          setCompanyImages(compImgs?.logos || []);
          setCompanyWorks(compMovies?.results || []);
          setCompanyWorksLoading(false);
        } else {
          const [detailsData, reviewsData] = await Promise.all([
            api.getDetails(type as any, mediaId),
            api.getReviews()
          ]);
          data = detailsData;
          revs = reviewsData;
        }

        setDetail(data);

        if (type === 'person') {
          try {
            const creditsData = await api.getActorCredits(mediaId);
            setActorCredits(creditsData?.cast || []);
          } catch (e) {
            console.error("Actor credits load failed", e);
          }
        }

        if (type === 'tv' && data && data.seasons && data.seasons.length > 0) {
          const firstSeason = data.seasons.find((s: any) => s.season_number > 0) || data.seasons[0];
          setActiveSeason(firstSeason.season_number);
        }

        // Filter community reviews for this specific movie/show
        const filtered = (revs || []).filter((r: any) => r.mediaId === mediaId && r.mediaType === type);
        setReviews(filtered);

        // Load active user's rating for this movie/show
        if (activeProfile?.ratings) {
          const key = `${type}:${mediaId}`;
          setUserRating(activeProfile.ratings[key] || 0);
        }
      } catch (err) {
        console.error("Detail page fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
    window.scrollTo(0, 0);
  }, [type, id, activeProfile]);

  useEffect(() => {
    async function loadSeason() {
      if (type !== 'tv') return;
      try {
        setSeasonLoading(true);
        const data = await api.getSeasonDetails(mediaId, activeSeason);
        setSeasonData(data);
      } catch (err) {
        console.error("Error loading season details:", err);
      } finally {
        setSeasonLoading(false);
      }
    }
    loadSeason();
  }, [type, mediaId, activeSeason]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#03000a] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full border-t-2 border-purple-500 animate-spin" />
          <p className="text-slate-400 font-display text-sm">Decoding Media Metadata...</p>
        </div>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="min-h-screen bg-[#03000a] text-white flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-black font-display text-red-400">Media Coordinates Lost</h2>
          <p className="text-slate-400 text-sm">We couldn't retrieve information for this specific media ID.</p>
          <Link to="/" className="inline-block px-6 py-2 bg-purple-600 rounded-xl font-bold">Return Home</Link>
        </div>
      </div>
    );
  }

  // Handle Actor/Person Detail view
  if (type === 'person') {
    const avatar = detail.profile_path 
      ? (detail.profile_path.startsWith('http') ? detail.profile_path : `https://image.tmdb.org/t/p/h632${detail.profile_path}`)
      : 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80';

    // Filter and sort the actor's credits dynamically
    const baseCredits = actorCredits.length > 0 
      ? actorCredits 
      : (detail.recommendations?.results?.map((m: any) => ({ ...m, media_type: 'movie', character: 'Featured Cast' })) || []);

    const filtered = baseCredits.filter((item: any) => {
      // Search text query
      const titleText = (item.title || item.name || '').toLowerCase();
      const characterText = (item.character || '').toLowerCase();
      const query = filmographyQuery.toLowerCase();
      if (query && !titleText.includes(query) && !characterText.includes(query)) {
        return false;
      }

      // Media type filter
      if (filmographyFilter !== 'all') {
        return item.media_type === filmographyFilter;
      }
      return true;
    });

    const sortedCredits = [...filtered].sort((a: any, b: any) => {
      if (filmographySort === 'date') {
        const dateA = a.release_date || a.first_air_date || '0000-00-00';
        const dateB = b.release_date || b.first_air_date || '0000-00-00';
        return dateB.localeCompare(dateA); // Newest first
      }
      if (filmographySort === 'rating') {
        return (b.vote_average || 0) - (a.vote_average || 0); // Highest rated first
      }
      if (filmographySort === 'popularity') {
        return (b.popularity || 0) - (a.popularity || 0); // Most popular first
      }
      return 0;
    });

    return (
      <div className="min-h-screen bg-[#03000a] text-white pt-24 pb-20 px-6 md:px-12">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 mt-6 animate-fade-in">
          {/* Sidebar with Profile Avatar & Details */}
          <div className="space-y-6">
            <div className="relative group overflow-hidden rounded-2xl shadow-2xl border border-white/5">
              <img src={avatar} alt={detail.name} className="w-full object-cover group-hover:scale-102 transition-transform duration-500" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent p-5 pt-12">
                <span className="text-[10px] font-black uppercase tracking-widest text-purple-400">Sector Talent Portfolio</span>
                <h2 className="text-xl font-black font-display text-white mt-1">{detail.name}</h2>
              </div>
            </div>

            <div className="glass rounded-2xl p-6 space-y-5 border border-white/5 text-xs text-slate-300">
              <h3 className="font-bold text-sm text-white font-display border-b border-white/5 pb-2">Biography Coordinates</h3>
              <div className="space-y-3">
                <div>
                  <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Place of Birth</span>
                  <span className="text-slate-200 mt-1 block font-medium">{detail.place_of_birth || 'Unknown / Classified'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Birthday</span>
                  <span className="text-slate-200 mt-1 block font-medium font-mono">{detail.birthday || 'Unknown'}</span>
                </div>
                {detail.deathday && (
                  <div>
                    <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Death Day</span>
                    <span className="text-slate-200 mt-1 block font-medium font-mono text-red-400">{detail.deathday}</span>
                  </div>
                )}
                <div>
                  <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Primary Specialization</span>
                  <span className="text-slate-200 mt-1 block font-medium">{detail.known_for_department || 'Acting'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Global Popularity Rating</span>
                  <span className="text-purple-400 mt-1 block font-mono font-bold">{(detail.popularity || 0).toFixed(1)} Pts</span>
                </div>
              </div>
            </div>
          </div>

          {/* Biography & Interactive Filmography section */}
          <div className="md:col-span-2 space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-purple-400 leading-tight">
                {detail.name}
              </h1>
              <div className="glass rounded-2xl p-5 border border-white/5">
                <p className="text-slate-300 text-xs leading-relaxed whitespace-pre-line">
                  {detail.biography || "No biography details are registered in central systems."}
                </p>
              </div>
            </div>

            {/* Filmography Section with Tabs, Search & Sort */}
            <div className="space-y-5 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Film className="w-5.5 h-5.5 text-purple-400" />
                  <h3 className="font-bold text-xl font-display text-white">Interactive Assignment Log</h3>
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest bg-slate-900/50 px-2.5 py-1 rounded-md border border-white/5">
                  {sortedCredits.length} Credits Filtered
                </span>
              </div>

              {/* Filtering Controls Dashboard */}
              <div className="space-y-3.5">
                {/* Search Bar */}
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Search movies, TV shows, or specific characters..." 
                    value={filmographyQuery}
                    onChange={(e) => setFilmographyQuery(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/5 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all font-medium"
                  />
                  {filmographyQuery && (
                    <button 
                      onClick={() => setFilmographyQuery('')}
                      className="absolute right-3.5 top-2.5 text-xs text-slate-500 hover:text-white font-bold"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Filter Tabs and Sorting Selectors */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  {/* Media Type Filter Tabs */}
                  <div className="flex items-center gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-white/5">
                    {[
                      { key: 'all', label: 'All Roles' },
                      { key: 'movie', label: 'Movies' },
                      { key: 'tv', label: 'TV Shows' }
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setFilmographyFilter(tab.key as any)}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black tracking-wider uppercase transition-all cursor-pointer ${
                          filmographyFilter === tab.key 
                            ? 'bg-purple-600 text-white shadow-md' 
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Sort Selection dropdown */}
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <span className="text-[10px] font-mono text-slate-500 uppercase font-black">Sort By:</span>
                    <select
                      value={filmographySort}
                      onChange={(e) => setFilmographySort(e.target.value as any)}
                      className="flex-1 sm:flex-initial px-3 py-1.5 bg-slate-950 border border-white/5 rounded-lg text-[10px] font-bold text-slate-300 focus:outline-none focus:border-purple-500/30 font-mono"
                    >
                      <option value="date">Release Date</option>
                      <option value="rating">Viewer Rating</option>
                      <option value="popularity">Popularity</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Credits Grid */}
              {sortedCredits.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4.5 pt-2">
                  {sortedCredits.map((item: any, idx: number) => {
                    const itemPoster = item.poster_path 
                      ? `https://image.tmdb.org/t/p/w300${item.poster_path}` 
                      : 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=300&q=80';
                    const itemTitle = item.title || item.name;
                    const itemDate = item.release_date || item.first_air_date;
                    const itemYear = itemDate ? new Date(itemDate).getFullYear() : 'N/A';
                    const isTv = item.media_type === 'tv';

                    return (
                      <motion.div
                        key={`${item.id}-${idx}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(idx * 0.03, 0.4) }}
                        className="group"
                      >
                        <Link 
                          to={`/detail/${item.media_type || 'movie'}/${item.id}`} 
                          className="block relative overflow-hidden rounded-2xl bg-slate-900/30 border border-white/5 hover:border-purple-500/30 transition-all duration-300 shadow-lg group-hover:shadow-purple-500/5 group-hover:-translate-y-1"
                        >
                          {/* Image Container */}
                          <div className="aspect-[2/3] relative w-full overflow-hidden bg-slate-950">
                            <img 
                              src={itemPoster} 
                              alt={itemTitle} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                              loading="lazy"
                              referrerPolicy="no-referrer"
                            />
                            {/* Overlay Badge for Type */}
                            <div className="absolute top-2 left-2 z-10">
                              <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-wider shadow-md ${
                                isTv 
                                  ? 'bg-purple-900/90 text-purple-300 border border-purple-500/20' 
                                  : 'bg-blue-950/90 text-blue-300 border border-blue-500/20'
                              }`}>
                                {isTv ? 'TV Show' : 'Movie'}
                              </span>
                            </div>
                            
                            {/* Star Rating Overlay */}
                            {item.vote_average > 0 && (
                              <div className="absolute top-2 right-2 bg-slate-950/80 backdrop-blur-md px-1.5 py-0.5 rounded-md flex items-center gap-1 border border-white/5">
                                <Star className="w-2.5 h-2.5 text-yellow-500 fill-current" />
                                <span className="text-[9px] font-black text-yellow-400 font-mono">
                                  {item.vote_average.toFixed(1)}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Content Panel */}
                          <div className="p-3 space-y-1">
                            <h4 className="text-xs font-black text-white truncate group-hover:text-purple-400 transition-colors">
                              {itemTitle}
                            </h4>
                            {/* Character Played by Actor */}
                            <div className="space-y-0.5">
                              <p className="text-[10px] text-purple-400 font-bold truncate leading-relaxed">
                                as {item.character || 'Self'}
                              </p>
                              {item.episode_count && (
                                <p className="text-[9px] text-slate-500 font-medium font-mono">
                                  {item.episode_count} {item.episode_count === 1 ? 'episode' : 'episodes'}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[9px] text-slate-500 font-bold">
                              <span className="font-mono">{itemYear}</span>
                              {item.popularity > 20 && (
                                <span className="text-[8px] tracking-wider uppercase bg-slate-950 px-1 py-0.5 rounded text-slate-400">Popular</span>
                              )}
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-16 bg-slate-900/10 border border-dashed border-white/5 rounded-2xl space-y-2">
                  <p className="text-xs text-slate-500 font-medium">No acting credits matched your filters.</p>
                  <button 
                    onClick={() => { setFilmographyQuery(''); setFilmographyFilter('all'); }} 
                    className="text-[10px] text-purple-400 hover:text-purple-300 font-black uppercase tracking-wider cursor-pointer"
                  >
                    Reset Filter Matrix
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Handle Collection Detail view
  if (type === 'collection') {
    const backdrop = detail.backdrop_path 
      ? (detail.backdrop_path.startsWith('http') ? detail.backdrop_path : `https://image.tmdb.org/t/p/original${detail.backdrop_path}`)
      : 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80';
    const poster = detail.poster_path 
      ? (detail.poster_path.startsWith('http') ? detail.poster_path : `https://image.tmdb.org/t/p/w500${detail.poster_path}`)
      : 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=500&q=80';

    // Find active translated name/overview
    const currentTrans = collectionTranslations.find(t => t.iso_639_1 === selectedTranslation);
    const displayName = currentTrans?.data?.name || detail.name;
    const displayOverview = currentTrans?.data?.overview || detail.overview || "No description coordinates recorded for this collection.";

    return (
      <div className="min-h-screen bg-[#03000a] text-white pb-20">
        {/* Backdrop Banner with gradient shroud */}
        <div className="relative h-[45vh] md:h-[55vh] w-full overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src={backdrop} 
              alt={detail.name} 
              className="w-full h-full object-cover opacity-35 scale-102 transition-transform duration-1000" 
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#03000a] via-[#03000a]/70 to-transparent" />
          </div>
        </div>

        {/* Content Container */}
        <div className="max-w-6xl mx-auto px-6 md:px-12 -mt-32 relative z-10 space-y-12 animate-fade-in">
          {/* Header Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 items-end">
            {/* Left Poster */}
            <div className="flex justify-center md:justify-start">
              <img 
                src={poster} 
                alt={detail.name} 
                className="w-56 md:w-full aspect-[2/3] object-cover rounded-2xl shadow-2xl border border-white/10 hover:scale-102 transition-transform duration-300"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Right Meta details */}
            <div className="md:col-span-2 space-y-6">
              <div className="space-y-3">
                <span className="bg-purple-900/40 text-purple-400 border border-purple-500/30 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest inline-block">
                  Cinematic Series Collection
                </span>
                <h1 className="text-3xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">
                  {displayName}
                </h1>
              </div>

              <div className="glass rounded-2xl p-6 border border-white/5 space-y-4">
                <h3 className="font-bold text-xs font-mono uppercase tracking-widest text-slate-400">Overview / Transmission</h3>
                <p className="text-sm text-slate-300 leading-relaxed font-medium whitespace-pre-line">
                  {displayOverview}
                </p>
              </div>

              {/* Translation Matrix */}
              {collectionTranslations.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Languages className="w-4 h-4 text-purple-400" />
                    <span className="text-xs font-black uppercase tracking-wider">Translations & Localizations</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {collectionTranslations.map((trans: any) => (
                      <button
                        key={trans.iso_639_1}
                        onClick={() => setSelectedTranslation(trans.iso_639_1)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          selectedTranslation === trans.iso_639_1 
                            ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' 
                            : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-white/5'
                        }`}
                      >
                        {trans.name || trans.english_name || trans.iso_639_1.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Cinematic Series Parts (Movies) */}
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Film className="w-5 h-5 text-purple-400" />
                <h2 className="font-bold text-xl font-display text-white">Collection Chronology ({detail.parts?.length || 0} Parts)</h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {detail.parts?.map((movie: any) => {
                const partPoster = movie.poster_path 
                  ? `https://image.tmdb.org/t/p/w300${movie.poster_path}`
                  : 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=300&q=80';
                const partYear = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
                return (
                  <Link 
                    key={movie.id} 
                    to={`/detail/movie/${movie.id}`}
                    className="flex gap-4 p-4 rounded-2xl glass hover:border-purple-500/30 hover:bg-slate-900/30 transition-all border border-white/5 group"
                  >
                    <img 
                      src={partPoster} 
                      alt={movie.title} 
                      className="w-24 h-36 object-cover rounded-xl border border-white/10 group-hover:scale-102 transition-transform duration-300 shadow-md"
                      referrerPolicy="no-referrer"
                    />
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold text-slate-500">{partYear}</span>
                        {movie.vote_average > 0 && (
                          <span className="flex items-center gap-1 text-yellow-400 text-[10px] font-bold">
                            <Star className="w-3 h-3 fill-current" /> {movie.vote_average.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-white truncate group-hover:text-purple-400 transition-colors">{movie.title}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{movie.overview || "No overview recorded in index files."}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Collection Images */}
          {collectionImages && (collectionImages.backdrops?.length > 0 || collectionImages.posters?.length > 0) && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-white/5">
                <ImageIcon className="w-5 h-5 text-purple-400" />
                <h2 className="font-bold text-xl font-display text-white">Collection Image Assets</h2>
              </div>

              {/* Backdrop Gallery */}
              {collectionImages.backdrops?.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-mono uppercase tracking-widest text-slate-500">Backdrop Coordinates</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {collectionImages.backdrops.slice(0, 6).map((img: any, i: number) => (
                      <div key={i} className="aspect-video rounded-xl overflow-hidden border border-white/5 bg-slate-950 relative group">
                        <img 
                          src={`https://image.tmdb.org/t/p/w500${img.file_path}`} 
                          alt="Backdrop asset" 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                          <span className="text-[9px] font-mono text-white/80">{img.width} x {img.height}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Posters Gallery */}
              {collectionImages.posters?.length > 0 && (
                <div className="space-y-3 pt-4">
                  <h3 className="text-xs font-mono uppercase tracking-widest text-slate-500">Poster Artworks</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                    {collectionImages.posters.slice(0, 6).map((img: any, i: number) => (
                      <div key={i} className="aspect-[2/3] rounded-xl overflow-hidden border border-white/5 bg-slate-950 relative group">
                        <img 
                          src={`https://image.tmdb.org/t/p/w300${img.file_path}`} 
                          alt="Poster artwork" 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Handle Company Detail view
  if (type === 'company') {
    const companyLogo = detail.logo_path 
      ? `https://image.tmdb.org/t/p/w300${detail.logo_path}`
      : 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80';

    return (
      <div className="min-h-screen bg-[#03000a] text-white pt-24 pb-20 px-6 md:px-12">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 mt-6 animate-fade-in">
          {/* Left Sidebar */}
          <div className="space-y-6">
            <div className="glass rounded-2xl p-6 border border-white/5 text-center space-y-4">
              <div className="w-32 h-32 mx-auto rounded-2xl bg-white/5 p-4 flex items-center justify-center border border-white/10 shadow-lg">
                <img 
                  src={companyLogo} 
                  alt={detail.name} 
                  className="max-w-full max-h-full object-contain filter brightness-100" 
                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-purple-400">Production Studio</span>
                <h1 className="text-xl font-black font-display text-white mt-1">{detail.name}</h1>
              </div>
            </div>

            <div className="glass rounded-2xl p-6 space-y-5 border border-white/5 text-xs text-slate-300">
              <h3 className="font-bold text-sm text-white font-display border-b border-white/5 pb-2">Studio Coordinates</h3>
              <div className="space-y-3">
                {detail.headquarters && (
                  <div>
                    <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Headquarters</span>
                    <span className="text-slate-200 mt-1 block font-medium leading-relaxed">{detail.headquarters}</span>
                  </div>
                )}
                {detail.origin_country && (
                  <div>
                    <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Origin Country</span>
                    <span className="text-slate-200 mt-1 inline-flex items-center gap-1.5 font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 border border-white/5">
                      <Building className="w-3 h-3 text-purple-400" /> {detail.origin_country}
                    </span>
                  </div>
                )}
                {detail.homepage && (
                  <div>
                    <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Digital Access</span>
                    <a 
                      href={detail.homepage} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-purple-400 hover:text-purple-300 mt-1.5 inline-flex items-center gap-1.5 font-bold hover:underline"
                    >
                      <Globe className="w-3.5 h-3.5" /> Visit Homepage
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="md:col-span-2 space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-purple-400 leading-tight">
                {detail.name}
              </h1>
              {detail.description && (
                <div className="glass rounded-2xl p-5 border border-white/5">
                  <p className="text-slate-300 text-xs leading-relaxed">
                    {detail.description}
                  </p>
                </div>
              )}
            </div>

            {/* Alternative Names / Aliases */}
            {companyAltNames.length > 0 && (
              <div className="space-y-3">
                <span className="text-slate-500 block font-black text-[10px] uppercase tracking-wider font-mono">Known Studio Aliases</span>
                <div className="flex flex-wrap gap-2">
                  {companyAltNames.map((alias: any, i: number) => (
                    <span key={i} className="px-3 py-1.5 rounded-lg bg-slate-900/60 border border-white/5 text-[11px] text-slate-300 font-bold">
                      {alias.name} {alias.type && <span className="text-[9px] text-slate-500 ml-1 font-mono">({alias.type})</span>}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Company Logos/Images Gallery */}
            {companyImages.length > 0 && (
              <div className="space-y-3">
                <span className="text-slate-500 block font-black text-[10px] uppercase tracking-wider font-mono">Brand Image Assets</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {companyImages.slice(0, 4).map((logo: any, i: number) => (
                    <div key={i} className="aspect-square rounded-xl bg-white/5 p-4 flex items-center justify-center border border-white/5 relative group">
                      <img 
                        src={`https://image.tmdb.org/t/p/w200${logo.file_path}`} 
                        alt="Logo asset" 
                        className="max-w-full max-h-full object-contain filter group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Produced Masterpieces List */}
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Film className="w-5.5 h-5.5 text-purple-400" />
                  <h3 className="font-bold text-xl font-display text-white">Production Portfolio</h3>
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                  Featured Works
                </span>
              </div>

              {companyWorksLoading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <div className="w-8 h-8 rounded-full border-2 border-purple-500/20 border-t-purple-500 animate-spin" />
                  <p className="text-xs text-slate-500 font-mono">Indexing Production Ledger...</p>
                </div>
              ) : companyWorks.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4.5">
                  {companyWorks.map((item: any) => {
                    const itemPoster = item.poster_path 
                      ? `https://image.tmdb.org/t/p/w300${item.poster_path}` 
                      : 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=300&q=80';
                    const itemTitle = item.title || item.name;
                    const itemDate = item.release_date || item.first_air_date;
                    const itemYear = itemDate ? new Date(itemDate).getFullYear() : 'N/A';

                    return (
                      <Link 
                        key={item.id}
                        to={`/detail/${item.media_type || 'movie'}/${item.id}`} 
                        className="block relative overflow-hidden rounded-2xl bg-slate-900/30 border border-white/5 hover:border-purple-500/30 transition-all duration-300 shadow-lg hover:-translate-y-1 group"
                      >
                        <div className="aspect-[2/3] relative w-full overflow-hidden bg-slate-950">
                          <img 
                            src={itemPoster} 
                            alt={itemTitle} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                            loading="lazy"
                            referrerPolicy="no-referrer"
                          />
                          {item.vote_average > 0 && (
                            <div className="absolute top-2 right-2 bg-slate-950/80 backdrop-blur-md px-1.5 py-0.5 rounded-md flex items-center gap-1 border border-white/5">
                              <Star className="w-2.5 h-2.5 text-yellow-500 fill-current" />
                              <span className="text-[9px] font-black text-yellow-400 font-mono">
                                {item.vote_average.toFixed(1)}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="p-3 space-y-1">
                          <h4 className="text-xs font-black text-white truncate group-hover:text-purple-400 transition-colors">
                            {itemTitle}
                          </h4>
                          <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[9px] text-slate-500 font-mono font-bold">
                            <span>{itemYear}</span>
                            <span className="text-[8px] uppercase tracking-wider">{item.media_type || 'Movie'}</span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 bg-slate-900/10 border border-dashed border-white/5 rounded-2xl">
                  <p className="text-xs text-slate-500 font-medium">No recorded productions mapped to this ID in primary sector.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Handle Movie/TV show view details
  const title = detail.title || detail.name;
  const originalTitle = detail.original_title || detail.original_name;
  const rating = detail.vote_average ? Number(detail.vote_average.toFixed(1)) : 8.0;
  const date = detail.release_date || detail.first_air_date;
  const year = date ? new Date(date).getFullYear() : '2024';
  const runtime = detail.runtime || (detail.episode_run_time ? detail.episode_run_time[0] : 45);

  // Crew Extraction Details
  const crewList = detail.credits?.crew || [];
  const directors = crewList.filter((c: any) => c.job === 'Director') || [];
  const screenplays = crewList.filter((c: any) => c.job === 'Screenplay' || c.job === 'Writer' || c.job === 'Writing') || [];
  const composers = crewList.filter((c: any) => c.job === 'Original Music Composer' || c.job === 'Music' || c.job === 'Composer') || [];
  const producers = crewList.filter((c: any) => c.job === 'Producer' || c.job === 'Executive Producer') || [];

  const formatFullDate = (dStr: string) => {
    if (!dStr) return 'N/A';
    try {
      const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
      return new Date(dStr).toLocaleDateString('en-US', options);
    } catch {
      return dStr;
    }
  };

  const isFavorited = activeProfile?.favorites?.some(f => f.id === mediaId && f.mediaType === type) || false;
  const isWatchlisted = activeProfile?.watchlist?.some(w => w.id === mediaId && w.mediaType === type) || false;

  const poster = detail.poster_path 
    ? (detail.poster_path.startsWith('http') ? detail.poster_path : `https://image.tmdb.org/t/p/w500${detail.poster_path}`)
    : 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=500&q=80';

  const backdrop = detail.backdrop_path 
    ? (detail.backdrop_path.startsWith('http') ? detail.backdrop_path : `https://image.tmdb.org/t/p/original${detail.backdrop_path}`)
    : 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80';

  const trailerKey = detail.videos?.results?.find((v: any) => v.type === 'Trailer' && v.site === 'YouTube')?.key;

  const handleFavoriteClick = async () => {
    toggleFavorite({ id: mediaId, mediaType: type as 'movie' | 'tv', title, poster, rating });
    if (tmdbSessionId) {
      await toggleTmdbFavoriteAction(type as 'movie' | 'tv', mediaId, !isFavorited);
    }
  };

  const handleWatchlistClick = async () => {
    toggleWatchlist({ id: mediaId, mediaType: type as 'movie' | 'tv', title, poster, rating });
    if (tmdbSessionId) {
      await toggleTmdbWatchlistAction(type as 'movie' | 'tv', mediaId, !isWatchlisted);
    }
  };

  const handlePlayEpisode = (seasonNum: number, epNum: number, epName: string) => {
    if (!activeProfile) return;
    const progressText = `S${seasonNum} E${epNum}: ${epName}`;
    updateHistoryProgress({
      id: mediaId,
      mediaType: type as 'movie' | 'tv',
      title,
      poster,
      progress: Math.floor(Math.random() * 20) + 80, // finished mostly
      lastEpisode: progressText
    });
    showToast(`Streaming ${progressText}! Watch history updated.`, 'success');
  };

  const handlePlayMovie = () => {
    if (!activeProfile) return;
    updateHistoryProgress({
      id: mediaId,
      mediaType: type as 'movie' | 'tv',
      title,
      poster,
      progress: Math.floor(Math.random() * 20) + 80 // finished mostly
    });
    showToast(`Streaming "${title}"! Watch history updated.`, 'success');
  };

  // Submit dynamic reviews
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeProfile) {
      showToast("Please login or create a profile to submit a review!", "error");
      return;
    }
    if (!reviewText.trim()) return;

    try {
      const payload = {
        mediaId,
        mediaType: type as 'movie' | 'tv',
        mediaTitle: title,
        mediaPoster: poster,
        profileId: activeProfile.id,
        profileName: activeProfile.name,
        avatar: activeProfile.avatar,
        rating: userRating || 8,
        text: reviewText
      };
      const res = await api.createReview(payload);
      if (res.success) {
        setReviews(prev => [res.review, ...prev]);
        setReviewText('');
        showToast("Review published successfully!", "success");
      }
    } catch (err) {
      showToast("Publishing review failed.", "error");
    }
  };

  // Upvote reviews
  const handleLikeReview = async (reviewId: string) => {
    if (!activeProfile) return;
    try {
      const res = await api.likeReview({ reviewId, profileId: activeProfile.id });
      if (res.success) {
        setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, likes: res.likes, likedBy: res.likedBy } : r));
      }
    } catch (e) {}
  };

  // Delete review
  const handleDeleteReview = async (reviewId: string) => {
    const success = await deleteReviewAction(reviewId);
    if (success) {
      setReviews(prev => prev.filter(r => r.id !== reviewId));
    }
  };

  // Submit comments inside reviews
  const handleCommentSubmit = async (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    if (!activeProfile) return;
    const text = commentInputs[reviewId];
    if (!text || !text.trim()) return;

    try {
      const res = await api.commentReview({
        reviewId,
        profileId: activeProfile.id,
        profileName: activeProfile.name,
        avatar: activeProfile.avatar,
        text
      });
      if (res.success) {
        setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, comments: res.comments } : r));
        setCommentInputs(prev => ({ ...prev, [reviewId]: '' }));
      }
    } catch (e) {}
  };

  const handleCommentChange = (reviewId: string, val: string) => {
    setCommentInputs(prev => ({ ...prev, [reviewId]: val }));
  };

  const handleScoreRating = async (score: number) => {
    if (!user || !activeProfile) return;
    setUserRating(score);
    try {
      await api.saveRating({
        email: user.email,
        profileId: activeProfile.id,
        mediaId,
        mediaType: type as 'movie' | 'tv',
        rating: score
      });
      showToast(`Logged rating of ${score}/10!`, 'success');
      if (tmdbSessionId) {
        await rateTmdbMediaAction(type as 'movie' | 'tv', mediaId, score);
      }
    } catch (e) {}
  };

  return (
    <div className="min-h-screen bg-[#03000a] text-white pb-24 relative overflow-x-hidden">
      
      {/* 1. HERO BACKDROP SECTION */}
      <div className="relative h-[55vh] md:h-[70vh] w-full">
        <img src={backdrop} alt={title} className="w-full h-full object-cover object-top opacity-65" referrerPolicy="no-referrer" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#03000a] via-[#03000a]/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#03000a] via-transparent to-transparent" />
      </div>

      {/* 2. CORE DETAILS AND TRAILERS GRID */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 -mt-24 md:-mt-36 relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left Column: Poster & Metadata info */}
        <div className="space-y-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-2xl overflow-hidden shadow-2xl border border-white/5 bg-slate-900"
          >
            <img src={poster} alt={title} className="w-full h-96 md:h-120 object-cover" referrerPolicy="no-referrer" />
          </motion.div>

          {/* Detailed Metadata / Sector Logs Card */}
          <div className="glass rounded-2xl p-6 space-y-5 border border-white/5 text-xs text-slate-300">
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
              <h3 className="font-bold text-sm text-white font-display">Technical Specs & Logs</h3>
              <span className="text-[9px] font-mono bg-purple-950/40 text-purple-400 px-2 py-0.5 rounded border border-purple-500/20 font-black uppercase tracking-wider">{type === 'movie' ? 'Movie' : 'TV Show'}</span>
            </div>
            
            <div className="space-y-4">
              {/* Score visual and stats */}
              <div className="flex items-center gap-3 bg-slate-950/40 p-3 rounded-xl border border-white/5">
                {/* SVG circular score track */}
                <div className="relative w-11 h-11 flex items-center justify-center flex-none">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="22"
                      cy="22"
                      r="18"
                      stroke="rgba(255,255,255,0.05)"
                      strokeWidth="3.5"
                      fill="transparent"
                    />
                    <circle
                      cx="22"
                      cy="22"
                      r="18"
                      stroke={rating >= 7.5 ? "#10b981" : rating >= 6.0 ? "#eab308" : "#ef4444"}
                      strokeWidth="3.5"
                      fill="transparent"
                      strokeDasharray={`${2 * Math.PI * 18}`}
                      strokeDashoffset={`${2 * Math.PI * 18 * (1 - rating / 10)}`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <span className="absolute text-[11px] font-mono font-black text-white">{rating}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] font-black uppercase tracking-wider block">User Score</span>
                  <span className="text-slate-500 text-[9px] font-bold block">{detail.vote_count ? `${detail.vote_count.toLocaleString()} registered votes` : 'In-House Registry'}</span>
                </div>
              </div>

              {/* Grid properties */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-1 border-t border-white/5">
                <div>
                  <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Runtime</span>
                  <span className="text-slate-200 mt-1 font-semibold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-purple-400" /> {runtime} min
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Release Date</span>
                  <span className="text-slate-200 mt-1 font-semibold flex items-center gap-1.5 truncate">
                    <Calendar className="w-3.5 h-3.5 text-purple-400" /> {formatFullDate(date)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Status</span>
                  <span className="text-slate-200 mt-1 font-bold uppercase tracking-wide text-[10px] text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" /> {detail.status || 'Released'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Language</span>
                  <span className="text-slate-200 mt-1 font-semibold uppercase font-mono tracking-wider">
                    {detail.original_language || 'en'}
                  </span>
                </div>
              </div>

              {/* Directors block */}
              {directors.length > 0 && (
                <div className="pt-2 border-t border-white/5">
                  <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Director</span>
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    {directors.map((d: any) => (
                      <Link 
                        key={d.id} 
                        to={`/detail/person/${d.id}`}
                        className="bg-purple-950/30 hover:bg-purple-900/40 text-purple-300 hover:text-white border border-purple-500/20 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer inline-block"
                      >
                        {d.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Screenplay block */}
              {screenplays.length > 0 && (
                <div className="pt-2 border-t border-white/5">
                  <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Screenplay & Writing</span>
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    {screenplays.map((s: any) => (
                      <Link 
                        key={s.id} 
                        to={`/detail/person/${s.id}`}
                        className="bg-slate-900/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer inline-block"
                      >
                        {s.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Budget and Revenue */}
              {(detail.budget > 0 || detail.revenue > 0) && (
                <div className="grid grid-cols-2 gap-4 pt-2.5 border-t border-white/5">
                  {detail.budget > 0 && (
                    <div>
                      <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Budget</span>
                      <span className="text-slate-200 mt-1 font-semibold flex items-center gap-1 font-mono text-emerald-400">
                        ${(detail.budget).toLocaleString()}
                      </span>
                    </div>
                  )}
                  {detail.revenue > 0 && (
                    <div>
                      <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Revenue</span>
                      <span className="text-slate-200 mt-1 font-semibold flex items-center gap-1 font-mono text-emerald-400">
                        ${(detail.revenue).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Production Companies badges */}
            {detail.production_companies && detail.production_companies.length > 0 && (
              <div className="pt-2 border-t border-white/5">
                <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">Production Corporates</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {detail.production_companies.slice(0, 4).map((comp: any) => (
                    <Link 
                      key={comp.id} 
                      to={`/detail/company/${comp.id}`} 
                      className="bg-purple-900/20 hover:bg-purple-900/40 px-2.5 py-1 rounded-lg text-[10px] text-purple-300 border border-purple-500/20 hover:border-purple-500/40 transition-all font-bold cursor-pointer"
                    >
                      {comp.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* WATCH PROVIDERS SECTION */}
          <div className="glass rounded-2xl p-6 space-y-4 border border-white/5 bg-slate-950/25 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-600/5 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
              <div className="flex items-center gap-2">
                <Tv className="w-4 h-4 text-purple-400" />
                <h3 className="font-bold text-xs uppercase tracking-wider text-white font-display">WATCH PROVIDERS</h3>
              </div>
              <span className="text-[8px] font-mono bg-purple-900/30 text-purple-400 px-1.5 py-0.5 rounded border border-purple-500/20 font-black uppercase">Channels</span>
            </div>

            {/* Region Selector */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-wider block">Available Regions</label>
              {(() => {
                const watchResults = detail.watch_providers?.results || {};
                const availableRegions = Object.keys(watchResults).sort();

                if (availableRegions.length === 0) {
                  return (
                    <div className="text-[11px] text-slate-500 italic font-mono p-2 bg-white/2 rounded-xl">No regional records logged.</div>
                  );
                }

                return (
                  <select
                    value={selectedRegion}
                    onChange={(e) => setSelectedRegion(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 font-bold focus:outline-none focus:border-purple-500 cursor-pointer hover:border-white/20 transition-all"
                  >
                    {availableRegions.map((reg) => {
                      const regionNames: { [key: string]: string } = {
                        US: "United States 🇺🇸",
                        GB: "United Kingdom 🇬🇧",
                        CA: "Canada 🇨🇦",
                        AU: "Australia 🇦🇺",
                        IN: "India 🇮🇳",
                        DE: "Germany 🇩🇪",
                        FR: "France 🇫🇷",
                        IT: "Italy 🇮🇹",
                        ES: "Spain 🇪🇸",
                        BR: "Brazil 🇧🇷",
                        MX: "Mexico 🇲🇽",
                        JP: "Japan 🇯🇵",
                        KR: "South Korea 🇰🇷",
                        NL: "Netherlands 🇳🇱",
                        NZ: "New Zealand 🇳🇿",
                        IE: "Ireland 🇮🇪",
                        SG: "Singapore 🇸🇬",
                      };
                      return (
                        <option key={reg} value={reg}>
                          {regionNames[reg] || `${reg} Region`}
                        </option>
                      );
                    })}
                  </select>
                );
              })()}
            </div>

            {/* Providers for Selected Region */}
            {(() => {
              const watchResults = detail.watch_providers?.results || {};
              const regionData = watchResults[selectedRegion];

              if (!regionData || (!regionData.flatrate && !regionData.rent && !regionData.buy && !regionData.ads)) {
                return (
                  <div className="text-center py-6 border border-dashed border-white/5 rounded-xl text-slate-500 text-[11px] font-mono">
                    No active streaming, rent, or purchase channels in {selectedRegion}.
                  </div>
                );
              }

              const getLogoUrl = (logoPath: string) => {
                if (!logoPath) return 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=100&h=100&fit=crop';
                if (logoPath.startsWith('http')) return logoPath;
                return `https://image.tmdb.org/t/p/original${logoPath}`;
              };

              const renderProviderList = (categoryTitle: string, list: any[]) => {
                if (!list || list.length === 0) return null;
                return (
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block font-mono">{categoryTitle}</span>
                    <div className="grid grid-cols-4 gap-2">
                      {list.map((prov) => (
                        <a
                          key={prov.provider_id}
                          href={regionData.link || "https://www.themoviedb.org"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-col items-center justify-center p-1.5 rounded-lg bg-slate-900/40 hover:bg-slate-900 border border-white/5 hover:border-purple-500/20 transition-all text-center group cursor-pointer"
                          title={`${prov.provider_name} (${categoryTitle})`}
                        >
                          <img
                            src={getLogoUrl(prov.logo_path)}
                            alt={prov.provider_name}
                            className="w-8 h-8 rounded-lg object-cover border border-white/5 group-hover:scale-105 transition-transform"
                            referrerPolicy="no-referrer"
                          />
                          <span className="text-[8px] font-bold text-slate-400 group-hover:text-white mt-1 truncate w-full px-0.5 leading-tight">{prov.provider_name}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                );
              };

              return (
                <div className="space-y-4 pt-1">
                  {/* Dynamic designation display */}
                  <div className="text-[9px] text-slate-500 font-mono font-black uppercase tracking-widest border-b border-white/5 pb-1 flex justify-between">
                    <span>{type === 'movie' ? 'Movie Providers' : 'TV Providers'}</span>
                    <span className="text-purple-400">Available Channels</span>
                  </div>

                  {renderProviderList("Stream (Subscription)", regionData.flatrate)}
                  {renderProviderList("Rent", regionData.rent)}
                  {renderProviderList("Buy", regionData.buy)}
                  {renderProviderList("Free / Ads", regionData.ads)}

                  {regionData.link && (
                    <div className="pt-2 border-t border-white/5 text-center">
                      <a
                        href={regionData.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[9px] font-bold font-mono text-purple-400 hover:text-purple-300 inline-flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        JustWatch coordinates ↗
                      </a>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Part of Collection Banner */}
          {detail.belongs_to_collection && (
            <div className="glass rounded-2xl p-5 border border-white/5 space-y-4 shadow-lg overflow-hidden relative group">
              <div className="absolute inset-0 z-0">
                <img 
                  src={detail.belongs_to_collection.backdrop_path ? `https://image.tmdb.org/t/p/w500${detail.belongs_to_collection.backdrop_path}` : 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=500&q=80'} 
                  alt={detail.belongs_to_collection.name} 
                  className="w-full h-full object-cover opacity-20 group-hover:scale-105 transition-transform duration-500" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#03000a] to-transparent" />
              </div>
              <div className="relative z-10 space-y-3">
                <span className="text-[9px] font-black uppercase tracking-widest text-purple-400 block">Cinematic Franchise</span>
                <h4 className="text-sm font-black text-white font-display line-clamp-1">{detail.belongs_to_collection.name}</h4>
                <p className="text-[11px] text-slate-400">Explore all cinematic archives, translations, and graphic assets for this franchise.</p>
                <Link 
                  to={`/detail/collection/${detail.belongs_to_collection.id}`} 
                  className="block text-center w-full py-2 bg-purple-600/35 hover:bg-purple-600 text-purple-200 hover:text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all border border-purple-500/30 shadow-md cursor-pointer"
                >
                  View Full Collection
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Title info, synopsis, seasons accordion, reviews */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Titles */}
          <div className="space-y-3">
            <h1 className="text-3xl md:text-5xl lg:text-6.5xl font-black font-display text-white leading-tight">
              {title}
            </h1>
            {originalTitle !== title && (
              <p className="text-slate-400 text-sm italic font-medium">"{originalTitle}"</p>
            )}
            
            {/* Genres & interactive stars rating */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="flex items-center gap-1 bg-slate-900/80 backdrop-blur-md px-2.5 py-1.5 rounded-lg text-xs font-bold text-yellow-400 border border-white/5 shadow-md">
                <Star className="w-4 h-4 fill-current" />
                <span>{rating} SYSTEM</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {detail.genres?.map((g: any) => (
                  <span key={g.id} className="bg-purple-900/30 text-purple-400 border border-purple-500/20 px-3 py-1 rounded-full text-xs font-semibold">
                    {g.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive controls */}
          <div className="flex flex-wrap items-center gap-4 py-4 border-y border-white/5">
            <button 
              onClick={type === 'tv' ? () => handlePlayEpisode(1, 1, 'Pilot') : handlePlayMovie}
              className="px-6 md:px-8 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm flex items-center gap-2.5 shadow-lg shadow-purple-500/20 transition-all scale-95 hover:scale-100 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" /> Stream Now
            </button>
            <button 
              onClick={handleWatchlistClick}
              className={`p-3.5 rounded-2xl transition-all ${isWatchlisted ? 'bg-purple-600 text-white shadow-md' : 'bg-slate-900 hover:bg-slate-800 text-slate-300'}`}
              title="Add to Watchlist"
            >
              <Bookmark className="w-5 h-5 fill-current" />
            </button>
            <button 
              onClick={handleFavoriteClick}
              className={`p-3.5 rounded-2xl transition-all ${isFavorited ? 'bg-red-600 text-white shadow-md' : 'bg-slate-900 hover:bg-slate-800 text-slate-300'}`}
              title="Save Favorite"
            >
              <Heart className="w-5 h-5 fill-current" />
            </button>

            {/* Custom star ratings logger */}
            <div className="flex items-center gap-1.5 bg-slate-900/60 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/5 ml-auto">
              <span className="text-[10px] font-black text-slate-400 mr-2 uppercase">Rate:</span>
              {[2, 4, 6, 8, 10].map((starVal) => (
                <button 
                  key={starVal}
                  onClick={() => handleScoreRating(starVal)}
                  className="text-slate-500 hover:text-yellow-400 transition-colors"
                >
                  <Star className={`w-4.5 h-4.5 ${userRating >= starVal ? 'text-yellow-400 fill-current' : ''}`} />
                </button>
              ))}
            </div>
          </div>

          {/* Synopsis */}
          <div className="space-y-2">
            <h3 className="font-bold text-lg font-display text-slate-300">Synopsis Coordinates</h3>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed">{detail.overview || "No synopses files found inside central system registry."}</p>
          </div>

          {/* 3. COMPREHENSIVE CINEMATIC MEDIA HUB */}
          <div className="space-y-4 pt-4 border-t border-white/5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-3">
              <h3 className="font-bold text-lg font-display text-slate-200 flex items-center gap-2">
                <Video className="w-5 h-5 text-purple-400" /> Media Gallery
              </h3>
              
              {/* Media tab selections */}
              <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-white/5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => setActiveMediaTab('videos')}
                  className={`px-3 py-1.5 rounded-lg font-bold uppercase transition-all flex items-center gap-1 ${activeMediaTab === 'videos' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <Play className="w-3 h-3 fill-current" /> Videos ({detail.videos?.results?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMediaTab('backdrops')}
                  className={`px-3 py-1.5 rounded-lg font-bold uppercase transition-all flex items-center gap-1 ${activeMediaTab === 'backdrops' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <ImageIcon className="w-3 h-3" /> Backdrops ({detail.images?.backdrops?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMediaTab('posters')}
                  className={`px-3 py-1.5 rounded-lg font-bold uppercase transition-all flex items-center gap-1 ${activeMediaTab === 'posters' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <Layers className="w-3 h-3" /> Posters ({detail.images?.posters?.length || 0})
                </button>
              </div>
            </div>

            {/* Media Content Display */}
            <div className="relative group/media mt-4">
              {/* Left arrow button */}
              <button
                type="button"
                onClick={() => scrollMedia('left')}
                className="absolute -left-4 md:-left-6 top-[40%] -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-950/95 hover:bg-purple-600/90 text-white backdrop-blur-md opacity-100 md:opacity-0 group-hover/media:opacity-100 transition-all duration-300 hover:scale-105 shadow-2xl border border-white/5 cursor-pointer flex items-center justify-center"
                title="Scroll Left"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Right arrow button */}
              <button
                type="button"
                onClick={() => scrollMedia('right')}
                className="absolute -right-4 md:-right-6 top-[40%] -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-950/95 hover:bg-purple-600/90 text-white backdrop-blur-md opacity-100 md:opacity-0 group-hover/media:opacity-100 transition-all duration-300 hover:scale-105 shadow-2xl border border-white/5 cursor-pointer flex items-center justify-center"
                title="Scroll Right"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {activeMediaTab === 'videos' && (() => {
                const results = detail.videos?.results || [];
                const totalPages = Math.ceil(results.length / videosPerPage);
                const startIndex = (videoPage - 1) * videosPerPage;
                const endIndex = startIndex + videosPerPage;
                const paginated = results.slice(startIndex, endIndex);

                return results.length > 0 ? (
                  <div className="space-y-4">
                    <div 
                      ref={mediaContainerRef}
                      className="flex gap-4 overflow-x-auto pb-4 scroll-smooth snap-x scrollbar-thin scrollbar-track-slate-950/20 scrollbar-thumb-purple-600/20 hover:scrollbar-thumb-purple-600/50"
                    >
                      {paginated.map((vid: any) => (
                        <div key={vid.id} className="w-[280px] sm:w-[360px] flex-shrink-0 snap-start space-y-2">
                          <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/5 bg-slate-900 group">
                            <iframe 
                              src={`https://www.youtube.com/embed/${vid.key}`} 
                              title={vid.name}
                              className="absolute inset-0 w-full h-full border-0"
                              allowFullScreen
                            />
                          </div>
                          <div className="flex items-center justify-between px-1">
                            <h4 className="text-xs font-bold text-slate-200 truncate max-w-[70%]">{vid.name}</h4>
                            <span className="text-[9px] font-mono font-black uppercase text-purple-400 bg-purple-900/20 px-1.5 py-0.5 rounded border border-purple-500/20">{vid.type || 'Clip'}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Pagination Bar */}
                    {totalPages > 1 && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-3 bg-slate-950/40 rounded-2xl border border-white/5 text-xs font-mono">
                        <div className="flex items-center gap-3">
                          <span className="text-slate-400">
                            Showing <span className="text-white font-bold">{startIndex + 1}</span> to <span className="text-white font-bold">{Math.min(endIndex, results.length)}</span> of <span className="text-white font-bold">{results.length}</span> videos
                          </span>
                          <span className="text-slate-600">|</span>
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <span className="text-slate-500">Per Page:</span>
                            <select
                              value={videosPerPage}
                              onChange={(e) => {
                                setVideosPerPage(Number(e.target.value));
                                setVideoPage(1);
                              }}
                              className="bg-slate-900 border border-white/10 rounded px-1.5 py-0.5 text-slate-300 font-bold focus:outline-none focus:border-purple-500 cursor-pointer"
                            >
                              <option value={4}>4</option>
                              <option value={6}>6</option>
                              <option value={10}>10</option>
                              <option value={20}>20</option>
                            </select>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setVideoPage(prev => Math.max(1, prev - 1));
                              mediaContainerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                            }}
                            disabled={videoPage === 1}
                            className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-20 text-slate-400 hover:text-white transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          {getPageNumbers(videoPage, totalPages).map((p, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setVideoPage(p);
                                mediaContainerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                              }}
                              className={`w-6 h-6 rounded-lg text-[10px] font-bold cursor-pointer ${videoPage === p ? 'bg-purple-600 text-white' : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white'}`}
                            >
                              {p}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              setVideoPage(prev => Math.min(totalPages, prev + 1));
                              mediaContainerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                            }}
                            disabled={videoPage === totalPages}
                            className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-20 text-slate-400 hover:text-white transition-colors cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 border border-dashed border-white/5 rounded-2xl text-slate-500 text-xs font-mono">
                    No official video broadcasts registered in this sector registry.
                  </div>
                );
              })()}

              {activeMediaTab === 'backdrops' && (() => {
                const backdrops = detail.images?.backdrops || [];
                const totalPages = Math.ceil(backdrops.length / backdropsPerPage);
                const startIndex = (backdropPage - 1) * backdropsPerPage;
                const endIndex = startIndex + backdropsPerPage;
                const paginated = backdrops.slice(startIndex, endIndex);

                return backdrops.length > 0 ? (
                  <div className="space-y-4">
                    <div 
                      ref={mediaContainerRef}
                      className="flex gap-4 overflow-x-auto pb-4 scroll-smooth snap-x scrollbar-thin scrollbar-track-slate-950/20 scrollbar-thumb-purple-600/20 hover:scrollbar-thumb-purple-600/50"
                    >
                      {paginated.map((img: any, i: number) => {
                        const path = img.file_path.startsWith('http') ? img.file_path : `https://image.tmdb.org/t/p/w780${img.file_path}`;
                        return (
                          <div 
                            key={i} 
                            onClick={() => setSelectedMediaUrl(path)}
                            className="w-[240px] sm:w-[320px] aspect-video flex-shrink-0 snap-start rounded-2xl overflow-hidden border border-white/5 bg-slate-950 relative group cursor-pointer"
                          >
                            <img 
                              src={path} 
                              alt="Cinematic Backdrop" 
                              className="w-full h-full object-cover group-hover:scale-103 transition-all duration-500"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <span className="text-white text-xs font-bold uppercase bg-purple-600/95 px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-1">
                                View Large
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Pagination Bar */}
                    {totalPages > 1 && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-3 bg-slate-950/40 rounded-2xl border border-white/5 text-xs font-mono">
                        <div className="flex items-center gap-3">
                          <span className="text-slate-400">
                            Showing <span className="text-white font-bold">{startIndex + 1}</span> to <span className="text-white font-bold">{Math.min(endIndex, backdrops.length)}</span> of <span className="text-white font-bold">{backdrops.length}</span> backdrops
                          </span>
                          <span className="text-slate-600">|</span>
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <span className="text-slate-500">Per Page:</span>
                            <select
                              value={backdropsPerPage}
                              onChange={(e) => {
                                setBackdropsPerPage(Number(e.target.value));
                                setBackdropPage(1);
                              }}
                              className="bg-slate-900 border border-white/10 rounded px-1.5 py-0.5 text-slate-300 font-bold focus:outline-none focus:border-purple-500 cursor-pointer"
                            >
                              <option value={4}>4</option>
                              <option value={8}>8</option>
                              <option value={16}>16</option>
                              <option value={32}>32</option>
                            </select>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setBackdropPage(prev => Math.max(1, prev - 1));
                              mediaContainerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                            }}
                            disabled={backdropPage === 1}
                            className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-20 text-slate-400 hover:text-white transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          {getPageNumbers(backdropPage, totalPages).map((p, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setBackdropPage(p);
                                mediaContainerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                              }}
                              className={`w-6 h-6 rounded-lg text-[10px] font-bold cursor-pointer ${backdropPage === p ? 'bg-purple-600 text-white' : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white'}`}
                            >
                              {p}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              setBackdropPage(prev => Math.min(totalPages, prev + 1));
                              mediaContainerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                            }}
                            disabled={backdropPage === totalPages}
                            className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-20 text-slate-400 hover:text-white transition-colors cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 border border-dashed border-white/5 rounded-2xl text-slate-500 text-xs font-mono">
                    No backdrop files registered in the graphic memory logs.
                  </div>
                );
              })()}

              {activeMediaTab === 'posters' && (() => {
                const posters = detail.images?.posters || [];
                const totalPages = Math.ceil(posters.length / postersPerPage);
                const startIndex = (posterPage - 1) * postersPerPage;
                const endIndex = startIndex + postersPerPage;
                const paginated = posters.slice(startIndex, endIndex);

                return posters.length > 0 ? (
                  <div className="space-y-4">
                    <div 
                      ref={mediaContainerRef}
                      className="flex gap-4 overflow-x-auto pb-4 scroll-smooth snap-x scrollbar-thin scrollbar-track-slate-950/20 scrollbar-thumb-purple-600/20 hover:scrollbar-thumb-purple-600/50"
                    >
                      {paginated.map((img: any, i: number) => {
                        const path = img.file_path.startsWith('http') ? img.file_path : `https://image.tmdb.org/t/p/w500${img.file_path}`;
                        return (
                          <div 
                            key={i} 
                            onClick={() => setSelectedMediaUrl(path)}
                            className="w-[120px] sm:w-[180px] aspect-[2/3] flex-shrink-0 snap-start rounded-2xl overflow-hidden border border-white/5 bg-slate-950 relative group cursor-pointer"
                          >
                            <img 
                              src={path} 
                              alt="Graphic Poster Artwork" 
                              className="w-full h-full object-cover group-hover:scale-103 transition-all duration-500"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <span className="text-white text-[10px] font-black uppercase bg-purple-600/90 px-2 py-1 rounded-lg">
                                Enlarge
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Pagination Bar */}
                    {totalPages > 1 && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-3 bg-slate-950/40 rounded-2xl border border-white/5 text-xs font-mono">
                        <div className="flex items-center gap-3">
                          <span className="text-slate-400">
                            Showing <span className="text-white font-bold">{startIndex + 1}</span> to <span className="text-white font-bold">{Math.min(endIndex, posters.length)}</span> of <span className="text-white font-bold">{posters.length}</span> posters
                          </span>
                          <span className="text-slate-600">|</span>
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <span className="text-slate-500">Per Page:</span>
                            <select
                              value={postersPerPage}
                              onChange={(e) => {
                                setPostersPerPage(Number(e.target.value));
                                setPosterPage(1);
                              }}
                              className="bg-slate-900 border border-white/10 rounded px-1.5 py-0.5 text-slate-300 font-bold focus:outline-none focus:border-purple-500 cursor-pointer"
                            >
                              <option value={6}>6</option>
                              <option value={12}>12</option>
                              <option value={24}>24</option>
                              <option value={48}>48</option>
                            </select>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setPosterPage(prev => Math.max(1, prev - 1));
                              mediaContainerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                            }}
                            disabled={posterPage === 1}
                            className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-20 text-slate-400 hover:text-white transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          {getPageNumbers(posterPage, totalPages).map((p, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setPosterPage(p);
                                mediaContainerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                              }}
                              className={`w-6 h-6 rounded-lg text-[10px] font-bold cursor-pointer ${posterPage === p ? 'bg-purple-600 text-white' : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white'}`}
                            >
                              {p}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              setPosterPage(prev => Math.min(totalPages, prev + 1));
                              mediaContainerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                            }}
                            disabled={posterPage === totalPages}
                            className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-20 text-slate-400 hover:text-white transition-colors cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 border border-dashed border-white/5 rounded-2xl text-slate-500 text-xs font-mono">
                    No graphic poster art recorded inside this asset ledger.
                  </div>
                );
              })()}
            </div>
          </div>

          {/* TV Seasons Accordion selector */}
          {type === 'tv' && detail.seasons && detail.seasons.length > 0 && (
            <div className="space-y-6 pt-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
                <h3 className="font-bold text-xl font-display text-slate-200 flex items-center gap-2">
                  <Tv className="w-5.5 h-5.5 text-purple-400 animate-pulse" /> TV Seasons Matrix
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  {detail.seasons.map((s: any) => (
                    <button 
                      key={s.id}
                      onClick={() => {
                        setActiveSeason(s.season_number);
                        setExpandedEpisodes({});
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        activeSeason === s.season_number 
                          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/20' 
                          : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 border border-white/5'
                      }`}
                    >
                      Season {s.season_number}
                    </button>
                  ))}
                </div>
              </div>

              {/* Season Metadata Card */}
              {seasonData && (
                <div className="glass rounded-3xl p-6 border border-white/5 flex flex-col md:flex-row gap-6 bg-slate-950/20">
                  {seasonData.poster_path && (
                    <img 
                      src={`https://image.tmdb.org/t/p/w185${seasonData.poster_path}`} 
                      alt={seasonData.name} 
                      className="w-28 h-40 object-cover rounded-xl border border-white/5 self-center md:self-start shadow-md"
                      onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                    />
                  )}
                  <div className="space-y-2 flex-1 text-center md:text-left">
                    <h4 className="font-black text-lg text-white font-display">{seasonData.name}</h4>
                    <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-2xl">
                      {seasonData.overview || "No registered overview for this season in central records."}
                    </p>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      <span>Air Date: {seasonData.air_date || 'N/A'}</span>
                      <span>•</span>
                      <span>{seasonData.episodes?.length || 0} Episodes</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Season Loading spinner */}
              {seasonLoading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <div className="w-8 h-8 rounded-full border-2 border-purple-500/20 border-t-purple-500 animate-spin" />
                  <p className="text-xs text-slate-500 font-mono">Syncing Episode Subnetworks...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {seasonData?.episodes && seasonData.episodes.length > 0 ? (
                    seasonData.episodes.map((ep: any) => {
                      const isExpanded = !!expandedEpisodes[ep.id];
                      const epStill = ep.still_path 
                        ? `https://image.tmdb.org/t/p/w300${ep.still_path}` 
                        : (detail.backdrop_path 
                          ? (detail.backdrop_path.startsWith('http') ? detail.backdrop_path : `https://image.tmdb.org/t/p/w300${detail.backdrop_path}`)
                          : 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=300&q=80'
                        );

                      // Episode crew directors & writers
                      const directors = ep.crew?.filter((c: any) => c.job === 'Director') || [];
                      const writers = ep.crew?.filter((c: any) => c.job === 'Writer' || c.job === 'Screenplay') || [];

                      const toggleEpisodeExpanded = (episodeId: number) => {
                        setExpandedEpisodes(prev => ({
                          ...prev,
                          [episodeId]: !prev[episodeId]
                        }));
                      };

                      return (
                        <div 
                          key={ep.id}
                          className="rounded-2xl border border-white/5 bg-slate-900/30 overflow-hidden hover:border-purple-500/20 transition-all shadow-md"
                        >
                          {/* Main Row */}
                          <div className="p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center gap-5 justify-between">
                            <div className="flex flex-col sm:flex-row gap-4 items-start flex-1 w-full">
                              {/* Still path preview */}
                              <div className="w-full sm:w-40 aspect-video rounded-xl overflow-hidden relative border border-white/5 bg-slate-950 flex-none group">
                                <img src={epStill} alt={ep.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" referrerPolicy="no-referrer" />
                                <div className="absolute inset-0 bg-black/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button 
                                    onClick={() => handlePlayEpisode(activeSeason, ep.episode_number, ep.name)}
                                    className="p-2.5 bg-purple-600 rounded-full text-white shadow-lg shadow-purple-500/30 hover:scale-110 transition-transform"
                                  >
                                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Episode text content */}
                              <div className="space-y-1.5 flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="bg-purple-900/30 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider">
                                    Episode {ep.episode_number}
                                  </span>
                                  {ep.vote_average > 0 && (
                                    <span className="flex items-center gap-1 text-yellow-400 text-[10px] font-bold">
                                      <Star className="w-3 h-3 fill-current" /> {ep.vote_average.toFixed(1)}
                                    </span>
                                  )}
                                  {ep.air_date && (
                                    <span className="text-slate-500 text-[10px] font-medium font-mono">{ep.air_date}</span>
                                  )}
                                </div>
                                <h4 className="font-bold text-sm text-white truncate">{ep.name}</h4>
                                <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{ep.overview || "No description registered in records for this episode."}</p>
                              </div>
                            </div>

                            {/* Action panel */}
                            <div className="flex items-center gap-2.5 self-end md:self-center w-full md:w-auto justify-end border-t border-white/5 md:border-t-0 pt-3 md:pt-0">
                              <button 
                                onClick={() => handlePlayEpisode(activeSeason, ep.episode_number, ep.name)}
                                className="px-4 py-2 bg-purple-600/10 hover:bg-purple-600 text-purple-400 hover:text-white rounded-xl transition-all font-bold text-xs flex items-center gap-2 shadow-lg shadow-purple-500/5 cursor-pointer"
                              >
                                <Play className="w-3.5 h-3.5 fill-current ml-0.5" /> Watch
                              </button>
                              <button 
                                onClick={() => toggleEpisodeExpanded(ep.id)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer ${
                                  isExpanded 
                                    ? 'bg-purple-600 border-purple-500 text-white shadow-md' 
                                    : 'bg-slate-950/40 border-white/5 hover:border-white/10 text-slate-300'
                                }`}
                              >
                                {isExpanded ? (
                                  <>Close Details <ChevronUp className="w-3.5 h-3.5" /></>
                                ) : (
                                  <>Show Cast & Crew <ChevronDown className="w-3.5 h-3.5" /></>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Interactive Episode Cast and Characters drawer */}
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div 
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.25 }}
                                className="border-t border-white/5 bg-slate-950/30 overflow-hidden"
                              >
                                <div className="p-5 space-y-5">
                                  {/* Crew details */}
                                  {(directors.length > 0 || writers.length > 0) && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-b border-white/5 pb-4">
                                      {directors.length > 0 && (
                                        <div>
                                          <span className="text-slate-500 block font-bold text-[9px] uppercase tracking-wider">Directed By</span>
                                          <span className="text-slate-300 font-bold mt-1 block">
                                            {directors.map((d: any) => d.name).join(', ')}
                                          </span>
                                        </div>
                                      )}
                                      {writers.length > 0 && (
                                        <div>
                                          <span className="text-slate-500 block font-bold text-[9px] uppercase tracking-wider">Written By</span>
                                          <span className="text-slate-300 font-bold mt-1 block">
                                            {writers.map((w: any) => w.name).join(', ')}
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {/* Guest Cast and Regular Cast */}
                                  <div className="space-y-3">
                                    <span className="text-slate-500 block font-black text-[9px] uppercase tracking-wider">Episode Guest Stars & Cast</span>
                                    
                                    {ep.guest_stars && ep.guest_stars.length > 0 ? (
                                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                        {ep.guest_stars.map((actor: any) => {
                                          const actorAv = actor.profile_path 
                                            ? `https://image.tmdb.org/t/p/w185${actor.profile_path}`
                                            : 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80';
                                          return (
                                            <Link 
                                              key={actor.id}
                                              to={`/detail/person/${actor.id}`}
                                              className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-900/40 border border-white/5 hover:border-purple-500/20 hover:bg-slate-900/80 transition-all group"
                                            >
                                              <img 
                                                src={actorAv} 
                                                alt={actor.name} 
                                                className="w-10 h-10 rounded-full object-cover flex-none border border-white/10 group-hover:border-purple-500/30 transition-colors"
                                                referrerPolicy="no-referrer"
                                              />
                                              <div className="min-w-0 leading-tight">
                                                <h5 className="font-bold text-[11px] text-white truncate group-hover:text-purple-400 transition-colors">{actor.name}</h5>
                                                <p className="text-[9px] text-slate-500 truncate mt-0.5">{actor.character || 'Guest Star'}</p>
                                              </div>
                                            </Link>
                                          );
                                        })}
                                      </div>
                                    ) : (
                                      <div className="flex flex-col items-center py-4 border border-dashed border-white/5 rounded-2xl text-slate-500 text-[11px] gap-1">
                                        <User className="w-4 h-4 text-slate-600" />
                                        <span>No episode-specific guest stars logged in system.</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-10 bg-slate-900/10 border border-dashed border-white/5 rounded-2xl">
                      <p className="text-xs text-slate-500 font-medium">No episodes registered for this season.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Cast lists */}
          {detail.credits?.cast && detail.credits.cast.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-bold text-lg font-display text-slate-300">Featured Cast & Characters</h3>
              <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                {detail.credits.cast.slice(0, 10).map((actor: any) => {
                  const av = actor.profile_path 
                    ? `https://image.tmdb.org/t/p/w185${actor.profile_path}`
                    : 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80';
                  return (
                    <Link 
                      key={actor.id} 
                      to={`/detail/person/${actor.id}`}
                      className="flex-none w-24 text-center space-y-2 group"
                    >
                      <img src={av} alt={actor.name} className="w-16 h-16 rounded-full object-cover border-2 border-purple-500/10 group-hover:border-purple-400 transition-colors mx-auto shadow" />
                      <h4 className="text-[11px] font-bold text-white truncate px-1 group-hover:text-purple-400 transition-colors">{actor.name}</h4>
                      <p className="text-[9px] text-slate-500 truncate px-1">{actor.character}</p>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}          {/* COMMUNITY RATINGS & REVIEWS SECTION */}
          <div className="space-y-6 pt-6 border-t border-white/5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="font-bold text-lg font-display text-slate-200 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-purple-400" /> Critique & Reviews ({reviews.length + (detail?.tmdb_reviews?.results?.length || 0)})
              </h3>
              
              {/* Optional switch/tabs for Local vs TMDB Reviews */}
              <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-white/5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => setReviewSource('all')}
                  className={`px-3 py-1.5 rounded-lg font-bold uppercase transition-all ${reviewSource === 'all' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  All ({reviews.length + (detail?.tmdb_reviews?.results?.length || 0)})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewSource('community')}
                  className={`px-3 py-1.5 rounded-lg font-bold uppercase transition-all ${reviewSource === 'community' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Community ({reviews.length})
                </button>
                {detail?.tmdb_reviews?.results?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setReviewSource('tmdb')}
                    className={`px-3 py-1.5 rounded-lg font-bold uppercase transition-all ${reviewSource === 'tmdb' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    TMDB Critics ({detail.tmdb_reviews.results.length})
                  </button>
                )}
              </div>
            </div>

            {/* Create review box (Requires profile/login, but viewing reviews does NOT!) */}
            {activeProfile ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4 p-5 glass rounded-2xl border border-white/5 bg-slate-950/20">
                <div className="flex items-center gap-3">
                  <img src={activeProfile.avatar} alt={activeProfile.name} className="w-8 h-8 rounded-full object-cover" />
                  <div>
                    <h4 className="font-bold text-xs text-white">{activeProfile.name}</h4>
                    <p className="text-[9px] text-slate-500">Posting review to local CineVerse community</p>
                  </div>

                  {/* Rating Selector inside form */}
                  <div className="ml-auto flex items-center gap-1 bg-slate-950/40 p-1 rounded-xl">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((starVal) => (
                      <button 
                        key={starVal}
                        type="button"
                        onClick={() => setUserRating(starVal)}
                        className="text-slate-500 hover:text-yellow-400 transition-colors"
                      >
                        <Star className={`w-3.5 h-3.5 ${userRating >= starVal ? 'text-yellow-400 fill-current' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <textarea 
                  placeholder="Share your cinematic thoughts on Hans Zimmer's score, the screenwriting, direction, cinematography, and overall emotional pacing..." 
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-950 border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-purple-500 text-white"
                />

                <div className="flex justify-end">
                  <button 
                    type="submit"
                    disabled={!reviewText.trim()}
                    className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-bold text-xs transition-colors cursor-pointer"
                  >
                    Publish Review
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-5 border border-dashed border-white/10 rounded-2xl bg-white/5 text-center text-slate-400 text-xs">
                Please <Link to="/login" className="text-purple-400 font-bold underline">sign in</Link> and select a profile to write reviews.
              </div>
            )}

            {/* Reviews list representation */}
            <div className="space-y-4">
              {(() => {
                const tmdbRaw = detail?.tmdb_reviews?.results || [];
                const mappedTmdb = tmdbRaw.map((r: any) => ({
                  id: r.id,
                  isTmdb: true,
                  author: r.author,
                  rating: r.author_details?.rating || 8,
                  content: r.content,
                  createdAt: r.created_at || new Date().toISOString()
                }));

                const reviewsList = (() => {
                  if (reviewSource === 'community') return reviews;
                  if (reviewSource === 'tmdb') return mappedTmdb;
                  return [...reviews, ...mappedTmdb];
                })();

                if (reviewsList.length === 0) {
                  return (
                    <div className="text-center py-12 border border-dashed border-white/5 rounded-2xl text-slate-500 text-xs font-mono">
                      No registered reviews found inside this sector log directory.
                    </div>
                  );
                }

                return reviewsList.map((rev) => {
                  if (rev.isTmdb) {
                    return (
                      <div key={rev.id} className="p-5 glass rounded-2xl border border-white/5 space-y-3 text-xs bg-indigo-950/5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-purple-900/40 flex items-center justify-center font-black text-xs text-purple-300 border border-purple-500/20 font-mono">
                            {rev.author ? rev.author.substring(0, 2).toUpperCase() : 'CR'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-xs text-white">{rev.author}</h4>
                              <span className="text-[8px] uppercase tracking-widest font-mono font-black text-purple-400 bg-purple-900/30 px-1.5 py-0.5 rounded border border-purple-500/25">TMDB Critic</span>
                            </div>
                            <span className="text-[9px] text-slate-500">{new Date(rev.createdAt).toLocaleDateString()}</span>
                          </div>

                          {/* Display score */}
                          <div className="ml-auto flex items-center gap-1 text-yellow-400 bg-slate-950/50 px-2 py-1 rounded-lg">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span className="font-bold text-[10px]">{rev.rating}/10</span>
                          </div>
                        </div>

                        <p className="text-slate-300 leading-relaxed font-sans whitespace-pre-line line-clamp-5 hover:line-clamp-none transition-all duration-300 cursor-pointer" title="Click to expand full review text">
                          {rev.content}
                        </p>
                      </div>
                    );
                  }

                  const hasLiked = rev.likedBy?.includes(activeProfile?.id || '');
                  return (
                    <div key={rev.id} className="p-5 glass rounded-2xl border border-white/5 space-y-4 text-xs">
                      <div className="flex items-center gap-3">
                        <img src={rev.avatar} alt={rev.profileName} className="w-8 h-8 rounded-full object-cover" />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-xs text-white">{rev.profileName}</h4>
                            <span className="text-[8px] uppercase tracking-widest font-mono font-black text-emerald-400 bg-emerald-950/30 px-1.5 py-0.5 rounded border border-emerald-500/25">Community</span>
                          </div>
                          <span className="text-[9px] text-slate-500">{new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>

                        {/* Display score */}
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
                          <div className="flex items-center gap-1 text-yellow-400 bg-slate-950/50 px-2 py-1 rounded-lg">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span className="font-bold text-[10px]">{rev.rating}/10</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-slate-300 leading-relaxed font-sans">{rev.text}</p>

                      {/* Like button and comment list */}
                      <div className="flex items-center gap-4 text-[10px] text-slate-400 font-bold">
                        <button 
                          onClick={() => handleLikeReview(rev.id)}
                          className={`flex items-center gap-1.5 transition-colors cursor-pointer ${hasLiked ? 'text-purple-400' : 'hover:text-white'}`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" /> Upvote ({rev.likes})
                        </button>
                        <span>•</span>
                        <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> Comments ({rev.comments?.length || 0})</span>
                      </div>

                      {/* Inside comment displays */}
                      {rev.comments && rev.comments.length > 0 && (
                        <div className="space-y-2.5 pl-4 border-l-2 border-purple-500/10 mt-3 pt-2">
                          {rev.comments.map((comm: any) => (
                            <div key={comm.id} className="flex gap-2 items-start text-[11px]">
                              <img src={comm.avatar} alt={comm.profileName} className="w-5.5 h-5.5 rounded-full object-cover mt-0.5" />
                              <div className="bg-slate-950/40 p-2.5 rounded-xl flex-1 border border-white/5">
                                <span className="font-bold text-slate-200 block text-[10px]">{comm.profileName}</span>
                                <p className="text-slate-300 mt-1">{comm.text}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Inside comment submit forms */}
                      {activeProfile && (
                        <form onSubmit={(e) => handleCommentSubmit(e, rev.id)} className="flex items-center gap-2 mt-2">
                          <input 
                            type="text" 
                            placeholder="Write a comment..." 
                            value={commentInputs[rev.id] || ''}
                            onChange={(e) => handleCommentChange(rev.id, e.target.value)}
                            className="flex-1 bg-slate-950/60 border border-white/5 rounded-xl py-1.5 px-3 text-[11px] focus:outline-none focus:border-purple-500 text-white"
                          />
                          <button type="submit" className="px-3.5 py-1.5 bg-purple-600 rounded-lg font-bold text-[10px] text-white">Reply</button>
                        </form>
                      )}
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* 3. SIMILAR RECOMMENDATIONS */}
      {detail.recommendations?.results?.length > 0 && (
        <div className="mt-12">
          <MediaRow 
            title="Sectors of Similar Recommendations" 
            items={detail.recommendations.results} 
            mediaType={(type as string) === 'person' ? 'movie' : (type as 'movie' | 'tv')}
            badgeIcon={<Award className="w-5 h-5 text-purple-400" />}
          />
        </div>
      )}

      {/* Lightbox modal overlay for HD images */}
      {selectedMediaUrl && (
        <div 
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setSelectedMediaUrl(null)}
        >
          <div className="relative max-w-5xl max-h-[90vh] rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
            <img 
              src={selectedMediaUrl} 
              alt="HD Cinematic Asset" 
              className="max-w-full max-h-[85vh] object-contain"
              referrerPolicy="no-referrer"
            />
            <button 
              onClick={() => setSelectedMediaUrl(null)}
              className="absolute top-4 right-4 p-3 bg-purple-600 hover:bg-purple-500 text-white rounded-full shadow-lg transition-transform hover:scale-105"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
