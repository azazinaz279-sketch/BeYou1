
import React, { useState, useEffect } from 'react';
import { User, getTagForCharms, Tab } from '../types';

interface GamesProps {
  user: User;
  onUpdateUser: (data: Partial<User>) => void;
  setActiveTab: (tab: Tab) => void;
}

const DAILY_TASKS = [
  { id: 'time_10', title: 'Loyalty Phase 1', desc: 'Spend 10 min in any room', reward: 10, goal: 10, type: 'timeSpent' },
  { id: 'time_20', title: 'Loyalty Phase 2', desc: 'Spend 20 min in any room', reward: 20, goal: 20, type: 'timeSpent' },
  { id: 'time_40', title: 'Loyalty Elite', desc: 'Spend 40 min in any room', reward: 20, goal: 40, type: 'timeSpent' },
  { id: 'game_pm', title: 'Fruit Hunter', desc: 'Play Picture Match once', reward: 10, goal: 1, type: 'pictureMatchPlayed' },
  { id: 'game_sn', title: 'Snake Charmer', desc: 'Play Snake Arena once', reward: 10, goal: 1, type: 'snakePlayed' },
  { id: 'social_post', title: 'Moment Maker', desc: 'Post a moment in social', reward: 10, goal: 1, type: 'momentsPosted' },
  { id: 'social_like', title: 'Arena Supporter', desc: 'Like a moment in social', reward: 5, goal: 1, type: 'momentsLiked' },
  { id: 'shop_buy', title: 'Arena Patron', desc: 'Buy any pack in Store', reward: 50, goal: 1, type: 'packsBought' },
];

const Games: React.FC<GamesProps> = ({ user, onUpdateUser, setActiveTab }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showTasks, setShowTasks] = useState(false);
  const [banRemaining, setBanRemaining] = useState(0);
  const userTag = getTagForCharms(user.lifetimeCharms || 0);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      if (user.arenaBanUntil && user.arenaBanUntil > now) {
        setBanRemaining(Math.ceil((user.arenaBanUntil - now) / 1000));
      } else {
        setBanRemaining(0);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [user.arenaBanUntil]);

  const markAllRead = () => {
    const updated = user.notifications.map(n => ({ ...n, read: true }));
    onUpdateUser({ notifications: updated });
  };

  const handleEnterGame = (tab: Tab) => {
    if (banRemaining > 0) {
      alert(`Arena Access Denied! Please wait for the lockout to expire.`);
      return;
    }
    setActiveTab(tab);
  };

  const claimTask = (taskId: string, reward: number) => {
    if (user.taskProgress.claimed.includes(taskId)) return;
    onUpdateUser({
      coins: user.coins + reward,
      taskProgress: {
        ...user.taskProgress,
        claimed: [...user.taskProgress.claimed, taskId]
      }
    });
  };

  const unreadCount = user.notifications.filter(n => !n.read).length;

  return (
    <div className="p-6 relative min-h-full bg-[#0a0b10] flex flex-col">
      {/* TASKS MODAL */}
      {showTasks && (
        <div className="fixed inset-0 z-[1000] bg-black/95 flex flex-col items-center backdrop-blur-md animate-fade-in">
           <header className="w-full p-8 flex justify-between items-center border-b border-white/5 bg-[#0a0b10]">
             <button onClick={() => setShowTasks(false)} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center text-gray-500"><i className="fa-solid fa-chevron-left"></i></button>
             <h2 className="text-white font-black italic uppercase text-sm tracking-widest">Daily Missions</h2>
             <div className="w-10"></div>
           </header>
           <div className="flex-1 w-full overflow-y-auto p-6 space-y-4 max-w-[480px] no-scrollbar">
              {DAILY_TASKS.map(task => {
                const currentVal = (user.taskProgress as any)[task.type] || 0;
                const isDone = currentVal >= task.goal;
                const isClaimed = user.taskProgress.claimed.includes(task.id);
                return (
                  <div key={task.id} className={`p-6 rounded-[40px] border transition-all ${isDone && !isClaimed ? 'bg-indigo-600/10 border-indigo-500/30' : 'bg-[#111218] border-white/5 shadow-2xl'}`}>
                     <div className="flex items-center justify-between mb-4">
                        <div className="flex-1">
                          <h4 className="text-white font-black italic uppercase text-[10px] tracking-widest leading-none mb-1">{task.title}</h4>
                          <p className="text-[9px] text-gray-500 font-bold uppercase tracking-tight">{task.desc}</p>
                        </div>
                        <div className="flex items-center gap-1.5 text-yellow-400 bg-black/40 px-3 py-1.5 rounded-full border border-white/5 shadow-inner">
                           <i className="fa-solid fa-coins text-[10px]"></i>
                           <span className="text-xs font-black italic">{task.reward}</span>
                        </div>
                     </div>
                     <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden mb-3">
                        <div className="h-full bg-indigo-500 shadow-[0_0_8px_#6366f1]" style={{ width: `${Math.min(100, (currentVal / task.goal) * 100)}%` }}></div>
                     </div>
                     <div className="flex justify-between items-center">
                        <span className="text-[8px] text-gray-600 font-black uppercase tracking-widest">{currentVal} / {task.goal} PROGRESS</span>
                        <button 
                          disabled={!isDone || isClaimed}
                          onClick={() => claimTask(task.id, task.reward)}
                          className={`px-5 py-2 rounded-xl text-[8px] font-black uppercase tracking-tighter transition-all ${
                            isClaimed ? 'bg-white/5 text-gray-700 border border-white/5' : 
                            isDone ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30 active:scale-95' : 
                            'bg-white/5 text-gray-600 border border-white/5'
                          }`}
                        >
                           {isClaimed ? 'CLAIMED' : isDone ? 'GET REWARD' : 'LOCKED'}
                        </button>
                     </div>
                  </div>
                )
              })}
           </div>
        </div>
      )}

      {/* NOTIFICATIONS MODAL */}
      {showNotifications && (
        <div className="fixed inset-0 z-[1000] bg-black/95 flex flex-col items-center backdrop-blur-md animate-fade-in">
          <header className="w-full p-8 flex justify-between items-center border-b border-white/5 bg-[#0a0b10]">
             <button onClick={() => setShowNotifications(false)} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center text-gray-500"><i className="fa-solid fa-chevron-left"></i></button>
             <h2 className="text-white font-black italic uppercase text-sm tracking-widest">Alert Hub</h2>
             <button onClick={markAllRead} className="text-indigo-400 font-black text-[9px] uppercase tracking-widest border border-indigo-400/30 px-3 py-1.5 rounded-xl">Clear All</button>
          </header>
          <div className="flex-1 w-full overflow-y-auto p-6 space-y-3 max-w-[480px] no-scrollbar">
             {user.notifications.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-full opacity-10">
                 <i className="fa-solid fa-bell-slash text-5xl mb-6"></i>
                 <p className="text-xs font-black uppercase tracking-[0.3em]">No alerts</p>
               </div>
             ) : (
               user.notifications.slice().reverse().map((n) => (
                 <div key={n.id} className={`flex gap-4 p-4 rounded-[32px] border transition-all ${!n.read ? 'bg-indigo-500/10 border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.1)]' : 'bg-[#111218] border-white/5 opacity-60'}`}>
                    <img src={n.fromUserAvatar} className="w-10 h-10 rounded-2xl object-cover border border-white/10" />
                    <div className="flex-1">
                       <p className="text-[11px] text-white leading-tight">
                         <span className="font-black italic uppercase text-indigo-400 mr-1">{n.fromUserName}</span> {n.text}
                       </p>
                       <p className="text-[8px] text-gray-600 font-black uppercase mt-2 tracking-widest opacity-50">
                         {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                       </p>
                    </div>
                 </div>
               ))
             )}
          </div>
        </div>
      )}

      {/* ARENA HEADER - High Fidelity */}
      <header className="relative bg-[#111218]/80 backdrop-blur-2xl p-6 rounded-[48px] border border-white/10 shadow-2xl overflow-hidden mb-8">
         <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
         <div className="flex justify-between items-center relative z-10">
            <div className="flex items-center gap-4">
              <div className="relative">
                 <img src={user.avatar} className="w-16 h-16 rounded-[28px] border-4 border-indigo-500/10 shadow-2xl object-cover" />
                 <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-4 border-[#111218] shadow-lg"></div>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                   <span className="text-white font-black italic text-lg uppercase tracking-tight">{user.name}</span>
                   <div className={`${userTag.bg} ${userTag.color} px-2 py-0.5 rounded-lg text-[7px] font-black uppercase border border-white/5`}>{userTag.name}</div>
                </div>
                <div className="flex items-center gap-3 mt-1.5">
                   <div className="flex items-center gap-1.5">
                      <i className="fa-solid fa-coins text-yellow-400 text-[10px]"></i>
                      <span className="text-[10px] font-black text-white italic">{user.coins.toLocaleString()}</span>
                   </div>
                   <span className="w-1 h-1 rounded-full bg-white/10"></span>
                   <span className="text-indigo-400 text-[8px] font-black uppercase tracking-widest">LV.{user.level} ARENA PRO</span>
                </div>
              </div>
            </div>
            <button onClick={() => setShowNotifications(true)} className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-indigo-400 border border-white/10 relative shadow-xl active:scale-90 transition-all">
               <i className="fa-solid fa-bell text-xl"></i>
               {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-600 text-white text-[8px] font-black rounded-full flex items-center justify-center border-2 border-[#111218] animate-pulse">{unreadCount}</span>}
            </button>
         </div>
      </header>

      {/* QUICK ACTIONS - Glass Cards */}
      <div className="grid grid-cols-3 gap-3 mb-10">
        {[
          { id: 'ranks', icon: 'fa-ranking-star', label: 'Ranks', color: 'from-indigo-600 to-indigo-900', action: () => {} },
          { id: 'missions', icon: 'fa-clipboard-list', label: 'Missions', color: 'from-fuchsia-600 to-fuchsia-900', action: () => setShowTasks(true), badge: DAILY_TASKS.some(t => ((user.taskProgress as any)[t.type] || 0) >= t.goal && !user.taskProgress.claimed.includes(t.id)) },
          { id: Tab.FRIENDS, icon: 'fa-user-group', label: 'Hub', color: 'from-blue-600 to-blue-900', action: () => setActiveTab(Tab.FRIENDS) }
        ].map(btn => (
          <div key={btn.id} onClick={btn.action} className="bg-[#111218]/50 border border-white/5 rounded-[32px] p-4 flex flex-col items-center gap-3 cursor-pointer active:scale-95 transition-all group hover:border-white/10">
             <div className={`w-14 h-14 bg-gradient-to-br ${btn.color} rounded-2xl flex items-center justify-center text-white shadow-xl border border-white/10 relative group-hover:scale-105 transition-transform`}>
                <i className={`fa-solid ${btn.icon} text-2xl`}></i>
                {btn.badge && <div className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full border-2 border-[#111218] animate-bounce shadow-lg"></div>}
             </div>
             <span className="text-[9px] font-black uppercase tracking-widest text-gray-500 group-hover:text-white transition-colors">{btn.label}</span>
          </div>
        ))}
      </div>

      {/* BAN TIMER - Slick Tech Bar */}
      {banRemaining > 0 && (
        <div className="mb-8 p-6 bg-rose-600/5 border border-rose-500/20 rounded-[40px] flex items-center justify-between shadow-2xl relative overflow-hidden group">
           <div className="absolute inset-0 bg-rose-500/5 animate-pulse"></div>
           <div className="flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 bg-rose-600 text-white rounded-2xl flex items-center justify-center shadow-[0_0_20px_#f43f5e] group-hover:rotate-12 transition-transform">
                 <i className="fa-solid fa-shield-slash text-xl"></i>
              </div>
              <div className="flex flex-col">
                 <h4 className="text-rose-500 font-black italic uppercase text-[10px] tracking-widest leading-none mb-1">ARENA BAN</h4>
                 <p className="text-[8px] text-gray-600 font-black uppercase tracking-[0.3em]">Time Restriction Active</p>
              </div>
           </div>
           <div className="text-right relative z-10">
              <p className="text-3xl font-black italic text-white leading-none font-mono tracking-tighter shadow-sm">
                 {Math.floor(banRemaining / 60)}:{(banRemaining % 60).toString().padStart(2, '0')}
              </p>
              <p className="text-[7px] text-gray-700 font-black uppercase mt-2 tracking-widest">Locked Out</p>
           </div>
        </div>
      )}

      {/* ARENA TITLE SECTION */}
      <div className="mb-8 flex items-end justify-between px-2">
         <div className="flex flex-col">
            <span className="text-[9px] text-indigo-400 font-black uppercase tracking-[0.5em] mb-2 leading-none">Global Sector</span>
            <h2 className="text-5xl font-black text-white italic uppercase tracking-tighter leading-none">ARENA</h2>
         </div>
         <div className="text-right">
            <p className="text-[8px] text-gray-700 font-black uppercase tracking-[0.2em]">Server v2.4.9</p>
            <div className="flex gap-1 mt-1 justify-end">
               <div className="w-1 h-1 rounded-full bg-indigo-500 animate-pulse"></div>
               <div className="w-1 h-1 rounded-full bg-indigo-500 animate-pulse" style={{ animationDelay: '0.2s' }}></div>
               <div className="w-1 h-1 rounded-full bg-indigo-500 animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            </div>
         </div>
      </div>

      {/* GAME ARENA CARDS - Smooth List */}
      <div className="grid grid-cols-1 gap-5 pb-32">
         {[
           { id: Tab.PICTURE_MATCH, icon: 'fa-apple-whole', name: 'Picture Match', sub: 'Speed Strategy Battle', color: 'indigo', status: 'HOT', players: '4.2K' },
           { id: Tab.SNAKE, icon: 'fa-worm', name: 'Snake Slither', sub: 'Infinite PvP Survival', color: 'emerald', status: 'PRO', players: '1.8K' },
           { id: Tab.COLOR_CLASH, icon: 'fa-palette', name: 'Color Clash', sub: 'Grid Domination War', color: 'blue', status: 'NEW', players: '942' },
           { id: Tab.MYSTERY_GIFT, icon: 'fa-gift', name: 'Gift Guess', sub: 'Visual Recognition', color: 'amber', status: 'FUN', players: '1.1K' }
         ].map((game, i) => (
           <div 
             key={game.id} 
             onClick={() => handleEnterGame(game.id)} 
             className={`bg-gradient-to-r from-[#111218] to-[#0a0b10] p-6 rounded-[48px] border border-white/5 flex items-center gap-6 cursor-pointer hover:border-white/10 transition-all shadow-2xl relative overflow-hidden group active:scale-[0.98] animate-fade-in`}
             style={{ animationDelay: `${i * 0.1}s` }}
           >
              {/* Dynamic Game Color Accent */}
              <div className={`absolute top-0 left-0 w-1 h-full bg-${game.color}-600/40 group-hover:w-2 transition-all`}></div>
              
              <div className={`w-20 h-20 bg-white/5 rounded-[32px] flex items-center justify-center text-${game.color}-400 border border-white/5 shadow-inner group-hover:scale-110 transition-transform duration-700 relative`}>
                 <i className={`fa-solid ${game.icon} text-4xl drop-shadow-[0_0_15px_currentColor]`}></i>
                 <div className="absolute -top-2 -right-2 bg-black/80 px-2 py-1 rounded-lg border border-white/10 text-[7px] font-black text-white italic">{game.status}</div>
              </div>

              <div className="flex-1 overflow-hidden">
                 <div className="flex justify-between items-start mb-1">
                    <h3 className="text-white font-black italic uppercase text-lg tracking-tight leading-none truncate group-hover:text-indigo-400 transition-colors">{game.name}</h3>
                    <div className="flex items-center gap-1 opacity-30 group-hover:opacity-100 transition-opacity">
                       <i className="fa-solid fa-users text-[8px] text-white"></i>
                       <span className="text-[7px] text-white font-black">{game.players}</span>
                    </div>
                 </div>
                 <p className="text-[9px] text-gray-600 font-bold uppercase tracking-widest">{game.sub}</p>
                 
                 <div className="flex items-center gap-4 mt-4">
                    <div className="bg-white/5 px-4 py-1.5 rounded-full border border-white/5 group-hover:bg-indigo-600/10 group-hover:border-indigo-600/20 transition-all">
                       <span className="text-[8px] text-indigo-400 font-black uppercase tracking-widest">Enter Match</span>
                    </div>
                 </div>
              </div>
              <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center text-gray-800 group-hover:text-indigo-400 transition-all border border-transparent group-hover:border-white/5">
                 <i className="fa-solid fa-chevron-right text-xs"></i>
              </div>
           </div>
         ))}
      </div>
    </div>
  );
};

export default Games;
