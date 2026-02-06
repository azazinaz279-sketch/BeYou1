
import React, { useState, useEffect, useRef } from 'react';
import { User, Tab, VoiceRoom } from '../types.ts';

interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  type: 'text' | 'invite';
  roomId?: string;
}

interface ChatSession {
  targetUser: User;
  messages: Message[];
}

const EMOJIS = ['😊', '😂', '🔥', '👑', '💯', '❤️', '🎮', '🚀', '🎁', '💎', '🎉', '✌️', '😎', '💀', '🤡', '🍭'];

export default function Messages() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [dbUsers, setDbUsers] = useState<User[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatSession | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchId, setSearchId] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('beyou_user') || 'null');
    const users = JSON.parse(localStorage.getItem('beyou_users_db') || '[]');
    setCurrentUser(user);
    setDbUsers(users);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChat?.messages]);

  const handleAddById = () => {
    if (!searchId.trim() || !currentUser) return;
    const target = dbUsers.find(u => u.id === searchId);
    if (!target) return alert("Arena ID not found!");
    if (target.id === currentUser.id) return alert("Cannot chat with yourself.");

    // Start a chat session with this user
    setSelectedChat({
      targetUser: target,
      messages: []
    });
    setShowAddModal(false);
    setSearchId('');
  };

  const handleSendMessage = (text: string, type: 'text' | 'invite' = 'text', roomId?: string) => {
    if (!selectedChat || !currentUser || (!text.trim() && type === 'text')) return;

    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: currentUser.id,
      text,
      timestamp: Date.now(),
      type,
      roomId
    };

    setSelectedChat(prev => prev ? ({
      ...prev,
      messages: [...prev.messages, newMessage]
    }) : null);

    setChatInput('');
    setShowEmojis(false);

    // AI/Auto-reply Simulation for a "live" feel
    if (type === 'text') {
      setTimeout(() => {
        const reply: Message = {
          id: Math.random().toString(36).substr(2, 9),
          senderId: selectedChat.targetUser.id,
          text: `Got your message! Let's hit the Arena.`,
          timestamp: Date.now(),
          type: 'text'
        };
        setSelectedChat(prev => prev && prev.targetUser.id === reply.senderId ? ({
          ...prev,
          messages: [...prev.messages, reply]
        }) : prev);
      }, 1500);
    }
  };

  const handleInviteToRoom = () => {
    if (!selectedChat || !currentUser) return;
    const savedRooms = JSON.parse(localStorage.getItem('beyou_rooms_db') || '[]');
    const myRoom = savedRooms.find((r: VoiceRoom) => r.hostId === currentUser.id);
    
    if (!myRoom) return alert("Create a room in the Voice section first!");
    
    handleSendMessage(`Hey! Come join my room: ${myRoom.title}`, 'invite', myRoom.id);
  };

  if (selectedChat) {
    return (
      <div className="fixed inset-0 z-[100] bg-[#0a0b10] flex flex-col animate-fade-in">
        <header className="p-6 bg-[#111218] border-b border-white/5 flex items-center gap-4">
          <button onClick={() => setSelectedChat(null)} className="w-10 h-10 bg-white/5 rounded-2xl flex items-center justify-center text-gray-500">
            <i className="fa-solid fa-chevron-left"></i>
          </button>
          <div className="flex items-center gap-3 flex-1">
             <img src={selectedChat.targetUser.avatar} className="w-11 h-11 rounded-2xl object-cover border border-white/10" alt="p" />
             <div>
                <h3 className="text-white font-black italic uppercase text-sm">{selectedChat.targetUser.name}</h3>
                <p className="text-[8px] text-green-500 font-black uppercase tracking-widest">Active Now</p>
             </div>
          </div>
          <button onClick={handleInviteToRoom} className="bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all">
             Invite Room
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
           {selectedChat.messages.length === 0 ? (
             <div className="h-full flex flex-col items-center justify-center opacity-20 italic">
                <i className="fa-solid fa-comments text-4xl mb-4"></i>
                <p className="text-[10px] font-black uppercase tracking-widest">Start the conversation</p>
             </div>
           ) : (
             selectedChat.messages.map(msg => {
               const isMe = msg.senderId === currentUser?.id;
               return (
                 <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-4 rounded-3xl text-xs font-medium shadow-xl ${
                      isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-[#111218] text-gray-300 border border-white/5 rounded-tl-none'
                    }`}>
                       {msg.type === 'invite' ? (
                         <div className="space-y-3">
                            <p className="font-black italic uppercase tracking-tighter">Room Invitation</p>
                            <p className="opacity-80">{msg.text}</p>
                            <button className="w-full py-2 bg-white/20 rounded-xl text-[9px] font-black uppercase tracking-widest border border-white/20">Teleport Now</button>
                         </div>
                       ) : (
                         <p>{msg.text}</p>
                       )}
                       <p className={`text-[7px] mt-2 font-black uppercase opacity-40 ${isMe ? 'text-right' : 'text-left'}`}>
                         {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                       </p>
                    </div>
                 </div>
               );
             })
           )}
           <div ref={chatEndRef} />
        </div>

        <footer className="p-6 bg-[#111218] border-t border-white/5 relative">
           {showEmojis && (
             <div className="absolute bottom-full left-6 right-6 mb-4 bg-[#15161c] p-4 rounded-3xl border border-white/5 shadow-2xl grid grid-cols-8 gap-3 animate-fade-in">
                {EMOJIS.map(e => (
                  <button key={e} onClick={() => handleSendMessage(e)} className="text-xl hover:scale-125 transition-transform">{e}</button>
                ))}
             </div>
           )}
           <div className="flex gap-3">
              <button onClick={() => setShowEmojis(!showEmojis)} className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all ${showEmojis ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/5 text-gray-500'}`}>
                 <i className="fa-solid fa-face-smile"></i>
              </button>
              <input 
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendMessage(chatInput)}
                className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-5 text-white text-[11px] font-medium outline-none" 
                placeholder="Type Arena message..." 
              />
              <button onClick={() => handleSendMessage(chatInput)} className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-all">
                 <i className="fa-solid fa-paper-plane"></i>
              </button>
           </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="p-6 bg-[#0a0b10] min-h-full">
      <div className="flex justify-between items-center mb-10">
        <div className="flex items-center gap-3">
          <i className="fa-solid fa-paper-plane text-indigo-500 text-2xl"></i>
          <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">Message</h1>
        </div>
        <button onClick={() => setShowAddModal(true)} className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-xl active:scale-95 transition-all">
          <i className="fa-solid fa-plus"></i>
        </button>
      </div>

      <div className="space-y-6">
        <div className="text-center py-20 opacity-20">
           <i className="fa-solid fa-comment-dots text-5xl mb-6"></i>
           <p className="text-xs font-black uppercase tracking-[0.3em]">No active comms</p>
           <p className="text-[9px] mt-4">Tap + to search a player ID</p>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-md flex items-center justify-center p-6">
           <div className="bg-[#111218] w-full max-w-[360px] p-10 rounded-[48px] border border-white/5 shadow-2xl animate-fade-in text-center">
              <div className="w-16 h-16 bg-indigo-600/10 rounded-2xl flex items-center justify-center text-indigo-400 text-2xl mx-auto mb-6">
                 <i className="fa-solid fa-user-plus"></i>
              </div>
              <h3 className="text-white font-black italic uppercase text-xl mb-2">Locate Player</h3>
              <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mb-8">Enter the 8-digit Arena ID</p>
              
              <div className="space-y-4">
                 <input 
                   value={searchId}
                   onChange={e => setSearchId(e.target.value)}
                   placeholder="e.g. 12345678" 
                   className="w-full bg-black border border-white/10 rounded-2xl py-4 px-6 text-center text-white font-black tracking-[0.5em] outline-none focus:border-indigo-600 transition-all"
                 />
                 <div className="flex gap-3">
                    <button onClick={() => setShowAddModal(false)} className="flex-1 py-4 bg-white/5 text-gray-500 font-black rounded-2xl uppercase text-[10px] tracking-widest">Cancel</button>
                    <button onClick={handleAddById} className="flex-1 py-4 bg-indigo-600 text-white font-black rounded-2xl uppercase text-[10px] tracking-widest shadow-xl">Connect</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
