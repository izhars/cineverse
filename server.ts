import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK safely
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Lowdb-style JSON file store
const DB_FILE = path.join(process.cwd(), "db.json");

// Helper to read database
function getDb() {
  if (!fs.existsSync(DB_FILE)) {
    // Initial seeded database
    const initialDb = {
      users: [
        {
          email: "guest@cineverse.com",
          username: "Guest Cinephile",
          password: "password123",
          profiles: [
            {
              id: "p1",
              name: "Cinematic Shariq",
              avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
              favorites: [
                { id: 157336, mediaType: "movie", title: "Interstellar", poster: "https://image.tmdb.org/t/p/w500/gEU2Qv61fdVge10v7f27uJuWzZ3.jpg", rating: 9.5 },
                { id: 1396, mediaType: "tv", title: "Breaking Bad", poster: "https://image.tmdb.org/t/p/w500/ztGo4S8YatbZu96g7v799X090Bj.jpg", rating: 9.8 }
              ],
              watchlist: [
                { id: 693134, mediaType: "movie", title: "Dune: Part Two", poster: "https://image.tmdb.org/t/p/w500/czemb6fR6161R6R6m090Bj.jpg", rating: 8.5 }
              ],
              history: [
                { id: 872585, mediaType: "movie", title: "Oppenheimer", poster: "https://image.tmdb.org/t/p/w500/8Gxv8gS68196R6m090Bj.jpg", progress: 85, updatedAt: new Date().toISOString() }
              ],
              ratings: { "movie:157336": 10, "tv:1396": 10 },
              reviews: ["r1"],
              achievements: ["ach1"]
            }
          ],
          activeProfileId: "p1"
        }
      ],
      reviews: [
        {
          id: "r1",
          mediaId: 157336,
          mediaType: "movie",
          mediaTitle: "Interstellar",
          mediaPoster: "https://image.tmdb.org/t/p/w500/gEU2Qv61fdVge10v7f27uJuWzZ3.jpg",
          profileId: "p1",
          profileName: "Cinematic Shariq",
          avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
          rating: 10,
          text: "An absolute masterpiece of modern cinema. Nolan's direction, Hans Zimmer's incredible, organ-heavy score, and Matthew McConaughey's career-best performance create an emotionally devastating, visually stunning sci-fi epic. The tesseract scene still gives me chills.",
          likes: 24,
          likedBy: [],
          comments: [],
          createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
        }
      ],
      customLists: [
        {
          id: "list1",
          name: "Mind Benders",
          description: "Movies that will melt your brain and leave you thinking for days.",
          items: [
            { id: 157336, mediaType: "movie" },
            { id: 27205, mediaType: "movie" }
          ],
          isPublic: true,
          createdBy: "p1",
          createdAt: new Date().toISOString()
        }
      ],
      notifications: [
        {
          id: "n1",
          title: "Upcoming Release",
          message: "Dune: Part Two is now playing in theaters! Add it to your watchlist to track streaming release details.",
          type: "release",
          createdAt: new Date().toISOString(),
          read: false
        }
      ],
      reports: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
    return initialDb;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

function writeDb(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// ---------------------------------------------------------
// MOVIE & SHOW DATA FALLBACKS (If TMDB Key is absent)
// ---------------------------------------------------------
// Beautiful realistic fallback lists matching TMDB structures
const fallbackMovies = [
  {
    id: 157336,
    title: "Interstellar",
    original_title: "Interstellar",
    overview: "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.",
    poster_path: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=500&q=80", // beautiful fallback spacer
    backdrop_path: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    vote_average: 8.4,
    vote_count: 34212,
    release_date: "2014-11-05",
    runtime: 169,
    tagline: "Mankind was born on Earth. It was never meant to die here.",
    budget: 165000000,
    revenue: 731000000,
    status: "Released",
    original_language: "en",
    popularity: 145.4,
    genres: [{ id: 12, name: "Adventure" }, { id: 18, name: "Drama" }, { id: 878, name: "Science Fiction" }]
  },
  {
    id: 872585,
    title: "Oppenheimer",
    original_title: "Oppenheimer",
    overview: "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II, showing his scientific brilliance, political controversy, and psychological conflicts.",
    poster_path: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=500&q=80",
    backdrop_path: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1200&q=80",
    vote_average: 8.1,
    vote_count: 8432,
    release_date: "2023-07-19",
    runtime: 180,
    tagline: "The world forever changes.",
    budget: 100000000,
    revenue: 957000000,
    status: "Released",
    original_language: "en",
    popularity: 210.5,
    genres: [{ id: 18, name: "Drama" }, { id: 36, name: "History" }]
  },
  {
    id: 693134,
    title: "Dune: Part Two",
    original_title: "Dune: Part Two",
    overview: "Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a path of revenge against the conspirators who destroyed his family.",
    poster_path: "https://images.unsplash.com/photo-1547483238-2cbf88bf2443?auto=format&fit=crop&w=500&q=80",
    backdrop_path: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80",
    vote_average: 8.3,
    vote_count: 5312,
    release_date: "2024-02-27",
    runtime: 166,
    tagline: "Long live the fighters.",
    budget: 190000000,
    revenue: 712000000,
    status: "Released",
    original_language: "en",
    popularity: 340.2,
    genres: [{ id: 878, name: "Science Fiction" }, { id: 12, name: "Adventure" }]
  },
  {
    id: 27205,
    title: "Inception",
    original_title: "Inception",
    overview: "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets, is offered a chance to regain his old life as payment for a task considered to be impossible: \"inception\".",
    poster_path: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=80",
    backdrop_path: "https://images.unsplash.com/photo-1492446845049-9c50cc313f00?auto=format&fit=crop&w=1200&q=80",
    vote_average: 8.4,
    vote_count: 35000,
    release_date: "2010-07-15",
    runtime: 148,
    tagline: "Your mind is the scene of the crime.",
    budget: 160000000,
    revenue: 836800000,
    status: "Released",
    original_language: "en",
    popularity: 98.4,
    genres: [{ id: 28, name: "Action" }, { id: 878, name: "Science Fiction" }, { id: 12, name: "Adventure" }]
  },
  {
    id: 155,
    title: "The Dark Knight",
    original_title: "The Dark Knight",
    overview: "Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets.",
    poster_path: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=500&q=80",
    backdrop_path: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80",
    vote_average: 8.5,
    vote_count: 31000,
    release_date: "2008-07-16",
    runtime: 152,
    tagline: "Why So Serious?",
    budget: 185000000,
    revenue: 1004558444,
    status: "Released",
    original_language: "en",
    popularity: 110.1,
    genres: [{ id: 18, name: "Drama" }, { id: 28, name: "Action" }, { id: 80, name: "Crime" }]
  },
  {
    id: 324857,
    title: "Spider-Man: Into the Spider-Verse",
    original_title: "Spider-Man: Into the Spider-Verse",
    overview: "Miles Morales becomes the Spider-Man of his universe, and must join with five spider-powered individuals from other dimensions to stop a threat for all realities.",
    poster_path: "https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=500&q=80",
    backdrop_path: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80",
    vote_average: 8.4,
    vote_count: 14200,
    release_date: "2018-12-06",
    runtime: 117,
    tagline: "More than one wears the mask.",
    budget: 90000000,
    revenue: 375541354,
    status: "Released",
    original_language: "en",
    popularity: 185.3,
    genres: [{ id: 16, name: "Animation" }, { id: 28, name: "Action" }, { id: 12, name: "Adventure" }, { id: 878, name: "Science Fiction" }]
  },
  {
    id: 129,
    title: "Spirited Away",
    original_title: "千と千尋の神隠し",
    overview: "A young girl, Chihiro, becomes trapped in a strange new world of spirits. After her parents undergo a mysterious transformation, she must call upon the courage she never knew she had to free her family.",
    poster_path: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=500&q=80",
    backdrop_path: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80",
    vote_average: 8.5,
    vote_count: 15800,
    release_date: "2001-07-20",
    runtime: 125,
    tagline: "Nothing that happens is ever forgotten, even if you can't remember it.",
    budget: 19000000,
    revenue: 395880000,
    status: "Released",
    original_language: "ja",
    popularity: 95.8,
    genres: [{ id: 16, name: "Animation" }, { id: 14, name: "Fantasy" }, { id: 10751, name: "Family" }]
  },
  {
    id: 18785,
    title: "The Hangover",
    original_title: "The Hangover",
    overview: "Three buddies wake up from a bachelor party in Las Vegas with no memory of the previous night and the bachelor missing. They make their way around the city in order to find their friend before his wedding.",
    poster_path: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=500&q=80",
    backdrop_path: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
    vote_average: 7.3,
    vote_count: 16000,
    release_date: "2009-06-02",
    runtime: 100,
    tagline: "Some guys just can't handle Vegas.",
    budget: 35000000,
    revenue: 467000000,
    status: "Released",
    original_language: "en",
    popularity: 88.4,
    genres: [{ id: 35, name: "Comedy" }]
  },
  {
    id: 138843,
    title: "The Conjuring",
    original_title: "The Conjuring",
    overview: "Paranormal investigators Ed and Lorraine Warren work to help a family terrorized by a dark presence in their farmhouse.",
    poster_path: "https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&w=500&q=80",
    backdrop_path: "https://images.unsplash.com/photo-1505635552518-3448ff116af3?auto=format&fit=crop&w=1200&q=80",
    vote_average: 7.5,
    vote_count: 11000,
    release_date: "2013-07-17",
    runtime: 112,
    tagline: "Based on the true case files of the Warrens.",
    budget: 20000000,
    revenue: 319500000,
    status: "Released",
    original_language: "en",
    popularity: 75.9,
    genres: [{ id: 27, name: "Horror" }, { id: 9648, name: "Mystery" }, { id: 53, name: "Thriller" }]
  },
  {
    id: 372058,
    title: "Your Name.",
    original_title: "君の名は。",
    overview: "High schoolers Mitsuha and Taki are complete strangers living separate lives. But one night, they suddenly switch places. Mitsuha wakes up in Taki's body, and he in hers. This bizarre occurrence continues to happen randomly, and the two must adjust their lives around each other.",
    poster_path: "https://images.unsplash.com/photo-1541562232579-512a21360020?auto=format&fit=crop&w=500&q=80",
    backdrop_path: "https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?auto=format&fit=crop&w=1200&q=80",
    vote_average: 8.5,
    vote_count: 10800,
    release_date: "2016-08-26",
    runtime: 106,
    tagline: "This film is a miracle.",
    budget: 3700000,
    revenue: 382238181,
    status: "Released",
    original_language: "ja",
    popularity: 112.5,
    genres: [{ id: 16, name: "Animation" }, { id: 18, name: "Drama" }, { id: 10749, name: "Romance" }]
  }
];

const fallbackTVShows = [
  {
    id: 1396,
    name: "Breaking Bad",
    overview: "Walter White, a chemistry teacher, discovers he has cancer and decides to get into the meth-making business to repay his medical debts. His priorities begin to change when he partners with Jesse Pinkman.",
    poster_path: "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=500&q=80",
    backdrop_path: "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=1200&q=80",
    vote_average: 9.3,
    vote_count: 14000,
    first_air_date: "2008-01-20",
    number_of_seasons: 5,
    number_of_episodes: 62,
    tagline: "Remember my name.",
    status: "Ended",
    original_language: "en",
    popularity: 180.2,
    genres: [{ id: 18, name: "Drama" }, { id: 80, name: "Crime" }]
  },
  {
    id: 66732,
    name: "Stranger Things",
    overview: "When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange little girl.",
    poster_path: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=500&q=80",
    backdrop_path: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1200&q=80",
    vote_average: 8.6,
    vote_count: 17000,
    first_air_date: "2016-07-15",
    number_of_seasons: 4,
    number_of_episodes: 34,
    tagline: "One Summer Can Change Everything.",
    status: "Returning Series",
    original_language: "en",
    popularity: 220.5,
    genres: [{ id: 18, name: "Drama" }, { id: 10765, name: "Sci-Fi & Fantasy" }, { id: 9648, name: "Mystery" }]
  },
  {
    id: 1429,
    name: "Attack on Titan",
    overview: "Several hundred years ago, humans were nearly exterminated by Titans. Titans are typically several stories tall, seem to have no intelligence, devour human beings and, worst of all, seem to do it for the pleasure.",
    poster_path: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=500&q=80",
    backdrop_path: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80",
    vote_average: 8.7,
    vote_count: 5800,
    first_air_date: "2013-04-07",
    number_of_seasons: 4,
    number_of_episodes: 94,
    tagline: "To win, you must fight.",
    status: "Ended",
    original_language: "ja",
    popularity: 130.8,
    genres: [{ id: 16, name: "Animation" }, { id: 10759, name: "Action & Adventure" }, { id: 10765, name: "Sci-Fi & Fantasy" }]
  }
];

const fallbackActors = [
  {
    id: 287,
    name: "Brad Pitt",
    biography: "William Bradley Pitt is an American actor and film producer. He is the recipient of numerous accolades, including two Academy Awards, a British Academy Film Award, two Golden Globe Awards, and a Primetime Emmy Award.",
    birthday: "1963-12-18",
    deathday: null,
    place_of_birth: "Shawnee, Oklahoma, USA",
    profile_path: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    known_for_department: "Acting"
  },
  {
    id: 500,
    name: "Tom Cruise",
    biography: "Tom Cruise is an American actor and producer. One of the world's highest-paid actors, he has received various accolades, including an Honorary Palme d'Or and three Golden Globe Awards, in addition to nominations for four Academy Awards.",
    birthday: "1962-07-03",
    deathday: null,
    place_of_birth: "Syracuse, New York, USA",
    profile_path: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    known_for_department: "Acting"
  }
];

// Helper to make a Gemini-powered mock API call when TMDB key is missing
async function generateMovieDataWithGemini(movieTitle: string): Promise<any> {
  if (!ai) return fallbackMovies[0];
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Generate a TMDB API JSON-style response for a movie called "${movieTitle}".
                 Ensure it matches the following typescript schema exactly:
                 interface MovieDetails {
                   id: number;
                   title: string;
                   overview: string;
                   poster_path: string; // use a beautiful placeholder from unsplash that matches the theme of the movie
                   backdrop_path: string; // use a beautiful high-res space/cinematic unsplash image
                   vote_average: number; // e.g. 8.2
                   vote_count: number;
                   release_date: string; // YYYY-MM-DD
                   runtime: number; // minutes
                   genres: Array<{ id: number; name: string }>;
                   tagline: string;
                   budget: number;
                   revenue: number;
                   status: string;
                 }
                 Only return the raw JSON object inside codeblocks, do not add extra commentary.`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "";
    return JSON.parse(text);
  } catch (err) {
    console.error("Gemini fallback movie gen failed, using static data", err);
    return fallbackMovies[0];
  }
}

// ---------------------------------------------------------
// EXPRESS API ROUTING
// ---------------------------------------------------------

// 1. Auth Routing
app.post("/api/auth/register", (req, res) => {
  const { email, username, password } = req.body;
  const db = getDb();
  if (db.users.some((u: any) => u.email === email)) {
    return res.status(400).json({ error: "Email already registered." });
  }

  const newUser = {
    email,
    username,
    password,
    profiles: [
      {
        id: "p_" + Date.now(),
        name: username,
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
        favorites: [],
        watchlist: [],
        history: [],
        ratings: {},
        reviews: [],
        achievements: []
      }
    ],
    activeProfileId: "p_" + Date.now()
  };
  newUser.activeProfileId = newUser.profiles[0].id;

  db.users.push(newUser);
  writeDb(db);
  res.json({ success: true, user: { email: newUser.email, username: newUser.username, profiles: newUser.profiles, activeProfileId: newUser.activeProfileId } });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const db = getDb();
  const user = db.users.find((u: any) => u.email === email && u.password === password);
  if (!user) {
    return res.status(400).json({ error: "Invalid email or password." });
  }
  res.json({ success: true, user: { email: user.email, username: user.username, profiles: user.profiles, activeProfileId: user.activeProfileId } });
});

app.post("/api/auth/guest", (req, res) => {
  const db = getDb();
  const guestUser = db.users[0]; // always login Guest Shariq
  res.json({ success: true, user: { email: guestUser.email, username: guestUser.username, profiles: guestUser.profiles, activeProfileId: guestUser.activeProfileId } });
});

// 2. Profile Routing
app.post("/api/user/profiles/create", (req, res) => {
  const { email, name, avatar } = req.body;
  const db = getDb();
  const user = db.users.find((u: any) => u.email === email);
  if (!user) return res.status(404).json({ error: "User not found." });

  const newProfile = {
    id: "p_" + Date.now(),
    name,
    avatar: avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    favorites: [],
    watchlist: [],
    history: [],
    ratings: {},
    reviews: [],
    achievements: []
  };

  user.profiles.push(newProfile);
  writeDb(db);
  res.json({ success: true, profiles: user.profiles });
});

app.post("/api/user/profiles/select", (req, res) => {
  const { email, profileId } = req.body;
  const db = getDb();
  const user = db.users.find((u: any) => u.email === email);
  if (!user) return res.status(404).json({ error: "User not found." });

  user.activeProfileId = profileId;
  writeDb(db);
  res.json({ success: true, activeProfileId: profileId });
});

// 3. Watchlist & Favorites Routing
app.post("/api/user/favorites/toggle", (req, res) => {
  const { email, profileId, item } = req.body; // item: {id, mediaType, title, poster, rating}
  const db = getDb();
  const user = db.users.find((u: any) => u.email === email);
  if (!user) return res.status(404).json({ error: "User not found." });

  const profile = user.profiles.find((p: any) => p.id === profileId);
  if (!profile) return res.status(404).json({ error: "Profile not found." });

  if (!profile.favorites) profile.favorites = [];
  const idx = profile.favorites.findIndex((f: any) => f.id === item.id && f.mediaType === item.mediaType);
  if (idx > -1) {
    profile.favorites.splice(idx, 1);
  } else {
    profile.favorites.push(item);
    // Grant achievement for first favorite
    if (!profile.achievements) profile.achievements = [];
    if (!profile.achievements.includes("ach_fav")) {
      profile.achievements.push("ach_fav");
    }
  }

  writeDb(db);
  res.json({ success: true, favorites: profile.favorites, achievements: profile.achievements });
});

app.post("/api/user/watchlist/toggle", (req, res) => {
  const { email, profileId, item } = req.body;
  const db = getDb();
  const user = db.users.find((u: any) => u.email === email);
  if (!user) return res.status(404).json({ error: "User not found." });

  const profile = user.profiles.find((p: any) => p.id === profileId);
  if (!profile) return res.status(404).json({ error: "Profile not found." });

  if (!profile.watchlist) profile.watchlist = [];
  const idx = profile.watchlist.findIndex((w: any) => w.id === item.id && w.mediaType === item.mediaType);
  if (idx > -1) {
    profile.watchlist.splice(idx, 1);
  } else {
    profile.watchlist.push(item);
  }

  writeDb(db);
  res.json({ success: true, watchlist: profile.watchlist });
});

app.post("/api/user/history/update", (req, res) => {
  const { email, profileId, item } = req.body; // item: {id, mediaType, title, poster, progress, duration, lastEpisode}
  const db = getDb();
  const user = db.users.find((u: any) => u.email === email);
  if (!user) return res.status(404).json({ error: "User not found." });

  const profile = user.profiles.find((p: any) => p.id === profileId);
  if (!profile) return res.status(404).json({ error: "Profile not found." });

  if (!profile.history) profile.history = [];
  const idx = profile.history.findIndex((h: any) => h.id === item.id && h.mediaType === item.mediaType);

  const updatedItem = {
    ...item,
    updatedAt: new Date().toISOString()
  };

  if (idx > -1) {
    profile.history[idx] = { ...profile.history[idx], ...updatedItem };
  } else {
    profile.history.push(updatedItem);
  }

  // Grant watch history achievement
  if (!profile.achievements) profile.achievements = [];
  if (profile.history.length >= 5 && !profile.achievements.includes("ach_binge")) {
    profile.achievements.push("ach_binge");
  }

  writeDb(db);
  res.json({ success: true, history: profile.history, achievements: profile.achievements });
});

app.post("/api/user/rating", (req, res) => {
  const { email, profileId, mediaId, mediaType, rating } = req.body;
  const db = getDb();
  const user = db.users.find((u: any) => u.email === email);
  if (!user) return res.status(404).json({ error: "User not found." });

  const profile = user.profiles.find((p: any) => p.id === profileId);
  if (!profile) return res.status(404).json({ error: "Profile not found." });

  if (!profile.ratings) profile.ratings = {};
  const key = `${mediaType}:${mediaId}`;
  profile.ratings[key] = rating;

  writeDb(db);
  res.json({ success: true, ratings: profile.ratings });
});

// Custom List Sharing & Creation
app.get("/api/user/lists", (req, res) => {
  const db = getDb();
  res.json(db.customLists || []);
});

app.post("/api/user/lists/create", (req, res) => {
  const { name, description, items, isPublic, createdBy } = req.body;
  const db = getDb();
  const newList = {
    id: "list_" + Date.now(),
    name,
    description,
    items,
    isPublic,
    createdBy,
    createdAt: new Date().toISOString()
  };

  if (!db.customLists) db.customLists = [];
  db.customLists.push(newList);
  writeDb(db);
  res.json({ success: true, customList: newList });
});

// 4. Community Reviews Routing
app.get("/api/community/reviews", (req, res) => {
  const db = getDb();
  res.json(db.reviews || []);
});

app.post("/api/community/reviews/create", (req, res) => {
  const { mediaId, mediaType, mediaTitle, mediaPoster, profileId, profileName, avatar, rating, text } = req.body;
  const db = getDb();

  const newReview = {
    id: "r_" + Date.now(),
    mediaId,
    mediaType,
    mediaTitle,
    mediaPoster,
    profileId,
    profileName,
    avatar,
    rating,
    text,
    likes: 0,
    likedBy: [],
    comments: [],
    createdAt: new Date().toISOString()
  };

  db.reviews.unshift(newReview);

  // Link to user profile
  db.users.forEach((u: any) => {
    u.profiles.forEach((p: any) => {
      if (p.id === profileId) {
        if (!p.reviews) p.reviews = [];
        p.reviews.push(newReview.id);
        if (!p.achievements) p.achievements = [];
        if (!p.achievements.includes("ach_critic")) {
          p.achievements.push("ach_critic");
        }
      }
    });
  });

  writeDb(db);
  res.json({ success: true, review: newReview });
});

app.post("/api/community/reviews/like", (req, res) => {
  const { reviewId, profileId } = req.body;
  const db = getDb();
  const review = db.reviews.find((r: any) => r.id === reviewId);
  if (!review) return res.status(404).json({ error: "Review not found" });

  if (!review.likedBy) review.likedBy = [];
  const idx = review.likedBy.indexOf(profileId);
  if (idx > -1) {
    review.likedBy.splice(idx, 1);
    review.likes = Math.max(0, review.likes - 1);
  } else {
    review.likedBy.push(profileId);
    review.likes += 1;
  }

  writeDb(db);
  res.json({ success: true, likes: review.likes, likedBy: review.likedBy });
});

app.post("/api/community/reviews/comment", (req, res) => {
  const { reviewId, profileId, profileName, avatar, text } = req.body;
  const db = getDb();
  const review = db.reviews.find((r: any) => r.id === reviewId);
  if (!review) return res.status(404).json({ error: "Review not found" });

  const newComment = {
    id: "c_" + Date.now(),
    profileId,
    profileName,
    avatar,
    text,
    createdAt: new Date().toISOString()
  };

  if (!review.comments) review.comments = [];
  review.comments.push(newComment);

  writeDb(db);
  res.json({ success: true, comment: newComment, comments: review.comments });
});

app.post("/api/community/reviews/delete", (req, res) => {
  const { reviewId, profileId } = req.body;
  const db = getDb();

  const review = db.reviews.find((r: any) => r.id === reviewId);
  if (!review) return res.status(404).json({ error: "Review not found" });

  // Security validation
  if (review.profileId !== profileId) {
    return res.status(403).json({ error: "You are unauthorized to delete this review." });
  }

  // Delete from main list
  db.reviews = db.reviews.filter((r: any) => r.id !== reviewId);

  // Delete from user profiles array
  db.users.forEach((u: any) => {
    u.profiles.forEach((p: any) => {
      if (p.id === profileId) {
        if (p.reviews) {
          p.reviews = p.reviews.filter((id: string) => id !== reviewId);
        }
      }
    });
  });

  writeDb(db);
  res.json({ success: true });
});

// Notifications
app.get("/api/user/notifications", (req, res) => {
  const db = getDb();
  res.json(db.notifications || []);
});

app.post("/api/user/notifications/mark-read", (req, res) => {
  const { notificationId } = req.body;
  const db = getDb();
  const notification = db.notifications.find((n: any) => n.id === notificationId);
  if (notification) {
    notification.read = true;
    writeDb(db);
  }
  res.json({ success: true });
});

// 5. System Stats (Admin & Analytics)
app.get("/api/system/stats", (req, res) => {
  const db = getDb();
  const totalUsers = db.users.length;
  const totalReviews = db.reviews.length;
  const totalProfiles = db.users.reduce((acc: number, u: any) => acc + u.profiles.length, 0);

  // Box office mock trending graphs
  const boxOffice = [
    { title: "Dune: Part Two", amount: "$712M", rank: 1, week: 6 },
    { title: "Oppenheimer", amount: "$957M", rank: 2, week: 24 },
    { title: "Interstellar", amount: "$731M", rank: 3, week: 48 },
    { title: "Inside Out 2", amount: "$1.01B", rank: 4, week: 3 }
  ];

  // Dynamic system health
  res.json({
    totalUsers,
    totalReviews,
    totalProfiles,
    activeSessions: 14,
    apiResponseTime: "42ms",
    boxOffice,
    genresData: [
      { name: "Sci-Fi", value: 45 },
      { name: "Drama", value: 25 },
      { name: "Action", value: 15 },
      { name: "Comedy", value: 10 },
      { name: "Other", value: 5 }
    ]
  });
});

app.get("/api/system/admin", (req, res) => {
  const db = getDb();
  res.json({
    users: db.users.map((u: any) => ({ email: u.email, username: u.username, activeProfileId: u.activeProfileId, profileCount: u.profiles.length })),
    reports: db.reports || [],
    reviews: db.reviews
  });
});

app.post("/api/system/admin/moderate", (req, res) => {
  const { action, reviewId } = req.body;
  const db = getDb();
  if (action === "delete_review") {
    db.reviews = db.reviews.filter((r: any) => r.id !== reviewId);
    writeDb(db);
  }
  res.json({ success: true });
});

// 6. AI FEATURES ENDPOINTS (Powered by Gemini 3.5 Flash)
app.post("/api/ai/chat", async (req, res) => {
  const { message, history } = req.body; // history: Array of {role: 'user' | 'model', text: string}
  if (!ai) {
    return res.json({
      text: "Hello! I am your CineVerse AI Movie Assistant. I see that your GEMINI_API_KEY is not yet fully configured in your Secrets panel, but I can still tell you that **Interstellar** and **Inception** are mind-bending sci-fi masterpieces you should definitely check out today!",
      suggestedMovies: [
        { id: 157336, mediaType: "movie", title: "Interstellar", poster: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=500&q=80", overview: "A beautifully shot emotional sci-fi space travel journey." },
        { id: 27205, mediaType: "movie", title: "Inception", poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=80", overview: "A mind-bending thriller about entering dreams." }
      ]
    });
  }

  try {
    const formattedHistory = (history || []).map((h: any) => ({
      role: h.role,
      parts: [{ text: h.text }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        ...formattedHistory,
        { text: message }
      ],
      config: {
        systemInstruction: "You are CineVerse AI, a world-class movie critic, historian, and streaming assistant. Your personality is sophisticated, extremely passionate about directors and cinematography (Nolan, Villeneuve, Kubrick, Scorsese), yet friendly. Give concise recommendations in beautiful markdown format. When you mention movies, try to add their titles clearly. Recommend real films and explain *why* they fit the prompt (mentioning directing style, score, actors, or themes).",
      }
    });

    const aiResponseText = response.text || "";

    // Extract dynamic movie recommendations from the AI's response using a structured mini-call or regex,
    // or run a quick secondary structured call to map recommended titles to IDs
    let suggestedMovies: any[] = [];
    try {
      const suggestRes = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Given this AI response: "${aiResponseText}", list 2 actual movies/TV shows mentioned or highly relevant to it. For each, return a valid JSON object matching the following structure:
                   { "title": "...", "mediaType": "movie" | "tv", "overview": "...", "id": number (guess a likely TMDB id or make a random 5 digit ID) }
                   Only return a raw JSON array, do not add commentary.`,
        config: {
          responseMimeType: "application/json"
        }
      });
      const resText = suggestRes.text || "[]";
      suggestedMovies = JSON.parse(resText);
    } catch (e) {
      // fallback suggestions if JSON parsing fails
      suggestedMovies = [
        { id: 157336, mediaType: "movie", title: "Interstellar", poster: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=500&q=80", overview: "The epic space voyage of explorers transcending space and time." }
      ];
    }

    res.json({ text: aiResponseText, suggestedMovies });
  } catch (err: any) {
    console.error("Gemini AI Chat Error", err);
    res.status(500).json({ error: "Gemini Chat API encountered an error. Please verify your GEMINI_API_KEY is correct." });
  }
});

// Mood Recommendation Engine
app.post("/api/ai/recommend", async (req, res) => {
  const { mood, genre, type } = req.body;
  if (!ai) {
    return res.json({
      recommendations: [
        { id: 157336, title: "Interstellar", mediaType: "movie", matchScore: 98, reason: "Matches your deep curiosity and cosmic sci-fi preferences perfectly!" },
        { id: 1396, title: "Breaking Bad", mediaType: "tv", matchScore: 95, reason: "Excellent character study with suspense and intense stakes." }
      ]
    });
  }

  try {
    const prompt = `Recommend 3 movies or TV shows for a user who is feeling "${mood}". Preferred genre: "${genre || 'Any'}". Preference type: "${type || 'Any'}".
                   Return ONLY a valid JSON array matching this exact schema:
                   Array<{
                     id: number;
                     title: string;
                     mediaType: "movie" | "tv";
                     matchScore: number; // e.g. 96
                     reason: string; // concise 1-sentence explanation of why it fits this mood
                   }>`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const recommendations = JSON.parse(response.text || "[]");
    res.json({ recommendations });
  } catch (err) {
    console.error("Mood recommend failed:", err);
    res.status(500).json({ error: "Recommendation model failed." });
  }
});

// AI Taste Matcher comparison endpoint
app.post("/api/ai/match-tastes", async (req, res) => {
  const { profiles } = req.body; // profiles array of names: e.g. ["Cinematic Shariq", "Sci-Fi Fanatic"]
  const profileList = profiles || ["Commander", "Cozy Binger"];
  
  if (!ai) {
    return res.json({
      compatibilityScore: 94,
      compatibilityReport: `Excellent compatibility between ${profileList.join(" and ")}! Both profiles share deep affinities for high-concept Christopher Nolan sci-fi mind-benders, Villeneuve-style dry desert spacescapes, and immersive Hans Zimmer soundtracks. We highly recommend matching sci-fi or slow-burn thrillers.`,
      suggestedMovies: [
        { id: 157336, mediaType: "movie", title: "Interstellar", rating: 8.4, poster: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=500&q=80", overview: "A beautifully shot space voyage showcasing time dilation, black holes, and parental love." },
        { id: 27205, mediaType: "movie", title: "Inception", rating: 8.4, poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=80", overview: "A professional thief enters people's subconscious mind through dreams to plant an idea." }
      ]
    });
  }

  try {
    const prompt = `Analyze and generate a movie taste compatibility score and report for these user profiles: ${JSON.stringify(profileList)}.
                   They are streaming on CineVerse. Suggest 2 highly relevant movies or TV series they would both love.
                   Return ONLY a valid JSON object matching this exact schema:
                   {
                     "compatibilityScore": number, // e.g. 88
                     "compatibilityReport": string, // 3-4 sentence detailed comparison of their genres and why they align
                     "suggestedMovies": Array<{
                       "id": number,
                       "title": string,
                       "mediaType": "movie" | "tv",
                       "rating": number,
                       "poster": string, // use a high-fidelity Unsplash image placeholder matching the theme of the movie (e.g. space, cityscape, drama)
                       "overview": string
                     }>
                   }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (err) {
    console.error("Match tastes backend error:", err);
    res.status(500).json({ error: "Taste Matcher calculation failed." });
  }
});

// "What Should I Watch" Interactive Helper
app.post("/api/ai/what-to-watch", async (req, res) => {
  const { answers } = req.body; // array of answers to questionnaire
  if (!ai) {
    return res.json({
      title: "Oppenheimer",
      overview: "Nolan's magnificent historical drama detailing the burden of creation and scientific triumph.",
      id: 872585,
      mediaType: "movie",
      director: "Christopher Nolan",
      whyMatch: "Since you love high-concept, intense drama with staggering visual depth, Nolan's Oppenheimer is your perfect choice."
    });
  }

  try {
    const prompt = `Based on these user answers to a cinematic matchmaking questionnaire: "${JSON.stringify(answers)}", find the absolute single best movie or TV show they should watch tonight.
                   Return a valid JSON object matching this schema exactly:
                   {
                     "title": string,
                     "overview": string,
                     "id": number,
                     "mediaType": "movie" | "tv",
                     "director": string,
                     "whyMatch": string // beautiful explanation of why this matches their answers
                   }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const recommendation = JSON.parse(response.text || "{}");
    res.json(recommendation);
  } catch (err) {
    console.error("What to watch failed:", err);
    res.status(500).json({ error: "AI Matchmaker failed." });
  }
});

// 7. TMDB Transparent API Proxy with Gemini Mocking Fallback
async function fetchTmdb(path: string, queryParams: Record<string, string> = {}) {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    throw new Error("TMDB_API_KEY not configured");
  }

  const isBearer = key.startsWith("eyJ");
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(queryParams)) {
    if (v !== undefined && v !== null && v !== "") {
      params.append(k, v);
    }
  }

  if (!isBearer) {
    params.append("api_key", key);
  }

  const queryString = params.toString() ? `?${params.toString()}` : "";
  const url = `https://api.themoviedb.org/3${path}${queryString}`;

  const headers: Record<string, string> = {
    "Accept": "application/json",
    "Content-Type": "application/json"
  };
  if (isBearer) {
    headers["Authorization"] = `Bearer ${key}`;
  }

  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error(`TMDB responded with status ${response.status}`);
  }
  return response.json();
}

app.get("/api/tmdb/trending", async (req, res) => {
  const { type, time, page } = req.query; // type: movie/tv/all, time: day/week
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb(`/trending/${type || 'all'}/${time || 'week'}`, { page: page as string });
      return res.json(data);
    } catch (e) {
      console.error("TMDB trending fetch failed, falling back to mock", e);
    }
  }

  // Fallback
  const results = [
    ...fallbackMovies.map(m => ({ ...m, media_type: "movie" })),
    ...fallbackTVShows.map(t => ({ ...t, media_type: "tv" }))
  ];
  res.json({ results, page: Number(page || 1), total_pages: 5, total_results: results.length * 5 });
});

app.get("/api/tmdb/movie/popular", async (req, res) => {
  const { page } = req.query;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb("/movie/popular", { page: page as string });
      return res.json(data);
    } catch (e) {
      console.error("TMDB popular fetch failed", e);
    }
  }
  res.json({ results: fallbackMovies, page: Number(page || 1), total_pages: 5, total_results: fallbackMovies.length * 5 });
});

app.get("/api/tmdb/tv/popular", async (req, res) => {
  const { page } = req.query;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb("/tv/popular", { page: page as string });
      return res.json(data);
    } catch (e) {
      console.error("TMDB popular tv fetch failed", e);
    }
  }
  res.json({ results: fallbackTVShows, page: Number(page || 1), total_pages: 5, total_results: fallbackTVShows.length * 5 });
});

app.get("/api/tmdb/movie/now_playing", async (req, res) => {
  const { page } = req.query;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb("/movie/now_playing", { page: page as string });
      return res.json(data);
    } catch (e) {
      console.error("TMDB now playing fetch failed", e);
    }
  }
  const results = fallbackMovies.slice(1, 4);
  res.json({ results, page: Number(page || 1), total_pages: 5, total_results: results.length * 5 });
});

app.get("/api/tmdb/movie/upcoming", async (req, res) => {
  const { page } = req.query;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb("/movie/upcoming", { page: page as string });
      return res.json(data);
    } catch (e) {
      console.error("TMDB upcoming fetch failed", e);
    }
  }
  const results = [{ ...fallbackMovies[2], title: "Upcoming Sci-Fi Epic", id: 99999, release_date: "2026-12-25" }];
  res.json({ results, page: Number(page || 1), total_pages: 5, total_results: results.length * 5 });
});

app.get("/api/tmdb/movie/top_rated", async (req, res) => {
  const { page } = req.query;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb("/movie/top_rated", { page: page as string });
      return res.json(data);
    } catch (e) {
      console.error("TMDB top rated fetch failed", e);
    }
  }
  res.json({ results: fallbackMovies, page: Number(page || 1), total_pages: 5, total_results: fallbackMovies.length * 5 });
});

app.get("/api/tmdb/search", async (req, res) => {
  const { query, page, include_adult } = req.query;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb("/search/multi", { 
        query: query as string, 
        page: page as string,
        include_adult: include_adult as string
      });
      return res.json(data);
    } catch (e) {
      console.error("TMDB search fetch failed", e);
    }
  }

  // Fallback to static text matching or Gemini-powered dynamic search!
  const textQuery = (query as string || "").toLowerCase();
  const staticResults = [
    ...fallbackMovies.map(m => ({ ...m, media_type: "movie" })),
    ...fallbackTVShows.map(t => ({ ...t, media_type: "tv" })),
    ...fallbackActors.map(a => ({ ...a, media_type: "person" }))
  ].filter((item: any) => {
    const titleText = item.title || item.name || "";
    return titleText.toLowerCase().includes(textQuery);
  });

  if (staticResults.length > 0) {
    return res.json({ results: staticResults, page: Number(page || 1), total_pages: 1, total_results: staticResults.length });
  }

  // Let's call Gemini to generate a brilliant movie matching the query so searches always succeed!
  if (ai) {
    try {
      const data = await generateMovieDataWithGemini(query as string);
      return res.json({ results: [{ ...data, media_type: "movie" }], page: Number(page || 1), total_pages: 1, total_results: 1 });
    } catch (e) {}
  }

  res.json({ results: fallbackMovies.slice(0, 1), page: Number(page || 1), total_pages: 1, total_results: 1 });
});

// Media details
app.get("/api/tmdb/detail/:type/:id", async (req, res) => {
  const { type, id } = req.params;
  const numId = parseInt(id, 10);

  if (process.env.TMDB_API_KEY) {
    try {
      const [detailData, videoData, creditData, recData, imageData, reviewData, watchProvidersData] = await Promise.all([
        fetchTmdb(`/${type}/${id}`),
        fetchTmdb(`/${type}/${id}/videos`).catch(() => ({ results: [] })),
        fetchTmdb(`/${type}/${id}/credits`).catch(() => ({ cast: [], crew: [] })),
        fetchTmdb(`/${type}/${id}/recommendations`).catch(() => ({ results: [] })),
        fetchTmdb(`/${type}/${id}/images`).catch(() => ({ backdrops: [], posters: [] })),
        fetchTmdb(`/${type}/${id}/reviews`).catch(() => ({ results: [] })),
        fetchTmdb(`/${type}/${id}/watch/providers`).catch(() => ({ results: {} }))
      ]);

      detailData.videos = videoData;
      detailData.credits = creditData;
      detailData.recommendations = recData;
      detailData.images = imageData;
      detailData.tmdb_reviews = reviewData;
      detailData.watch_providers = watchProvidersData;

      return res.json(detailData);
    } catch (e) {
      console.error("TMDB detail proxy fetch failed", e);
    }
  }

  // Fallback from seed lists
  let detail: any = null;
  if (type === "movie") {
    detail = fallbackMovies.find(m => m.id === numId) || fallbackMovies[0];
  } else if (type === "tv") {
    detail = fallbackTVShows.find(t => t.id === numId) || fallbackTVShows[0];
  } else if (type === "person") {
    detail = fallbackActors.find(a => a.id === numId) || fallbackActors[0];
  }

  if (detail) {
    // Add mock credits and videos to enrich fallback view
    detail.credits = {
      cast: [
        { id: 1, name: "Matthew McConaughey", character: "Cooper", profile_path: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80" },
        { id: 2, name: "Anne Hathaway", character: "Brand", profile_path: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80" },
        { id: 3, name: "Jessica Chastain", character: "Murph", profile_path: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80" }
      ],
      crew: [
        { id: 10, name: "Christopher Nolan", job: "Director", department: "Directing" },
        { id: 11, name: "Jonathan Nolan", job: "Screenplay", department: "Writing" },
        { id: 12, name: "Hans Zimmer", job: "Original Music Composer", department: "Sound" }
      ]
    };
    detail.videos = {
      results: [
        { id: "v1", key: "zSWdZVtXT7E", name: "Official Trailer", site: "YouTube", type: "Trailer", official: true },
        { id: "v2", key: "2LqzF5WauAw", name: "Teaser - Space Voyage", site: "YouTube", type: "Teaser", official: true },
        { id: "v3", key: "0vxOhd4qlnA", name: "Hans Zimmer Live Recording", site: "YouTube", type: "Featurette", official: true }
      ]
    };
    detail.images = {
      backdrops: [
        { file_path: detail.backdrop_path || "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80", width: 1920, height: 1080 },
        { file_path: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=1200&q=80", width: 1920, height: 1080 },
        { file_path: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1200&q=80", width: 1920, height: 1080 }
      ],
      posters: [
        { file_path: detail.poster_path || "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=500&q=80", width: 1000, height: 1500 },
        { file_path: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=500&q=80", width: 1000, height: 1500 },
        { file_path: "https://images.unsplash.com/photo-1547483238-2cbf88bf2443?auto=format&fit=crop&w=500&q=80", width: 1000, height: 1500 }
      ]
    };
    detail.tmdb_reviews = {
      results: [
        {
          id: "tr1",
          author: "CinephileSupreme",
          author_details: { username: "cinephile_supreme", rating: 9 },
          content: "Absolutely phenomenal! The pacing, the visual storytelling, and the incredible performance make this an unforgettable experience. Christopher Nolan's masterclass in direction paired with Hans Zimmer's score elevates this into stellar emotional heights.",
          created_at: "2024-05-15T12:00:00Z"
        },
        {
          id: "tr2",
          author: "Alex_Cine_Reviews",
          author_details: { username: "alexcine", rating: 10 },
          content: "A masterclass of modern cinema. Screenplay, direction, and score are perfectly harmonized to deliver a stunning experience. It is rare to see something so brilliant, emotionally true, and grand in scope.",
          created_at: "2024-06-01T15:30:00Z"
        }
      ]
    };
    detail.recommendations = {
      results: type === "movie" ? fallbackMovies.filter(m => m.id !== numId) : fallbackTVShows.filter(t => t.id !== numId)
    };

    // Watch providers mock data
    detail.watch_providers = {
      results: {
        US: {
          link: "https://www.themoviedb.org",
          flatrate: [
            { provider_name: "Netflix", logo_path: "/t2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 8 },
            { provider_name: "Disney+", logo_path: "/977O79966mGHTvRfhxtZxasIKj5.jpg", provider_id: 337 },
            { provider_name: "Prime Video", logo_path: "/v2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 9 },
            { provider_name: "Max", logo_path: "/m2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 1899 }
          ],
          rent: [
            { provider_name: "Apple TV", logo_path: "/q2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 2 },
            { provider_name: "Google Play Movies", logo_path: "/g2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 3 }
          ],
          buy: [
            { provider_name: "Apple TV", logo_path: "/q2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 2 },
            { provider_name: "Google Play Movies", logo_path: "/g2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 3 }
          ]
        },
        GB: {
          link: "https://www.themoviedb.org",
          flatrate: [
            { provider_name: "Netflix", logo_path: "/t2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 8 },
            { provider_name: "Prime Video", logo_path: "/v2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 9 },
            { provider_name: "Disney+", logo_path: "/977O79966mGHTvRfhxtZxasIKj5.jpg", provider_id: 337 }
          ],
          rent: [
            { provider_name: "Amazon Video", logo_path: "/v2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 10 }
          ]
        },
        CA: {
          link: "https://www.themoviedb.org",
          flatrate: [
            { provider_name: "Netflix", logo_path: "/t2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 8 },
            { provider_name: "Disney+", logo_path: "/977O79966mGHTvRfhxtZxasIKj5.jpg", provider_id: 337 },
            { provider_name: "Crave", logo_path: "/c2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 230 }
          ]
        },
        AU: {
          link: "https://www.themoviedb.org",
          flatrate: [
            { provider_name: "Netflix", logo_path: "/t2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 8 },
            { provider_name: "Stan", logo_path: "/s2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 35 }
          ]
        },
        IN: {
          link: "https://www.themoviedb.org",
          flatrate: [
            { provider_name: "Hotstar", logo_path: "/h2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 122 },
            { provider_name: "JioCinema", logo_path: "/j2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 220 },
            { provider_name: "Prime Video", logo_path: "/v2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 9 }
          ]
        },
        DE: {
          link: "https://www.themoviedb.org",
          flatrate: [
            { provider_name: "Netflix", logo_path: "/t2u067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 8 },
            { provider_name: "Sky Go", logo_path: "/sky067966mGHTvRfhxtZxasIKj5.jpg", provider_id: 29 }
          ]
        }
      }
    };

    // If TV show, inject seasons and episodes
    if (type === "tv") {
      detail.seasons = [
        {
          id: 101,
          name: "Season 1",
          season_number: 1,
          episode_count: 8,
          poster_path: detail.poster_path,
          overview: "The groundbreaking debut season introducing the characters and setting up the intense stakes.",
          episodes: Array.from({ length: 8 }).map((_, i) => ({
            id: 200 + i,
            episode_number: i + 1,
            name: `Episode ${i + 1}: Pilot and Discovery`,
            overview: "An intense buildup of plotting, science, and cinematic brilliance that introduces key thematic twists.",
            still_path: detail.backdrop_path,
            vote_average: 8.8 + (i * 0.1),
            vote_count: 120,
            season_number: 1
          }))
        }
      ];
    }
  }

  res.json(detail);
});

// TV Season details (including episode guest cast, regular cast, air dates)
app.get("/api/tmdb/tv/:id/season/:season_number", async (req, res) => {
  const { id, season_number } = req.params;
  const numId = parseInt(id, 10);
  const numSeason = parseInt(season_number, 10);

  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb(`/tv/${id}/season/${season_number}`);
      return res.json(data);
    } catch (e) {
      console.error(`TMDB tv season fetch failed for show ${id} S${season_number}`, e);
    }
  }

  // Fallback / Mock season details if no key or key fails
  // Let's generate nice mock episodes for the requested season number with episode-specific cast members!
  const mockEpisodes = Array.from({ length: 8 }).map((_, i) => {
    const epNum = i + 1;
    return {
      id: numId * 1000 + numSeason * 100 + epNum,
      season_number: numSeason,
      episode_number: epNum,
      name: `S${numSeason} E${epNum}: Depth of the Plot`,
      overview: `This is a deeper overview of Season ${numSeason} Episode ${epNum}. The plot thickens as the main characters uncover secret coordinate data that changes their trajectory forever.`,
      air_date: `2024-0${numSeason}-1${epNum}`,
      vote_average: 8.5 + (epNum * 0.1),
      vote_count: 45 + epNum,
      still_path: null,
      guest_stars: [
        { id: 287, name: "Brad Pitt", character: "Guest Sector Agent", profile_path: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80" },
        { id: 155, name: "Christian Bale", character: "Rival Specialist", profile_path: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=150&q=80" }
      ],
      crew: [
        { id: 10, name: "Christopher Nolan", job: "Director", department: "Directing" }
      ]
    };
  });

  res.json({
    _id: "m_s_" + id + "_" + season_number,
    id: numId * 100 + numSeason,
    name: `Season ${numSeason}`,
    season_number: numSeason,
    overview: `Detailed logs for Season ${numSeason}. This season explores the deep narrative threads of Sector ${id}.`,
    poster_path: "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=500&q=80",
    episodes: mockEpisodes
  });
});

// Actor credit router
app.get("/api/tmdb/person/:id/combined_credits", async (req, res) => {
  const { id } = req.params;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb(`/person/${id}/combined_credits`);
      return res.json(data);
    } catch (e) {
      console.error("TMDB person credits fetch failed", e);
    }
  }
  res.json({
    cast: fallbackMovies.map(m => ({ ...m, media_type: "movie", character: "Lead Role" }))
  });
});

// Discover endpoint
app.get("/api/tmdb/discover", async (req, res) => {
  const { genre, provider, sort, year, type, company, monetization, region, page } = req.query;
  // If TMDB key available, do discover search
  if (process.env.TMDB_API_KEY) {
    try {
      const queryParams: Record<string, string> = {};
      if (genre) queryParams["with_genres"] = genre as string;
      if (year) queryParams["primary_release_year"] = year as string;
      if (sort) queryParams["sort_by"] = sort as string;
      if (company) queryParams["with_companies"] = company as string;
      if (page) queryParams["page"] = page as string;
      if (provider) {
        queryParams["with_watch_providers"] = provider as string;
        queryParams["watch_region"] = (region as string) || "US";
      }
      if (monetization) {
        queryParams["with_watch_monetization_types"] = monetization as string;
        queryParams["watch_region"] = (region as string) || "US";
      }
      const data = await fetchTmdb(`/discover/${type || 'movie'}`, queryParams);
      return res.json(data);
    } catch (e) {
      console.error("TMDB discover fetch failed", e);
    }
  }

  // Fallback - filter list
  const list = type === "tv" ? fallbackTVShows : fallbackMovies;
  res.json({ results: list, page: Number(page || 1), total_pages: 5, total_results: list.length * 5 });
});

app.get("/api/tmdb/tv/airing_today", async (req, res) => {
  const { page } = req.query;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb("/tv/airing_today", { page: page as string });
      return res.json(data);
    } catch (e) {
      console.error("TMDB tv airing today failed", e);
    }
  }
  res.json({ results: fallbackTVShows, page: Number(page || 1), total_pages: 5, total_results: fallbackTVShows.length * 5 });
});

app.get("/api/tmdb/tv/on_the_air", async (req, res) => {
  const { page } = req.query;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb("/tv/on_the_air", { page: page as string });
      return res.json(data);
    } catch (e) {
      console.error("TMDB tv on the air failed", e);
    }
  }
  res.json({ results: fallbackTVShows, page: Number(page || 1), total_pages: 5, total_results: fallbackTVShows.length * 5 });
});

app.get("/api/tmdb/tv/top_rated", async (req, res) => {
  const { page } = req.query;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb("/tv/top_rated", { page: page as string });
      return res.json(data);
    } catch (e) {
      console.error("TMDB tv top rated failed", e);
    }
  }
  res.json({ results: fallbackTVShows, page: Number(page || 1), total_pages: 5, total_results: fallbackTVShows.length * 5 });
});

app.get("/api/tmdb/latest-trailers", async (req, res) => {
  if (process.env.TMDB_API_KEY) {
    try {
      // Fetch trending movie results
      const trendData = await fetchTmdb("/trending/movie/week");
      const movies = trendData.results?.slice(0, 10) || [];
      
      const trailers = await Promise.all(
        movies.map(async (m: any) => {
          try {
            const vData = await fetchTmdb(`/movie/${m.id}/videos`);
            const trailer = vData.results?.find(
              (v: any) => v.type === "Trailer" && v.site === "YouTube"
            );
            return {
              id: m.id,
              title: m.title,
              backdrop_path: m.backdrop_path,
              poster_path: m.poster_path,
              media_type: "movie",
              trailer_key: trailer ? trailer.key : null,
              release_date: m.release_date,
              vote_average: m.vote_average
            };
          } catch (err) {
            return {
              id: m.id,
              title: m.title,
              backdrop_path: m.backdrop_path,
              poster_path: m.poster_path,
              media_type: "movie",
              trailer_key: null,
              release_date: m.release_date,
              vote_average: m.vote_average
            };
          }
        })
      );
      return res.json({ results: trailers.filter((t: any) => t.trailer_key !== null) });
    } catch (e) {
      console.error("TMDB latest trailers failed, falling back", e);
    }
  }
  
  // Fallback trailers with Unsplash images and YouTube keys
  const fallbackTrailers = [
    { id: 157336, title: "Interstellar", backdrop_path: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80", poster_path: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=500&q=80", media_type: "movie", trailer_key: "zSWdZVtXT7E", release_date: "2014-11-05", vote_average: 8.4 },
    { id: 1396, title: "Breaking Bad", backdrop_path: "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=1200&q=80", poster_path: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=500&q=80", media_type: "tv", trailer_key: "HhesaQXLuRY", release_date: "2008-01-20", vote_average: 9.5 }
  ];
  res.json({ results: fallbackTrailers });
});

// TMDB Collections details with fallback
app.get("/api/tmdb/collection/:id", async (req, res) => {
  const { id } = req.params;
  const numId = parseInt(id, 10);
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb(`/collection/${id}`);
      return res.json(data);
    } catch (e) {
      console.error("TMDB collection fetch failed", e);
    }
  }

  // Fallback Collection
  res.json({
    id: numId,
    name: "Interstellar & Sci-Fi Archive Collection",
    overview: "A premium assortment of mind-bending sci-fi films exploring the boundaries of space-time, wormholes, and human survival.",
    poster_path: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=500&q=80",
    backdrop_path: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    parts: fallbackMovies
  });
});

app.get("/api/tmdb/collection/:id/images", async (req, res) => {
  const { id } = req.params;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb(`/collection/${id}/images`);
      return res.json(data);
    } catch (e) {
      console.error("TMDB collection images failed", e);
    }
  }
  res.json({
    id: parseInt(id, 10),
    posters: [
      { file_path: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=500&q=80", aspect_ratio: 0.66, width: 500, height: 750 },
      { file_path: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=80", aspect_ratio: 0.66, width: 500, height: 750 }
    ],
    backdrops: [
      { file_path: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80", aspect_ratio: 1.77, width: 1200, height: 675 },
      { file_path: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80", aspect_ratio: 1.77, width: 1200, height: 675 }
    ]
  });
});

app.get("/api/tmdb/collection/:id/translations", async (req, res) => {
  const { id } = req.params;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb(`/collection/${id}/translations`);
      return res.json(data);
    } catch (e) {
      console.error("TMDB collection translations failed", e);
    }
  }
  res.json({
    id: parseInt(id, 10),
    translations: [
      { iso_3166_1: "US", iso_639_1: "en", name: "English", data: { name: "Interstellar & Sci-Fi Archive Collection", overview: "A premium assortment of mind-bending sci-fi films exploring the boundaries of space-time, wormholes, and human survival." } },
      { iso_3166_1: "FR", iso_639_1: "fr", name: "Français", data: { name: "Collection d'Archives Interstellaires & de Science-Fiction", overview: "Un assortiment premium de films de science-fiction hallucinants explorant les limites de l'espace-temps, des trous de ver et de l'extinction." } },
      { iso_3166_1: "ES", iso_639_1: "es", name: "Español", data: { name: "Colección de Archivos Interestelares y Ciencia Ficción", overview: "Una colección premium de películas de ciencia ficción alucinantes que exploran los límites del espacio-tiempo, los agujeros de gusano y la supervivencia." } }
    ]
  });
});

// TMDB Companies details with fallback
app.get("/api/tmdb/company/:id", async (req, res) => {
  const { id } = req.params;
  const numId = parseInt(id, 10);
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb(`/company/${id}`);
      return res.json(data);
    } catch (e) {
      console.error("TMDB company fetch failed", e);
    }
  }

  // Fallback Company
  res.json({
    id: numId,
    name: "Syncopy Inc.",
    description: "Syncopy Inc. is a British-American film production company founded by director, screenwriter, and producer Christopher Nolan and producer Emma Thomas. The company is known for co-producing Nolan's cinematic masterpieces.",
    headquarters: "London, England / Los Angeles, California",
    homepage: "https://www.syncopy.com",
    logo_path: null,
    origin_country: "GB"
  });
});

app.get("/api/tmdb/company/:id/alternative_names", async (req, res) => {
  const { id } = req.params;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb(`/company/${id}/alternative_names`);
      return res.json(data);
    } catch (e) {
      console.error("TMDB company alternative names failed", e);
    }
  }
  res.json({
    id: parseInt(id, 10),
    results: [
      { name: "Syncopy Films", type: "Former Name" },
      { name: "Syncopy", type: "Short Name" }
    ]
  });
});

app.get("/api/tmdb/company/:id/images", async (req, res) => {
  const { id } = req.params;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb(`/company/${id}/images`);
      return res.json(data);
    } catch (e) {
      console.error("TMDB company logos failed", e);
    }
  }
  res.json({
    id: parseInt(id, 10),
    logos: [
      { file_path: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80", aspect_ratio: 1.0, width: 300, height: 300 }
    ]
  });
});

// ---------------------------------------------------------
// TMDB ACCOUNT & AUTH SYSTEM WITH REAL API & MOCK FALLBACKS
// ---------------------------------------------------------
async function fetchTmdbWithMethod(path: string, method: string = "GET", body: any = null, queryParams: Record<string, string> = {}) {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    throw new Error("TMDB_API_KEY not configured");
  }

  const isBearer = key.startsWith("eyJ");
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(queryParams)) {
    if (v !== undefined && v !== null && v !== "") {
      params.append(k, v);
    }
  }

  if (!isBearer) {
    params.append("api_key", key);
  }

  const queryString = params.toString() ? `?${params.toString()}` : "";
  const url = `https://api.themoviedb.org/3${path}${queryString}`;

  const headers: Record<string, string> = {
    "Accept": "application/json",
    "Content-Type": "application/json"
  };
  if (isBearer) {
    headers["Authorization"] = `Bearer ${key}`;
  }

  const options: any = {
    method,
    headers,
  };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`TMDB responded with status ${response.status}: ${errorText}`);
  }
  return response.json();
}

app.get("/api/tmdb/auth/request_token", async (req, res) => {
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdb("/authentication/token/new");
      return res.json({ success: true, request_token: data.request_token });
    } catch (e) {
      console.error("TMDB request token fetch failed", e);
      return res.status(500).json({ success: false, error: "Failed to fetch request token from TMDB" });
    }
  }
  // Safe Mock Fallback
  res.json({ success: true, request_token: "mock_request_token_123456" });
});

app.post("/api/tmdb/auth/session", async (req, res) => {
  const { request_token } = req.body;
  if (process.env.TMDB_API_KEY) {
    try {
      const data = await fetchTmdbWithMethod("/authentication/session/new", "POST", { request_token });
      return res.json({ success: true, session_id: data.session_id });
    } catch (e) {
      console.error("TMDB session creation failed", e);
      return res.status(500).json({ success: false, error: "Failed to create TMDB session. Ensure you authorized the token." });
    }
  }
  // Safe Mock Fallback
  res.json({ success: true, session_id: "mock_session_id_abcdef" });
});

app.get("/api/tmdb/auth/account", async (req, res) => {
  const { session_id } = req.query;
  if (process.env.TMDB_API_KEY && session_id && session_id !== "mock_session_id_abcdef") {
    try {
      const data = await fetchTmdbWithMethod("/account", "GET", null, { session_id: session_id as string });
      return res.json({ success: true, account: data });
    } catch (e) {
      console.error("TMDB account fetch failed", e);
      return res.status(500).json({ success: false, error: "Failed to fetch account info from TMDB" });
    }
  }
  // Safe Mock Fallback
  res.json({
    success: true,
    account: {
      id: 123456,
      name: "TMDB Cinephile",
      username: "tmdb_tester",
      avatar: {
        gravatar: { hash: "9b32948cde9bc28d3ef7ffda1284a27e" },
        tmdb: { avatar_path: null }
      }
    }
  });
});

app.post("/api/tmdb/account/favorite", async (req, res) => {
  const { session_id, account_id, media_type, media_id, favorite } = req.body;
  if (process.env.TMDB_API_KEY && session_id && session_id !== "mock_session_id_abcdef") {
    try {
      const data = await fetchTmdbWithMethod(`/account/${account_id}/favorite`, "POST", {
        media_type,
        media_id: parseInt(media_id, 10),
        favorite: !!favorite
      }, { session_id });
      return res.json({ success: true, results: data });
    } catch (e) {
      console.error("TMDB toggle favorite failed", e);
      return res.status(500).json({ success: false, error: "Failed to update favorite status on TMDB" });
    }
  }
  // Safe Mock Fallback
  res.json({ success: true, message: "Mock updated favorite status successfully!" });
});

app.post("/api/tmdb/account/watchlist", async (req, res) => {
  const { session_id, account_id, media_type, media_id, watchlist } = req.body;
  if (process.env.TMDB_API_KEY && session_id && session_id !== "mock_session_id_abcdef") {
    try {
      const data = await fetchTmdbWithMethod(`/account/${account_id}/watchlist`, "POST", {
        media_type,
        media_id: parseInt(media_id, 10),
        watchlist: !!watchlist
      }, { session_id });
      return res.json({ success: true, results: data });
    } catch (e) {
      console.error("TMDB toggle watchlist failed", e);
      return res.status(500).json({ success: false, error: "Failed to update watchlist status on TMDB" });
    }
  }
  // Safe Mock Fallback
  res.json({ success: true, message: "Mock updated watchlist status successfully!" });
});

app.post("/api/tmdb/media/rate", async (req, res) => {
  const { session_id, media_type, media_id, value } = req.body;
  if (process.env.TMDB_API_KEY && session_id && session_id !== "mock_session_id_abcdef") {
    try {
      const data = await fetchTmdbWithMethod(`/${media_type}/${media_id}/rating`, "POST", {
        value: parseFloat(value)
      }, { session_id });
      return res.json({ success: true, results: data });
    } catch (e) {
      console.error("TMDB rate media failed", e);
      return res.status(500).json({ success: false, error: "Failed to submit rating to TMDB" });
    }
  }
  // Safe Mock Fallback
  res.json({ success: true, message: "Mock rating registered successfully on TMDB!" });
});

app.get("/api/tmdb/account/watchlist", async (req, res) => {
  const { session_id, account_id } = req.query;
  if (process.env.TMDB_API_KEY && account_id && session_id && session_id !== "mock_session_id_abcdef") {
    try {
      const movies = await fetchTmdbWithMethod(`/account/${account_id}/watchlist/movies`, "GET", null, { session_id: session_id as string });
      const tv = await fetchTmdbWithMethod(`/account/${account_id}/watchlist/tv`, "GET", null, { session_id: session_id as string });
      
      const combined = [
        ...(movies.results || []).map((m: any) => ({ ...m, media_type: "movie" })),
        ...(tv.results || []).map((t: any) => ({ ...t, media_type: "tv" }))
      ];
      return res.json({ success: true, results: combined });
    } catch (e) {
      console.error("TMDB get watchlist failed", e);
      return res.status(500).json({ success: false, error: "Failed to fetch watchlist from TMDB" });
    }
  }
  
  // Mock Fallback Watchlist
  res.json({
    success: true,
    results: [
      {
        id: 27205,
        title: "Inception",
        media_type: "movie",
        poster_path: "/oYu230gZ0M6r7al2vCzbV7IwtjW.jpg",
        backdrop_path: "/s3T3hCO626Aq68In66i2Yg8r8qn.jpg",
        vote_average: 8.4,
        release_date: "2010-07-15",
        overview: "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets, is offered a chance to regain his old life as payment for a task considered to be impossible: \"inception\"."
      },
      {
        id: 1399,
        name: "Game of Thrones",
        media_type: "tv",
        poster_path: "/1XS1oqXOy680lhlanXvN868z9OI.jpg",
        backdrop_path: "/7q9uieP7vT8XGatX36N8v06gR6r.jpg",
        vote_average: 8.4,
        first_air_date: "2011-04-17",
        overview: "Seven noble families fight for control of the mythical land of Westeros. Friction between the houses leads to full-scale war."
      },
      {
        id: 157336,
        title: "Interstellar",
        media_type: "movie",
        poster_path: "/gEU2Qv61Z6n2VdjmN3vG6XgLz6B.jpg",
        backdrop_path: "/xJHbUjYgK86H6jo5zz9mH6jo5zz.jpg",
        vote_average: 8.4,
        release_date: "2014-11-05",
        overview: "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage."
      }
    ]
  });
});

app.get("/api/tmdb/account/ratings", async (req, res) => {
  const { session_id, account_id } = req.query;
  if (process.env.TMDB_API_KEY && account_id && session_id && session_id !== "mock_session_id_abcdef") {
    try {
      const movies = await fetchTmdbWithMethod(`/account/${account_id}/rated/movies`, "GET", null, { session_id: session_id as string });
      const tv = await fetchTmdbWithMethod(`/account/${account_id}/rated/tv`, "GET", null, { session_id: session_id as string });
      
      const combined = [
        ...(movies.results || []).map((m: any) => ({ ...m, media_type: "movie" })),
        ...(tv.results || []).map((t: any) => ({ ...t, media_type: "tv" }))
      ];
      return res.json({ success: true, results: combined });
    } catch (e) {
      console.error("TMDB get ratings failed", e);
      return res.status(500).json({ success: false, error: "Failed to fetch ratings from TMDB" });
    }
  }

  // Mock Fallback Ratings
  res.json({
    success: true,
    results: [
      {
        id: 278,
        title: "The Shawshank Redemption",
        media_type: "movie",
        poster_path: "/9cqN00XgU2760rOEV6ZJvX7W6Sg.jpg",
        backdrop_path: "/kXfqYm2v8EXHTzgV9rRh04pYg6b.jpg",
        vote_average: 8.7,
        rating: 10,
        release_date: "1994-09-23",
        overview: "Framed in the 1940s for the double murder of his wife and her lover, upstanding banker Andy Dufresne begins a new life at the Shawshank prison."
      },
      {
        id: 466272,
        title: "Spider-Man: Into the Spider-Verse",
        media_type: "movie",
        poster_path: "/iiIK66clS08OKYUNZgh4Cg96e6r.jpg",
        backdrop_path: "/3N9is8gD5gY8Mh5gY8Mh5gY8Mh5.jpg",
        vote_average: 8.4,
        rating: 9,
        release_date: "2018-12-06",
        overview: "Miles Morales is juggling his life between being a high school student and being Spider-Man. However, when Wilson \"Kingpin\" Fiskuses a super collider, another Spider-Man from another dimension, Peter Parker, accidentally winds up in Miles' dimension."
      }
    ]
  });
});

// ---------------------------------------------------------
// VITE DEV SERVER AND PRODUCTION ASSETS HANDLING
// ---------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CineVerse server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
