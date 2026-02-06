
import React, { useState } from 'react';
import { User } from '../types';

interface AuthProps {
  onLogin: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const generateUserId = () => {
    return Math.floor(10000000 + Math.random() * 90000000).toString();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLogin) {
      const savedUsers = JSON.parse(localStorage.getItem('beyou_users_db') || '[]');
      const foundUser = savedUsers.find((u: any) => u.email === email && u.password === password);
      
      if (foundUser) {
        onLogin(foundUser);
      } else {
        alert('Invalid credentials! Try creating a new account.');
      }
    } else {
      const newUser: User = {
        id: generateUserId(),
        email,
        name: name || email.split('@')[0],
        avatar: `https://picsum.photos/seed/${email}/200`,
        level: 1,
        coins: 100,
        diamonds: 0,
        charm: 0,
        currentCharms: 0,
        lifetimeCharms: 0,
        region: 'Global',
        gender: 'other',
        invitedCount: 0,
        isFacebookLinked: false,
        isEmailLinked: true,
        titles: [],
        posts: [],
        visitors: [],
        friends: [],
        friendRequests: [],
        notifications: [],
        inventory: [],
        arenaBanUntil: 0,
        taskProgress: {
          timeSpent: 0,
          pictureMatchPlayed: 0,
          snakePlayed: 0,
          momentsPosted: 0,
          momentsLiked: 0,
          packsBought: 0,
          claimed: []
        },
        settings: {
          hideActiveStatus: false,
          disableFriendRequests: false,
          theme: 'black',
          soundEnabled: true,
          notificationsEnabled: true
        }
      };
      
      const savedUsers = JSON.parse(localStorage.getItem('beyou_users_db') || '[]');
      savedUsers.push({ ...newUser, password });
      localStorage.setItem('beyou_users_db', JSON.stringify(savedUsers));
      
      onLogin(newUser);
    }
  };

  return (
    <div className="app-container flex flex-col items-center justify-center px-8 bg-black min-h-screen text-white">
      <div className="mb-12 text-center">
        <h1 className="text-6xl font-black text-white mb-2 tracking-tighter italic">BeYou</h1>
        <p className="text-gray-500 text-sm font-medium tracking-widest uppercase">Pure Social Arena</p>
      </div>

      <div className="w-full bg-[#0d0d0d] rounded-[40px] p-10 shadow-[0_0_50px_rgba(255,255,255,0.02)] border border-white/5">
        <div className="flex mb-10">
          <button
            className={`flex-1 pb-4 text-xs font-black tracking-widest ${isLogin ? 'text-white border-b-2 border-white' : 'text-gray-600'}`}
            onClick={() => setIsLogin(true)}
          >
            LOGIN
          </button>
          <button
            className={`flex-1 pb-4 text-xs font-black tracking-widest ${!isLogin ? 'text-white border-b-2 border-white' : 'text-gray-600'}`}
            onClick={() => setIsLogin(false)}
          >
            SIGN UP
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase mb-2 ml-1">Nickname</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black border border-white/10 rounded-2xl py-4 px-5 text-sm focus:border-white outline-none transition-all placeholder:text-gray-700 font-bold"
                placeholder="Unique Name"
                required={!isLogin}
              />
            </div>
          )}
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-2 ml-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-2xl py-4 px-5 text-sm focus:border-white outline-none transition-all placeholder:text-gray-700 font-bold"
              placeholder="name@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-2 ml-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-2xl py-4 px-5 text-sm focus:border-white outline-none transition-all placeholder:text-gray-700 font-bold"
              placeholder="Minimum 8 chars"
              required
            />
          </div>
          
          <button
            type="submit"
            className="w-full bg-white text-black font-black py-4 rounded-2xl shadow-xl hover:bg-gray-200 transition-all mt-6 text-sm uppercase tracking-tighter"
          >
            {isLogin ? 'ENTER ARENA' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <div className="mt-10">
          <p className="text-center text-[9px] text-gray-600 mb-6 font-bold uppercase tracking-widest">Connect With Socials</p>
          <div className="flex gap-4">
            <button className="flex-1 flex items-center justify-center gap-2 bg-[#1877F2] text-white py-4 rounded-2xl text-[10px] font-black">
              <i className="fa-brands fa-facebook"></i> FACEBOOK
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 bg-white text-black py-4 rounded-2xl text-[10px] font-black">
              <i className="fa-brands fa-google"></i> GOOGLE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
