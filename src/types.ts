export interface Movie {
  id: number;
  title: string;
  original_title?: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  vote_count: number;
  release_date: string;
  runtime?: number;
  genres?: Genre[];
  budget?: number;
  revenue?: number;
  status?: string;
  tagline?: string;
  original_language?: string;
  popularity?: number;
  production_companies?: ProductionCompany[];
  production_countries?: ProductionCountry[];
  spoken_languages?: SpokenLanguage[];
  video?: boolean;
}

export interface TVShow {
  id: number;
  name: string;
  original_name?: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  vote_count: number;
  first_air_date: string;
  episode_run_time?: number[];
  genres?: Genre[];
  status?: string;
  tagline?: string;
  number_of_seasons?: number;
  number_of_episodes?: number;
  seasons?: Season[];
  original_language?: string;
  popularity?: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface ProductionCompany {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

export interface ProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface SpokenLanguage {
  english_name: string;
  iso_639_1: string;
  name: string;
}

export interface Season {
  id: number;
  air_date: string;
  episode_count: number;
  name: string;
  overview: string;
  poster_path: string;
  season_number: number;
  episodes?: Episode[];
}

export interface Episode {
  id: number;
  air_date: string;
  episode_number: number;
  name: string;
  overview: string;
  still_path: string | null;
  vote_average: number;
  vote_count: number;
  season_number: number;
  guest_stars?: CastMember[];
  crew?: CrewMember[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  known_for_department?: string;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface Actor {
  id: number;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  profile_path: string | null;
  known_for_department: string;
  also_known_as?: string[];
  imdb_id?: string;
  homepage?: string | null;
  combined_credits?: {
    cast: Array<{
      id: number;
      title?: string;
      name?: string;
      media_type: 'movie' | 'tv';
      character: string;
      poster_path: string | null;
      release_date?: string;
      first_air_date?: string;
      vote_average: number;
    }>;
  };
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface CustomList {
  id: string;
  name: string;
  description: string;
  items: Array<{ id: number; mediaType: 'movie' | 'tv' }>;
  isPublic: boolean;
  createdBy: string; // profileId
  createdAt: string;
}

export interface Profile {
  id: string;
  name: string;
  avatar: string;
  favorites: Array<{ id: number; mediaType: 'movie' | 'tv'; title: string; poster: string; rating: number }>;
  watchlist: Array<{ id: number; mediaType: 'movie' | 'tv'; title: string; poster: string; rating: number }>;
  history: Array<{ id: number; mediaType: 'movie' | 'tv'; title: string; poster: string; progress: number; updatedAt: string; duration?: number; lastEpisode?: string }>;
  ratings: Record<string, number>; // "movie:123" -> 8
  reviews: string[]; // reviewIds
  achievements: string[]; // achievementIds
}

export interface User {
  email: string;
  username: string;
  profiles: Profile[];
  activeProfileId: string;
}

export interface Review {
  id: string;
  mediaId: number;
  mediaType: 'movie' | 'tv';
  mediaTitle: string;
  mediaPoster: string;
  profileId: string;
  profileName: string;
  avatar: string;
  rating: number;
  text: string;
  likes: number; // count
  likedBy: string[]; // profileIds
  comments: ReviewComment[];
  createdAt: string;
}

export interface ReviewComment {
  id: string;
  profileId: string;
  profileName: string;
  avatar: string;
  text: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  suggestedMovies?: Array<{ id: number; mediaType: 'movie' | 'tv'; title: string; poster: string; overview: string }>;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'release' | 'reminder' | 'trending';
  createdAt: string;
  read: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
}
