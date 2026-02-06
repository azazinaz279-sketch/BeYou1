
import React, { useState, useEffect, useRef } from 'react';
import { User, VoiceRoom, getRoomLevel, getRoomCapacity, LEVEL_DATA, RoomContributor, getCharmsReqForLevel, TAGS, getTagForCharms } from '../types';

interface RoomDetailsProps {
  user: User;
  room: VoiceRoom;
  isMinimized: boolean;
  onMinimize: () => void;
  onExit: () => void;
  onUpdateUser: (data: Partial<User>) => void;
  onTriggerGlobalAlert: (text: string, roomId: string, isSpecial?: boolean) => void;
}

const GIFTS = [
  { name: 'Egg', cost: 5, icon: '🥚', anim: 'crack' },
  { name: 'Slipper', cost: 10, icon: '🩴', anim: 'slap' },
  { name: 'Water', cost: 20, icon: '💧', anim: 'splash' },
  { name: 'Bottle', cost: 30, icon: '🍼', anim: 'pop' },
  { name: 'Drum', cost: 50, icon: '🥁', anim: 'beat' },
  { name: 'Rabbit', cost: 100, icon: '🐰', anim: 'hop' },
  { name: 'Rose', cost: 100, icon: '🌹', anim: 'bloom' },
  { name: 'Kiss', cost: 500, icon: '💋', anim: 'smooch' },
  { name: 'Donkey', cost: 1000, icon: '🫏', anim: 'kick' },
  { name: 'Book', cost: 4000, icon: '📖' },
  { name: 'Sword', cost: 50000, icon: '⚔️', alert: true, announcement: 'A legendary blade has been drawn!' },
  { name: 'H3 Jet', cost: 100000, icon: '🛩️', alert: true, announcement: 'Air Force One landing in the room!' },
  { name: 'Dare Hug', cost: 155988, icon: '🫂', alert: true, announcement: 'Spread the love with a Dare Hug!' },
  { name: 'Az Car', cost: 200000, icon: '🏎️', alert: true, announcement: 'Vroom! Az Car just sped through!' },
  { name: 'Black Hole', cost: 1000000, icon: '🕳️', alert: true, effect: 'black_hole', announcement: 'Singularity Detected! Everything is collapsing!' },
  { name: 'Luxury Car', cost: 1000000, icon: '🚘', alert: true, effect: 'luxury_car_anim', announcement: 'Look who\'s living the luxury life!' },
  { name: 'Az', cost: 2000000, icon: '👑', alert: true, isSpecial: true, effect: 'earthquake', announcement: 'Daddy is here Kido move move' },
];

const THEMES = [
  { id: 'default', name: 'Midnight', bg: '#0a0b10', text: 'text-white', sub: 'text-indigo-400', card: 'bg-white/5' },
  { id: 'white', name: 'Cloud White', bg: '#f8fafc', text: 'text-gray-900', sub: 'text-indigo-600', card: 'bg-black/5' },
  { id: 'neon', name: 'Neon Pulse', bg: '#09011a', text: 'text-white', sub: 'text-fuchsia-400', card: 'bg-fuchsia-500/10' },
  { id: 'royal', name: 'Royal Gold', bg: '#1a0d0d', text: 'text-amber-200', sub: 'text-amber-500', card: 'bg-amber-900/10' },
];

const STORE_PACKAGES = [
  { id: '1', name: '800 Coins', cost: 1, amount: 800 },
  { id: '2', name: '4000 Coins', cost: 5, amount: 4000 },
  { id: '3', name: '10000 Coins', cost: 10, amount: 10000 },
  { id: '4', name: '50000 Coins', cost: 50, amount: 50000 },
];

const TRUTH_DARE_PROMPTS = [
  "Truth: What is your biggest secret in the room?",
  "Truth: Who do you like most in this lobby?",
  "Truth: What is the most embarrassing thing you've ever done?",
  "Dare: Send a gift to the host right now!",
  "Dare: Sing a song for 30 seconds on mic!",
  "Dare: Tell a joke and make 3 people laugh.",
  "Truth: Have you ever lied to get onto a seat?",
  "Dare: Change your bio to 'I Love BeYou' for 1 hour."
];

const RoomDetails: React.FC<RoomDetailsProps> = ({ user, room: initialRoom, isMinimized, onMinimize, onExit, onUpdateUser, onTriggerGlobalAlert }) => {
  const [room, setRoom] = useState<VoiceRoom>({ ...initialRoom, theme: initialRoom.theme || 'default', seatsCount: initialRoom.seatsCount || 10, isMusicEnabled: initialRoom.isMusicEnabled ?? true });
  const [showDrawer, setShowDrawer] = useState<'gifts_main' | 'players' | 'video_queue' | 'mini_games' | null>(null);
  const [giftTab, setGiftTab] = useState<'gifts' | 'inventory' | 'store'>('gifts');
  const [showSettings, setShowSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'basic' | 'management'>('basic');
  const [showGuide, setShowGuide] = useState(false);
  const [showRanks, setShowRanks] = useState(false);
  const [activeEffect, setActiveEffect] = useState<string | null>(null);
  const [giftAnimation, setGiftAnimation] = useState<{ icon: string; anim: string } | null>(null);
  const [chatMessages, setChatMessages] = useState<{ userId: string; name: string; text: string; isSystem?: boolean; isGift?: boolean }[]>([]);
  const [chatInput, setChatInput] = useState('');
  
  const [gameTab, setGameTab] = useState<'dice' | 'truth_dare'>('dice');
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState<string | null>(null);

  const [musicPlaylist, setMusicPlaylist] = useState<{ file: File; url: string }[]>([]);
  const [currentMusicIndex, setCurrentMusicIndex] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMusicLoop, setIsMusicLoop] = useState(false);
  
  const [videoPlaylist, setVideoPlaylist] = useState<{ file: File; url: string }[]>([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoLoop, setIsVideoLoop] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const musicInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const roomAvatarInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Track Time Spent for Task
  useEffect(() => {
    const timer = setInterval(() => {
      onUpdateUser({ 
        taskProgress: { 
          ...user.taskProgress, 
          timeSpent: (user.taskProgress.timeSpent || 0) + 1 
        } 
      });
    }, 60000); // every 1 min
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const addSystemMessage = (text: string, isGift = false) => {
    setChatMessages(prev => [...prev, { userId: 'system', name: 'SYSTEM', text, isSystem: true, isGift }]);
  };

  const handleUpdateRoomDB = (updatedRoom: VoiceRoom) => {
    setRoom(updatedRoom);
    const db = JSON.parse(localStorage.getItem('beyou_rooms_db') || '[]');
    const idx = db.findIndex((x: any) => x.id === updatedRoom.id);
    if (idx !== -1) {
      db[idx] = updatedRoom;
      localStorage.setItem('beyou_rooms_db', JSON.stringify(db));
    }
  };

  const handleSendGift = (gift: any) => {
    if (user.coins < gift.cost) return alert("Not enough coins!");
    const charmsGained = Math.floor(gift.cost / 10);
    
    const updatedRoom = { 
      ...room, 
      charms: room.isOfficial ? room.charms : room.charms + charmsGained,
    };
    handleUpdateRoomDB(updatedRoom);
    onUpdateUser({ 
      coins: user.coins - gift.cost,
      lifetimeCharms: (user.lifetimeCharms || 0) + charmsGained,
      currentCharms: (user.currentCharms || 0) + charmsGained
    });
    
    addSystemMessage(`${user.name} showered the room with ${gift.icon} ${gift.name}! (+${charmsGained} Charms)`, true);
    
    if (gift.alert) onTriggerGlobalAlert(gift.announcement, room.id, gift.isSpecial);
    
    if (gift.effect) {
      setActiveEffect(gift.effect);
      setTimeout(() => setActiveEffect(null), 8000);
    }
    if (gift.anim) {
       setGiftAnimation({ icon: gift.icon, anim: gift.anim });
       setTimeout(() => setGiftAnimation(null), 3000);
    }
  };

  const handleBuyCoins = (pkg: typeof STORE_PACKAGES[0]) => {
    onUpdateUser({ 
      coins: user.coins + pkg.amount,
      taskProgress: { ...user.taskProgress, packsBought: (user.taskProgress.packsBought || 0) + 1 }
    });
    alert(`Success! You received ${pkg.amount} coins.`);
  };

  const handleRollDice = () => {
    const val = Math.floor(Math.random() * 6) + 1;
    setDiceValue(val);
    addSystemMessage(`${user.name} rolled the dice and got a ${val}! 🎲`);
  };

  const handleTruthDare = () => {
    const prompt = TRUTH_DARE_PROMPTS[Math.floor(Math.random() * TRUTH_DARE_PROMPTS.length)];
    setCurrentPrompt(prompt);
    addSystemMessage(`${user.name} pulled a card: ${prompt} 🃏`);
  };

  const currentRoomLevel = room.isOfficial ? 7 : getRoomLevel(room.charms);
  const nextLevelCharms = getCharmsReqForLevel(currentRoomLevel + 1);
  const progressPercent = nextLevelCharms > 0 ? (room.charms / nextLevelCharms) * 100 : 100;

  const isOwner = user.id === room.hostId;
  const isAdmin = room.admins.includes(user.id);
  const activeTheme = THEMES.find(t => t.id === room.theme) || THEMES[0];

  const handleSeatClick = (idx: number) => {
    const occupantId = room.seats[idx];
    if (occupantId === user.id) {
       const newSeats = [...room.seats];
       newSeats[idx] = null;
       handleUpdateRoomDB({...room, seats: newSeats});
       return;
    }
    if (occupantId || room.lockedSeats?.includes(idx)) return;
    const current = room.seats.indexOf(user.id);
    const newSeats = [...room.seats];
    if (current !== -1) newSeats[current] = null;
    newSeats[idx] = user.id;
    handleUpdateRoomDB({...room, seats: newSeats});
  };

  const toggleSeatLock = (idx: number) => {
    if (!isAdmin && !isOwner) return;
    const locked = [...(room.lockedSeats || [])];
    const index = locked.indexOf(idx);
    if (index === -1) locked.push(idx);
    else locked.splice(index, 1);
    handleUpdateRoomDB({ ...room, lockedSeats: locked });
  };

  const toggleSeatMute = (idx: number) => {
    if (!isAdmin && !isOwner) return;
    const muted = [...(room.mutedSeats || [])];
    const index = muted.indexOf(idx);
    if (index === -1) muted.push(idx);
    else muted.splice(index, 1);
    handleUpdateRoomDB({ ...room, mutedSeats: muted });
  };

  const handleToggleAdmin = (targetUserId: string) => {
    if (!isOwner) return;
    const currentAdmins = [...room.admins];
    const idx = currentAdmins.indexOf(targetUserId);
    if (idx === -1) currentAdmins.push(targetUserId);
    else currentAdmins.splice(idx, 1);
    handleUpdateRoomDB({ ...room, admins: currentAdmins });
  };

  const handleChatSend = () => {
    if (!chatInput.trim()) return;
    setChatMessages([...chatMessages, { userId: user.id, name: user.name, text: chatInput }]);
    setChatInput('');
  };

  const handleRoomAvatarUpdate = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleUpdateRoomDB({ ...room, hostAvatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  if (isMinimized) {
    return (
      <div onClick={onMinimize} className="fixed bottom-24 right-4 z-[9999] w-16 h-16 bg-indigo-600 rounded-full border-4 border-white shadow-2xl flex items-center justify-center cursor-pointer animate-bounce">
         <img src={room.hostAvatar} className="w-full h-full object-cover rounded-full" alt="rm" />
      </div>
    );
  }

  return (
    <div className={`fixed inset-0 z-[5000] flex flex-col transition-all duration-700 ${activeEffect === 'black_hole' ? 'invert grayscale' : ''} ${activeEffect === 'earthquake' ? 'animate-shake' : ''}`} style={{ background: activeTheme.bg }}>
      
      <audio ref={audioRef} src={musicPlaylist[currentMusicIndex]?.url} autoPlay={isMusicPlaying} loop={isMusicLoop} />
      <input type="file" ref={musicInputRef} className="hidden" accept="audio/*" onChange={(e) => {
        const files = Array.from(e.target.files || []);
        const newItems = files.map(f => ({ file: f, url: URL.createObjectURL(f) }));
        setMusicPlaylist(prev => [...prev, ...newItems]);
        if (!isMusicPlaying) setIsMusicPlaying(true);
      }} />
      <input type="file" ref={videoInputRef} className="hidden" accept="video/*" multiple onChange={(e) => {
        const files = Array.from(e.target.files || []);
        const newItems = files.map(f => ({ file: f, url: URL.createObjectURL(f) }));
        setVideoPlaylist(prev => [...prev, ...newItems]);
        if (!isVideoPlaying) setIsVideoPlaying(true);
        setShowDrawer('video_queue');
      }} />

      {activeEffect === 'luxury_car_anim' && (
        <div className="fixed inset-0 z-[6000] flex items-center justify-center pointer-events-none">
          <div className="bg-yellow-400 text-black font-black text-2xl p-10 border-4 border-black rounded-[40px] animate-bounce shadow-[0_0_100px_rgba(250,204,21,0.5)]">
            CAR ANIMATION HERE
          </div>
        </div>
      )}
      {activeEffect === 'luxury' && <div className="fixed inset-0 z-[6000] bg-yellow-500/10 flex items-center justify-center pointer-events-none animate-fade-in"><div className="bg-yellow-400 text-black font-black p-8 rounded-full border-4 border-black text-2xl animate-pulse shadow-[0_0_100px_gold]">ELITE ARRIVAL</div></div>}

      {giftAnimation && (
        <div className="fixed inset-0 z-[6500] pointer-events-none flex items-center justify-center">
           <div className={`text-9xl gift-anim-${giftAnimation.anim}`}>{giftAnimation.icon}</div>
        </div>
      )}

      <header className="p-4 flex items-center justify-between z-50">
         <div className="flex items-center gap-3">
            <button onClick={onExit} className="w-9 h-9 bg-black/20 rounded-xl flex items-center justify-center text-indigo-500"><i className="fa-solid fa-chevron-left"></i></button>
            <div className="flex flex-col">
               <h2 className={`${activeTheme.text} font-black italic uppercase text-[10px] tracking-tight truncate w-32`}>{room.title}</h2>
               <div className="flex items-center gap-1.5">
                  <span className="text-[7px] text-gray-500 font-black tracking-widest">ID: {room.id}</span>
                  <div className="bg-indigo-600 px-1.5 py-0.5 rounded text-[7px] font-black text-white">LV.{currentRoomLevel}</div>
               </div>
            </div>
         </div>
         <div className="flex gap-1.5">
            <button onClick={() => setShowDrawer('players')} className="w-9 h-9 bg-black/20 rounded-xl flex items-center justify-center text-indigo-400 text-xs shadow-xl"><i className="fa-solid fa-users"></i></button>
            <button onClick={onMinimize} className="w-9 h-9 bg-black/20 rounded-xl flex items-center justify-center text-gray-400"><i className="fa-solid fa-down-left-and-up-right-to-center text-xs"></i></button>
            {!room.isOfficial && (
              <button onClick={() => setShowSettings(true)} className="w-9 h-9 bg-black/20 rounded-xl flex items-center justify-center text-indigo-400 text-xs"><i className="fa-solid fa-gear"></i></button>
            )}
         </div>
      </header>

      <div className="flex-1 flex flex-col pt-2 overflow-y-auto no-scrollbar pb-48">
         <div className="flex flex-col items-center gap-4">
            {room.type === 'video' ? (
              <div className="w-[92%] aspect-video bg-black rounded-[40px] border-4 border-white/5 relative shadow-2xl overflow-hidden group mb-2">
                 {videoPlaylist.length > 0 ? (
                    <>
                      <video ref={videoRef} src={videoPlaylist[currentVideoIndex]?.url} autoPlay={isVideoPlaying} loop={isVideoLoop} className="w-full h-full object-contain" />
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 px-6 py-3 rounded-full backdrop-blur-md">
                         <button onClick={() => setIsVideoPlaying(!isVideoPlaying)} className="text-white text-lg"><i className={`fa-solid ${isVideoPlaying ? 'fa-pause' : 'fa-play'}`}></i></button>
                         <button onClick={() => setShowDrawer('video_queue')} className="text-white text-lg"><i className="fa-solid fa-list-ul"></i></button>
                      </div>
                    </>
                 ) : (
                    <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
                       <i className="fa-solid fa-clapperboard text-4xl text-gray-800"></i>
                       <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest">Cinema Hall Empty</p>
                       <button onClick={() => videoInputRef.current?.click()} className="bg-indigo-600/20 text-indigo-400 px-6 py-2 rounded-xl text-[9px] font-black uppercase border border-indigo-600/30">Select Videos</button>
                    </div>
                 )}
              </div>
            ) : (
              <div className="flex items-center gap-10 px-8 w-full justify-center mb-4">
                 <div onClick={() => setShowGuide(true)} className="flex flex-col items-center gap-1 cursor-pointer group">
                    <div className={`w-10 h-10 ${activeTheme.card} rounded-full flex items-center justify-center ${activeTheme.sub} border border-white/5 shadow-inner group-hover:scale-110 transition-transform`}><i className="fa-solid fa-wand-magic-sparkles text-xs"></i></div>
                    <span className="text-[7px] text-gray-500 font-black uppercase">{room.charms.toLocaleString()}</span>
                 </div>
                 <div className="w-28 h-28 rounded-[40px] border-4 border-indigo-500/20 p-1 bg-black/20 shadow-2xl relative group">
                    <img src={room.hostAvatar} className="w-full h-full object-cover rounded-[30px]" alt="host" />
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-indigo-600 px-3 py-1 rounded-full text-[7px] font-black text-white uppercase shadow-lg italic whitespace-nowrap">Owner: {room.hostName}</div>
                 </div>
                 <div onClick={() => setShowRanks(true)} className="flex flex-col items-center gap-1 cursor-pointer group">
                    <div className={`w-10 h-10 ${activeTheme.card} rounded-full flex items-center justify-center text-yellow-500 border border-white/5 shadow-inner group-hover:scale-110 transition-transform`}><i className="fa-solid fa-medal text-xs"></i></div>
                    <span className="text-[7px] text-gray-500 font-black uppercase">Ranking</span>
                 </div>
              </div>
            )}

            <div className={`grid gap-3 px-6 w-full max-w-[440px] ${room.seatsCount === 6 || room.type === 'video' ? 'grid-cols-3' : 'grid-cols-5'}`}>
               {room.seats.slice(0, room.seatsCount).map((occ, idx) => {
                 const isMuted = room.mutedSeats?.includes(idx);
                 const isLocked = room.lockedSeats?.includes(idx);
                 return (
                   <div key={idx} onClick={() => handleSeatClick(idx)} className="flex flex-col items-center gap-1 relative">
                      <div className={`rounded-[20px] border-2 transition-all duration-300 flex items-center justify-center relative shadow-xl overflow-hidden ${
                        occ ? 'border-indigo-500 bg-indigo-900/10 shadow-[0_0_15px_rgba(99,102,241,0.3)]' : 
                        isLocked ? 'border-gray-800 bg-gray-900/50' :
                        'border-white/5 bg-white/5 hover:border-indigo-500/30'
                      } ${room.type === 'video' ? 'w-12 h-12' : 'w-16 h-16'}`}>
                         {occ ? (
                             <img src={occ === user.id ? user.avatar : `https://picsum.photos/seed/${occ}/150`} className="w-full h-full object-cover" alt="p" />
                         ) : isLocked ? (
                           <i className={`fa-solid fa-lock text-gray-700 ${room.type === 'video' ? 'text-[8px]' : 'text-xs'}`}></i>
                         ) : (
                           <div className="flex flex-col items-center gap-1 opacity-20">
                              <i className={`fa-solid fa-plus ${room.type === 'video' ? 'text-[8px]' : 'text-[10px]'}`}></i>
                              <span className="text-[7px] font-black">{idx + 1}</span>
                           </div>
                         )}
                         {isMuted && <div className="absolute top-1 right-1 bg-red-600 w-3 h-3 rounded-full flex items-center justify-center"><i className="fa-solid fa-microphone-slash text-[5px] text-white"></i></div>}
                      </div>
                      <span className="text-[7px] text-gray-500 font-black uppercase truncate w-12 text-center">
                        {occ ? (occ === user.id ? user.name : 'PLAYER') : `SEAT ${idx + 1}`}
                      </span>
                   </div>
                 );
               })}
            </div>
         </div>
      </div>

      <div className="fixed bottom-[130px] left-4 right-20 z-40 h-32 overflow-hidden pointer-events-none">
         <div className="h-full overflow-y-auto space-y-1.5 pointer-events-auto no-scrollbar pb-2 flex flex-col justify-end">
            {chatMessages.map((m, i) => (
               <div key={i} className={`bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/5 w-fit max-w-[240px] flex items-start gap-2 shadow-lg animate-fade-in`}>
                  {!m.isSystem && <span className="text-[8px] font-black text-indigo-400 uppercase">{m.name}:</span>}
                  <span className={`text-[10px] ${m.isSystem ? 'text-indigo-300 italic font-black' : 'text-white'}`}>{m.text}</span>
               </div>
            ))}
            <div ref={chatEndRef} />
         </div>
      </div>

      {!room.isOfficial && room.isMusicEnabled && (
        <div className="fixed bottom-32 left-4 right-4 z-[45] flex items-center justify-between bg-black/40 backdrop-blur-2xl border border-white/5 p-3 rounded-2xl shadow-2xl">
           <div className="flex items-center gap-3">
              <div onClick={() => musicInputRef.current?.click()} className={`w-10 h-10 rounded-xl bg-indigo-600/20 flex items-center justify-center text-indigo-400 cursor-pointer ${isMusicPlaying ? 'animate-spin-slow' : ''}`}>
                 <i className="fa-solid fa-music"></i>
              </div>
              <div className="max-w-[120px] overflow-hidden">
                 <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest">Now Playing</p>
                 <p className="text-[10px] text-white font-black italic uppercase truncate">{musicPlaylist[currentMusicIndex]?.file.name || 'Tap to Upload'}</p>
              </div>
           </div>
           <div className="flex gap-4 items-center pr-2">
              <button onClick={() => setIsMusicPlaying(!isMusicPlaying)} className="w-9 h-9 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                 <i className={`fa-solid ${isMusicPlaying ? 'fa-pause' : 'fa-play'} text-xs`}></i>
              </button>
           </div>
        </div>
      )}

      <footer className="fixed bottom-0 left-0 right-0 p-4 pb-8 z-50 flex items-center gap-2 bg-gradient-to-t from-black/80 to-transparent">
         <div className="flex-1 flex gap-1.5 items-center">
            <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleChatSend()}
              className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-4 text-white text-[10px] outline-none h-11" placeholder="Say something..." />
            
            {!room.isOfficial && (
              <button onClick={() => setShowDrawer('mini_games')} className="w-11 h-11 bg-black/40 border border-white/10 text-indigo-400 rounded-2xl flex items-center justify-center active:scale-95 transition-all"><i className="fa-solid fa-gamepad text-sm"></i></button>
            )}
         </div>
         <button onClick={() => { setShowDrawer('gifts_main'); setGiftTab('gifts'); }} className="w-13 h-11 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-lg shadow-2xl active:scale-95 transition-all">
            <i className="fa-solid fa-gift"></i>
         </button>
      </footer>

      {showDrawer === 'gifts_main' && (
        <div className="fixed inset-0 z-[7000] bg-black/80 flex items-end" onClick={() => setShowDrawer(null)}>
           <div className="w-full bg-[#111218] rounded-t-[48px] p-6 max-h-[75vh] flex flex-col shadow-2xl border-t border-white/5" onClick={e => e.stopPropagation()}>
              <div className="flex gap-2 mb-6 bg-white/5 p-1 rounded-2xl">
                 {(['gifts', 'inventory', 'store'] as const).map(tab => (
                    <button key={tab} onClick={() => setGiftTab(tab)} className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${giftTab === tab ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500'}`}>{tab}</button>
                 ))}
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar pb-10">
                 {giftTab === 'gifts' && (
                    <div className="grid grid-cols-4 gap-4">
                       {GIFTS.map(g => (
                          <div key={g.name} onClick={() => handleSendGift(g)} className="flex flex-col items-center gap-1 cursor-pointer active:scale-90 p-2 bg-white/5 rounded-2xl border border-white/5 hover:border-indigo-500/30">
                             <div className="w-12 h-12 flex items-center justify-center text-3xl">{g.icon}</div>
                             <span className="text-[7px] text-white font-black uppercase truncate w-full text-center">{g.name}</span>
                             <span className="text-[7px] text-indigo-400 font-black">💰{g.cost.toLocaleString()}</span>
                          </div>
                       ))}
                    </div>
                 )}

                 {giftTab === 'inventory' && (
                    <div className="grid grid-cols-2 gap-4">
                       {user.inventory.length === 0 ? (
                          <div className="col-span-2 text-center py-20 text-[9px] text-gray-600 font-black uppercase italic">Inventory Empty</div>
                       ) : (
                          user.inventory.map(item => (
                             <div key={item.id} className="bg-white/5 border border-white/5 rounded-2xl p-4 flex flex-col items-center gap-2">
                                <i className="fa-solid fa-box-open text-indigo-400 text-2xl"></i>
                                <span className="text-[8px] text-white font-black uppercase">{item.name}</span>
                                <button className="w-full py-2 bg-indigo-600 text-white rounded-lg text-[7px] font-black uppercase">Send</button>
                             </div>
                          ))
                       )}
                    </div>
                 )}

                 {giftTab === 'store' && (
                    <div className="space-y-3">
                       {STORE_PACKAGES.map(pkg => (
                          <div key={pkg.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                             <div className="flex items-center gap-3">
                                <i className="fa-solid fa-coins text-yellow-500"></i>
                                <span className="text-[10px] text-white font-black uppercase">{pkg.name}</span>
                             </div>
                             <button onClick={() => handleBuyCoins(pkg)} className="bg-indigo-600 text-white text-[9px] font-black px-4 py-2 rounded-xl uppercase">${pkg.cost}</button>
                          </div>
                       ))}
                    </div>
                 )}
              </div>
           </div>
        </div>
      )}

      {showDrawer === 'mini_games' && (
        <div className="fixed inset-0 z-[7000] bg-black/80 flex items-end" onClick={() => setShowDrawer(null)}>
           <div className="w-full bg-[#111218] rounded-t-[48px] p-6 max-h-[60vh] flex flex-col shadow-2xl border-t border-white/5" onClick={e => e.stopPropagation()}>
              <div className="flex gap-2 mb-6 bg-white/5 p-1 rounded-2xl">
                 <button onClick={() => setGameTab('dice')} className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${gameTab === 'dice' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500'}`}>Roll Dice</button>
                 <button onClick={() => setGameTab('truth_dare')} className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${gameTab === 'truth_dare' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500'}`}>Truth & Dare</button>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center pb-12">
                 {gameTab === 'dice' ? (
                   <div className="text-center space-y-6">
                      <div className="w-24 h-24 bg-white/5 rounded-[32px] border-4 border-indigo-500/20 flex items-center justify-center text-5xl text-white shadow-2xl animate-fade-in" key={diceValue}>
                         {diceValue ? diceValue : <i className="fa-solid fa-dice-six opacity-30"></i>}
                      </div>
                      <button onClick={handleRollDice} className="px-10 py-4 bg-indigo-600 text-white font-black rounded-2xl uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-600/20 active:scale-95 transition-all">Roll Dice</button>
                   </div>
                 ) : (
                   <div className="text-center space-y-6 px-4">
                      <div className="min-h-[100px] flex items-center justify-center">
                         <p className="text-white font-black italic uppercase text-xs leading-relaxed animate-fade-in" key={currentPrompt}>
                           {currentPrompt || "Tap the button to challenge yourself!"}
                         </p>
                      </div>
                      <button onClick={handleTruthDare} className="px-10 py-4 bg-fuchsia-600 text-white font-black rounded-2xl uppercase text-[10px] tracking-widest shadow-xl shadow-fuchsia-600/20 active:scale-95 transition-all">New Challenge</button>
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}

      {showRanks && (
         <div className="fixed inset-0 z-[8000] bg-black/95 flex items-center justify-center p-6" onClick={() => setShowRanks(false)}>
            <div className="bg-[#111218] rounded-[48px] w-full max-w-[400px] border border-white/5 flex flex-col max-h-[80vh] overflow-hidden" onClick={e => e.stopPropagation()}>
               <div className="p-8 border-b border-white/5 text-center">
                  <h3 className="text-yellow-500 font-black italic uppercase text-xl">Top Contributors</h3>
               </div>
               <div className="p-6 overflow-y-auto space-y-4 no-scrollbar">
                  {[1, 2, 3, 4, 5].map(i => (
                     <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-3xl border border-white/5">
                        <div className="flex items-center gap-4">
                           <span className={`text-xl font-black italic ${i === 1 ? 'text-yellow-500' : i === 2 ? 'text-gray-400' : 'text-orange-500'}`}>#{i}</span>
                           <img src={`https://picsum.photos/seed/rank${i}/100`} className="w-12 h-12 rounded-2xl" />
                           <span className="text-white font-black uppercase text-xs">Legend_{i}</span>
                        </div>
                        <span className="text-indigo-400 font-black text-xs">{(1000000 / i).toLocaleString()}</span>
                     </div>
                  ))}
               </div>
               <button onClick={() => setShowRanks(false)} className="m-6 p-4 bg-white text-black font-black rounded-3xl uppercase text-[10px]">Close</button>
            </div>
         </div>
      )}

      {showGuide && (
         <div className="fixed inset-0 z-[8000] bg-black/95 flex items-center justify-center p-6" onClick={() => setShowGuide(false)}>
            <div className="bg-[#111218] rounded-[48px] w-full max-w-[440px] border border-white/5 flex flex-col max-h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>
               <div className="p-8 border-b border-white/5 text-center bg-indigo-600/10">
                  <h3 className="text-white font-black italic uppercase text-xl">Room Evolution</h3>
                  <div className="mt-4 flex flex-col items-center">
                     <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-indigo-500" style={{ width: `${progressPercent}%` }}></div>
                     </div>
                     <p className="text-[9px] text-indigo-400 font-black mt-2 italic">{room.charms.toLocaleString()} / {nextLevelCharms.toLocaleString()} Charms</p>
                  </div>
               </div>
               <div className="p-6 overflow-y-auto space-y-4 no-scrollbar">
                  {LEVEL_DATA.map(lv => (
                     <div key={lv.lv} className={`p-4 rounded-3xl border transition-all ${currentRoomLevel >= lv.lv ? 'bg-indigo-600/10 border-indigo-600/30' : 'bg-white/5 border-white/5 opacity-40'}`}>
                        <div className="flex justify-between items-center mb-1">
                           <h4 className="text-white font-black italic uppercase text-xs">Level {lv.lv}</h4>
                           <span className="text-[8px] text-gray-500 font-black">{lv.charms.toLocaleString()} Charms</span>
                        </div>
                        <p className="text-[9px] text-gray-400 font-medium italic">{lv.perks}</p>
                     </div>
                  ))}
               </div>
               <button onClick={() => setShowGuide(false)} className="m-6 p-4 bg-indigo-600 text-white font-black rounded-3xl uppercase text-[10px]">Got It</button>
            </div>
         </div>
      )}

      {showSettings && (
         <div className="fixed inset-0 z-[8000] bg-black/95 flex items-center justify-center p-4" onClick={() => setShowSettings(false)}>
            <div className="bg-[#111218] rounded-[40px] w-full max-w-[440px] border border-white/5 flex flex-col max-h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>
               <div className="p-4 border-b border-white/5 flex gap-1 overflow-x-auto no-scrollbar">
                  {[{ id: 'basic', label: 'Info' }, { id: 'management', label: 'Management' }].map(t => (
                    <button key={t.id} onClick={() => setSettingsTab(t.id as any)} className={`px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${settingsTab === t.id ? 'bg-indigo-600 text-white' : 'text-gray-600'}`}>{t.label}</button>
                  ))}
               </div>
               <div className="p-6 overflow-y-auto space-y-6 flex-1 no-scrollbar">
                  {settingsTab === 'basic' && (
                     <div className="space-y-6">
                        {isOwner && (
                           <div className="flex flex-col items-center gap-4 mb-2">
                              <label className="text-[7px] font-black uppercase tracking-widest text-gray-500">Room Profile</label>
                              <div onClick={() => roomAvatarInputRef.current?.click()} className="relative w-24 h-24 rounded-[30px] border-4 border-indigo-600/30 overflow-hidden cursor-pointer group shadow-2xl">
                                 <img src={room.hostAvatar} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                 <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"><i className="fa-solid fa-camera text-white"></i></div>
                              </div>
                              <input type="file" ref={roomAvatarInputRef} className="hidden" accept="image/*" onChange={handleRoomAvatarUpdate} />
                           </div>
                        )}
                        <div className="space-y-1">
                           <label className="text-[7px] font-black uppercase ml-1 opacity-40">Room Identity</label>
                           <input value={room.title} onChange={e => handleUpdateRoomDB({...room, title: e.target.value})} disabled={!isOwner} className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white text-[11px] font-black outline-none" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <button onClick={() => handleUpdateRoomDB({...room, type: room.type === 'voice' ? 'video' : 'voice'})} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-col items-center gap-2">
                              <span className="text-[10px] font-black uppercase text-indigo-400">{room.type.toUpperCase()}</span>
                           </button>
                           <button onClick={() => handleUpdateRoomDB({...room, seatsCount: room.seatsCount === 10 ? 6 : 10})} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-col items-center gap-2">
                              <span className="text-[10px] font-black uppercase text-indigo-400">{room.seatsCount} SEATS</span>
                           </button>
                        </div>
                        <div className="space-y-3">
                           <label className="text-[7px] font-black uppercase ml-1 opacity-40">Room Theme</label>
                           <div className="grid grid-cols-4 gap-2">
                              {THEMES.map(t => (
                                 <button key={t.id} onClick={() => handleUpdateRoomDB({...room, theme: t.id as any})} className={`aspect-square rounded-2xl border-2 transition-all flex items-center justify-center ${room.theme === t.id ? 'border-indigo-600' : 'border-white/5'}`} style={{ backgroundColor: t.bg }}>
                                    {room.theme === t.id && <i className="fa-solid fa-check text-white text-[10px]"></i>}
                                 </button>
                              ))}
                           </div>
                        </div>
                     </div>
                  )}
                  {settingsTab === 'management' && (
                     <div className="space-y-6">
                        <div className="grid grid-cols-5 gap-3">
                           {Array.from({length: room.seatsCount}).map((_, i) => (
                             <div key={i} className="flex flex-col gap-2">
                                <button onClick={() => toggleSeatLock(i)} className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${room.lockedSeats?.includes(i) ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-700'}`}><i className="fa-solid fa-lock text-xs"></i></button>
                                <button onClick={() => toggleSeatMute(i)} className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${room.mutedSeats?.includes(i) ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-700'}`}><i className="fa-solid fa-microphone-slash text-xs"></i></button>
                                <p className="text-[6px] font-black text-center text-gray-700 uppercase">S{i+1}</p>
                             </div>
                           ))}
                        </div>
                        <div className="space-y-4 pt-6 border-t border-white/5">
                           <h4 className="text-[10px] text-gray-500 font-black uppercase mb-4 tracking-widest">Administrators ({room.admins.length})</h4>
                           <div className="space-y-2">
                              {room.seats.filter(id => id !== null && id !== user.id).map(id => (
                                 <div key={id} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5">
                                    <span className="text-white text-[10px] font-black uppercase">ID: {id?.slice(0, 8)}</span>
                                    <button onClick={() => handleToggleAdmin(id!)} className={`text-[9px] font-black px-4 py-2 rounded-xl uppercase ${room.admins.includes(id!) ? 'bg-red-600 text-white' : 'bg-indigo-600 text-white'}`}>{room.admins.includes(id!) ? 'Demote' : 'Promote'}</button>
                                 </div>
                              ))}
                           </div>
                        </div>
                     </div>
                  )}
               </div>
               <div className="p-6 bg-black/40">
                  <button onClick={() => setShowSettings(false)} className="w-full py-5 bg-white text-black font-black rounded-3xl uppercase text-[11px] shadow-2xl active:scale-95 transition-all">Done</button>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default RoomDetails;
