
import React, { useState, useRef } from 'react';
import { User, TAGS, getTagForCharms, getCharmsReqForLevel, Post, Visitor, Item, Title } from '../types';

interface ProfileProps {
  user: User;
  onLogout: () => void;
  onUpdateUser: (data: Partial<User>) => void;
}

const COIN_RAIN_PACKS = [
  { id: 'rain_1', name: 'Mini Rain', cost: 500, value: 400, icon: 'fa-cloud-rain', color: 'text-blue-300' },
  { id: 'rain_2', name: 'Big Rain', cost: 2500, value: 2100, icon: 'fa-cloud-showers-heavy', color: 'text-blue-400' },
  { id: 'rain_3', name: 'Mega Rain', cost: 5000, value: 4300, icon: 'fa-cloud-bolt', color: 'text-indigo-400' },
  { id: 'rain_4', name: 'Legend Rain', cost: 15000, value: 13500, icon: 'fa-meteor', color: 'text-purple-400' },
  { id: 'rain_5', name: 'Royal Storm', cost: 50000, value: 46000, icon: 'fa-volcano', color: 'text-red-400' },
];

const Profile: React.FC<ProfileProps> = ({ user, onLogout, onUpdateUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [storeTab, setStoreTab] = useState<'coins' | 'packs'>('coins');
  const [copyFeedback, setCopyFeedback] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const userTag = getTagForCharms(user.lifetimeCharms || 0);

  const [editName, setEditName] = useState(user.name);
  const [editBio, setEditBio] = useState(user.bio || '');
  const [editDob, setEditDob] = useState(user.dob || '');
  const [editAvatar, setEditAvatar] = useState(user.avatar);

  const handleCopyId = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(user.id);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  const saveProfile = () => {
    onUpdateUser({ name: editName, bio: editBio, dob: editDob, avatar: editAvatar });
    setIsEditing(false);
  };

  const handleToggle = (key: keyof User['settings']) => {
    onUpdateUser({ settings: { ...user.settings, [key]: !user.settings[key] } });
  };

  const addDummyPost = () => {
    const newPost: Post = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      imageUrl: `https://picsum.photos/seed/${Date.now()}/800`,
      caption: "Living the BeYou life! 🚀 #Legend #SocialGaming",
      likes: [],
      comments: [],
      timestamp: Date.now()
    };
    onUpdateUser({ 
      posts: [...(user.posts || []), newPost],
      taskProgress: { ...user.taskProgress, momentsPosted: (user.taskProgress.momentsPosted || 0) + 1 }
    });
    alert("Moment Posted!");
  };

  const handleLikePost = () => {
    onUpdateUser({ taskProgress: { ...user.taskProgress, momentsLiked: (user.taskProgress.momentsLiked || 0) + 1 } });
    alert("Moment Liked!");
  };

  const handlePurchaseCoins = (pkg: any) => {
    const confirmPay = window.confirm(`Confirm purchase of ${pkg.coins} coins for $${pkg.usd} using Credit Card?`);
    if (confirmPay) {
      let updatedTitles = [...(user.titles || [])];
      if (pkg.usd === 100) {
        const expiry = Date.now() + (5 * 24 * 60 * 60 * 1000); // 5 days
        const richTitle: Title = { name: "Rich Life", expiry };
        updatedTitles = updatedTitles.filter(t => t.name !== "Rich Life");
        updatedTitles.push(richTitle);
        alert("Transaction Success! You gained 100,000 Coins and the 'Rich Life' Title for 5 days!");
      } else {
        alert(`Transaction Success! You received ${pkg.coins.toLocaleString()} Coins.`);
      }
      
      onUpdateUser({ 
        coins: user.coins + pkg.coins, 
        titles: updatedTitles,
        taskProgress: { ...user.taskProgress, packsBought: (user.taskProgress.packsBought || 0) + 1 }
      });
    }
  };

  const handleBuyPack = (pack: typeof COIN_RAIN_PACKS[0]) => {
    if (user.coins < pack.cost) {
      alert("Not enough coins! Visit the Coins tab to recharge.");
      return;
    }

    const confirmBuy = window.confirm(`Buy ${pack.name} for ${pack.cost.toLocaleString()} coins?`);
    if (confirmBuy) {
      const newItem: Item = {
        id: Math.random().toString(36).substr(2, 9),
        name: pack.name,
        type: 'coin_rain',
        value: pack.value,
        quantity: 1
      };

      onUpdateUser({
        coins: user.coins - pack.cost,
        inventory: [...(user.inventory || []), newItem],
        taskProgress: { ...user.taskProgress, packsBought: (user.taskProgress.packsBought || 0) + 1 }
      });
      alert(`${pack.name} added to your Backpack!`);
    }
  };

  const Modal = ({ title, children, onClose }: { title: string, children?: React.ReactNode, onClose: () => void }) => (
    <div className="fixed inset-0 z-[110] bg-black/95 flex items-center justify-center p-4 backdrop-blur-md">
      <div className="bg-[#111218] w-full max-w-[440px] rounded-[48px] border border-white/5 overflow-hidden flex flex-col max-h-[85vh] shadow-2xl animate-fade-in">
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#15161c]">
          <h3 className="text-white font-black italic uppercase tracking-tighter text-base">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 bg-white/5 rounded-full flex items-center justify-center text-gray-500 hover:text-white transition-colors">
            <i className="fa-solid fa-xmark text-sm"></i>
          </button>
        </div>
        <div className="overflow-y-auto p-6 no-scrollbar">{children}</div>
      </div>
    </div>
  );

  const activeTitles = (user.titles || []).filter(t => t.expiry > Date.now());

  return (
    <div className="min-h-full relative overflow-y-auto pb-32 no-scrollbar bg-[#0a0b10]">
      {/* MODALS START */}
      {activeModal === 'inventory' && (
        <Modal title="Backpack" onClose={() => setActiveModal(null)}>
           <div className="grid grid-cols-2 gap-3">
              {user.inventory.length === 0 ? (
                <div className="col-span-2 text-center py-20 opacity-30 italic font-black text-[10px] uppercase tracking-widest">Backpack empty</div>
              ) : (
                user.inventory.map((item, idx) => (
                  <div key={idx} className="bg-[#1a1b23] border border-white/5 p-4 rounded-[32px] flex flex-col items-center text-center gap-2 group hover:border-indigo-500/30 transition-all">
                     <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 text-2xl shadow-inner">
                        <i className={`fa-solid ${item.type === 'coin_rain' ? 'fa-cloud-showers-heavy' : 'fa-box-open'}`}></i>
                     </div>
                     <span className="text-[9px] text-white font-black uppercase mt-1">{item.name}</span>
                     <p className="text-[7px] text-gray-500 font-bold uppercase tracking-widest">Value: {item.value}</p>
                     <button className="w-full py-2 bg-indigo-600 text-white rounded-xl text-[8px] font-black uppercase shadow-lg active:scale-95 transition-all mt-1">Use</button>
                  </div>
                ))
              )}
           </div>
        </Modal>
      )}

      {activeModal === 'store' && (
        <Modal title="Arena Vault" onClose={() => setActiveModal(null)}>
           <div className="space-y-4">
              <div className="flex gap-2 mb-4 bg-white/5 p-1 rounded-2xl border border-white/5">
                 <button onClick={() => setStoreTab('coins')} className={`flex-1 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${storeTab === 'coins' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500'}`}>Coins</button>
                 <button onClick={() => setStoreTab('packs')} className={`flex-1 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${storeTab === 'packs' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500'}`}>Packs</button>
              </div>
              {storeTab === 'coins' ? (
                <div className="space-y-3">
                  {[
                    { usd: 1, coins: 800 },
                    { usd: 5, coins: 4000 },
                    { usd: 10, coins: 10000 },
                    { usd: 20, coins: 22000 },
                    { usd: 50, coins: 50000 },
                    { usd: 100, coins: 100000, bonus: 'Rich Life (5D)' }
                  ].map((pkg, i) => (
                    <div key={i} onClick={() => handlePurchaseCoins(pkg)} className="bg-white/5 border border-white/5 rounded-2xl p-4 flex justify-between items-center cursor-pointer active:scale-95 transition-all group hover:border-indigo-500/30 shadow-xl">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-yellow-400/10 rounded-xl flex items-center justify-center text-yellow-400 border border-yellow-400/20 shadow-lg"><i className="fa-solid fa-coins"></i></div>
                        <div>
                          <h4 className="text-white font-black italic uppercase text-sm">{pkg.coins.toLocaleString()}</h4>
                          {pkg.bonus && <p className="text-[7px] text-indigo-400 font-black uppercase tracking-widest">{pkg.bonus}</p>}
                        </div>
                      </div>
                      <div className="bg-indigo-600 px-5 py-2.5 rounded-xl text-white font-black text-xs shadow-lg group-hover:scale-105 transition-transform">${pkg.usd}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                   {COIN_RAIN_PACKS.map((pack) => (
                      <div key={pack.id} onClick={() => handleBuyPack(pack)} className="bg-[#1a1b23] border border-white/5 p-4 rounded-[32px] flex items-center justify-between cursor-pointer active:scale-95 transition-all group hover:border-blue-500/30">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center ${pack.color} text-2xl shadow-inner border border-white/5`}>
                            <i className={`fa-solid ${pack.icon}`}></i>
                          </div>
                          <div>
                            <h4 className="text-white font-black italic uppercase text-xs">{pack.name}</h4>
                            <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest">Drop Value: {pack.value}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 bg-black/40 px-4 py-2 rounded-xl border border-white/5">
                           <i className="fa-solid fa-coins text-yellow-400 text-[9px]"></i>
                           <span className="text-[10px] text-white font-black">{pack.cost.toLocaleString()}</span>
                        </div>
                      </div>
                   ))}
                </div>
              )}
           </div>
        </Modal>
      )}

      {activeModal === 'prestige' && (
        <Modal title="Achievement Ladder" onClose={() => setActiveModal(null)}>
           <div className="space-y-3">
              {TAGS.map(tag => (
                <div key={tag.name} className={`flex items-center justify-between p-4 rounded-3xl border ${user.lifetimeCharms >= tag.req ? 'bg-indigo-600/10 border-indigo-600/30' : 'bg-white/5 border-white/5 opacity-40'}`}>
                   <div className="flex items-center gap-3">
                      <div className={`${tag.bg} ${tag.color} w-8 h-8 rounded-lg flex items-center justify-center`}><i className={`fa-solid ${tag.icon} text-[10px]`}></i></div>
                      <span className="text-white font-black italic uppercase text-[10px]">{tag.name}</span>
                   </div>
                   <span className="text-[9px] font-black text-gray-500">{tag.req.toLocaleString()} Charms</span>
                </div>
              ))}
           </div>
        </Modal>
      )}

      {activeModal === 'rules' && (
        <Modal title="Arena Regulations" onClose={() => setActiveModal(null)}>
           <div className="space-y-4 text-gray-400 text-[10px] font-medium leading-relaxed uppercase tracking-wider">
              <div className="p-4 bg-white/5 rounded-3xl border border-white/5 shadow-inner">
                 <h4 className="text-white font-black mb-2 italic">1. Respect the Arena</h4>
                 <p>Harassment or toxic behavior results in ID termination.</p>
              </div>
              <div className="p-4 bg-white/5 rounded-3xl border border-white/5 shadow-inner">
                 <h4 className="text-white font-black mb-2 italic">2. Financial Integrity</h4>
                 <p>Chargebacks or fraudulent transactions lead to immediate ban.</p>
              </div>
              <div className="p-4 bg-white/5 rounded-3xl border border-white/5 shadow-inner">
                 <h4 className="text-white font-black mb-2 italic">3. Social Conduct</h4>
                 <p>Reported violations (Religious Hate, Bullying) are reviewed by the singularity.</p>
              </div>
           </div>
        </Modal>
      )}

      {activeModal === 'privacySettings' && (
        <Modal title="Privacy Guard" onClose={() => setActiveModal(null)}>
           <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-3xl border border-white/5 shadow-inner">
                 <div className="flex-1">
                    <h4 className="text-white font-black italic uppercase text-[10px]">Ghost Mode</h4>
                    <p className="text-[8px] text-gray-500 font-bold">Hide online status</p>
                 </div>
                 <button onClick={() => handleToggle('hideActiveStatus')} className={`w-10 h-5 rounded-full relative transition-all ${user.settings.hideActiveStatus ? 'bg-indigo-600' : 'bg-gray-800'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${user.settings.hideActiveStatus ? 'right-0.5' : 'left-0.5'}`}></div>
                 </button>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-3xl border border-white/5 shadow-inner">
                 <div className="flex-1">
                    <h4 className="text-white font-black italic uppercase text-[10px]">Request Lock</h4>
                    <p className="text-[8px] text-gray-500 font-bold">No friend requests</p>
                 </div>
                 <button onClick={() => handleToggle('disableFriendRequests')} className={`w-10 h-5 rounded-full relative transition-all ${user.settings.disableFriendRequests ? 'bg-indigo-600' : 'bg-gray-800'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${user.settings.disableFriendRequests ? 'right-0.5' : 'left-0.5'}`}></div>
                 </button>
              </div>
           </div>
        </Modal>
      )}

      {activeModal === 'systemSettings' && (
        <Modal title="Arena Core" onClose={() => setActiveModal(null)}>
           <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-3xl border border-white/5 shadow-inner">
                 <div className="flex-1">
                    <h4 className="text-white font-black italic uppercase text-[10px]">Acoustics</h4>
                    <p className="text-[8px] text-gray-500 font-bold">Sound effects</p>
                 </div>
                 <button onClick={() => handleToggle('soundEnabled')} className={`w-10 h-5 rounded-full relative transition-all ${user.settings.soundEnabled ? 'bg-indigo-600' : 'bg-gray-800'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${user.settings.soundEnabled ? 'right-0.5' : 'left-0.5'}`}></div>
                 </button>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-3xl border border-white/5 shadow-inner">
                 <div className="flex-1">
                    <h4 className="text-white font-black italic uppercase text-[10px]">Transmissions</h4>
                    <p className="text-[8px] text-gray-500 font-bold">Push notifications</p>
                 </div>
                 <button onClick={() => handleToggle('notificationsEnabled')} className={`w-10 h-5 rounded-full relative transition-all ${user.settings.notificationsEnabled ? 'bg-indigo-600' : 'bg-gray-800'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${user.settings.notificationsEnabled ? 'right-0.5' : 'left-0.5'}`}></div>
                 </button>
              </div>
           </div>
        </Modal>
      )}

      {activeModal === 'myPosts' && (
        <Modal title="Arena Moments" onClose={() => setActiveModal(null)}>
           <div className="space-y-4">
              <button onClick={addDummyPost} className="w-full bg-indigo-600 text-white font-black py-3.5 rounded-2xl uppercase text-[9px] tracking-widest shadow-xl">
                Post Moment
              </button>
              <div className="grid grid-cols-2 gap-3">
                 {user.posts?.slice().reverse().map(p => (
                   <div key={p.id} className="aspect-square rounded-2xl overflow-hidden border border-white/5 relative group">
                     <img src={p.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="post" />
                     <div onClick={handleLikePost} className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 cursor-pointer">
                        <i className="fa-solid fa-heart text-white text-xs"></i>
                     </div>
                   </div>
                 ))}
              </div>
           </div>
        </Modal>
      )}
      {/* MODALS END */}

      {/* HEADER */}
      <div className="relative h-[300px] flex items-end p-6 overflow-hidden">
        <img src={user.avatar} className="absolute inset-0 w-full h-full object-cover opacity-20 scale-125 blur-3xl" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0b10] via-[#0a0b10]/80 to-transparent"></div>
        <div className="relative z-10 w-full flex flex-col gap-5">
          <div className="flex justify-between items-start">
             <div onClick={() => setActiveModal('prestige')} className={`${userTag.bg} ${userTag.color} px-4 py-2 rounded-2xl flex items-center gap-2 border border-white/5 cursor-pointer shadow-2xl transition-all hover:bg-white/10`}><i className={`fa-solid ${userTag.icon} text-[10px]`}></i><span className="text-[9px] font-black uppercase tracking-widest">{userTag.name}</span></div>
             <button onClick={() => setIsEditing(true)} className="w-10 h-10 bg-white/5 rounded-2xl flex items-center justify-center text-indigo-400 border border-white/10 backdrop-blur-md shadow-lg"><i className="fa-solid fa-user-pen text-xs"></i></button>
          </div>
          <div className="flex items-center gap-5">
            <div className="relative cursor-pointer group" onClick={() => setIsEditing(true)}>
              <img src={user.avatar} className="w-24 h-24 rounded-[36px] border-4 border-indigo-500/20 shadow-2xl object-cover" />
            </div>
            <div className="flex-1 overflow-hidden">
               <h1 className="text-2xl font-black italic tracking-tighter uppercase leading-none truncate mb-1 text-white">{user.name}</h1>
               
               {/* TITLES DISPLAY */}
               <div className="flex flex-wrap gap-1 mb-2">
                 {activeTitles.map(t => (
                   <span key={t.name} className="text-[7px] font-black uppercase px-2 py-0.5 bg-yellow-500 text-black rounded-full shadow-lg italic">{t.name}</span>
                 ))}
               </div>

               <div className="flex items-center gap-2">
                  <span className="text-indigo-400 text-[9px] font-black tracking-widest uppercase">LV.{user.level}</span>
                  <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" style={{ width: `${Math.min(100, ((user.currentCharms || 0) / getCharmsReqForLevel(user.level)) * 100)}%` }}></div>
                  </div>
               </div>
               <div onClick={handleCopyId} className="bg-black/40 border border-white/5 px-3 py-1.5 rounded-xl mt-3 inline-flex items-center gap-2 cursor-pointer active:scale-95 transition-all hover:bg-white/10">
                  <span className="text-[8px] text-gray-400 font-black uppercase tracking-widest">ID: {user.id}</span>
                  <i className={`fa-solid ${copyFeedback ? 'fa-check text-green-400' : 'fa-copy text-gray-700'} text-[9px]`}></i>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* DASHBOARD */}
      <div className="grid grid-cols-2 gap-3 px-6 mt-2 mb-6">
        <div onClick={() => { setActiveModal('store'); setStoreTab('packs'); }} className="bg-[#111218]/80 backdrop-blur-sm rounded-[32px] p-4 flex items-center gap-3 border border-white/5 cursor-pointer active:scale-95 transition-all shadow-xl">
           <div className="w-10 h-10 bg-amber-400/5 rounded-xl flex items-center justify-center text-amber-400 border border-amber-400/10"><i className="fa-solid fa-crown text-sm"></i></div>
           <div><h3 className="text-white font-black italic uppercase text-[10px]">Elite</h3><p className="text-[7px] text-gray-600 font-black uppercase">Benefits</p></div>
        </div>
        <div onClick={() => { setActiveModal('store'); setStoreTab('coins'); }} className="bg-[#111218]/80 backdrop-blur-sm rounded-[32px] p-4 flex items-center gap-3 border border-white/5 cursor-pointer active:scale-95 transition-all shadow-xl">
           <div className="w-10 h-10 bg-rose-400/5 rounded-xl flex items-center justify-center text-rose-400 border border-rose-400/10"><i className="fa-solid fa-gem text-sm"></i></div>
           <div><h3 className="text-white font-black italic uppercase text-[10px]">Vault</h3><p className="text-[7px] text-gray-600 font-black uppercase">{user.coins.toLocaleString()}</p></div>
        </div>
      </div>

      {/* SETTINGS GRID */}
      <div className="bg-[#111218] rounded-[48px] mx-6 shadow-2xl border border-white/5 overflow-hidden grid grid-cols-2 gap-px bg-white/5">
         {[
           { id: 'inventory', label: 'Backpack', icon: 'fa-box-open', color: 'text-indigo-400' },
           { id: 'myPosts', label: 'Moments', icon: 'fa-earth-americas', color: 'text-emerald-400' },
           { id: 'rules', label: 'Regulations', icon: 'fa-scroll', color: 'text-amber-400' },
           { id: 'prestige', label: 'Ladder', icon: 'fa-medal', color: 'text-blue-400' },
           { id: 'privacySettings', label: 'Privacy', icon: 'fa-user-lock', color: 'text-rose-400' },
           { id: 'systemSettings', label: 'Systems', icon: 'fa-gears', color: 'text-indigo-400' },
         ].map((item) => (
           <button key={item.id} onClick={() => setActiveModal(item.id)} className="bg-[#111218] flex flex-col items-center justify-center py-6 gap-2 transition-all active:bg-white/5 group">
              <i className={`fa-solid ${item.icon} text-lg ${item.color} group-hover:scale-110 transition-transform`}></i>
              <span className="text-[9px] font-black uppercase italic tracking-widest text-gray-400">{item.label}</span>
           </button>
         ))}
      </div>

      <div className="px-6 mt-10">
        <button onClick={onLogout} className="w-full py-5 bg-rose-600/5 text-rose-500 font-black uppercase tracking-[0.4em] rounded-[32px] border border-rose-500/10 hover:bg-rose-600 hover:text-white transition-all text-[9px] shadow-2xl active:scale-95">
          RETIRE FROM ARENA
        </button>
      </div>

      {/* Identity Editor */}
      {isEditing && (
        <div className="fixed inset-0 z-[1000] bg-black/95 flex items-center justify-center p-6">
          <div className="bg-[#111218] w-full max-w-[440px] rounded-[56px] border border-white/5 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-8 border-b border-white/5 text-center bg-[#15161c]">
              <h2 className="text-white font-black italic uppercase text-xl tracking-tighter">Identity Editor</h2>
            </div>
            <div className="p-8 space-y-6 overflow-y-auto no-scrollbar">
               <div className="flex flex-col items-center gap-3">
                  <div className="relative w-28 h-28 rounded-[40px] overflow-hidden border-4 border-indigo-600/20">
                     <img src={editAvatar} className="w-full h-full object-cover" />
                     <button onClick={() => setEditAvatar(`https://picsum.photos/seed/${Math.random()}/300`)} className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"><i className="fa-solid fa-camera text-white text-xl"></i></button>
                  </div>
                  <p className="text-[7px] text-gray-600 font-black uppercase tracking-[0.2em]">Update Avatar</p>
               </div>
               <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-gray-500 uppercase ml-2 tracking-widest">Arena Nickname</label>
                  <input value={editName} onChange={e => setEditName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-black text-xs outline-none focus:border-indigo-600 transition-all" />
               </div>
               <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-gray-500 uppercase ml-2 tracking-widest">Arena Bio</label>
                  <textarea value={editBio} onChange={e => setEditBio(e.target.value)} rows={2} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-black text-xs outline-none focus:border-indigo-600 transition-all resize-none" />
               </div>
            </div>
            <div className="p-8 bg-black/40 flex gap-3">
               <button onClick={() => setIsEditing(false)} className="flex-1 py-4 bg-white/5 text-gray-500 font-black rounded-[24px] uppercase text-[10px]">Back</button>
               <button onClick={saveProfile} className="flex-1 py-4 bg-indigo-600 text-white font-black rounded-[24px] uppercase text-[10px] shadow-xl">Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
