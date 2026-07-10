import React, { useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  Tv, 
  Search, 
  Bell, 
  User as UserIcon, 
  Sparkles, 
  LogOut, 
  Sliders, 
  Compass, 
  Users, 
  BarChart2, 
  Settings, 
  ChevronDown,
  Check,
  Flame,
  Play,
  Calendar,
  Star,
  Menu,
  X,
  Film
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const movieDropdownItems = [
  { name: 'Popular', filter: 'popular', icon: Flame, color: 'text-amber-400' },
  { name: 'Now Playing', filter: 'now_playing', icon: Play, color: 'text-sky-400' },
  { name: 'Upcoming', filter: 'upcoming', icon: Calendar, color: 'text-emerald-400' },
  { name: 'Top Rated', filter: 'top_rated', icon: Star, color: 'text-yellow-400' },
];

const tvDropdownItems = [
  { name: 'Popular', filter: 'popular', icon: Flame, color: 'text-amber-400' },
  { name: 'Airing Today', filter: 'airing_today', icon: Play, color: 'text-sky-400' },
  { name: 'On TV', filter: 'on_tv', icon: Calendar, color: 'text-emerald-400' },
  { name: 'Top Rated', filter: 'top_rated', icon: Star, color: 'text-yellow-400' },
];

export default function Navbar() {
  const { user, activeProfile, logout, changeProfile, notifications, markNotificationRead } = useApp();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  
  // Hover and collapse states
  const [moviesHovered, setMoviesHovered] = useState(false);
  const [tvHovered, setTvHovered] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileMoviesExpanded, setMobileMoviesExpanded] = useState(false);
  const [mobileTvExpanded, setMobileTvExpanded] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-20 glass-nav flex items-center justify-between px-6 md:px-12">
      {/* Brand Logo */}
      <Link to="/" className="flex items-center gap-3 group">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-violet-500 to-indigo-500 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
          <Tv className="w-5 h-5 text-white" />
        </div>
        <span className="text-2xl font-black font-display bg-gradient-to-r from-white via-slate-100 to-purple-400 bg-clip-text text-transparent tracking-tight">
          CINE<span className="text-purple-500">VERSE</span>
        </span>
      </Link>

      {/* Desktop Navigation Links */}
      <div className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-300">
        <Link 
          to="/" 
          className={`hover:text-purple-400 transition-colors ${location.pathname === '/' ? 'text-purple-400 font-bold' : ''}`}
        >
          Home
        </Link>

        {/* Movies Nav Item with Dropdown */}
        <div 
          className="relative py-2"
          onMouseEnter={() => setMoviesHovered(true)}
          onMouseLeave={() => setMoviesHovered(false)}
        >
          <button 
            className={`hover:text-purple-400 transition-colors flex items-center gap-1.5 focus:outline-none ${location.pathname.startsWith('/discover') && searchParams.get('type') === 'movie' ? 'text-purple-400 font-bold' : ''}`}
          >
            Movies <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${moviesHovered ? 'rotate-180' : ''}`} />
          </button>
          
          <AnimatePresence>
            {moviesHovered && (
              <motion.div 
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 15, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute left-0 mt-2 w-52 glass-premium rounded-2xl p-2 shadow-2xl border border-white/5 z-50"
              >
                {movieDropdownItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.filter}
                      to={`/discover?type=movie&filter=${item.filter}`}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-all text-xs font-semibold"
                    >
                      <Icon className={`w-4 h-4 ${item.color}`} />
                      {item.name}
                    </Link>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* TV Shows Nav Item with Dropdown */}
        <div 
          className="relative py-2"
          onMouseEnter={() => setTvHovered(true)}
          onMouseLeave={() => setTvHovered(false)}
        >
          <button 
            className={`hover:text-purple-400 transition-colors flex items-center gap-1.5 focus:outline-none ${location.pathname.startsWith('/discover') && searchParams.get('type') === 'tv' ? 'text-purple-400 font-bold' : ''}`}
          >
            TV Shows <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${tvHovered ? 'rotate-180' : ''}`} />
          </button>
          
          <AnimatePresence>
            {tvHovered && (
              <motion.div 
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 15, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute left-0 mt-2 w-52 glass-premium rounded-2xl p-2 shadow-2xl border border-white/5 z-50"
              >
                {tvDropdownItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.filter}
                      to={`/discover?type=tv&filter=${item.filter}`}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-all text-xs font-semibold"
                    >
                      <Icon className={`w-4 h-4 ${item.color}`} />
                      {item.name}
                    </Link>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <Link 
          to="/discover" 
          className={`hover:text-purple-400 transition-colors flex items-center gap-1.5 ${location.pathname.startsWith('/discover') && !searchParams.get('filter') ? 'text-purple-400 font-bold' : ''}`}
        >
          <Compass className="w-4 h-4" /> Discover
        </Link>
        <Link 
          to="/ai-match" 
          className={`hover:text-purple-400 transition-colors flex items-center gap-1.5 ${location.pathname === '/ai-match' ? 'text-purple-400 font-bold' : ''}`}
        >
          <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" /> Taste Matcher
        </Link>
        <Link 
          to="/community" 
          className={`hover:text-purple-400 transition-colors flex items-center gap-1.5 ${location.pathname.startsWith('/community') ? 'text-purple-400 font-bold' : ''}`}
        >
          <Users className="w-4 h-4" /> Community
        </Link>
        <Link 
          to="/dashboard" 
          className={`hover:text-purple-400 transition-colors flex items-center gap-1.5 ${location.pathname === '/dashboard' ? 'text-purple-400 font-bold' : ''}`}
        >
          <Sliders className="w-4 h-4" /> Dashboard
        </Link>
        {user?.email === 'admin@cineverse.com' && (
          <Link 
            to="/admin" 
            className={`hover:text-purple-400 transition-colors flex items-center gap-1.5 ${location.pathname === '/admin' ? 'text-purple-400 font-bold' : ''}`}
          >
            <BarChart2 className="w-4 h-4 text-red-400" /> Admin
          </Link>
        )}
      </div>

      {/* Action Controls & Hamburger */}
      <div className="flex items-center gap-4 md:gap-6">
        {/* Search Trigger */}
        <div className="relative">
          <AnimatePresence>
            {searchOpen ? (
              <motion.form 
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 220, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                onSubmit={handleSearchSubmit}
                className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center"
              >
                <input 
                  type="text" 
                  placeholder="Titles, actors, genres..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900/90 border border-purple-500/50 rounded-full py-1.5 pl-4 pr-10 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 text-white"
                  autoFocus
                />
                <button type="submit" className="absolute right-3 text-slate-400 hover:text-white">
                  <Search className="w-4 h-4" />
                </button>
              </motion.form>
            ) : (
              <button 
                onClick={() => setSearchOpen(true)}
                className="p-2.5 rounded-full hover:bg-white/5 text-slate-300 hover:text-white transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>
            )}
          </AnimatePresence>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button 
            onClick={() => {
              setNotifOpen(!notifOpen);
              setProfileOpen(false);
            }}
            className="p-2.5 rounded-full hover:bg-white/5 text-slate-300 hover:text-white transition-colors relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-[#03000a] animate-ping" />
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                className="absolute right-0 mt-4 w-80 glass-premium rounded-2xl p-4 shadow-2xl z-50 max-h-96 overflow-y-auto"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/5">
                  <h4 className="font-bold font-display text-sm">Alerts & Releases</h4>
                  <span className="text-xs text-purple-400 font-medium">{unreadCount} New</span>
                </div>
                <div className="space-y-3 mt-3">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">No new notifications.</p>
                  ) : (
                    notifications.map(notif => (
                      <div 
                        key={notif.id} 
                        onClick={() => markNotificationRead(notif.id)}
                        className={`p-2.5 rounded-xl transition-colors cursor-pointer hover:bg-white/5 ${notif.read ? 'opacity-60' : 'bg-purple-500/10'}`}
                      >
                        <h5 className="font-semibold text-xs text-white">{notif.title}</h5>
                        <p className="text-slate-300 text-[11px] mt-1 leading-relaxed">{notif.message}</p>
                        <span className="text-[9px] text-slate-500 mt-2 block">
                          {new Date(notif.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Profiles Selector */}
        {user ? (
          <div className="relative">
            <button 
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 group focus:outline-none"
            >
              <img 
                src={activeProfile?.avatar} 
                alt={activeProfile?.name} 
                className="w-9 h-9 rounded-full object-cover border-2 border-purple-500/50 group-hover:border-purple-400 transition-colors"
              />
              <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="absolute right-0 mt-4 w-56 glass-premium rounded-2xl p-4 shadow-2xl z-50"
                >
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Switch Profile</p>
                  <div className="space-y-2 mt-2 py-2 border-b border-white/5">
                    {user.profiles.map(p => (
                      <button 
                        key={p.id}
                        onClick={() => {
                          changeProfile(p.id);
                          setProfileOpen(false);
                        }}
                        className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-white/5 transition-all text-left text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <img src={p.avatar} alt={p.name} className="w-7 h-7 rounded-full object-cover" />
                          <span className="font-medium text-slate-200">{p.name}</span>
                        </div>
                        {p.id === activeProfile?.id && (
                          <Check className="w-3.5 h-3.5 text-purple-400" />
                        )}
                      </button>
                    ))}
                    <Link 
                      to="/login"
                      onClick={() => setProfileOpen(false)}
                      className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-white/5 transition-all text-left text-xs text-purple-400"
                    >
                      <Settings className="w-4 h-4" /> Manage Profiles
                    </Link>
                  </div>
                  <button 
                    onClick={() => {
                      logout();
                      setProfileOpen(false);
                      navigate('/login');
                    }}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors mt-2 text-xs font-semibold text-left"
                  >
                    <LogOut className="w-4 h-4" /> Log Out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <Link 
            to="/login" 
            className="px-5 py-2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-md transition-all scale-95 hover:scale-100"
          >
            Sign In
          </Link>
        )}

        {/* Mobile Hamburger menu */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2.5 rounded-full hover:bg-white/5 text-slate-300 hover:text-white transition-colors z-50"
        >
          {mobileMenuOpen ? <X className="w-6 h-6 text-purple-400" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-80 max-w-full bg-[#03000a]/98 border-l border-white/5 p-6 shadow-2xl z-40 flex flex-col justify-between pt-28"
          >
            <div className="space-y-6 overflow-y-auto pr-2 no-scrollbar">
              <Link 
                to="/" 
                onClick={() => setMobileMenuOpen(false)}
                className={`block text-lg font-bold hover:text-purple-400 transition-colors ${location.pathname === '/' ? 'text-purple-400 font-extrabold' : 'text-slate-300'}`}
              >
                Home
              </Link>
              
              {/* Movies Collapsible for Mobile */}
              <div className="space-y-2">
                <button
                  onClick={() => setMobileMoviesExpanded(!mobileMoviesExpanded)}
                  className="w-full flex items-center justify-between text-lg font-bold text-slate-300 hover:text-purple-400 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Film className="w-5 h-5 text-purple-400" /> Movies
                  </span>
                  <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${mobileMoviesExpanded ? 'rotate-180 text-purple-400' : 'text-slate-500'}`} />
                </button>
                <AnimatePresence>
                  {mobileMoviesExpanded && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="pl-7 space-y-3 overflow-hidden border-l border-white/5 ml-2 mt-1"
                    >
                      {movieDropdownItems.map(item => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.filter}
                            to={`/discover?type=movie&filter=${item.filter}`}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3.5 py-1.5 text-sm font-semibold text-slate-400 hover:text-white transition-colors"
                          >
                            <Icon className={`w-4 h-4 ${item.color}`} />
                            {item.name}
                          </Link>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* TV Shows Collapsible for Mobile */}
              <div className="space-y-2">
                <button
                  onClick={() => setMobileTvExpanded(!mobileTvExpanded)}
                  className="w-full flex items-center justify-between text-lg font-bold text-slate-300 hover:text-purple-400 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Tv className="w-5 h-5 text-purple-400" /> TV Shows
                  </span>
                  <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${mobileTvExpanded ? 'rotate-180 text-purple-400' : 'text-slate-500'}`} />
                </button>
                <AnimatePresence>
                  {mobileTvExpanded && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="pl-7 space-y-3 overflow-hidden border-l border-white/5 ml-2 mt-1"
                    >
                      {tvDropdownItems.map(item => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.filter}
                            to={`/discover?type=tv&filter=${item.filter}`}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3.5 py-1.5 text-sm font-semibold text-slate-400 hover:text-white transition-colors"
                          >
                            <Icon className={`w-4 h-4 ${item.color}`} />
                            {item.name}
                          </Link>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link 
                to="/discover" 
                onClick={() => setMobileMenuOpen(false)}
                className={`block text-lg font-bold hover:text-purple-400 transition-colors ${location.pathname.startsWith('/discover') && !searchParams.get('filter') ? 'text-purple-400 font-extrabold' : 'text-slate-300'}`}
              >
                <span className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-indigo-400" /> Discover Portals
                </span>
              </Link>

              <Link 
                to="/ai-match" 
                onClick={() => setMobileMenuOpen(false)}
                className={`block text-lg font-bold hover:text-purple-400 transition-colors ${location.pathname === '/ai-match' ? 'text-purple-400 font-extrabold' : 'text-slate-300'}`}
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" /> Taste Matcher
                </span>
              </Link>

              <Link 
                to="/community" 
                onClick={() => setMobileMenuOpen(false)}
                className={`block text-lg font-bold hover:text-purple-400 transition-colors ${location.pathname.startsWith('/community') ? 'text-purple-400 font-extrabold' : 'text-slate-300'}`}
              >
                <span className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-violet-400" /> Community
                </span>
              </Link>

              <Link 
                to="/dashboard" 
                onClick={() => setMobileMenuOpen(false)}
                className={`block text-lg font-bold hover:text-purple-400 transition-colors ${location.pathname === '/dashboard' ? 'text-purple-400 font-extrabold' : 'text-slate-300'}`}
              >
                <span className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-emerald-400" /> Dashboard
                </span>
              </Link>
            </div>

            <div className="pt-6 border-t border-white/5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img 
                    src={activeProfile?.avatar} 
                    alt={activeProfile?.name} 
                    className="w-10 h-10 rounded-full border-2 border-purple-500"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-white">{activeProfile?.name}</h4>
                    <p className="text-xs text-slate-500">{user?.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                    navigate('/login');
                  }}
                  className="p-2.5 bg-red-950/40 hover:bg-red-900/50 text-red-400 hover:text-red-300 rounded-xl border border-red-500/20 transition-all cursor-pointer"
                  title="Log Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
