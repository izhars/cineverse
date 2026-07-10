import React, { useRef } from 'react';
import MovieCard from './MovieCard';
import { Movie, TVShow } from '../types';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';

interface MediaRowProps {
  title: string;
  items: Array<Movie | TVShow>;
  loading?: boolean;
  mediaType?: 'movie' | 'tv';
  badgeIcon?: React.ReactNode;
}

export default function MediaRow({ title, items, loading, mediaType, badgeIcon }: MediaRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  const handleScroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth * 0.75 : clientWidth * 0.75;
      rowRef.current.scrollTo({
        left: scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="space-y-4 px-6 md:px-12 relative group/row py-2">
      {/* Row Header */}
      <div className="flex items-center gap-2">
        {badgeIcon ? badgeIcon : <Flame className="w-5 h-5 text-purple-500" />}
        <h2 className="text-xl md:text-2xl font-black font-display text-white tracking-tight">
          {title}
        </h2>
        {items.length > 0 && (
          <span className="text-xs text-slate-500 font-mono mt-1 ml-2">
            ({items.length} titles)
          </span>
        )}
      </div>

      {/* Row Carousel Area */}
      <div className="relative">
        {/* Left Arrow Trigger */}
        <button 
          onClick={() => handleScroll('left')}
          className="absolute -left-4 md:-left-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-950/80 hover:bg-purple-600/90 text-white backdrop-blur-md opacity-0 group-hover/row:opacity-100 transition-all duration-300 hover:scale-105 shadow-xl shadow-purple-500/10 border border-white/5"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Carousel container */}
        <div 
          ref={rowRef}
          className="flex items-center gap-5 overflow-x-auto no-scrollbar scroll-smooth py-3 px-1.5"
        >
          {loading ? (
            // Render Skeleton loaders
            Array.from({ length: 6 }).map((_, i) => (
              <div 
                key={i} 
                className="flex-none w-44 md:w-52 h-64 md:h-76 rounded-2xl animate-shimmer bg-slate-800/40 border border-white/5"
              />
            ))
          ) : items.length === 0 ? (
            <div className="w-full h-40 flex items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/5">
              <p className="text-sm text-slate-400 font-display">No media files available in this category.</p>
            </div>
          ) : (
            items.map((item) => (
              <MovieCard 
                key={item.id} 
                item={item} 
                mediaType={mediaType || ('title' in item ? 'movie' : 'tv')} 
              />
            ))
          )}
        </div>

        {/* Right Arrow Trigger */}
        <button 
          onClick={() => handleScroll('right')}
          className="absolute -right-4 md:-right-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-950/80 hover:bg-purple-600/90 text-white backdrop-blur-md opacity-0 group-hover/row:opacity-100 transition-all duration-300 hover:scale-105 shadow-xl shadow-purple-500/10 border border-white/5"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
