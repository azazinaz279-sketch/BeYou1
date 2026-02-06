
import React from 'react';

const Discover: React.FC = () => {
  return (
    <div className="p-6 bg-[#0a0b10] min-h-full">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <i className="fa-solid fa-earth-americas text-indigo-500 text-2xl"></i>
          <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">Social</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <div className="aspect-[4/5] bg-gradient-to-br from-indigo-600 to-indigo-900 rounded-[40px] p-8 flex flex-col justify-between text-white shadow-[0_20px_40px_rgba(79,70,229,0.2)] border border-white/10 group overflow-hidden relative">
          <i className="fa-solid fa-fire text-4xl group-hover:scale-125 transition-transform duration-500 z-10"></i>
          <div className="z-10">
            <h2 className="text-2xl font-black italic tracking-tighter uppercase leading-none">Popular<br/>Moments</h2>
            <p className="text-[9px] opacity-60 uppercase tracking-[0.2em] font-black mt-2">What's Hot Now</p>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
        </div>
        <div className="aspect-[4/5] bg-[#111218] rounded-[40px] p-8 flex flex-col justify-between text-white shadow-2xl border border-white/5 group overflow-hidden relative">
          <i className="fa-solid fa-magnifying-glass text-4xl group-hover:scale-125 transition-transform duration-500 z-10 text-indigo-400"></i>
          <div className="z-10">
            <h2 className="text-2xl font-black italic tracking-tighter uppercase leading-none">Nearby<br/>Legends</h2>
            <p className="text-[9px] opacity-60 uppercase tracking-[0.2em] font-black mt-2">Find Local Pro</p>
          </div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/5 rounded-full -ml-16 -mb-16 blur-3xl"></div>
        </div>
      </div>

      <div className="mt-10 bg-[#111218] rounded-[48px] p-8 shadow-2xl border border-white/5">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-black text-white italic tracking-tighter uppercase">Suggested Players</h2>
          <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">View All</span>
        </div>
        <div className="flex gap-6 overflow-x-auto pb-4 scroll-smooth">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex-shrink-0 w-24 flex flex-col items-center gap-3">
              <div className="relative">
                <img src={`https://picsum.photos/seed/user${i}/150`} className="w-20 h-20 rounded-[28px] shadow-2xl border-2 border-white/5 group-hover:border-indigo-500/50 transition-all" alt="user" />
                <div className="absolute -top-1 -right-1 bg-indigo-500 w-6 h-6 rounded-full flex items-center justify-center border-4 border-[#111218]">
                  <i className="fa-solid fa-bolt text-[8px] text-white"></i>
                </div>
              </div>
              <span className="text-[10px] font-black text-gray-300 italic uppercase tracking-tight">Pro_{i}</span>
              <button className="bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-black px-4 py-2 rounded-xl w-full transition-all uppercase tracking-tighter shadow-lg shadow-indigo-600/20">FOLLOW</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Discover;
