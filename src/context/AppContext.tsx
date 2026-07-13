import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Profile, Notification } from '../types';
import { api } from '../utils/api';

interface AppContextType {
  user: User | null;
  activeProfile: Profile | null;
  loading: boolean;
  notifications: Notification[];
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, username: string, password: string) => Promise<boolean>;
  guestLogin: () => Promise<void>;
  logout: () => void;
  changeProfile: (profileId: string) => Promise<void>;
  createNewProfile: (name: string, avatar: string) => Promise<void>;
  toggleFavorite: (item: { id: number; mediaType: 'movie' | 'tv'; title: string; poster: string; rating: number }) => Promise<void>;
  toggleWatchlist: (item: { id: number; mediaType: 'movie' | 'tv'; title: string; poster: string; rating: number }) => Promise<void>;
  updateHistoryProgress: (item: { id: number; mediaType: 'movie' | 'tv'; title: string; poster: string; progress: number; duration?: number; lastEpisode?: string }) => Promise<void>;
  addNotification: (title: string, message: string, type: 'info' | 'release' | 'reminder' | 'trending') => void;
  markNotificationRead: (id: string) => Promise<void>;

  // TMDB Authentication and Interactions
  tmdbSessionId: string | null;
  tmdbAccount: any | null;
  requestTmdbToken: () => Promise<string | null>;
  authenticateTmdbSession: (requestToken: string) => Promise<boolean>;
  authenticateTmdbMockSession: () => Promise<boolean>;
  logoutTmdb: () => void;
  toggleTmdbFavoriteAction: (mediaType: 'movie' | 'tv', mediaId: number, favorite: boolean) => Promise<boolean>;
  toggleTmdbWatchlistAction: (mediaType: 'movie' | 'tv', mediaId: number, watchlist: boolean) => Promise<boolean>;
  rateTmdbMediaAction: (mediaType: 'movie' | 'tv', mediaId: number, value: number) => Promise<boolean>;
  deleteReviewAction: (reviewId: string) => Promise<boolean>;
  displayAdultContent: boolean;
  setDisplayAdultContent: (val: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [activeProfile, setActiveProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // TMDB Session state
  const [tmdbSessionId, setTmdbSessionId] = useState<string | null>(null);
  const [tmdbAccount, setTmdbAccount] = useState<any | null>(null);

  // Adult Content Setting State (persisted in localStorage)
  const [displayAdultContent, setDisplayAdultContentState] = useState<boolean>(() => {
    return localStorage.getItem('cineverse_display_adult') === 'true';
  });

  const setDisplayAdultContent = (val: boolean) => {
    setDisplayAdultContentState(val);
    localStorage.setItem('cineverse_display_adult', val ? 'true' : 'false');
  };

  // Load user and TMDB session from localStorage on init
  useEffect(() => {
    const saved = localStorage.getItem('cineverse_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUser(parsed);
        const profile = parsed.profiles.find((p: any) => p.id === parsed.activeProfileId) || parsed.profiles[0];
        setActiveProfile(profile);
      } catch (e) {
        localStorage.removeItem('cineverse_user');
      }
    }

    const savedSession = localStorage.getItem('tmdb_session_id');
    const savedAccount = localStorage.getItem('tmdb_account');
    if (savedSession) {
      setTmdbSessionId(savedSession);
    }
    if (savedAccount) {
      try {
        setTmdbAccount(JSON.parse(savedAccount));
      } catch (e) {
        localStorage.removeItem('tmdb_account');
      }
    }

    setLoading(false);
  }, []);

  // Fetch notifications for the logged in session
  useEffect(() => {
    if (user) {
      api.getNotifications().then(data => {
        setNotifications(data);
      });
    }
  }, [user]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const login = async (email: string, password: string) => {
    try {
      const res = await api.login({ email, password });
      if (res.success && res.user) {
        setUser(res.user);
        const profile = res.user.profiles.find(p => p.id === res.user?.activeProfileId) || res.user.profiles[0];
        setActiveProfile(profile);
        localStorage.setItem('cineverse_user', JSON.stringify(res.user));
        showToast(`Welcome back, ${res.user.username}!`, 'success');
        return true;
      } else {
        showToast(res.error || 'Login failed', 'error');
        return false;
      }
    } catch (e) {
      showToast('Login server error', 'error');
      return false;
    }
  };

  const signup = async (email: string, username: string, password: string) => {
    try {
      const res = await api.register({ email, username, password });
      if (res.success && res.user) {
        setUser(res.user);
        const profile = res.user.profiles[0];
        setActiveProfile(profile);
        localStorage.setItem('cineverse_user', JSON.stringify(res.user));
        showToast(`Account created successfully! Welcome, ${username}!`, 'success');
        return true;
      } else {
        showToast(res.error || 'Signup failed', 'error');
        return false;
      }
    } catch (e) {
      showToast('Registration server error', 'error');
      return false;
    }
  };

  const guestLogin = async () => {
    try {
      const res = await api.guestLogin();
      if (res.success && res.user) {
        setUser(res.user);
        const profile = res.user.profiles.find(p => p.id === res.user?.activeProfileId) || res.user.profiles[0];
        setActiveProfile(profile);
        localStorage.setItem('cineverse_user', JSON.stringify(res.user));
        showToast('Logged in as Guest Cinephile!', 'info');
      }
    } catch (e) {
      showToast('Guest login failed', 'error');
    }
  };

  const logout = () => {
    setUser(null);
    setActiveProfile(null);
    localStorage.removeItem('cineverse_user');
    localStorage.removeItem('tmdb_session_id');
    localStorage.removeItem('tmdb_account');
    setTmdbSessionId(null);
    setTmdbAccount(null);
    showToast('Logged out of CineVerse and TMDB.', 'info');
  };

  const changeProfile = async (profileId: string) => {
    if (!user) return;
    try {
      const res = await api.selectProfile({ email: user.email, profileId });
      if (res.success) {
        const updatedUser = { ...user, activeProfileId: profileId };
        setUser(updatedUser);
        const profile = user.profiles.find(p => p.id === profileId) || user.profiles[0];
        setActiveProfile(profile);
        localStorage.setItem('cineverse_user', JSON.stringify(updatedUser));
        showToast(`Switched to profile: ${profile.name}`, 'info');
      }
    } catch (e) {
      showToast('Profile switch failed', 'error');
    }
  };

  const createNewProfile = async (name: string, avatar: string) => {
    if (!user) return;
    try {
      const res = await api.createProfile({ email: user.email, name, avatar });
      if (res.success) {
        const updatedUser = { ...user, profiles: res.profiles };
        setUser(updatedUser);
        localStorage.setItem('cineverse_user', JSON.stringify(updatedUser));
        showToast(`Created profile: ${name}!`, 'success');
      }
    } catch (e) {
      showToast('Failed to create profile', 'error');
    }
  };

  const toggleFavorite = async (item: { id: number; mediaType: 'movie' | 'tv'; title: string; poster: string; rating: number }) => {
    if (!user || !activeProfile) {
      showToast('Please login to save favorites!', 'error');
      return;
    }
    try {
      const res = await api.toggleFavorite({ email: user.email, profileId: activeProfile.id, item });
      if (res.success) {
        const isAdded = res.favorites.some(f => f.id === item.id);
        const updatedProfile = { ...activeProfile, favorites: res.favorites, achievements: res.achievements };
        setActiveProfile(updatedProfile);

        // Update main user object profiles list
        const updatedProfiles = user.profiles.map(p => p.id === activeProfile.id ? updatedProfile : p);
        const updatedUser = { ...user, profiles: updatedProfiles };
        setUser(updatedUser);
        localStorage.setItem('cineverse_user', JSON.stringify(updatedUser));

        showToast(isAdded ? `Added ${item.title} to Favorites!` : `Removed ${item.title} from Favorites.`, 'info');
      }
    } catch (e) {
      showToast('Failed to update favorites', 'error');
    }
  };

  const toggleWatchlist = async (item: { id: number; mediaType: 'movie' | 'tv'; title: string; poster: string; rating: number }) => {
    if (!user || !activeProfile) {
      showToast('Please login to manage watchlist!', 'error');
      return;
    }
    try {
      const res = await api.toggleWatchlist({ email: user.email, profileId: activeProfile.id, item });
      if (res.success) {
        const isAdded = res.watchlist.some(w => w.id === item.id);
        const updatedProfile = { ...activeProfile, watchlist: res.watchlist };
        setActiveProfile(updatedProfile);

        const updatedProfiles = user.profiles.map(p => p.id === activeProfile.id ? updatedProfile : p);
        const updatedUser = { ...user, profiles: updatedProfiles };
        setUser(updatedUser);
        localStorage.setItem('cineverse_user', JSON.stringify(updatedUser));

        showToast(isAdded ? `Added ${item.title} to Watchlist!` : `Removed ${item.title} from Watchlist.`, 'info');
      }
    } catch (e) {
      showToast('Failed to update watchlist', 'error');
    }
  };

  const updateHistoryProgress = async (item: { id: number; mediaType: 'movie' | 'tv'; title: string; poster: string; progress: number; duration?: number; lastEpisode?: string }) => {
    if (!user || !activeProfile) return;
    try {
      const res = await api.updateHistory({ email: user.email, profileId: activeProfile.id, item });
      if (res.success) {
        const updatedProfile = { ...activeProfile, history: res.history, achievements: res.achievements };
        setActiveProfile(updatedProfile);

        const updatedProfiles = user.profiles.map(p => p.id === activeProfile.id ? updatedProfile : p);
        const updatedUser = { ...user, profiles: updatedProfiles };
        setUser(updatedUser);
        localStorage.setItem('cineverse_user', JSON.stringify(updatedUser));
      }
    } catch (e) {}
  };

  const addNotification = (title: string, message: string, type: 'info' | 'release' | 'reminder' | 'trending') => {
    const newNotif: Notification = {
      id: 'notif_' + Date.now(),
      title,
      message,
      type,
      createdAt: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markNotificationRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (e) {}
  };

  // TMDB Integrations
  const requestTmdbToken = async () => {
    try {
      const res = await api.getTmdbRequestToken();
      if (res.success && res.request_token) {
        return res.request_token;
      } else {
        showToast(res.error || 'Failed to request TMDB request token', 'error');
        return null;
      }
    } catch (e) {
      showToast('TMDB Server communication failed', 'error');
      return null;
    }
  };

  const authenticateTmdbSession = async (requestToken: string) => {
    try {
      const res = await api.createTmdbSession(requestToken);
      if (res.success && res.session_id) {
        localStorage.setItem('tmdb_session_id', res.session_id);
        setTmdbSessionId(res.session_id);

        const accRes = await api.getTmdbAccount(res.session_id);
        if (accRes.success && accRes.account) {
          localStorage.setItem('tmdb_account', JSON.stringify(accRes.account));
          setTmdbAccount(accRes.account);
          showToast(`Successfully logged in with TMDB account: ${accRes.account.username}!`, 'success');
          return true;
        }
      }
      showToast('Failed to establish TMDB session. Token may have expired or not yet authorized.', 'error');
      return false;
    } catch (e) {
      showToast('Error finalizing TMDB Authentication', 'error');
      return false;
    }
  };

  const authenticateTmdbMockSession = async () => {
    try {
      const sessionId = 'mock_session_id_abcdef';
      localStorage.setItem('tmdb_session_id', sessionId);
      setTmdbSessionId(sessionId);

      const accRes = await api.getTmdbAccount(sessionId);
      if (accRes.success && accRes.account) {
        localStorage.setItem('tmdb_account', JSON.stringify(accRes.account));
        setTmdbAccount(accRes.account);
        showToast('Successfully linked TMDB Simulated Sandbox Session!', 'success');
        return true;
      }
      return false;
    } catch (e) {
      showToast('Error setting up TMDB Simulated session', 'error');
      return false;
    }
  };

  const logoutTmdb = () => {
    localStorage.removeItem('tmdb_session_id');
    localStorage.removeItem('tmdb_account');
    setTmdbSessionId(null);
    setTmdbAccount(null);
    showToast('Logged out of TMDB.', 'info');
  };

  const toggleTmdbFavoriteAction = async (mediaType: 'movie' | 'tv', mediaId: number, favorite: boolean) => {
    if (!tmdbSessionId || !tmdbAccount) {
      showToast('Please connect TMDB first!', 'error');
      return false;
    }
    try {
      const res = await api.toggleTmdbFavorite({
        session_id: tmdbSessionId,
        account_id: tmdbAccount.id,
        media_type: mediaType,
        media_id: mediaId,
        favorite
      });
      if (res.success) {
        showToast(favorite ? 'Added to your TMDB Favorites!' : 'Removed from TMDB Favorites.', 'success');
        return true;
      } else {
        showToast(res.error || 'Failed to update TMDB Favorites', 'error');
        return false;
      }
    } catch (e) {
      showToast('TMDB Server error while updating Favorites', 'error');
      return false;
    }
  };

  const toggleTmdbWatchlistAction = async (mediaType: 'movie' | 'tv', mediaId: number, watchlist: boolean) => {
    if (!tmdbSessionId || !tmdbAccount) {
      showToast('Please connect TMDB first!', 'error');
      return false;
    }
    try {
      const res = await api.toggleTmdbWatchlist({
        session_id: tmdbSessionId,
        account_id: tmdbAccount.id,
        media_type: mediaType,
        media_id: mediaId,
        watchlist
      });
      if (res.success) {
        showToast(watchlist ? 'Added to your TMDB Watchlist!' : 'Removed from TMDB Watchlist.', 'success');
        return true;
      } else {
        showToast(res.error || 'Failed to update TMDB Watchlist', 'error');
        return false;
      }
    } catch (e) {
      showToast('TMDB Server error while updating Watchlist', 'error');
      return false;
    }
  };

  const rateTmdbMediaAction = async (mediaType: 'movie' | 'tv', mediaId: number, value: number) => {
    if (!tmdbSessionId) {
      showToast('Please connect TMDB first!', 'error');
      return false;
    }
    try {
      const res = await api.rateTmdbMedia({
        session_id: tmdbSessionId,
        media_type: mediaType,
        media_id: mediaId,
        value
      });
      if (res.success) {
        showToast(`Rated ${value}/10 on TMDB!`, 'success');
        return true;
      } else {
        showToast(res.error || 'Failed to submit rating to TMDB', 'error');
        return false;
      }
    } catch (e) {
      showToast('TMDB Server error while submitting rating', 'error');
      return false;
    }
  };

  const deleteReviewAction = async (reviewId: string) => {
    if (!activeProfile) {
      showToast('Please login to delete your critique review.', 'error');
      return false;
    }
    try {
      const res = await api.deleteCommunityReview({ reviewId, profileId: activeProfile.id });
      if (res.success) {
        const updatedProfile = {
          ...activeProfile,
          reviews: (activeProfile.reviews || []).filter(id => id !== reviewId)
        };
        setActiveProfile(updatedProfile);

        if (user) {
          const updatedProfiles = user.profiles.map(p => p.id === activeProfile.id ? updatedProfile : p);
          const updatedUser = { ...user, profiles: updatedProfiles };
          setUser(updatedUser);
          localStorage.setItem('cineverse_user', JSON.stringify(updatedUser));
        }
        showToast('Your critique was deleted successfully.', 'success');
        return true;
      } else {
        showToast(res.error || 'Failed to delete review.', 'error');
        return false;
      }
    } catch (e) {
      showToast('Error communicating with backend to delete review.', 'error');
      return false;
    }
  };

  return (
    <AppContext.Provider value={{
      user,
      activeProfile,
      loading,
      notifications,
      toast,
      showToast,
      login,
      signup,
      guestLogin,
      logout,
      changeProfile,
      createNewProfile,
      toggleFavorite,
      toggleWatchlist,
      updateHistoryProgress,
      addNotification,
      markNotificationRead,
      tmdbSessionId,
      tmdbAccount,
      requestTmdbToken,
      authenticateTmdbSession,
      authenticateTmdbMockSession,
      logoutTmdb,
      toggleTmdbFavoriteAction,
      toggleTmdbWatchlistAction,
      rateTmdbMediaAction,
      deleteReviewAction,
      displayAdultContent,
      setDisplayAdultContent
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
