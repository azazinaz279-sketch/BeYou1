
import React, { useState, useEffect } from 'react';
import { User, Tab } from '../types';

interface MysteryGiftGameProps {
  user: User;
  onUpdateUser: (data: Partial<User>) => void;
  onAddCharms: (amount: number) => void;
  onExit: () => void;
}

const GIFTS = [
  { name: 'Luxury Car', icon: 'fa-car-side', color: 'bg-yellow-400', shadow: 'shadow-yellow-400/50' },
  { name: 'Private Jet', icon: 'fa-plane', color: 'bg-blue-400', shadow: 'shadow-blue-400/50' },
  { name: 'Diamond Ring', icon: 'fa-ring', color: 'bg-cyan-300', shadow: 'shadow-cyan-300/50' },
  { name: 'Golden Crown', icon: 'fa-crown', color: 'bg-amber-500', shadow: 'shadow-amber-500/50' },
  { name: 'Royal Palace', icon: 'fa-fort-awesome', color: 'bg-indigo-400', shadow: 'shadow-indigo-400/50' },
  { name: 'Super Yacht', icon: 'fa-ship', color: 'bg-slate-400', shadow: 'shadow-slate-400/50' },
];

const MysteryGiftGame: React.FC<MysteryGiftGameProps> = ({ user, onUpdateUser, onAddCharms, onExit }) => {
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'result'>('lobby');
  const [currentGift, setCurrentGift] = useState(GIFTS[0]);
  const [blurAmount, setBlurAmount] = useState(40);
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [chatMessages, setChatMessages] = useState<{name: string, text: string, type?: 'system' | 'opponent'}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [friends, setFriends] = useState<User[]>([]);
  const [hasRewarded, setHasRewarded] = useState(false);
  const [showQuitWarning, setShowQuitWarning] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('beyou_users_db') || '[]');
    setFriends(saved.filter((u: User) => user.friends.includes(u.id)));
  }, [user.friends]);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const interval = setInterval(() => {
      setBlurAmount(prev => {
        if (prev <= 0) return 0;
        return prev - 0.5; // Smooth unblur over 10-15s
      });
    }, 100);

    return () => clearInterval(interval);
  }, [gameState, round]);

  // Award charms immediately when reaching result screen
  useEffect(() => {
    if (gameState === 'result' && !hasRewarded) {
      onAddCharms(score >= oppScore ? 2 : 1);
      setHasRewarded(true);
    }
  }, [gameState, score, oppScore, onAddCharms, hasRewarded]);

  const startGame = (opp: User | null = null) => {
    setGameState('playing');
    setRound(1);
    setScore(0);
    setOppScore(0);
    setChatMessages([{ name: 'SYSTEM', text: 'Battle started! Guess the first gift.', type: 'system' }]);
    setHasRewarded(false);
    nextRound();
  };

  const handleForceQuit = () => {
    const banUntil = Date.now() + 5 * 60 * 1000;
    onUpdateUser({ arenaBanUntil: banUntil });
    onExit();
  };

  const nextRound = () => {
    const nextGift = GIFTS[Math.floor(Math.random() * GIFTS.length)];
    setCurrentGift(nextGift);
    setBlurAmount(40);
  };

  const handleSendMessage = () => {
    if (!chatInput.trim() || gameState !== 'playing') return;
    
    const msg = chatInput.toLowerCase().trim();
    const correct = currentGift.name.toLowerCase();
    
    setChatMessages(prev => [...prev, { name: user.name, text: chatInput }]);
    
    if (msg === correct) {
      setScore(prev => prev + 1);
      setChatMessages(prev => [...prev, { name: 'SYSTEM', text: `CORRECT! It was ${currentGift.name}!`, type: 'system' }]);
      if (round < 5) {
        setRound(r => r + 1);
        nextRound();
      } else {
        setGameState('result');
      }
    } else {
      // Simulate opponent AI behavior
      if (Math.random() > 0.6) {
        const reactionTime = (40 - blurAmount) > 20 ? 1500 : 4000;
        setTimeout(() => {
          if (gameState === 'playing' && blurAmount < 25) {
            setOppScore(o => o + 1);
            setChatMessages(prev => [...prev, { name: 'Rival', text: currentGift.name, type: 'opponent' }]);
            setChatMessages(prev => [...prev, { name: 'SYSTEM', text: `Rival guessed it: ${currentGift.name}!`, type: 'system' }]);
            if (round < 5) {
               setRound(r => r + 1);
               nextRound();
            } else {
               setGameState('result');
            }
          }
        }, reactionTime);
      }
    }
    setChatInput('');
  };

  if (gameState === 'lobby') {
    return (
      <div className="min-h-full bg-[#0a0b10] p-6 flex flex-col">
        <header className="flex items-center gap-4 mb-10">
           <button onClick={onExit} className="text-gray-500"><i className="fa-solid fa-chevron-left text-xl"></i></button>
           <h1 className="text-3xl font-black text-white italic uppercase tracking-tighter">Mystery Gift</h1>
        </header>

        <div className="flex-1 flex flex-col gap-6">
           <div className="bg-amber-600/10 border border-amber-600/20 p-8 rounded-[48px] text-center shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-amber-500/10 to-transparent pointer-events-none"></div>
              <i className="fa-solid fa-gift text-6xl text-amber-400 mb-6 drop-shadow-xl"></i>
              <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-2">Guess the Gift</h2>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-relaxed">The image unblurs over 10s.<br/>Be the FIRST to type the name in chat!</p>
              
              <button 
                onClick={() => startGame()}
                className="w-full bg-amber-600 text-black font-black py-5 rounded-[24px] uppercase tracking-widest mt-8 shadow-xl shadow-amber-600/20 active:scale-95 transition-all"
              >
                Start Guessing
              </button>
           </div>

           <div className="flex-1 bg-[#111218] border border-white/5 rounded-[48px] p-6 flex flex-col overflow-hidden">
              <h3 className="text-xs font-black text-white italic uppercase tracking-widest mb-6">Battle a Legend</h3>
              <div className="flex-1 overflow-y-auto space-y-4">
                 {friends.map(f => (
                    <div key={f.id} className="flex items-center justify-between p-4 bg-white/5 rounded-3xl border border-white/5">
                       <div className="flex items-center gap-3">
                          <img src={f.avatar} className="w-10 h-10 rounded-xl object-cover" alt="p" />
                          <span className="text-white font-black uppercase italic text-[11px]">{f.name}</span>
                       </div>
                       <button onClick={() => startGame(f)} className="bg-white/10 hover:bg-white/20 text-amber-400 font-black px-4 py-2 rounded-xl text-[9px] uppercase tracking-tighter transition-all">Invite</button>
                    </div>
                 ))}
                 {friends.length === 0 && (
                   <div className="text-center py-10 opacity-20">
                      <p className="text-[10px] uppercase font-black">No friends online</p>
                   </div>
                 )}
              </div>
           </div>
        </div>
      </div>
    );
  }

  if (gameState === 'playing') {
    return (
      <div className="fixed inset-0 z-[200] bg-[#0a0b10] flex flex-col pb-6">
        {/* DESERTION WARNING MODAL */}
        {showQuitWarning && (
           <div className="fixed inset-0 z-[300] bg-black/90 backdrop-blur-md flex items-center justify-center p-6">
              <div className="bg-[#111218] w-full max-w-[360px] p-10 rounded-[48px] border border-rose-500/30 text-center shadow-2xl shadow-rose-500/10">
                 <i className="fa-solid fa-ban text-rose-500 text-5xl mb-6"></i>
                 <h3 className="text-white font-black italic uppercase text-2xl tracking-tighter mb-4">Coward's Retreat?</h3>
                 <p className="text-gray-400 text-[11px] font-medium leading-relaxed mb-10">Fleeing now will cause a <span className="text-rose-500 font-black uppercase">5-minute lockout</span> from the arena. The gift will remain a mystery. Exit anyway?</p>
                 <div className="space-y-3">
                    <button onClick={handleForceQuit} className="w-full bg-rose-600 text-white font-black py-4 rounded-2xl uppercase text-[10px] tracking-widest active:scale-95 transition-all">Yes, lock me out</button>
                    <button onClick={() => setShowQuitWarning(false)} className="w-full bg-white/5 border border-white/10 text-gray-400 font-black py-4 rounded-2xl uppercase text-[10px] tracking-widest active:scale-95 transition-all">Stay and Solve</button>
                 </div>
              </div>
           </div>
        )}

        {/* Progress HUD */}
        <div className="p-6 bg-[#111218] rounded-b-[40px] border-b border-white/5 shadow-2xl flex items-center justify-between">
           <div className="flex items-center gap-3">
              <button onClick={() => setShowQuitWarning(true)} className="w-8 h-8 bg-white/5 rounded-full flex items-center justify-center text-gray-500 border border-white/5 mr-2">
                 <i className="fa-solid fa-chevron-left text-xs"></i>
              </button>
              <div className="text-center">
                 <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest">Stage</p>
                 <p className="text-lg font-black text-white italic">{round} / 5</p>
              </div>
           </div>
           
           <div className="flex items-center gap-10">
              <div className="text-center">
                 <p className="text-[8px] text-amber-400 font-black uppercase tracking-widest">You</p>
                 <p className="text-3xl font-black text-white italic leading-none">{score}</p>
              </div>
              <div className="text-gray-800 font-black text-xs">VS</div>
              <div className="text-center">
                 <p className="text-[8px] text-rose-500 font-black uppercase tracking-widest">Rival</p>
                 <p className="text-3xl font-black text-white italic leading-none">{oppScore}</p>
              </div>
           </div>
        </div>

        {/* UNBLURRING VISUAL */}
        <div className="flex-1 flex flex-col items-center justify-center p-8">
           <div 
             className={`w-52 h-52 rounded-[60px] ${currentGift.color} flex items-center justify-center text-white shadow-2xl ${currentGift.shadow} transition-all duration-300 relative`}
             style={{ filter: `blur(${blurAmount}px)` }}
           >
              <i className={`fa-solid ${currentGift.icon} text-8xl`}></i>
           </div>
           
           <div className="mt-12 w-full max-w-[200px] h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <div className="h-full bg-amber-500 transition-all duration-300" style={{ width: `${((40 - blurAmount) / 40) * 100}%` }}></div>
           </div>
           <p className="mt-4 text-[9px] text-gray-600 font-black uppercase tracking-[0.3em] animate-pulse">Unblurring Momentum...</p>
        </div>

        {/* PRIMARY CHAT INTERFACE (Game Focus) */}
        <div className="px-6 h-64">
           <div className="h-full bg-[#111218] rounded-[40px] border border-white/5 flex flex-col p-5 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none"></div>
              <div className="flex-1 overflow-y-auto space-y-2 mb-4 pr-2">
                 {chatMessages.map((m, i) => (
                    <div key={i} className={`flex items-start gap-2 ${m.type === 'system' ? 'justify-center my-2' : ''}`}>
                       {m.type === 'system' ? (
                          <span className="bg-amber-500/10 text-amber-500 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border border-amber-500/20 italic">
                             {m.text}
                          </span>
                       ) : (
                          <div className={`text-[10px] ${m.type === 'opponent' ? 'text-rose-400' : 'text-white'}`}>
                             <span className="font-black italic uppercase mr-2">{m.name}:</span>
                             <span className="font-medium text-gray-300">{m.text}</span>
                          </div>
                       )}
                    </div>
                 ))}
                 {chatMessages.length === 0 && <p className="text-center py-10 text-[8px] text-gray-700 font-black uppercase tracking-widest">Type the answer here!</p>}
              </div>
              
              <div className="flex gap-2 items-center">
                 <div className="flex-1 relative">
                    <input 
                      value={chatInput} 
                      onChange={e => setChatInput(e.target.value)} 
                      onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                      className="w-full bg-black/60 border border-white/10 rounded-2xl py-4 px-5 text-[11px] text-white font-black italic outline-none focus:border-amber-500 transition-all" 
                      placeholder="Guess the name..." 
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-3">
                       <i className="fa-solid fa-microphone text-gray-700 text-xs"></i>
                    </div>
                 </div>
                 <button onClick={handleSendMessage} className="bg-amber-600 w-12 h-12 rounded-2xl flex items-center justify-center text-black shadow-lg shadow-amber-600/20 active:scale-90 transition-transform">
                    <i className="fa-solid fa-paper-plane text-sm"></i>
                 </button>
              </div>
           </div>
        </div>
      </div>
    );
  }

  if (gameState === 'result') {
    const winner = score >= oppScore;
    return (
      <div className="fixed inset-0 z-[250] bg-black/95 flex items-center justify-center p-6 backdrop-blur-xl">
         <div className="bg-[#111218] w-full max-w-[400px] rounded-[56px] border border-white/5 p-10 text-center shadow-[0_0_100px_rgba(245,158,11,0.15)]">
            <h2 className={`text-5xl font-black italic uppercase tracking-tighter mb-4 ${winner ? 'text-amber-400' : 'text-gray-500'}`}>
               {winner ? 'Perceptive!' : 'Too Slow!'}
            </h2>
            <p className="text-gray-500 font-black text-[10px] uppercase tracking-widest mb-10">Guess Battle Results</p>
            
            <div className="grid grid-cols-2 gap-10 my-10">
               <div>
                  <p className="text-4xl font-black text-white italic">{score}</p>
                  <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mt-1">Correct Guesses</p>
               </div>
               <div>
                  <p className="text-4xl font-black text-white italic">{oppScore}</p>
                  <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mt-1">Rival Guesses</p>
               </div>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-[32px] mb-10">
               <div className="flex items-center justify-center gap-2">
                  <i className="fa-solid fa-wand-magic-sparkles text-amber-400 text-xl"></i>
                  <span className="text-3xl font-black italic text-white">+{winner ? 2 : 1} Charms</span>
               </div>
            </div>

            <div className="space-y-4">
               <button 
                 onClick={() => startGame()} 
                 className="w-full bg-amber-600 text-black font-black py-5 rounded-[24px] uppercase tracking-widest shadow-xl shadow-amber-600/20 active:scale-95 transition-all"
               >
                 Rematch
               </button>
               <button 
                 onClick={onExit} 
                 className="w-full bg-white/5 border border-white/10 text-gray-400 font-black py-5 rounded-[24px] uppercase tracking-widest hover:text-white transition-all"
               >
                 Exit to Lobby
               </button>
            </div>
         </div>
      </div>
    );
  }

  return null;
};

export default MysteryGiftGame;
