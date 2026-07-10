import React from 'react';
import { Link } from 'react-router-dom';
import { Movie, TVShow } from '../types';
import { useApp } from '../context/AppContext';
import { Bookmark, Star, Heart, Play } from 'lucide-react';
import { motion } from 'motion/react';

interface MovieCardProps {
  item: Movie | TVShow | any;
  mediaType?: 'movie' | 'tv';
  key?: React.Key;
}

export default function MovieCard({ item, mediaType }: MovieCardProps) {
  const { activeProfile, toggleFavorite, toggleWatchlist } = useApp();

  const isMovie = mediaType === 'movie' || 'title' in item;
  const actualMediaType = isMovie ? 'movie' : 'tv';
  const id = item.id;
  const title = isMovie ? (item as Movie).title : (item as TVShow).name;
  const rating = item.vote_average ? Number(item.vote_average.toFixed(1)) : 7.5;
  const date = isMovie ? (item as Movie).release_date : (item as TVShow).first_air_date;
  const releaseYear = date ? new Date(date).getFullYear() : '2024';

  const poster = item.poster_path 
    ? (item.poster_path.startsWith('http') ? item.poster_path : `https://image.tmdb.org/t/p/w500${item.poster_path}`)
    : 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=500&q=80';

  const isFavorited = activeProfile?.favorites?.some(f => f.id === id && f.mediaType === actualMediaType) || false;
  const isWatchlisted = activeProfile?.watchlist?.some(w => w.id === id && w.mediaType === actualMediaType) || false;

  // Generate a realistic cinematic Match Score
  const matchScore = Math.floor(75 + (id % 24));

  const handleWatchlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist({ id, mediaType: actualMediaType, title, poster, rating });
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite({ id, mediaType: actualMediaType, title, poster, rating });
  };

  return (
    <motion.div 
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="relative flex-none w-44 md:w-52 h-64 md:h-76 rounded-2xl overflow-hidden glass group shadow-lg cursor-pointer"
    >
      <Link to={`/detail/${actualMediaType}/${id}`}>
        {/* Poster Image */}
        <img 
          src={poster} 
          alt={title} 
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Highlight Gradient Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050114] via-[#050114]/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-4">
          <span className="text-[10px] font-black tracking-wider text-purple-400 mb-1">
            {matchScore}% MATCH
          </span>
          <h4 className="font-bold font-display text-sm md:text-base text-white truncate leading-tight">
            {title}
          </h4>
          <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-300">
            <span>{releaseYear}</span>
            <span className="w-1 h-1 bg-slate-500 rounded-full" />
            <span className="capitalize">{actualMediaType}</span>
          </div>

          {/* Quick interactive controls */}
          <div className="flex items-center gap-2 mt-3.5">
            <button 
              onClick={handleWatchlistClick}
              className={`p-2 rounded-xl transition-all ${isWatchlisted ? 'bg-purple-600 text-white' : 'bg-white/10 hover:bg-white/20 text-slate-200'}`}
              title="Add to Watchlist"
            >
              <Bookmark className="w-3.5 h-3.5 fill-current" />
            </button>
            <button 
              onClick={handleFavoriteClick}
              className={`p-2 rounded-xl transition-all ${isFavorited ? 'bg-red-600 text-white' : 'bg-white/10 hover:bg-white/20 text-slate-200'}`}
              title="Add to Favorites"
            >
              <Heart className="w-3.5 h-3.5 fill-current" />
            </button>
            <div className="ml-auto p-2 bg-purple-500 rounded-xl text-white shadow-lg">
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            </div>
          </div>
        </div>

        {/* Rating Badge on Top-Right */}
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-slate-950/80 backdrop-blur-md px-2 py-1 rounded-lg text-[10px] font-bold text-yellow-400 shadow-md">
          <Star className="w-3 h-3 fill-current" />
          <span>{rating}</span>
        </div>
      </Link>
    </motion.div>
  );
}
