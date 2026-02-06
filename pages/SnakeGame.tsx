
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { User, Tab } from '../types';

interface SnakeGameProps {
  user: User;
  onUpdateUser: (data: Partial<User>) => void;
  onAddCharms: (amount: number) => void;
  onExit: () => void;
}

type Point = { x: number; y: number };
type Item = { x: number; y: number; type: 'growth' | 'shrink' | 'death'; icon: string };

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }];
const INITIAL_RIVAL = [{ x: 15, y: 10 }, { x: 16, y: 10 }, { x: 17, y: 10 }];

const GROWTH_ITEMS = [
  { icon: '🍫', type: 'growth' },
  { icon: '🐭', type: 'growth' },
  { icon: '🍎', type: 'growth' }
];
const SHRINK_ITEMS = [{ icon: '🦦', type: 'shrink' }];
const DEATH_ITEMS = [{ icon: '🔥', type: 'death' }];

const SnakeGame: React.FC<SnakeGameProps> = ({ user, onUpdateUser, onAddCharms, onExit }) => {
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'result'>('lobby');
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [rival, setRival] = useState<Point[]>(INITIAL_RIVAL);
  const [dir, setDir] = useState<Point>({ x: 1, y: 0 });
  const [rivalDir, setRivalDir] = useState<Point>({ x: -1, y: 0 });
  const [items, setItems] = useState<Item[]>([]);
  const [score, setScore] = useState(0);
  const [rivalScore, setRivalScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120); // 2 minute matches
  const [isDead, setIsDead] = useState(false);
  const [isRivalDead, setIsRivalDead] = useState(false);
  const [showQuitWarning, setShowQuitWarning] = useState(false);

  const spawnItem = useCallback((): Item => {
    const x = Math.floor(Math.random() * GRID_SIZE);
    const y = Math.floor(Math.random() * GRID_SIZE);
    const rand = Math.random();
    let template = rand > 0.3 ? GROWTH_ITEMS[Math.floor(Math.random() * GROWTH_ITEMS.length)] : (rand > 0.1 ? SHRINK_ITEMS[0] : DEATH_ITEMS[0]);
    return { x, y, ...template } as Item;
  }, []);

  const startGame = () => {
    setSnake(INITIAL_SNAKE);
    setRival(INITIAL_RIVAL);
    setDir({ x: 1, y: 0 });
    setRivalDir({ x: -1, y: 0 });
    setScore(0);
    setRivalScore(0);
    setIsDead(false);
    setIsRivalDead(false);
    setTimeLeft(120);
    setItems([spawnItem(), spawnItem(), spawnItem(), spawnItem()]);
    setGameState('playing');
    
    // Task Tracking
    onUpdateUser({ 
      taskProgress: { 
        ...user.taskProgress, 
        snakePlayed: (user.taskProgress.snakePlayed || 0) + 1 
      } 
    });
  };

  const checkCollision = (head: Point, body: Point[]) => {
    return body.some((segment, index) => index !== 0 && segment.x === head.x && segment.y === head.y);
  };

  const moveSnake = useCallback(() => {
    if (gameState !== 'playing') return;

    // --- PLAYER MOVE ---
    if (!isDead) {
      setSnake(prev => {
        const head = prev[0];
        const newHead = { x: head.x + dir.x, y: head.y + dir.y };
        
        // Wall Collision
        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          setIsDead(true);
          return prev;
        }
        
        // Self Collision
        if (checkCollision(newHead, prev)) {
          setIsDead(true);
          return prev;
        }

        const newSnake = [newHead, ...prev];
        const collidedItemIdx = items.findIndex(item => item.x === newHead.x && item.y === newHead.y);
        
        if (collidedItemIdx !== -1) {
          const item = items[collidedItemIdx];
          const newItems = [...items];
          newItems[collidedItemIdx] = spawnItem();
          setItems(newItems);

          if (item.type === 'growth') {
            setScore(s => s + 10);
            // Don't pop to grow
          } else if (item.type === 'shrink') {
            setScore(s => Math.max(0, s - 5));
            newSnake.pop();
            newSnake.pop(); // Lose 2 segments
          } else if (item.type === 'death') {
            setIsDead(true);
            return prev;
          }
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    }

    // --- RIVAL MOVE (AI) ---
    if (!isRivalDead) {
      setRival(prev => {
        const head = prev[0];
        // Basic AI: Move towards the closest growth item
        const target = items.find(i => i.type === 'growth') || items[0];
        let nextDx = rivalDir.x;
        let nextDy = rivalDir.y;

        if (target.x > head.x && rivalDir.x !== -1) { nextDx = 1; nextDy = 0; }
        else if (target.x < head.x && rivalDir.x !== 1) { nextDx = -1; nextDy = 0; }
        else if (target.y > head.y && rivalDir.y !== -1) { nextDx = 0; nextDy = 1; }
        else if (target.y < head.y && rivalDir.y !== 1) { nextDx = 0; nextDy = -1; }

        const newHead = { x: head.x + nextDx, y: head.y + nextDy };
        setRivalDir({ x: nextDx, y: nextDy });

        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE || checkCollision(newHead, prev)) {
          setIsRivalDead(true);
          return prev;
        }

        const newRival = [newHead, ...prev];
        const collidedItemIdx = items.findIndex(item => item.x === newHead.x && item.y === newHead.y);

        if (collidedItemIdx !== -1) {
          const item = items[collidedItemIdx];
          const newItems = [...items];
          newItems[collidedItemIdx] = spawnItem();
          setItems(newItems);
          if (item.type === 'growth') setRivalScore(s => s + 10);
          else newRival.pop();
        } else {
          newRival.pop();
        }
        return newRival;
      });
    }

    if (isDead && isRivalDead) {
      setGameState('result');
    }
  }, [dir, rivalDir, items, isDead, isRivalDead, gameState, spawnItem]);

  useEffect(() => {
    if (gameState === 'playing') {
      const gameLoop = setInterval(moveSnake, 150);
      const gameTimer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setGameState('result');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => {
        clearInterval(gameLoop);
        clearInterval(gameTimer);
      };
    }
  }, [gameState, moveSnake]);

  const handleForceQuit = () => {
    const banUntil = Date.now() + 5 * 60 * 1000;
    onUpdateUser({ arenaBanUntil: banUntil });
    onExit();
  };

  if (gameState === 'lobby') {
    return (
      <div className="min-h-full bg-[#0a0b10] p-6 flex flex-col">
        <header className="flex items-center gap-4 mb-10">
          <button onClick={onExit} className="text-gray-500 hover:text-white transition-colors">
            <i className="fa-solid fa-chevron-left text-xl"></i>
          </button>
          <h1 className="text-3xl font-black text-white italic uppercase tracking-tighter">Snake Arena</h1>
        </header>

        <div className="flex-1 flex flex-col gap-6">
          <div className="bg-emerald-600/10 border border-emerald-600/20 p-8 rounded-[48px] text-center shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent pointer-events-none"></div>
            <i className="fa-solid fa-worm text-6xl text-emerald-400 mb-6 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)] group-hover:scale-110 transition-transform"></i>
            <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-2">Social Slither</h2>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-relaxed px-4">
              Eat snacks to grow. Avoid the fire and the walls. 
              Be longer than your rival to dominate the arena!
            </p>
            
            <button 
              onClick={startGame}
              className="w-full bg-emerald-600 text-white font-black py-5 rounded-[24px] uppercase tracking-widest mt-8 shadow-xl shadow-emerald-600/20 active:scale-95 transition-all"
            >
              Enter Arena
            </button>
          </div>

          <div className="flex-1 bg-[#111218] border border-white/5 rounded-[48px] p-8 flex flex-col">
             <h3 className="text-xs font-black text-white italic uppercase tracking-widest mb-6">Online Rivals</h3>
             <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-3xl border border-white/5">
                    <div className="flex items-center gap-3">
                       <img src={`https://picsum.photos/seed/rival${i}/100`} className="w-10 h-10 rounded-xl object-cover" />
                       <span className="text-white font-black uppercase text-[10px]">Legend_{i}82</span>
                    </div>
                    <span className="text-[8px] text-emerald-400 font-black uppercase">Ready</span>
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
      <div className="fixed inset-0 z-[200] bg-[#0a0b10] flex flex-col">
        {showQuitWarning && (
           <div className="fixed inset-0 z-[300] bg-black/95 backdrop-blur-md flex items-center justify-center p-6">
              <div className="bg-[#111218] w-full max-w-[360px] p-10 rounded-[48px] border border-rose-500/30 text-center">
                 <h3 className="text-white font-black italic uppercase text-2xl mb-4">Abandon Match?</h3>
                 <p className="text-gray-400 text-[11px] mb-10">Fleeing will cause a <span className="text-rose-500 font-black">5-minute Arena Lockout</span>.</p>
                 <div className="space-y-3">
                    <button onClick={handleForceQuit} className="w-full bg-rose-600 text-white font-black py-4 rounded-2xl uppercase text-[10px]">Accept Penalty</button>
                    <button onClick={() => setShowQuitWarning(false)} className="w-full bg-white/5 text-gray-400 font-black py-4 rounded-2xl uppercase text-[10px]">Stay and Slither</button>
                 </div>
              </div>
           </div>
        )}

        {/* HUD */}
        <div className="p-6 bg-[#111218] border-b border-white/5 flex items-center justify-between shadow-2xl">
           <div className="flex items-center gap-3">
              <button onClick={() => setShowQuitWarning(true)} className="w-8 h-8 bg-white/5 rounded-full flex items-center justify-center text-gray-500"><i className="fa-solid fa-chevron-left"></i></button>
              <div className="text-left">
                 <p className="text-[10px] font-black text-emerald-400 italic uppercase leading-none">You: {score}</p>
                 <p className="text-[10px] font-black text-rose-500 italic uppercase leading-none mt-1">Rival: {rivalScore}</p>
              </div>
           </div>
           <div className="bg-black/40 px-6 py-2 rounded-2xl border border-white/5 text-center">
              <p className="text-2xl font-black italic text-white leading-none font-mono">
                {Math.floor(timeLeft/60)}:{(timeLeft%60).toString().padStart(2, '0')}
              </p>
           </div>
           <div className="w-10"></div>
        </div>

        {/* GRID */}
        <div className="flex-1 flex items-center justify-center p-4">
           <div className="grid gap-px bg-white/5 relative border-2 border-white/5 overflow-hidden rounded-2xl" 
                style={{ 
                  gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, 
                  width: 'min(90vw, 400px)', 
                  height: 'min(90vw, 400px)' 
                }}>
              
              {/* Items */}
              {items.map((item, i) => (
                <div key={`item-${i}`} className="absolute flex items-center justify-center text-[10px] animate-bounce" 
                     style={{ 
                       left: `${(item.x/GRID_SIZE)*100}%`, 
                       top: `${(item.y/GRID_SIZE)*100}%`, 
                       width: `${100/GRID_SIZE}%`, 
                       height: `${100/GRID_SIZE}%` 
                     }}>
                  {item.icon}
                </div>
              ))}

              {/* Player Snake */}
              {snake.map((p, i) => (
                <div key={`p-${i}`} className={`absolute transition-all duration-150 ${i === 0 ? 'bg-emerald-400 shadow-[0_0_10px_#10b981]' : 'bg-emerald-600/60'} rounded-sm`} 
                     style={{ 
                       left: `${(p.x/GRID_SIZE)*100}%`, 
                       top: `${(p.y/GRID_SIZE)*100}%`, 
                       width: `${100/GRID_SIZE}%`, 
                       height: `${100/GRID_SIZE}%`,
                       zIndex: i === 0 ? 10 : 5
                     }}></div>
              ))}

              {/* Rival Snake */}
              {rival.map((p, i) => (
                <div key={`r-${i}`} className={`absolute transition-all duration-150 ${i === 0 ? 'bg-rose-400 shadow-[0_0_10px_#f43f5e]' : 'bg-rose-600/60'} rounded-sm`} 
                     style={{ 
                       left: `${(p.x/GRID_SIZE)*100}%`, 
                       top: `${(p.y/GRID_SIZE)*100}%`, 
                       width: `${100/GRID_SIZE}%`, 
                       height: `${100/GRID_SIZE}%`,
                       zIndex: i === 0 ? 9 : 4
                     }}></div>
              ))}
           </div>
        </div>

        {/* CONTROLS */}
        <div className="p-8 flex flex-col items-center gap-2 mb-10">
           <button onClick={() => dir.y === 0 && setDir({ x: 0, y: -1 })} className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-white text-xl active:scale-90 transition-all shadow-xl"><i className="fa-solid fa-chevron-up"></i></button>
           <div className="flex gap-4">
              <button onClick={() => dir.x === 0 && setDir({ x: -1, y: 0 })} className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-white text-xl active:scale-90 transition-all shadow-xl"><i className="fa-solid fa-chevron-left"></i></button>
              <div className="w-16 h-16"></div>
              <button onClick={() => dir.x === 0 && setDir({ x: 1, y: 0 })} className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-white text-xl active:scale-90 transition-all shadow-xl"><i className="fa-solid fa-chevron-right"></i></button>
           </div>
           <button onClick={() => dir.y === 0 && setDir({ x: 0, y: 1 })} className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-white text-xl active:scale-90 transition-all shadow-xl"><i className="fa-solid fa-chevron-down"></i></button>
        </div>
      </div>
    );
  }

  if (gameState === 'result') {
    const winner = score >= rivalScore;
    return (
      <div className="fixed inset-0 z-[250] bg-black/95 flex items-center justify-center p-6 backdrop-blur-xl">
         <div className="bg-[#111218] w-full max-w-[400px] rounded-[56px] border border-white/5 p-12 text-center shadow-[0_0_100px_rgba(16,185,129,0.1)]">
            <h2 className={`text-5xl font-black italic uppercase tracking-tighter mb-4 ${winner ? 'text-emerald-400' : 'text-rose-500'}`}>
               {winner ? 'Top Predator!' : 'Eliminated!'}
            </h2>
            <div className="flex justify-center gap-12 my-10">
               <div className="text-center">
                  <p className="text-3xl font-black text-white italic leading-none">{score}</p>
                  <p className="text-[9px] text-gray-600 font-black uppercase mt-1">Your Size</p>
               </div>
               <div className="text-center">
                  <p className="text-3xl font-black text-white italic leading-none">{rivalScore}</p>
                  <p className="text-[9px] text-gray-600 font-black uppercase mt-1">Rival Size</p>
               </div>
            </div>

            <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-[32px] mb-10 flex items-center justify-center gap-3">
               <i className="fa-solid fa-gem text-emerald-400 text-xl"></i>
               <span className="text-3xl font-black italic text-white">+{winner ? 2 : 1} Charms</span>
            </div>

            <div className="space-y-4">
              <button onClick={startGame} className="w-full bg-emerald-600 text-white font-black py-5 rounded-[24px] uppercase tracking-widest shadow-xl active:scale-95 transition-all">Re-Match</button>
              <button onClick={() => { onAddCharms(winner ? 2 : 1); onExit(); }} className="w-full bg-white/5 border border-white/10 text-gray-500 font-black py-5 rounded-[24px] uppercase tracking-widest text-[10px]">Back to Arena</button>
            </div>
         </div>
      </div>
    );
  }

  return null;
};

export default SnakeGame;
