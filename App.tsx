
import React, { useState, useEffect } from 'react';
import { User, Tab, getCharmsReqForLevel, Notification, VoiceRoom } from './types.ts';
import Auth from './pages/Auth.tsx';
import Games from './pages/Games.tsx';
import VoiceRooms from './pages/VoiceRooms.tsx';
import RoomDetails from './pages/RoomDetails.tsx';
import Profile from './pages/Profile.tsx';
import Messages from './pages/Messages.tsx';
import Friends from './pages/Friends.tsx';
import Navbar from './components/Navbar.tsx';
import PictureMatchGame from './pages/PictureMatchGame.tsx';
import SnakeGame from './pages/SnakeGame.tsx';
import ColorClashGame from './pages/ColorClashGame.tsx';
import MysteryGiftGame from './pages/MysteryGiftGame.tsx';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.GAMES);
  const [loading, setLoading] = useState(true);
  const [activeRoom, setActiveRoom] = useState<VoiceRoom | null>(null);
  const [isRoomMinimized, setIsRoomMinimized] = useState(false);
  const [globalAlert, setGlobalAlert] = useState<{ text: string; roomId: string; isSpecial?: boolean; type?: string } | null>(null);
  const [serverBlackHole, setServerBlackHole] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('beyou_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleUpdateUser = (updatedData: Partial<User>) => {
    if (!user) return;
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem('beyou_user', JSON.stringify(newUser));
    
    const savedUsers = JSON.parse(localStorage.getItem('beyou_users_db') || '[]');
    const userIndex = savedUsers.findIndex((u: any) => u.id === user.id);
    if (userIndex !== -1) {
      savedUsers[userIndex] = { ...savedUsers[userIndex], ...updatedData };
      localStorage.setItem('beyou_users_db', JSON.stringify(savedUsers));
    }
  };

  const triggerGlobalAlert = (text: string, roomId: string, isSpecial: boolean = false) => {
    const type = text.toLowerCase().includes('black hole') ? 'black_hole' : 'default';
    setGlobalAlert({ text, roomId, isSpecial, type });
    
    if (type === 'black_hole') {
      setServerBlackHole(true);
      setTimeout(() => setServerBlackHole(false), 5000);
    }
    
    setTimeout(() => setGlobalAlert(null), 8000);
  };

  const enterRoom = (room: VoiceRoom) => {
    setActiveRoom(room);
    setIsRoomMinimized(false);
  };

  const handleTeleport = (roomId: string) => {
    const savedRooms = JSON.parse(localStorage.getItem('beyou_rooms_db') || '[]');
    const target = savedRooms.find((r: any) => r.id === roomId);
    if (target) {
      enterRoom(target);
      setGlobalAlert(null);
    } else {
      alert("Room no longer active!");
    }
  };

  const handleTabChange = (newTab: Tab) => {
    const arenaGames = [Tab.PICTURE_MATCH, Tab.SNAKE, Tab.COLOR_CLASH, Tab.MYSTERY_GIFT];
    if (activeRoom && arenaGames.includes(newTab)) {
      alert("Please exit your Voice Room before entering an Arena match.");
      return;
    }
    setActiveTab(newTab);
  };

  if (loading) return <div className="flex items-center justify-center h-screen bg-[#0a0b10] text-indigo-500 text-3xl font-black italic animate-pulse">BeYou</div>;
  if (!user) return <Auth onLogin={(u) => { setUser(u); localStorage.setItem('beyou_user', JSON.stringify(u)); }} />;

  return (
    <div className={`app-container flex flex-col h-screen transition-all duration-500 bg-[#0a0b10] relative overflow-hidden`}>
      
      {/* GLOBAL BLACK HOLE OVERLAY */}
      {serverBlackHole && (
        <div className="fixed inset-0 z-[10000] bg-black flex items-center justify-center pointer-events-none">
           <div className="w-[300px] h-[300px] bg-indigo-900 rounded-full blur-[100px] animate-pulse opacity-50"></div>
           <div className="absolute w-full h-full invert grayscale animate-shake opacity-40"></div>
           <p className="absolute text-white font-black italic uppercase tracking-[1em] animate-pulse text-xs">Singularity Detected</p>
        </div>
      )}

      {globalAlert && (
        <div 
          onClick={() => handleTeleport(globalAlert.roomId)}
          className={`fixed top-12 left-1/2 -translate-x-1/2 z-[9999] w-[92%] max-w-[440px] p-4 rounded-3xl border shadow-2xl flex items-center gap-4 cursor-pointer overflow-hidden transition-all transform hover:scale-105 active:scale-95 ${
            globalAlert.isSpecial 
              ? 'bg-black border-orange-500 shadow-orange-500/30' 
              : 'bg-indigo-600/90 backdrop-blur-md border-white/20'
          }`}
        >
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 animate-pulse ${globalAlert.isSpecial ? 'bg-orange-600/20' : 'bg-white/10'}`}>
            <i className={`fa-solid ${globalAlert.isSpecial ? 'fa-fire text-orange-500' : 'fa-bullhorn text-white'} text-xl`}></i>
          </div>
          <div className="flex-1 overflow-hidden">
             <p className={`text-[12px] font-black uppercase whitespace-nowrap marquee-text ${globalAlert.isSpecial ? 'text-fire-style' : 'text-white'}`}>
                {globalAlert.text}
             </p>
             <p className="text-[8px] text-white/50 font-black uppercase mt-1">Tap to Teleport</p>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto pb-20">
        {activeTab === Tab.GAMES && <Games user={user} onUpdateUser={handleUpdateUser} setActiveTab={handleTabChange} />}
        {activeTab === Tab.VOICE && <VoiceRooms user={user} onEnterRoom={enterRoom} />}
        {activeTab === Tab.MESSAGE && <Messages />}
        {activeTab === Tab.FRIENDS && <Friends user={user} onUpdateUser={handleUpdateUser} onAccept={() => {}} onSendRequest={() => {}} onGift={() => {}} />}
        {activeTab === Tab.ME && <Profile user={user} onLogout={() => setUser(null)} onUpdateUser={handleUpdateUser} />}
        
        {/* Arena Game Pages */}
        {activeTab === Tab.PICTURE_MATCH && <PictureMatchGame user={user} onUpdateUser={handleUpdateUser} onAddCharms={(a) => handleUpdateUser({ lifetimeCharms: (user.lifetimeCharms || 0) + a })} onExit={() => setActiveTab(Tab.GAMES)} />}
        {activeTab === Tab.SNAKE && <SnakeGame user={user} onUpdateUser={handleUpdateUser} onAddCharms={(a) => handleUpdateUser({ lifetimeCharms: (user.lifetimeCharms || 0) + a })} onExit={() => setActiveTab(Tab.GAMES)} />}
        {activeTab === Tab.COLOR_CLASH && <ColorClashGame user={user} onUpdateUser={handleUpdateUser} onAddCharms={(a) => handleUpdateUser({ lifetimeCharms: (user.lifetimeCharms || 0) + a })} onExit={() => setActiveTab(Tab.GAMES)} />}
        {activeTab === Tab.MYSTERY_GIFT && <MysteryGiftGame user={user} onUpdateUser={handleUpdateUser} onAddCharms={(a) => handleUpdateUser({ lifetimeCharms: (user.lifetimeCharms || 0) + a })} onExit={() => setActiveTab(Tab.GAMES)} />}
      </main>

      {/* FLOATING ROOM COMPONENT */}
      {activeRoom && (
        <RoomDetails 
          user={user} 
          room={activeRoom} 
          isMinimized={isRoomMinimized}
          onMinimize={() => setIsRoomMinimized(!isRoomMinimized)}
          onExit={() => { setActiveRoom(null); setIsRoomMinimized(false); }} 
          onUpdateUser={handleUpdateUser} 
          onTriggerGlobalAlert={triggerGlobalAlert}
        />
      )}

      {!activeRoom || isRoomMinimized ? (
        <Navbar activeTab={activeTab} onTabChange={handleTabChange} notificationsCount={user.notifications.filter(n => !n.read).length} />
      ) : null}
    </div>
  );
};

export default App;
