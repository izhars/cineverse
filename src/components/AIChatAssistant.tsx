import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';
import { MessageSquare, X, Send, Sparkles, Film, Compass, Smile } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  suggestedMovies?: Array<{ id: number; mediaType: 'movie' | 'tv'; title: string; poster: string; overview: string }>;
}

export default function AIChatAssistant() {
  const { user, activeProfile } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm_welcome',
      role: 'model',
      text: `Hello ${activeProfile?.name || 'there'}! I am **CineVerse AI**, your personal streaming concierge and movie critic. 

What should we explore tonight? I can suggest mind-bending science fiction, deep psychological character studies, or recommend movies matching your exact current mood! Try asking:
* *"I feel exhausted. Give me some cozy cinematic comfort movies."*
* *"What are some great, fast-paced thrillers like Inception?"*`
    }
  ]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: 'm_' + Date.now(),
      role: 'user',
      text: input
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Map our message formats to standard backend histories
      const history = messages.slice(1).map(m => ({
        role: m.role,
        text: m.text
      }));

      const res = await api.sendChatMessage(userMessage.text, history);

      setMessages(prev => [...prev, {
        id: 'r_' + Date.now(),
        role: 'model',
        text: res.text,
        suggestedMovies: res.suggestedMovies
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: 'r_err_' + Date.now(),
        role: 'model',
        text: "I apologize, but my core neural net is struggling to connect to the sub-space network. Please verify that your `GEMINI_API_KEY` is fully configured in your **Secrets panel**."
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (moodPrompt: string) => {
    setInput(moodPrompt);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {open ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.85, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 50 }}
            className="w-84 md:w-96 h-[500px] glass-premium rounded-2xl flex flex-col shadow-2xl overflow-hidden border border-purple-500/30"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-900/60 via-indigo-950/60 to-purple-950/60 p-4 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-xl bg-purple-500/20 text-purple-400">
                  <Sparkles className="w-4 h-4 animate-spin-slow" />
                </div>
                <div>
                  <h3 className="font-bold text-sm font-display text-white">CineVerse AI Companion</h3>
                  <p className="text-[10px] text-purple-300 font-medium">Equipped with Gemini 3.5 Flash</p>
                </div>
              </div>
              <button 
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar bg-slate-950/20"
            >
              {messages.map((m) => (
                <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`p-3 rounded-2xl text-xs max-w-[85%] leading-relaxed ${m.role === 'user' ? 'bg-purple-600 text-white rounded-tr-none' : 'bg-slate-900/90 text-slate-200 border border-white/5 rounded-tl-none'}`}>
                    {/* Simplified markdown formatter for bolding */}
                    <div className="whitespace-pre-line">
                      {m.text.split('**').map((chunk, index) => 
                        index % 2 === 1 ? <strong key={index} className="text-purple-300 font-extrabold">{chunk}</strong> : chunk
                      )}
                    </div>
                  </div>

                  {/* Render Suggested movies from AI critique */}
                  {m.suggestedMovies && m.suggestedMovies.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-2 w-full max-w-[85%]">
                      {m.suggestedMovies.map((movie) => {
                        const poster = movie.poster || 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=300&q=80';
                        return (
                          <div 
                            key={movie.id}
                            onClick={() => {
                              navigate(`/detail/${movie.mediaType || 'movie'}/${movie.id}`);
                              setOpen(false);
                            }}
                            className="bg-slate-900/60 hover:bg-purple-950/30 border border-white/5 rounded-xl p-1.5 flex flex-col gap-1.5 cursor-pointer hover:border-purple-500/30 transition-all group"
                          >
                            <img 
                              src={poster} 
                              alt={movie.title} 
                              className="h-28 w-full object-cover rounded-lg group-hover:scale-[1.02] transition-transform" 
                            />
                            <h4 className="text-[10px] font-bold text-white truncate px-1">{movie.title}</h4>
                            <p className="text-[8px] text-slate-400 line-clamp-2 px-1 leading-snug">{movie.overview}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-purple-400 font-medium">
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce delay-100" />
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce delay-200" />
                  <span>AI Critic is synthesizing...</span>
                </div>
              )}
            </div>

            {/* Suggestions buttons */}
            <div className="p-2 border-t border-white/5 bg-slate-950/40 flex gap-1.5 overflow-x-auto no-scrollbar">
              <button 
                onClick={() => handleSuggestionClick("Give me a cozy comfort movie.")}
                className="flex-none px-2.5 py-1 text-[10px] rounded-full bg-slate-900 hover:bg-purple-900/20 text-slate-300 border border-white/5 hover:border-purple-500/30 transition-all"
              >
                🍿 Cozy Movies
              </button>
              <button 
                onClick={() => handleSuggestionClick("Suggest 3 mind-benders like Interstellar.")}
                className="flex-none px-2.5 py-1 text-[10px] rounded-full bg-slate-900 hover:bg-purple-900/20 text-slate-300 border border-white/5 hover:border-purple-500/30 transition-all"
              >
                🧠 Mind-Benders
              </button>
              <button 
                onClick={() => handleSuggestionClick("Find something dark and mysterious to binge.")}
                className="flex-none px-2.5 py-1 text-[10px] rounded-full bg-slate-900 hover:bg-purple-900/20 text-slate-300 border border-white/5 hover:border-purple-500/30 transition-all"
              >
                🕵️ Dark & Mystery
              </button>
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-white/5 bg-slate-900/60 flex items-center gap-2">
              <input 
                type="text" 
                placeholder="Ask about directors, films, moods..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-slate-950 border border-white/5 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-purple-500 text-white"
                disabled={loading}
              />
              <button 
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-40 disabled:hover:bg-purple-600 transition-colors shadow-lg"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.button 
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setOpen(true)}
            className="w-14 h-14 rounded-full bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 flex items-center justify-center text-white shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50 glow-purple border border-purple-400/40 relative group"
          >
            <MessageSquare className="w-6 h-6 fill-current group-hover:rotate-12 transition-transform duration-300" />
            <Sparkles className="absolute -top-1 -right-1 w-4.5 h-4.5 text-yellow-300 fill-current animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
