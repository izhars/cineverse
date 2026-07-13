import { Movie, TVShow, Actor, Profile, User, Review, Notification, CustomList, ChatMessage } from '../types';

// Front-end fetch helper pointing to our Express server
export const api = {
  // Auth
  async register(payload: any): Promise<{ success: boolean; user?: User; error?: string }> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async login(payload: any): Promise<{ success: boolean; user?: User; error?: string }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async guestLogin(): Promise<{ success: boolean; user?: User }> {
    const res = await fetch('/api/auth/guest', { method: 'POST' });
    return res.json();
  },

  // Profiles
  async createProfile(payload: { email: string; name: string; avatar: string }): Promise<{ success: boolean; profiles: Profile[] }> {
    const res = await fetch('/api/user/profiles/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async selectProfile(payload: { email: string; profileId: string }): Promise<{ success: boolean; activeProfileId: string }> {
    const res = await fetch('/api/user/profiles/select', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  // Favorites & Watchlist & History
  async toggleFavorite(payload: { email: string; profileId: string; item: any }): Promise<{ success: boolean; favorites: any[]; achievements: string[] }> {
    const res = await fetch('/api/user/favorites/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async toggleWatchlist(payload: { email: string; profileId: string; item: any }): Promise<{ success: boolean; watchlist: any[] }> {
    const res = await fetch('/api/user/watchlist/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async updateHistory(payload: { email: string; profileId: string; item: any }): Promise<{ success: boolean; history: any[]; achievements: string[] }> {
    const res = await fetch('/api/user/history/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async saveRating(payload: { email: string; profileId: string; mediaId: number; mediaType: 'movie' | 'tv'; rating: number }): Promise<{ success: boolean; ratings: Record<string, number> }> {
    const res = await fetch('/api/user/rating', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  // Custom Lists
  async getCustomLists(): Promise<CustomList[]> {
    const res = await fetch('/api/user/lists');
    return res.json();
  },

  async createCustomList(payload: { name: string; description: string; items: any[]; isPublic: boolean; createdBy: string }): Promise<{ success: boolean; customList: CustomList }> {
    const res = await fetch('/api/user/lists/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  // Community Reviews
  async getReviews(): Promise<Review[]> {
    const res = await fetch('/api/community/reviews');
    return res.json();
  },

  async createReview(payload: any): Promise<{ success: boolean; review: Review }> {
    const res = await fetch('/api/community/reviews/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async likeReview(payload: { reviewId: string; profileId: string }): Promise<{ success: boolean; likes: number; likedBy: string[] }> {
    const res = await fetch('/api/community/reviews/like', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async commentReview(payload: { reviewId: string; profileId: string; profileName: string; avatar: string; text: string }): Promise<{ success: boolean; comment: any; comments: any[] }> {
    const res = await fetch('/api/community/reviews/comment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async deleteCommunityReview(payload: { reviewId: string; profileId: string }): Promise<{ success: boolean; error?: string }> {
    const res = await fetch('/api/community/reviews/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  // Notifications
  async getNotifications(): Promise<Notification[]> {
    const res = await fetch('/api/user/notifications');
    return res.json();
  },

  async markNotificationRead(notificationId: string): Promise<{ success: boolean }> {
    const res = await fetch('/api/user/notifications/mark-read', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notificationId }),
    });
    return res.json();
  },

  // System Stats & Admin
  async getSystemStats(): Promise<any> {
    const res = await fetch('/api/system/stats');
    return res.json();
  },

  async getAdminData(): Promise<any> {
    const res = await fetch('/api/system/admin');
    return res.json();
  },

  async deleteReview(reviewId: string): Promise<{ success: boolean }> {
    const res = await fetch('/api/system/admin/moderate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_review', reviewId }),
    });
    return res.json();
  },

  async moderateContent(payload: { action: string; reviewId?: string }): Promise<{ success: boolean }> {
    const res = await fetch('/api/system/admin/moderate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  // AI RECOMMENDATIONS & CHAT
  async sendChatMessage(message: string, history: Array<{ role: 'user' | 'model'; text: string }>): Promise<{ text: string; suggestedMovies?: any[] }> {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history }),
    });
    return res.json();
  },

  async matchTastes(profiles: string[]): Promise<{ compatibilityScore: number; compatibilityReport: string; suggestedMovies: any[] }> {
    const res = await fetch('/api/ai/match-tastes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profiles }),
    });
    return res.json();
  },

  async getMoodRecommendations(mood: string, genre: string, type: string): Promise<{ recommendations: any[] }> {
    const res = await fetch('/api/ai/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mood, genre, type }),
    });
    return res.json();
  },

  async matchWhatToWatch(answers: any): Promise<any> {
    const res = await fetch('/api/ai/what-to-watch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers }),
    });
    return res.json();
  },

  // TMDB PROXIES
  async getTrending(type: 'all' | 'movie' | 'tv' = 'all', time: 'day' | 'week' = 'week', page?: number): Promise<any> {
    const res = await fetch(`/api/tmdb/trending?type=${type}&time=${time}${page ? `&page=${page}` : ''}`);
    return res.json();
  },

  async getPopularMovies(page?: number): Promise<any> {
    const res = await fetch(`/api/tmdb/movie/popular${page ? `?page=${page}` : ''}`);
    return res.json();
  },

  async getPopularTVShows(page?: number): Promise<any> {
    const res = await fetch(`/api/tmdb/tv/popular${page ? `?page=${page}` : ''}`);
    return res.json();
  },

  async getNowPlayingMovies(page?: number): Promise<any> {
    const res = await fetch(`/api/tmdb/movie/now_playing${page ? `?page=${page}` : ''}`);
    return res.json();
  },

  async getUpcomingMovies(page?: number): Promise<any> {
    const res = await fetch(`/api/tmdb/movie/upcoming${page ? `?page=${page}` : ''}`);
    return res.json();
  },

  async getTopRatedMovies(page?: number): Promise<any> {
    const res = await fetch(`/api/tmdb/movie/top_rated${page ? `?page=${page}` : ''}`);
    return res.json();
  },

  async getAiringTodayTVShows(page?: number): Promise<any> {
    const res = await fetch(`/api/tmdb/tv/airing_today${page ? `?page=${page}` : ''}`);
    return res.json();
  },

  async getOnTheAirTVShows(page?: number): Promise<any> {
    const res = await fetch(`/api/tmdb/tv/on_the_air${page ? `?page=${page}` : ''}`);
    return res.json();
  },

  async getTopRatedTVShows(page?: number): Promise<any> {
    const res = await fetch(`/api/tmdb/tv/top_rated${page ? `?page=${page}` : ''}`);
    return res.json();
  },

  async getLatestTrailers(): Promise<{ results: any[] }> {
    const res = await fetch('/api/tmdb/latest-trailers');
    return res.json();
  },

  async searchMulti(query: string, page?: number, includeAdult?: boolean): Promise<any> {
    const adultParam = includeAdult !== undefined ? `&include_adult=${includeAdult}` : '';
    const res = await fetch(`/api/tmdb/search?query=${encodeURIComponent(query)}${page ? `&page=${page}` : ''}${adultParam}`);
    return res.json();
  },

  async getDetails(type: 'movie' | 'tv' | 'person', id: number): Promise<any> {
    const res = await fetch(`/api/tmdb/detail/${type}/${id}`);
    return res.json();
  },

  async getSeasonDetails(tvId: number, seasonNumber: number): Promise<any> {
    const res = await fetch(`/api/tmdb/tv/${tvId}/season/${seasonNumber}`);
    return res.json();
  },

  async getActorCredits(id: number): Promise<{ cast: any[] }> {
    const res = await fetch(`/api/tmdb/person/${id}/combined_credits`);
    return res.json();
  },

  async getCollectionDetails(id: number): Promise<any> {
    const res = await fetch(`/api/tmdb/collection/${id}`);
    return res.json();
  },

  async getCollectionImages(id: number): Promise<any> {
    const res = await fetch(`/api/tmdb/collection/${id}/images`);
    return res.json();
  },

  async getCollectionTranslations(id: number): Promise<any> {
    const res = await fetch(`/api/tmdb/collection/${id}/translations`);
    return res.json();
  },

  async getCompanyDetails(id: number): Promise<any> {
    const res = await fetch(`/api/tmdb/company/${id}`);
    return res.json();
  },

  async getCompanyAlternativeNames(id: number): Promise<any> {
    const res = await fetch(`/api/tmdb/company/${id}/alternative_names`);
    return res.json();
  },

  async getCompanyImages(id: number): Promise<any> {
    const res = await fetch(`/api/tmdb/company/${id}/images`);
    return res.json();
  },

  async discoverMedia(filters: { genre?: string; provider?: string; sort?: string; year?: string; type?: 'movie' | 'tv'; company?: string; monetization?: string; region?: string; page?: number }): Promise<any> {
    const params = new URLSearchParams();
    if (filters.genre) params.append('genre', filters.genre);
    if (filters.provider) params.append('provider', filters.provider);
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.year) params.append('year', filters.year);
    if (filters.type) params.append('type', filters.type);
    if (filters.company) params.append('company', filters.company);
    if (filters.monetization) params.append('monetization', filters.monetization);
    if (filters.region) params.append('region', filters.region);
    if (filters.page) params.append('page', filters.page.toString());
    const res = await fetch(`/api/tmdb/discover?${params.toString()}`);
    return res.json();
  },

  // TMDB Authentication and session tools
  async getTmdbRequestToken(): Promise<{ success: boolean; request_token?: string; error?: string }> {
    const res = await fetch('/api/tmdb/auth/request_token');
    return res.json();
  },

  async createTmdbSession(requestToken: string): Promise<{ success: boolean; session_id?: string; error?: string }> {
    const res = await fetch('/api/tmdb/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ request_token: requestToken }),
    });
    return res.json();
  },

  async getTmdbAccount(sessionId: string): Promise<{ success: boolean; account?: any; error?: string }> {
    const res = await fetch(`/api/tmdb/auth/account?session_id=${encodeURIComponent(sessionId)}`);
    return res.json();
  },

  async toggleTmdbFavorite(payload: { session_id: string; account_id: number; media_type: 'movie' | 'tv'; media_id: number; favorite: boolean }): Promise<{ success: boolean; results?: any; error?: string }> {
    const res = await fetch('/api/tmdb/account/favorite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async toggleTmdbWatchlist(payload: { session_id: string; account_id: number; media_type: 'movie' | 'tv'; media_id: number; watchlist: boolean }): Promise<{ success: boolean; results?: any; error?: string }> {
    const res = await fetch('/api/tmdb/account/watchlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async rateTmdbMedia(payload: { session_id: string; media_type: 'movie' | 'tv'; media_id: number; value: number }): Promise<{ success: boolean; results?: any; error?: string }> {
    const res = await fetch('/api/tmdb/media/rate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async getTmdbWatchlist(sessionId: string, accountId: number): Promise<{ success: boolean; results?: any[]; error?: string }> {
    const res = await fetch(`/api/tmdb/account/watchlist?session_id=${encodeURIComponent(sessionId)}&account_id=${accountId}`);
    return res.json();
  },

  async getTmdbRatings(sessionId: string, accountId: number): Promise<{ success: boolean; results?: any[]; error?: string }> {
    const res = await fetch(`/api/tmdb/account/ratings?session_id=${encodeURIComponent(sessionId)}&account_id=${accountId}`);
    return res.json();
  }
};
