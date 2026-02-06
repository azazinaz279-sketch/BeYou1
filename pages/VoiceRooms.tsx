
import React, { useState, useEffect } from 'react';
import { User, VoiceRoom, Tab } from '../types';

interface VoiceRoomsProps {
  user: User;
  onEnterRoom: (room: VoiceRoom) => void;
}

const OFFICIAL_ROOMS: VoiceRoom[] = [
  {
    id: 'off_1',
    title: 'BeYou Main Hall',
    hostId: 'system',
    hostName: 'BeYou Admin',
    hostAvatar: 'https://picsum.photos/seed/admin/200',
    charms: 10000000,
    listeners: 142,
    type: 'voice',
    category: 'Official',
    seats: Array(18).fill(null),
    seatsCount: 18,
    admins: [],
    mutedSeats: [],
    lockedSeats: [],
    contributors: [],
    dailyContributors: [],
    isOfficial: true,
    theme: 'neon'
  },
  {
    id: 'off_2',
    title: 'Legends Cinema',
    hostId: 'system',
    hostName: 'BeYou Admin',
    hostAvatar: 'https://picsum.photos/seed/cinema/200',
    charms: 10000000,
    listeners: 88,
    type: 'video',
    category: 'Official',
    seats: Array(18).fill(null),
    seatsCount: 18,
    admins: [],
    mutedSeats: [],
    lockedSeats: [],
    contributors: [],
    dailyContributors: [],
    isOfficial: true,
    theme: 'royal'
  },
  {
    id: 'off_3',
    title: 'Social Hub Global',
    hostId: 'system',
    hostName: 'BeYou Admin',
    hostAvatar: 'https://picsum.photos/seed/hub/200',
    charms: 10000000,
    listeners: 215,
    type: 'voice',
    category: 'Official',
    seats: Array(18).fill(null),
    seatsCount: 18,
    admins: [],
    mutedSeats: [],
    lockedSeats: [],
    contributors: [],
    dailyContributors: [],
    isOfficial: true,
    theme: 'default'
  }
];

const VoiceRooms: React.FC<VoiceRoomsProps> = ({ user, onEnterRoom }) => {
  const [activeCategory, setActiveCategory] = useState<'Official' | 'Followed' | 'Voice' | 'Video' | 'Admin'>('Official');
  const [searchQuery, setSearchQuery] = useState('');
  const [rooms, setRooms] = useState<VoiceRoom[]>([]);
  const [personalRoom, setPersonalRoom] = useState<VoiceRoom | null>(null);

  useEffect(() => {
    const savedRooms = JSON.parse(localStorage.getItem('beyou_rooms_db') || '[]');
    let myRoom = savedRooms.find((r: VoiceRoom) => r.hostId === user.id);
    if (!myRoom) {
      myRoom = {
        id: (100000 + Math.floor(Math.random() * 899999)).toString(),
        title: `${user.name}'s Haven`,
        hostId: user.id,
        hostName: user.name,
        hostAvatar: user.avatar,
        charms: 0,
        listeners: 1,
        type: 'voice',
        category: 'Voice',
        seats: Array(10).fill(null),
        seatsCount: 10,
        admins: [],
        mutedSeats: [],
        lockedSeats: [],
        contributors: [],
        dailyContributors: []
      };
      savedRooms.push(myRoom);
      localStorage.setItem('beyou_rooms_db', JSON.stringify(savedRooms));
    }
    setPersonalRoom(myRoom);
    setRooms(savedRooms);
  }, [user]);

  const filteredRooms = [...OFFICIAL_ROOMS, ...rooms].filter(r => {
    if (r.id === personalRoom?.id) return false;
    const matchesSearch = r.id.includes(searchQuery) || r.title.toLowerCase().includes(searchQuery.toLowerCase());
    if (searchQuery) return matchesSearch;
    return r.category === activeCategory || (activeCategory === 'Voice' && r.type === 'voice' && !r.isOfficial);
  });

  return (
    <div className="p-6 bg-[#0a0b10] min-h-full">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-black text-white italic uppercase tracking-tighter">Rooms</h1>
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg"><i className="fa-solid fa-microphone-lines"></i></div>
      </header>

      <div className="relative mb-6">
         <i className="fa-solid fa-magnifying-glass absolute left-5 top-1/2 -translate-y-1/2 text-gray-600 text-xs"></i>
         <input 
           value={searchQuery}
           onChange={e => setSearchQuery(e.target.value)}
           placeholder="Search Room ID..." 
           className="w-full bg-[#111218] border border-white/5 rounded-2xl py-4 pl-12 pr-6 text-xs text-white font-black italic outline-none focus:border-indigo-500/50 transition-all shadow-xl"
         />
      </div>

      {/* STICKY PERSONAL ROOM: ALWAYS VISIBLE HERE */}
      {personalRoom && (
        <div className="mb-10">
           <p className="text-[8px] text-indigo-400 font-black uppercase tracking-[0.2em] mb-3 ml-2">My Eternal Realm</p>
           <div onClick={() => onEnterRoom(personalRoom)} className="bg-gradient-to-r from-indigo-900/20 to-indigo-600/10 p-5 rounded-[32px] border border-indigo-500/30 flex items-center gap-4 cursor-pointer hover:scale-[1.02] transition-all group shadow-2xl">
              <div className="relative">
                 <img src={user.avatar} className="w-14 h-14 rounded-2xl object-cover border-2 border-indigo-500/50 shadow-xl" alt="me" />
                 <div className="absolute -top-1 -right-1 bg-indigo-500 w-5 h-5 rounded-full border-2 border-black flex items-center justify-center"><i className="fa-solid fa-crown text-[8px] text-white"></i></div>
              </div>
              <div className="flex-1">
                 <h3 className="text-white font-black italic uppercase text-sm">{personalRoom.title}</h3>
                 <div className="flex items-center gap-2">
                    <p className="text-[9px] text-indigo-300/60 font-black">ID: {personalRoom.id}</p>
                    <span className="w-1 h-1 rounded-full bg-indigo-400 opacity-30"></span>
                    <p className="text-[9px] text-green-500 font-black uppercase">Active</p>
                 </div>
              </div>
              <button className="bg-indigo-600 px-5 py-2.5 rounded-xl text-white font-black text-[9px] uppercase tracking-widest shadow-lg active:scale-95 transition-all">Enter Room</button>
           </div>
           <div className="h-px w-full bg-white/5 mt-8"></div>
        </div>
      )}

      <div className="flex gap-2 mb-8 overflow-x-auto pb-2 no-scrollbar">
         {['Official', 'Followed', 'Voice', 'Video', 'Admin'].map(c => (
           <button 
             key={c}
             onClick={() => setActiveCategory(c as any)}
             className={`flex-shrink-0 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeCategory === c ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white/5 text-gray-500'}`}
           >
             {c}
           </button>
         ))}
      </div>

      <div className="space-y-4 pb-24">
        {filteredRooms.map((room) => (
          <div key={room.id} onClick={() => onEnterRoom(room)} className="flex items-center gap-4 bg-[#111218] p-4 rounded-[28px] border border-white/5 hover:border-indigo-500/50 transition-all group cursor-pointer">
            <div className="w-16 h-16 rounded-[20px] bg-indigo-900/30 overflow-hidden relative shadow-inner">
              <img src={room.hostAvatar} className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-500" alt="host" />
              {room.isOfficial && <div className="absolute inset-0 bg-indigo-600/20 flex items-center justify-center"><i className="fa-solid fa-shield-check text-white text-xl"></i></div>}
              <div className="absolute top-1 right-1 px-1 bg-black/60 rounded-md text-[6px] text-white font-black italic">ID: {room.id}</div>
            </div>
            <div className="flex-1 overflow-hidden">
              <h3 className="font-black text-white italic tracking-tight truncate">{room.title}</h3>
              <div className="flex items-center gap-2 mt-1.5">
                <span className={`text-[8px] px-2.5 py-1 rounded-full font-black uppercase border ${room.type === 'video' ? 'bg-rose-500/10 text-rose-400 border-rose-500/10' : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/10'}`}>
                  {room.type.toUpperCase()}
                </span>
                <div className="flex items-center gap-1.5 text-[10px] text-gray-600 font-bold uppercase">
                   <i className="fa-solid fa-fire text-rose-500"></i>
                   <span>{room.listeners}</span>
                </div>
              </div>
            </div>
            <i className="fa-solid fa-chevron-right text-gray-800 mr-2"></i>
          </div>
        ))}
        {filteredRooms.length === 0 && (
          <div className="text-center py-20 opacity-20">
             <i className="fa-solid fa-ghost text-4xl mb-4"></i>
             <p className="text-xs font-black uppercase tracking-widest">No rooms found in this realm</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceRooms;
