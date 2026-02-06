
import React, { useState, useEffect } from 'react';
import { User, Tab } from '../types';

interface ColorClashGameProps {
  user: User;
  onUpdateUser: (data: Partial<User>) => void;
  onAddCharms: (amount: number) => void;
  onExit: () => void;
}

const ColorClashGame: React.FC<ColorClashGameProps> = ({ user, onUpdateUser, onAddCharms, onExit }) => {
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'result'>('lobby');
  const [grid, setGrid] = useState<(string | null)[]>(Array(100).fill(null));
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes
  const [friends, setFriends] = useState<User[]>([]);
  const [opponent, setOpponent] = useState<User | null>(null);
  const [chatMessages, setChatMessages] = useState<{name: string, text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [hasRewarded, setHasRewarded] = useState(false);
  const [showQuitWarning, setShowQuitWarning] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('beyou_users_db') || '[]');
    setFriends(saved.filter((u: User) => user.friends.includes(u.id)));
  }, [user.friends]);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameState('result');
          return 0;
        }
        return prev - 1;
      });

      // Opponent AI Simulation (Painting Red)
      setGrid(prev => {
        const next = [...prev];
        const nonRedIndices = next.map((v, i) => v !== 'red' ? i : null).filter(v => v !== null) as number[];
        if (nonRedIndices.length > 0 && Math.random() > 0.45) {
          const randIdx = nonRedIndices[Math.floor(Math.random() * nonRedIndices.length)];
          next[randIdx] = 'red';
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState]);

  // Award charms immediately when reaching result screen
  useEffect(() => {
    if (gameState === 'result' && !hasRewarded) {
      const blueCount = grid.filter(c => c === 'blue').length;
      const redCount = grid.filter(c => c === 'red').length;
      onAddCharms(blueCount >= redCount ? 2 : 1);
      setHasRewarded(true);
    }
  }, [gameState, grid, onAddCharms, hasRewarded]);

  const startGame = (opp: User | null = null) => {
    setOpponent(opp || { 
      id: 'bot', 
      name: 'Rival_' + Math.floor(Math.random() * 99), 
      avatar: 'https://picsum.photos/seed/rival/100' 
    } as User);
    setGrid(Array(100).fill(null));
    setTimeLeft(180);
    setHasRewarded(false);
    setGameState('playing');
  };

  const handleForceQuit = () => {
    const banUntil = Date.now() + 5 * 60 * 1000;
    onUpdateUser({ arenaBanUntil: banUntil });
    onExit();
  };

  const paintSquare = (idx: number) => {
    if (grid[idx] !== 'blue') {
      const newGrid = [...grid];
      newGrid[idx] = 'blue';
      setGrid(newGrid);
    }
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    setChatMessages([...chatMessages, { name: user.name, text: chatInput }]);
    setChatInput('');
  };

  const blueCount = grid.filter(c => c === 'blue').length;
  const redCount = grid.filter(c => c === 'red').length;

  if (gameState === 'lobby') {
    return (
      <div className="min-h-full bg-[#0a0b10] p-6 flex flex-col">
        <header className="flex items-center gap-4 mb-10">
           <button onClick={onExit} className="text-gray-500"><i className="fa-solid fa-chevron-left text-xl"></i></button>
           <h1 className="text-3xl font-black text-white italic uppercase tracking-tighter">Color Clash</h1>
        </header>

        <div className="flex-1 flex flex-col gap-6">
           <div className="bg-blue-600/10 border border-blue-600/20 p-8 rounded-[48px] text-center shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent pointer-events-none"></div>
              <i className="fa-solid fa-palette text-6xl text-blue-400 mb-6 drop-shadow-xl"></i>
              <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-2">Painting War</h2>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-relaxed">Tap the 10x10 grid to paint it BLUE.<br/>Rival paints RED. Conquer the arena!</p>
              
              <button 
                onClick={() => startGame()}
                className="w-full bg-blue-600 text-white font-black py-5 rounded-[24px] uppercase tracking-widest mt-8 shadow-xl shadow-blue-600/20 active:scale-95 transition-all"
              >
                Find Rival
              </button>
           </div>

           <div className="flex-1 bg-[#111218] border border-white/5 rounded-[48px] p-6 flex flex-col overflow-hidden">
              <h3 className="text-xs font-black text-white italic uppercase tracking-widest mb-6">Challenge Friends</h3>
              <div className="flex-1 overflow-y-auto space-y-4">
                 {friends.length === 0 ? (
                    <div className="text-center py-10 opacity-20">
                       <i className="fa-solid fa-users-slash text-4xl mb-3"></i>
                       <p className="text-[10px] uppercase font-black">Lobby Empty</p>
                    </div>
                 ) : (
                    friends.map(f => (
                       <div key={f.id} className="flex items-center justify-between p-4 bg-white/5 rounded-3xl border border-white/5">
                          <div className="flex items-center gap-3">
                             <img src={f.avatar} className="w-10 h-10 rounded-xl object-cover" alt="p" />
                             <div>
                                <h4 className="text-white font-black uppercase italic text-[11px]">{f.name}</h4>
                                <span className="text-[7px] text-green-500 font-black uppercase tracking-widest">Active</span>
                             </div>
                          </div>
                          <button onClick={() => startGame(f)} className="bg-white/10 hover:bg-white/20 text-blue-400 font-black px-4 py-2 rounded-xl text-[9px] uppercase tracking-tighter transition-all">Invite</button>
                       </div>
                    ))
                 )}
              </div>
           </div>
        </div>
      </div>
    );
  }

  if (gameState === 'playing') {
    return (
      <div className="fixed inset-0 z-[200] bg-[#0a0b10] flex flex-col">
        {/* DESERTION WARNING MODAL */}
        {showQuitWarning && (
           <div className="fixed inset-0 z-[300] bg-black/90 backdrop-blur-md flex items-center justify-center p-6">
              <div className="bg-[#111218] w-full max-w-[360px] p-10 rounded-[48px] border border-rose-500/30 text-center shadow-2xl shadow-rose-500/10">
                 <i className="fa-solid fa-skull-crossbones text-rose-500 text-5xl mb-6"></i>
                 <h3 className="text-white font-black italic uppercase text-2xl tracking-tighter mb-4">Desertion Penalty</h3>
                 <p className="text-gray-400 text-[11px] font-medium leading-relaxed mb-10">Exiting the battlefield will lock you out of the Arena for <span className="text-rose-500 font-black uppercase">5 minutes</span>. Do you still wish to retreat?</p>
                 <div className="space-y-3">
                    <button onClick={handleForceQuit} className="w-full bg-rose-600 text-white font-black py-4 rounded-2xl uppercase text-[10px] tracking-widest active:scale-95 transition-all">Yes, Retreat</button>
                    <button onClick={() => setShowQuitWarning(false)} className="w-full bg-white/5 border border-white/10 text-gray-400 font-black py-4 rounded-2xl uppercase text-[10px] tracking-widest active:scale-95 transition-all">Stay and Fight</button>
                 </div>
              </div>
           </div>
        )}

        {/* Territory HUD */}
        <div className="p-6 bg-[#111218] rounded-b-[40px] border-b border-white/5 shadow-2xl flex items-center justify-between">
           <div className="flex items-center gap-3">
              <button onClick={() => setShowQuitWarning(true)} className="w-8 h-8 bg-white/5 rounded-full flex items-center justify-center text-gray-500 border border-white/5 mr-2">
                 <i className="fa-solid fa-chevron-left text-xs"></i>
              </button>
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-blue-600/40">{blueCount}</div>
              <div className="text-left">
                 <p className="text-[8px] text-gray-500 font-black uppercase">Your Power</p>
                 <p className="text-xs font-black italic text-blue-400">BLUE</p>
              </div>
           </div>
           
           <div className="bg-black/40 px-5 py-2 rounded-2xl border border-white/5 text-center">
              <p className="text-2xl font-black italic text-white leading-none font-mono">
                {Math.floor(timeLeft/60)}:{(timeLeft%60).toString().padStart(2, '0')}
              </p>
           </div>

           <div className="flex items-center gap-3 flex-row-reverse">
              <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-red-600/40">{redCount}</div>
              <div className="text-right">
                 <p className="text-[8px] text-gray-500 font-black uppercase">Opponent</p>
                 <p className="text-xs font-black italic text-red-500">RED</p>
              </div>
           </div>
        </div>

        {/* 10x10 PAINTING GRID */}
        <div className="flex-1 flex items-center justify-center p-4">
           <div className="grid grid-cols-10 gap-0.5 bg-white/5 p-1 rounded-2xl shadow-inner border border-white/5">
              {grid.map((c, i) => (
                <div 
                  key={i} 
                  onClick={() => paintSquare(i)} 
                  className={`w-8 h-8 rounded-sm transition-all duration-150 active:scale-75 ${
                    c === 'blue' ? 'bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.6)]' : 
                    c === 'red' ? 'bg-red-500' : 'bg-white/10'
                  }`}
                ></div>
              ))}
           </div>
        </div>

        {/* Battle Chat */}
        <div className="px-6 h-36 mb-6">
           <div className="h-full bg-[#111218] rounded-[32px] border border-white/5 flex flex-col p-4 shadow-2xl">
              <div className="flex-1 overflow-y-auto space-y-1 mb-2">
                 {chatMessages.map((m, i) => (
                    <div key={i} className="text-[9px]">
                       <span className="font-black italic text-blue-400 uppercase mr-2">{m.name}:</span>
                       <span className="text-gray-300 font-medium">{m.text}</span>
                    </div>
                 ))}
                 {chatMessages.length === 0 && <p className="text-center py-2 text-[8px] text-gray-600 font-black uppercase tracking-[0.2em]">Territory Chat Active</p>}
              </div>
              <div className="flex gap-2">
                 <input 
                   value={chatInput} 
                   onChange={e => setChatInput(e.target.value)} 
                   onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                   className="flex-1 bg-black/50 border border-white/5 rounded-xl px-4 text-[10px] text-white font-medium outline-none" 
                   placeholder="Battle message..." 
                 />
                 <button onClick={handleSendMessage} className="bg-blue-600 w-10 h-10 rounded-xl flex items-center justify-center text-white"><i className="fa-solid fa-paper-plane text-xs"></i></button>
              </div>
           </div>
        </div>
      </div>
    );
  }

  if (gameState === 'result') {
    const winner = blueCount >= redCount;
    return (
      <div className="fixed inset-0 z-[250] bg-black/95 flex items-center justify-center p-6 backdrop-blur-xl">
         <div className="bg-[#111218] w-full max-w-[400px] rounded-[56px] border border-white/5 p-10 text-center shadow-[0_0_100px_rgba(59,130,246,0.15)]">
            <h2 className={`text-5xl font-black italic uppercase tracking-tighter mb-4 ${winner ? 'text-blue-400' : 'text-red-500'}`}>
               {winner ? 'Dominated!' : 'Defeated!'}
            </h2>
            <p className="text-gray-500 font-black text-[10px] uppercase tracking-widest mb-10">Grid Territorial Report</p>
            
            <div className="flex items-center justify-center gap-12 my-10">
               <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-2xl border-4 border-blue-500 flex items-center justify-center bg-blue-500/10 text-3xl font-black text-white italic mb-2">{blueCount}</div>
                  <p className="text-[8px] text-gray-500 font-black uppercase">Your Squares</p>
               </div>
               <div className="text-gray-700 font-black italic text-xl">VS</div>
               <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-2xl border-4 border-red-500 flex items-center justify-center bg-red-500/10 text-3xl font-black text-white italic mb-2">{redCount}</div>
                  <p className="text-[8px] text-gray-500 font-black uppercase">Rival Squares</p>
               </div>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 p-6 rounded-[32px] mb-10">
               <div className="flex items-center justify-center gap-2">
                  <i className="fa-solid fa-gem text-blue-400 text-xl"></i>
                  <span className="text-3xl font-black italic text-white">+{winner ? 2 : 1} Charms</span>
               </div>
            </div>

            <div className="space-y-4">
               <button 
                 onClick={() => startGame(opponent)} 
                 className="w-full bg-blue-600 text-white font-black py-5 rounded-[24px] uppercase tracking-widest shadow-xl shadow-blue-600/20 active:scale-95 transition-all"
               >
                 Rematch
               </button>
               <button 
                 onClick={onExit} 
                 className="w-full bg-white/5 border border-white/10 text-gray-400 font-black py-5 rounded-[24px] uppercase tracking-widest hover:text-white transition-all"
               >
                 Return to Arena
               </button>
            </div>
         </div>
      </div>
    );
  }

  return null;
};

export default ColorClashGame;
