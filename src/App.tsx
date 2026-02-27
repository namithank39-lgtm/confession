import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Send, 
  MessageCircle, 
  Share2, 
  MoreHorizontal, 
  Bell, 
  Menu, 
  Home, 
  Search, 
  Mail, 
  User, 
  Trash2, 
  CheckCircle, 
  Download,
  Lock,
  ArrowLeft,
  X
} from 'lucide-react';
import { Confession } from './types';

// --- Components ---

interface ConfessionCardProps {
  confession: Confession;
  isAdmin?: boolean;
  onDelete?: (id: number) => void | Promise<void>;
  onToggleRead?: (id: number, currentStatus: string) => void | Promise<void>;
}

const ConfessionCard: React.FC<ConfessionCardProps> = ({ confession }) => {
  const date = new Date(confession.timestamp);
  const timeAgo = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-6 parchment-texture relative overflow-hidden"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-rose/10 flex items-center justify-center border border-rose/10">
            <User className="text-rose w-5 h-5" />
          </div>
          <span className="text-xs font-bold text-stone-500 italic">Anonymous • {timeAgo}</span>
        </div>
        <MoreHorizontal className="text-stone-400 w-5 h-5" />
      </div>
      <p className="text-lg leading-relaxed font-serif italic text-stone-900 mb-6">
        "{confession.text}"
      </p>
      <div className="flex items-center gap-6">
        <button className="flex items-center gap-2 group">
          <Heart className="text-rose group-hover:scale-110 transition-transform w-5 h-5" />
          <span className="text-sm font-bold text-stone-600">{confession.likes}</span>
        </button>
        <button className="flex items-center gap-2 group">
          <MessageCircle className="text-stone-400 group-hover:text-lavender w-5 h-5" />
          <span className="text-sm font-bold text-stone-600">{confession.comments}</span>
        </button>
        <button className="flex items-center gap-2 ml-auto">
          <Share2 className="text-stone-400 w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
};

const SubmissionModal = ({ isOpen, onClose, onSubmitSuccess }: { 
  isOpen: boolean; 
  onClose: () => void;
  onSubmitSuccess: () => void;
}) => {
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setIsSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/confessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setMessage('Your confession has been delivered 💖');
        setText('');
        setTimeout(() => {
          setMessage('');
          onSubmitSuccess();
          onClose();
          // The parent component should handle the view change if desired
        }, 2000);
      } else {
        setError(data.error || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      setError('Connection error. Please check your internet and try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-peach-light/80 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-md glass-card rounded-3xl p-8 parchment-texture shadow-2xl"
          >
            <button onClick={onClose} className="absolute top-4 right-4 text-stone-400">
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-serif font-bold text-stone-900 mb-6 text-center">Confess Your Heart</h2>
            
            {message ? (
              <div className="text-center py-12">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4"
                >
                  <Heart className="text-primary fill-primary w-8 h-8" />
                </motion.div>
                <p className="text-lg font-medium text-stone-800">{message}</p>
              </div>
            ) : (
              <>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write your anonymous confession here… 💌"
                  maxLength={1000}
                  className={`w-full h-40 p-4 rounded-2xl bg-white/50 border-peach-warm focus:ring-primary focus:border-primary resize-none font-serif italic text-lg ${error ? 'border-rose ring-rose' : ''}`}
                />
                {error && (
                  <motion.p 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-rose text-sm font-medium mt-2"
                  >
                    {error}
                  </motion.p>
                )}
                <div className="flex justify-between items-center mt-2 mb-6">
                  <span className="text-xs text-stone-400">{text.length}/1000</span>
                  <span className="text-xs text-stone-400 italic">100% anonymous</span>
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !text.trim()}
                  className="w-full py-4 bg-primary text-white rounded-full font-bold text-lg shadow-lg shadow-primary/30 flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                  Send My Confession ❤️
                </button>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'landing' | 'feed'>('landing');
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');

  const fetchConfessions = async () => {
    setIsLoading(true);
    setFetchError('');
    try {
      const res = await fetch('/api/confessions');
      if (res.ok) {
        const data = await res.json();
        setConfessions(data);
      } else {
        const data = await res.json();
        setFetchError(data.error || 'Failed to load whispers.');
      }
    } catch (err) {
      setFetchError('Could not connect to server. Please try again later.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConfessions();
  }, []);

  return (
    <div className="bg-peach-light font-display text-stone-800 min-h-screen">
      <div className="relative w-full min-h-screen flex flex-col bg-gradient-to-b from-peach-light to-[#ffe4d6] overflow-hidden">
        
        {/* Background Decorations */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 left-10 text-rose/30 rotate-12"><Heart className="w-10 h-10 md:w-20 md:h-20" /></div>
          <div className="absolute top-60 right-8 text-lavender/40 -rotate-12"><Heart className="w-8 h-8 md:w-16 md:h-16" /></div>
          <div className="absolute top-1/3 left-4 text-rose/20 rotate-45"><Heart className="w-12 h-12 md:w-24 md:h-24" /></div>
          <div className="absolute bottom-1/4 left-10 text-rose/25 -rotate-90"><Heart className="w-16 h-16 md:w-32 md:h-32" /></div>
          <div className="absolute top-1/2 right-4 text-lavender/20 rotate-12"><Heart className="w-14 h-14 md:w-28 md:h-28" /></div>
        </div>

        {/* Header */}
        <header className="sticky top-0 z-50 backdrop-blur-xl bg-peach-light/80 border-b border-peach-warm/30">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Menu className="text-stone-700 w-6 h-6 md:hidden" />
              <h1 className="text-xl md:text-2xl font-serif font-bold tracking-tight text-stone-900">
                LoveWhisper
              </h1>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              <button onClick={() => setView('landing')} className={`flex items-center gap-2 font-bold uppercase tracking-wider text-xs transition-colors ${view === 'landing' ? 'text-primary' : 'text-stone-500 hover:text-stone-900'}`}>
                <Home className="w-4 h-4" />
                Home
              </button>
              <button onClick={() => setView('feed')} className={`flex items-center gap-2 font-bold uppercase tracking-wider text-xs transition-colors ${view === 'feed' ? 'text-primary' : 'text-stone-500 hover:text-stone-900'}`}>
                <MessageCircle className="w-4 h-4" />
                Whisper Feed
              </button>
              <button className="flex items-center gap-2 font-bold uppercase tracking-wider text-xs text-stone-500 hover:text-stone-900 transition-colors">
                <Search className="w-4 h-4" />
                Discover
              </button>
              <button className="flex items-center gap-2 font-bold uppercase tracking-wider text-xs text-stone-500 hover:text-stone-900 transition-colors">
                <Mail className="w-4 h-4" />
                Inbox
              </button>
            </nav>

            <div className="flex items-center gap-4">
              {view === 'landing' && (
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="hidden md:flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-full font-bold text-sm shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
                >
                  <Heart className="w-4 h-4" />
                  Confess
                </button>
              )}
              <div className="relative">
                <Bell className="text-stone-600 w-6 h-6" />
                <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-primary rounded-full"></span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 relative z-10 max-w-7xl mx-auto w-full px-6 py-8 md:py-12">
          {view === 'landing' ? (
            <div className="grid md:grid-cols-2 gap-12 items-center min-h-[70vh]">
              <div className="flex flex-col items-start text-left space-y-8">
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center"
                >
                  <Heart className="text-primary fill-primary w-10 h-10" />
                </motion.div>
                
                <div className="space-y-4">
                  <h2 className="text-4xl md:text-6xl font-serif font-bold text-stone-900 leading-tight">
                    Share Your <br />
                    <span className="text-primary italic">Secret Whispers</span>
                  </h2>
                  <p className="text-lg md:text-xl text-stone-500 font-serif italic max-w-md">
                    "Your words, safely whispered in the dark. 100% anonymous, 100% heart."
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                  <button 
                    onClick={() => setIsModalOpen(true)}
                    className="px-10 py-5 bg-primary text-white rounded-full font-bold text-lg shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3"
                  >
                    <Heart className="w-6 h-6" />
                    Confess Your Heart
                  </button>
                  <button 
                    onClick={() => setView('feed')}
                    className="px-10 py-5 bg-white/50 backdrop-blur-md border border-peach-warm text-stone-700 rounded-full font-bold text-lg hover:bg-white/80 transition-all flex items-center justify-center gap-3"
                  >
                    <MessageCircle className="w-5 h-5" />
                    View Whispers
                  </button>
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <div className="flex -space-x-3">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-peach-warm flex items-center justify-center overflow-hidden">
                        <img src={`https://picsum.photos/seed/${i+10}/100/100`} alt="user" referrerPolicy="no-referrer" />
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-stone-400 font-medium">
                    Joined by <span className="text-stone-900 font-bold">1,200+</span> anonymous souls
                  </p>
                </div>
              </div>

              <div className="hidden md:block">
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="relative"
                >
                  <div className="absolute -inset-4 bg-primary/10 blur-3xl rounded-full" />
                  <div className="relative glass-card rounded-[3rem] p-10 parchment-texture shadow-2xl space-y-8 border-2 border-white/50">
                    <div className="space-y-4">
                      <div className="w-12 h-1 bg-primary/20 rounded-full" />
                      <p className="text-2xl font-serif italic text-stone-800 leading-relaxed">
                        "I still remember the way you looked at the stars that night. I was looking at you, and I think I've been looking for you in everyone else ever since."
                      </p>
                      <div className="flex items-center gap-2 text-stone-400 italic text-sm">
                        <User className="w-4 h-4" />
                        <span>Someone in Paris • 2m ago</span>
                      </div>
                    </div>
                    
                    <div className="pt-6 border-t border-peach-warm/30 flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 text-rose font-bold">
                          <Heart className="w-5 h-5 fill-rose" />
                          <span>1.2k</span>
                        </div>
                        <div className="flex items-center gap-2 text-stone-400 font-bold">
                          <MessageCircle className="w-5 h-5" />
                          <span>42</span>
                        </div>
                      </div>
                      <Share2 className="text-stone-300 w-5 h-5" />
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Mobile Confession Box (Visible only on mobile landing) */}
              <div className="md:hidden w-full glass-card rounded-3xl p-6 parchment-texture shadow-xl space-y-4">
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="w-full py-12 border-2 border-dashed border-peach-warm rounded-2xl flex flex-col items-center justify-center gap-4 text-stone-400 hover:bg-white/30 transition-colors"
                >
                  <MessageCircle className="w-10 h-10" />
                  <span className="font-serif italic text-lg">Tap to write your confession...</span>
                </button>
                <p className="text-xs text-stone-400 text-center">
                  Your confession is 100% anonymous. We don’t collect names or emails.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-serif font-bold text-stone-900">Whisper Feed</h2>
                  <p className="text-stone-500 italic">{confessions.length} Total Confessions</p>
                </div>
              </div>
              
              {fetchError ? (
                <div className="text-center py-32 glass-card rounded-[2rem] parchment-texture border-rose/20">
                  <div className="w-20 h-20 bg-rose/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <X className="text-rose w-10 h-10" />
                  </div>
                  <p className="text-rose font-serif italic text-lg mb-4">{fetchError}</p>
                  <button 
                    onClick={fetchConfessions}
                    className="px-6 py-2 bg-primary text-white rounded-full font-bold text-sm shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
                  >
                    Try Again
                  </button>
                </div>
              ) : isLoading ? (
                <div className="text-center py-32">
                  <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-stone-400 font-serif italic">Listening for whispers...</p>
                </div>
              ) : confessions.length === 0 ? (
                <div className="text-center py-32 glass-card rounded-[2rem] parchment-texture">
                  <div className="w-20 h-20 bg-peach-warm/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Heart className="text-peach-warm w-10 h-10" />
                  </div>
                  <p className="text-stone-400 font-serif italic text-lg">No whispers have been shared yet...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {confessions.map((c) => (
                    <ConfessionCard 
                      key={c.id} 
                      confession={c} 
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden sticky bottom-0 z-50 bg-peach-light/90 backdrop-blur-2xl border-t border-peach-warm/40 px-8 py-5 flex justify-between items-center">
          <button onClick={() => setView('landing')} className={`flex flex-col items-center gap-1 ${view === 'landing' ? 'text-primary' : 'text-stone-400'}`}>
            <Home className={`w-6 h-6 ${view === 'landing' ? 'fill-primary' : ''}`} />
            <span className="text-[10px] font-bold uppercase tracking-[0.1em]">Home</span>
          </button>
          <button onClick={() => setView('feed')} className={`flex flex-col items-center gap-1 ${view === 'feed' ? 'text-primary' : 'text-stone-400'}`}>
            <MessageCircle className={`w-6 h-6 ${view === 'feed' ? 'fill-primary' : ''}`} />
            <span className="text-[10px] font-bold uppercase tracking-[0.1em]">Feed</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-stone-400">
            <Search className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-[0.1em]">Discover</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-stone-400">
            <User className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-[0.1em]">Me</span>
          </button>
        </nav>

        {/* Submission Modal */}
        <SubmissionModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          onSubmitSuccess={() => {
            fetchConfessions();
            setView('feed');
          }}
        />
      </div>
    </div>
  );
}
