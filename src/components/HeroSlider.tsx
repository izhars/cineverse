import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Movie } from '../types';
import { Play, Info, Volume2, VolumeX, Star, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeroSliderProps {
  movies: Movie[];
}

export default function HeroSlider({ movies }: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    if (movies.length === 0) return;
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % movies.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [movies]);

  if (movies.length === 0) {
    return (
      <div className="h-[75vh] w-full bg-slate-950 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full border-t-2 border-purple-500 animate-spin" />
          <p className="text-slate-400 font-display text-sm">Initializing Cinematic Canvas...</p>
        </div>
      </div>
    );
  }

  const movie = movies[index];
  const rating = movie.vote_average ? Number(movie.vote_average.toFixed(1)) : 8.1;
  const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : '2024';

  const backdrop = movie.backdrop_path 
    ? (movie.backdrop_path.startsWith('http') ? movie.backdrop_path : `https://image.tmdb.org/t/p/original${movie.backdrop_path}`)
    : 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80';

  return (
    <div className="relative h-[85vh] w-full overflow-hidden bg-slate-950">
      <AnimatePresence mode="wait">
        {/* Slid backdrop images */}
        <motion.div 
          key={movie.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          <img 
            src={backdrop} 
            alt={movie.title} 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top opacity-75"
          />
          {/* Multi-layered cinematic shadows */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#03000a] via-[#03000a]/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#03000a] via-[#03000a]/20 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Hero Movie Content */}
      <div className="absolute inset-0 flex flex-col justify-end px-6 md:px-16 pb-16 md:pb-24 max-w-4xl z-10">
        <motion.div 
          key={`content-${movie.id}`}
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="space-y-4"
        >
          {/* Badges / Meta */}
          <div className="flex items-center gap-3">
            <span className="bg-purple-600/30 text-purple-400 border border-purple-500/30 px-3 py-1 rounded-full text-xs font-black tracking-wider uppercase">
              Now Streaming
            </span>
            <div className="flex items-center gap-1.5 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-semibold text-yellow-400">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>{rating} Rating</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-300">
              <Calendar className="w-3.5 h-3.5" />
              <span>{releaseYear}</span>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight font-display text-white drop-shadow-lg">
            {movie.title}
          </h1>

          {/* Tagline / Overview */}
          {movie.tagline && (
            <p className="italic text-purple-300/80 text-sm md:text-base font-semibold">
              "{movie.tagline}"
            </p>
          )}
          <p className="text-slate-300 text-sm md:text-base leading-relaxed line-clamp-3 md:line-clamp-4 max-w-2xl drop-shadow">
            {movie.overview}
          </p>

          {/* Call to Actions */}
          <div className="flex items-center gap-4 pt-4">
            <Link 
              to={`/detail/movie/${movie.id}`}
              className="px-6 md:px-8 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm flex items-center gap-2.5 shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 transition-all scale-95 hover:scale-100"
            >
              <Play className="w-4 h-4 fill-current" /> Watch Trailer
            </Link>
            <Link 
              to={`/detail/movie/${movie.id}`}
              className="px-6 md:px-8 py-3.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 backdrop-blur-md border border-white/10 text-white font-bold text-sm flex items-center gap-2.5 transition-all scale-95 hover:scale-100"
            >
              <Info className="w-4 h-4" /> More Details
            </Link>

            {/* Mute Controller */}
            <button 
              onClick={() => setMuted(!muted)}
              className="p-3.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 backdrop-blur-md border border-white/10 text-slate-300 hover:text-white transition-colors ml-auto md:ml-4"
              title={muted ? "Unmute Ambient Sound" : "Mute Sound"}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 animate-bounce" />}
            </button>
          </div>
        </motion.div>
      </div>

      {/* Navigation Indicators */}
      <div className="absolute right-6 md:right-12 bottom-12 flex flex-col gap-2.5 z-20">
        {movies.map((_, i) => (
          <button 
            key={i}
            onClick={() => setIndex(i)}
            className={`h-2 rounded-full transition-all duration-300 ${i === index ? 'w-8 bg-purple-500' : 'w-2 bg-slate-600/50 hover:bg-slate-500'}`}
          />
        ))}
      </div>
    </div>
  );
}
