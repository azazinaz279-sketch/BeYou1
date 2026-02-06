
import React, { useState, useEffect } from 'react';
import { User, TAGS, getTagForCharms, Tab } from '../types';

interface FriendsProps {
  user: User;
  onUpdateUser: (data: Partial<User>) => void;
  onAccept: (id: string) => void;
  onSendRequest: (id: string) => void;
  onGift: (id: string, amount: number) => void;
}

const REPORT_CATEGORIES = [
  'Harassment', 'Bullying', 'Abusing', 'Cheating', 
  'Religious Hate Speech', 'Pedophile'
];

const Friends: React.FC<FriendsProps> = ({ user, onUpdateUser, onAccept, onSendRequest, onGift }) => {
  const [activeSubTab, setActiveSubTab] = useState<'list' | 'discover' | 'requests'>('list');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [dbUsers, setDbUsers] = useState<User[]>([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('beyou_users_db') || '[]');
    setDbUsers(saved);
  }, [user]);

  const friendsList = dbUsers.filter(u => user.friends.includes(u.id));
  const requestList = dbUsers.filter(u => user.friendRequests.includes(u.id));
  const discoverList = dbUsers.filter(u => u.id !== user.id && !user.friends.includes(u.id) && !user.friendRequests.includes(u.id));

  const isUserOnline = (other: User) => {
    return !other.settings.hideActiveStatus;
  };

  const handleSendGift = (target: User) => {
    if (user.coins < 100) return alert("Not enough coins!");
    onUpdateUser({ coins: user.coins - 100 });
    onGift(target.id, 10);
    alert(`Sent 10 Charms to ${target.name}!`);
  };

  const UserModal = ({ target, onClose }: { target: User, onClose: () => void }) => {
    const [view, setView] = useState<'info' | 'social' | 'report'>('info');
    const [reportCategory, setReportCategory] = useState('');
    const [reportText, setReportText] = useState('');
    
    const targetTag = getTagForCharms(target.lifetimeCharms);
    const isFriend = user.friends.includes(target.id);
    const activeTitles = (target.titles || []).filter(t => t.expiry > Date.now());

    const submitReport = () => {
      if (!reportCategory) return alert("Select a category");
      alert(`Report submitted for ${target.name}. Category: ${reportCategory}. Our singularity will review this ID.`);
      setView('info');
    };

    return (
      <div className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4 backdrop-blur-md">
        <div className="bg-[#111218] w-full max-w-[420px] rounded-[56px] border border-white/5 overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-fade-in">
          
          <div className="relative h-28 bg-indigo-600/10">
             <button onClick={onClose} className="absolute top-6 right-6 w-9 h-9 bg-black/40 rounded-full flex items-center justify-center text-white"><i className="fa-solid fa-xmark"></i></button>
             <div className="absolute -bottom-14 left-1/2 -translate-x-1/2">
                <img src={target.avatar} className="w-28 h-28 rounded-[44px] border-[6px] border-[#111218] object-cover shadow-2xl" alt="avatar" />
             </div>
          </div>

          <div className="mt-16 px-8 pb-8 text-center flex-1 flex flex-col overflow-hidden">
             <h3 className="text-2xl font-black italic uppercase text-white leading-none">{target.name}</h3>
             
             {/* TITLES */}
             <div className="flex flex-wrap justify-center gap-1 mt-2">
                {activeTitles.length > 0 ? activeTitles.map(t => (
                  <span key={t.name} className="text-[7px] font-black bg-yellow-500 text-black px-2 py-0.5 rounded-full uppercase italic shadow-lg">{t.name}</span>
                )) : <span className="text-[7px] opacity-20 font-black uppercase tracking-widest italic">No Active Titles</span>}
             </div>

             <div className="flex justify-center gap-2 mt-4">
                <div className={`${targetTag.bg} ${targetTag.color} px-3 py-1 rounded-xl text-[9px] font-black uppercase border border-white/5`}>
                   <i className={`fa-solid ${targetTag.icon} mr-1`}></i> {targetTag.name}
                </div>
                <div className="bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-xl text-[9px] font-black uppercase border border-white/5 shadow-lg">
                   LV.{target.level}
                </div>
             </div>

             {/* TABS FOR MODAL */}
             <div className="flex gap-2 mt-6 bg-white/5 p-1 rounded-2xl border border-white/5">
                <button onClick={() => setView('info')} className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${view === 'info' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500'}`}>Info</button>
                <button onClick={() => setView('social')} className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${view === 'social' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500'}`}>Social</button>
                <button onClick={() => setView('report')} className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${view === 'report' ? 'bg-rose-600 text-white shadow-lg' : 'text-gray-500'}`}>Report</button>
             </div>

             <div className="flex-1 overflow-y-auto mt-6 no-scrollbar">
                {view === 'info' && (
                  <div className="animate-fade-in space-y-6">
                     <div className="grid grid-cols-2 gap-4 bg-white/5 p-5 rounded-[32px] border border-white/5">
                        <div className="text-left border-r border-white/5 pr-4">
                           <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mb-1">Lifetime</p>
                           <p className="text-base font-black italic text-indigo-400">{target.lifetimeCharms.toLocaleString()}</p>
                        </div>
                        <div className="text-left pl-2">
                           <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mb-1">Arena ID</p>
                           <p className="text-base font-black italic text-white">{target.id.slice(0, 8)}</p>
                        </div>
                     </div>
                     <p className="text-[10px] text-gray-400 font-medium italic uppercase tracking-wider">{target.bio || "No Arena Bio provided."}</p>
                     
                     <div className="space-y-2">
                        <div className="flex gap-2">
                           {!isFriend ? (
                             <button onClick={() => { onSendRequest(target.id); setView('info'); }} className="flex-1 py-4 bg-indigo-600 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all">Add Legend</button>
                           ) : (
                             <button className="flex-1 py-4 bg-white/5 text-indigo-400 font-black rounded-2xl text-[10px] uppercase tracking-widest cursor-default border border-indigo-500/20">Added</button>
                           )}
                           <button onClick={() => handleSendGift(target)} className="flex-1 py-4 bg-yellow-500 text-black font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all">Gift</button>
                        </div>
                        <button className="w-full py-4 bg-white/5 border border-white/10 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all">Direct Message</button>
                     </div>
                  </div>
                )}

                {view === 'social' && (
                  <div className="animate-fade-in">
                     {target.posts && target.posts.length > 0 ? (
                       <div className="grid grid-cols-2 gap-2">
                          {target.posts.map(p => (
                             <div key={p.id} className="aspect-square bg-white/5 rounded-2xl overflow-hidden border border-white/5">
                                <img src={p.imageUrl} className="w-full h-full object-cover" />
                             </div>
                          ))}
                       </div>
                     ) : (
                       <div className="py-20 opacity-30 text-[10px] font-black uppercase tracking-[0.2em] italic">No moments posted</div>
                     )}
                  </div>
                )}

                {view === 'report' && (
                  <div className="animate-fade-in space-y-4">
                     <div className="grid grid-cols-2 gap-2">
                        {REPORT_CATEGORIES.map(cat => (
                           <button 
                             key={cat} 
                             onClick={() => setReportCategory(cat)}
                             className={`py-2 px-1 rounded-xl text-[8px] font-black uppercase border transition-all ${reportCategory === cat ? 'bg-rose-600 border-rose-500 text-white shadow-lg' : 'bg-white/5 border-white/10 text-gray-500'}`}
                           >
                              {cat}
                           </button>
                        ))}
                     </div>
                     <div className="space-y-1 text-left">
                        <label className="text-[8px] font-black text-gray-500 uppercase ml-2 tracking-widest">Custom Report (Max 200 words)</label>
                        <textarea 
                          value={reportText}
                          onChange={(e) => setReportText(e.target.value)}
                          className="w-full bg-black border border-white/10 rounded-2xl p-4 text-[10px] text-white font-medium outline-none focus:border-rose-500 min-h-[120px] transition-all resize-none"
                          placeholder="Provide details about the violation..."
                        />
                        <div className="flex justify-between items-center px-2">
                           <span className="text-[7px] text-gray-700 font-black uppercase">Word Count: {reportText.trim().split(/\s+/).filter(Boolean).length} / 200</span>
                        </div>
                     </div>
                     <button onClick={submitReport} className="w-full py-4 bg-rose-600 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all">Submit ID Violation</button>
                  </div>
                )}
             </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 bg-[#0a0b10] min-h-full">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <i className="fa-solid fa-user-group text-indigo-500 text-2xl"></i>
          <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">Friends</h1>
        </div>
      </div>

      <div className="flex gap-2 mb-8 bg-[#111218] p-1.5 rounded-[24px] border border-white/5 shadow-2xl">
         {[
           { id: 'list', label: 'Buddies', count: friendsList.length },
           { id: 'requests', label: 'Inbox', count: requestList.length },
           { id: 'discover', label: 'Legends', count: null }
         ].map(t => (
           <button 
             key={t.id} 
             onClick={() => setActiveSubTab(t.id as any)}
             className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeSubTab === t.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
           >
              {t.label} {t.count !== null && t.count > 0 && <span className="ml-1 opacity-60">({t.count})</span>}
           </button>
         ))}
      </div>

      <div className="space-y-4">
        {activeSubTab === 'list' && (
          <>
            {friendsList.length === 0 ? (
               <div className="text-center py-20 opacity-30 flex flex-col items-center">
                  <i className="fa-solid fa-users-slash text-5xl mb-4"></i>
                  <p className="text-xs font-black uppercase tracking-[0.2em]">No legends added</p>
               </div>
            ) : (
              friendsList.map(friend => {
                const tag = getTagForCharms(friend.lifetimeCharms);
                const online = isUserOnline(friend);
                return (
                  <div key={friend.id} onClick={() => setSelectedUser(friend)} className="flex items-center gap-4 bg-[#111218] p-4 rounded-[28px] border border-white/5 hover:border-indigo-500/30 transition-all cursor-pointer group">
                    <div className="relative">
                      <img src={friend.avatar} className="w-14 h-14 rounded-[20px] object-cover group-hover:scale-105 transition-transform shadow-lg" alt="avatar" />
                      {online && <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-4 border-[#111218] rounded-full shadow-lg"></div>}
                    </div>
                    <div className="flex-1">
                       <h3 className="font-black text-white italic text-base uppercase tracking-tight">{friend.name}</h3>
                       <div className="flex gap-2">
                         <div className={`${tag.bg} ${tag.color} inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[8px] font-black uppercase mt-1 border border-white/5`}>
                            <i className={`fa-solid ${tag.icon} text-[7px]`}></i> {tag.name}
                         </div>
                         <div className="bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-lg text-[8px] font-black uppercase mt-1 border border-white/5">LV.{friend.level}</div>
                       </div>
                    </div>
                    <div className="flex gap-2">
                       <button className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg"><i className="fa-solid fa-paper-plane text-xs"></i></button>
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}

        {activeSubTab === 'requests' && (
           <>
             {requestList.length === 0 ? (
                <div className="text-center py-20 opacity-30 flex flex-col items-center">
                   <i className="fa-solid fa-envelope-open text-5xl mb-4"></i>
                   <p className="text-xs font-black uppercase tracking-[0.2em]">Inbox Empty</p>
                </div>
             ) : (
               requestList.map(req => (
                 <div key={req.id} className="flex items-center gap-4 bg-[#111218] p-4 rounded-[28px] border border-white/5">
                    <img src={req.avatar} className="w-14 h-14 rounded-[20px] object-cover shadow-lg" alt="avatar" />
                    <div className="flex-1">
                       <h3 className="font-black text-white italic text-sm uppercase tracking-tight">{req.name}</h3>
                       <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mt-1">Pending Request</p>
                    </div>
                    <div className="flex gap-2">
                       <button onClick={() => onAccept(req.id)} className="px-5 py-3 bg-indigo-600 text-white font-black rounded-xl text-[9px] uppercase tracking-widest shadow-lg">Accept</button>
                    </div>
                 </div>
               ))
             )}
           </>
        )}

        {activeSubTab === 'discover' && (
           <div className="grid grid-cols-2 gap-4 pb-20">
              {discoverList.map(legend => {
                const tag = getTagForCharms(legend.lifetimeCharms);
                return (
                  <div key={legend.id} onClick={() => setSelectedUser(legend)} className="bg-[#111218] p-6 rounded-[40px] border border-white/5 flex flex-col items-center text-center group cursor-pointer hover:border-indigo-500/30 transition-all shadow-xl">
                     <div className="relative mb-4">
                       <img src={legend.avatar} className="w-20 h-20 rounded-[30px] object-cover border-2 border-white/5 shadow-2xl" alt="avatar" />
                       <div className="absolute -top-2 -right-2 bg-indigo-600 w-7 h-7 rounded-full flex items-center justify-center border-4 border-[#111218] text-[8px] text-white shadow-lg">
                         <i className="fa-solid fa-bolt"></i>
                       </div>
                     </div>
                     <h3 className="text-white font-black italic uppercase text-[11px] mb-1 truncate w-full px-2">{legend.name}</h3>
                     <div className="flex flex-col gap-1 items-center mb-4">
                        <div className={`${tag.bg} ${tag.color} px-2 py-0.5 rounded-lg text-[7px] font-black uppercase border border-white/5`}>
                           {tag.name}
                        </div>
                        <div className="bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-lg text-[7px] font-black uppercase border border-white/5">LV.{legend.level}</div>
                     </div>
                     <button className="w-full py-2.5 bg-white/5 border border-white/10 text-gray-400 font-black rounded-xl text-[8px] uppercase tracking-widest group-hover:bg-indigo-600 group-hover:text-white transition-all">Profile</button>
                  </div>
                );
              })}
           </div>
        )}
      </div>

      {selectedUser && <UserModal target={selectedUser} onClose={() => setSelectedUser(null)} />}
    </div>
  );
};

export default Friends;
