
import React, { useState, useEffect, useRef } from 'react';
import { User, getTagForCharms, Tab } from '../types';

interface PictureMatchGameProps {
  user: User;
  onUpdateUser: (data: Partial<User>) => void;
  onAddCharms: (amount: number) => void;
  onExit: () => void;
}

const FRUITS = [
  { icon: 'fa-apple-whole', color: 'text-rose-500' },
  { icon: 'fa-lemon', color: 'text-yellow-400' },
  { icon: 'fa-carrot', color: 'text-orange-500' },
  { icon: 'fa-leaf', color: 'text-green-500' },
  { icon: 'fa-pepper-hot', color: 'text-red-600' },
  { icon: 'fa-egg', color: 'text-white' },
  { icon: 'fa-cloud-meatball', color: 'text-indigo-400' },
  { icon: 'fa-ice-cream', color: 'text-pink-400' },
];

const PictureMatchGame: React.FC<PictureMatchGameProps> = ({ user, onUpdateUser, onAddCharms, onExit }) => {
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'result'>('lobby');
  const [grid, setGrid] = useState<number[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(300);
  const [chatMessages, setChatMessages] = useState<{name: string, text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [friends, setFriends] = useState<User[]>([]);
  const [opponent, setOpponent] = useState<User | null>(null);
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
      if (Math.random() > 0.8) setOpponentScore(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState]);

  const startGame = (opp: User | null = null) => {
    setOpponent(opp || { 
      id: 'random', 
      name: 'Legend_' + Math.floor(Math.random() * 999), 
      avatar: 'https://picsum.photos/seed/random/100',
      lifetimeCharms: 5000 
    } as User);
    setGrid(Array(16).fill(0).map(() => Math.floor(Math.random() * FRUITS.length)));
    setScore(0);
    setOpponentScore(0);
    setTimeLeft(300);
    setGameState('playing');
    // Increment Task
    onUpdateUser({ taskProgress: { ...user.taskProgress, pictureMatchPlayed: (user.taskProgress.pictureMatchPlayed || 0) + 1 } });
  };

  const handleForceQuit = () => {
    const banUntil = Date.now() + 5 * 60 * 1000;
    onUpdateUser({ arenaBanUntil: banUntil });
    onExit();
  };

  const handleTileClick = (index: number) => {
    if (selectedIndices.includes(index)) {
      setSelectedIndices(selectedIndices.filter(i => i !== index));
      return;
    }
    const newSelected = [...selectedIndices, index];
    if (newSelected.length === 3) {
      const types = newSelected.map(idx => grid[idx]);
      if (types[0] === types[1] && types[1] === types[2]) {
        setScore(prev => prev + 1);
        const newGrid = [...grid];
        newSelected.forEach(idx => { newGrid[idx] = Math.floor(Math.random() * FRUITS.length); });
        setGrid(newGrid);
        setSelectedIndices([]);
      } else {
        setSelectedIndices([index]);
      }
    } else {
      setSelectedIndices(newSelected);
    }
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    setChatMessages([...chatMessages, { name: user.name, text: chatInput }]);
    setChatInput('');
  };

  if (gameState === 'lobby') {
    return (
      <div className="min-h-full bg-[#0a0b10] p-6 flex flex-col">
        <header className="flex items-center gap-4 mb-10">
           <button onClick={onExit} className="text-gray-500"><i className="fa-solid fa-chevron-left text-xl"></i></button>
           <h1 className="text-3xl font-black text-white italic uppercase tracking-tighter">Picture Match</h1>
        </header>
        <div className="flex-1 flex flex-col gap-6">
           <div className="bg-indigo-600/10 border border-indigo-600/20 p-8 rounded-[48px] text-center shadow-2xl relative overflow-hidden">
              <i className="fa-solid fa-apple-whole text-6xl text-indigo-400 mb-6 drop-shadow-lg"></i>
              <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-2">Social Arena</h2>
              <button onClick={() => startGame()} className="w-full bg-indigo-600 text-white font-black py-5 rounded-[24px] uppercase tracking-widest mt-8 shadow-xl active:scale-95 transition-all">Random Match</button>
           </div>
           <div className="flex-1 bg-[#111218] border border-white/5 rounded-[48px] p-6 flex flex-col">
              <h3 className="text-xs font-black text-white italic uppercase tracking-widest mb-6">Invite Legends</h3>
              <div className="flex-1 overflow-y-auto space-y-4">
                 {friends.map(f => (
                   <div key={f.id} className="flex items-center justify-between p-4 bg-white/5 rounded-3xl border border-white/5">
                      <div className="flex items-center gap-3"><img src={f.avatar} className="w-10 h-10 rounded-xl" /><span>{f.name}</span></div>
                      <button onClick={() => startGame(f)} className="bg-white/10 text-indigo-400 font-black px-4 py-2 rounded-xl text-[9px] uppercase">Invite</button>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    );
  }

  if (gameState === 'playing') {
    return (
      <div className="fixed inset-0 z-[200] bg-[#0a0b10] flex flex-col pb-6">
        {showQuitWarning && (
           <div className="fixed inset-0 z-[300] bg-black/90 flex items-center justify-center p-6">
              <div className="bg-[#111218] p-10 rounded-[48px] border border-rose-500/30 text-center">
                 <h3 className="text-white font-black italic uppercase text-2xl mb-4">Desertion Warning</h3>
                 <button onClick={handleForceQuit} className="w-full bg-rose-600 text-white font-black py-4 rounded-2xl uppercase text-[10px]">Quit and Accept Ban</button>
                 <button onClick={() => setShowQuitWarning(false)} className="mt-2 w-full text-gray-400 text-[10px] uppercase">Continue</button>
              </div>
           </div>
        )}
        <div className="p-6 bg-[#111218] border-b border-white/5 flex items-center justify-between">
           <button onClick={() => setShowQuitWarning(true)} className="w-8 h-8 bg-white/5 rounded-full"><i className="fa-solid fa-chevron-left"></i></button>
           <div className="text-center font-black italic text-white text-xl">{score} VS {opponentScore}</div>
           <div className="font-mono text-white text-lg">{Math.floor(timeLeft/60)}:{(timeLeft%60).toString().padStart(2, '0')}</div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-6">
           <div className="grid grid-cols-4 gap-3 bg-[#111218] p-4 rounded-[40px] border border-white/5">
              {grid.map((fruitIdx, i) => (
                 <div key={i} onClick={() => handleTileClick(i)} className={`w-16 h-16 rounded-[24px] flex items-center justify-center transition-all ${selectedIndices.includes(i) ? 'bg-indigo-600 shadow-lg shadow-indigo-600/40' : 'bg-white/5'}`}>
                    <i className={`fa-solid ${FRUITS[fruitIdx].icon} ${selectedIndices.includes(i) ? 'text-white' : FRUITS[fruitIdx].color} text-2xl`}></i>
                 </div>
              ))}
           </div>
        </div>
        <div className="px-6 h-40">
           <div className="h-full bg-[#111218] rounded-[32px] p-4 flex flex-col">
              <div className="flex-1 overflow-y-auto space-y-2 mb-3">
                 {chatMessages.map((m, i) => <div key={i} className="text-[10px]"><span className="font-black italic text-indigo-400 mr-2">{m.name}:</span>{m.text}</div>)}
              </div>
              <div className="flex gap-2">
                 <input value={chatInput} onChange={e => setChatInput(e.target.value)} className="flex-1 bg-black/50 border border-white/5 rounded-xl px-4 text-[10px] text-white outline-none" placeholder="Type..." />
                 <button onClick={handleSendMessage} className="bg-indigo-600 w-10 h-10 rounded-xl text-white"><i className="fa-solid fa-paper-plane"></i></button>
              </div>
           </div>
        </div>
      </div>
    );
  }

  if (gameState === 'result') {
    const winner = score >= opponentScore;
    return (
      <div className="fixed inset-0 z-[250] bg-black/95 flex items-center justify-center p-6">
         <div className="bg-[#111218] w-full max-w-[400px] rounded-[56px] border border-white/5 p-10 text-center">
            <h2 className={`text-5xl font-black italic uppercase mb-4 ${winner ? 'text-indigo-400' : 'text-rose-500'}`}>{winner ? 'Victory!' : 'Defeat!'}</h2>
            <div className="flex justify-center gap-12 my-10">
               <div><p className="text-2xl font-black text-white">{score}</p><p className="text-[8px] uppercase">You</p></div>
               <div><p className="text-2xl font-black text-white">{opponentScore}</p><p className="text-[8px] uppercase">Rival</p></div>
            </div>
            <button onClick={() => { onAddCharms(winner ? 2 : 1); setGameState('lobby'); }} className="w-full bg-indigo-600 text-white font-black py-5 rounded-[24px] uppercase tracking-widest">Rematch</button>
            <button onClick={() => { onAddCharms(winner ? 2 : 1); onExit(); }} className="mt-4 w-full text-gray-500 text-[10px] uppercase">Return to Lobby</button>
         </div>
      </div>
    );
  }
  return null;
};
export default PictureMatchGame;
