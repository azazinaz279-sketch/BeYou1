
import React from 'react';
import { Tab } from '../types';

interface NavbarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  notificationsCount?: number;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange, notificationsCount = 0 }) => {
  const tabs = [
    { id: Tab.GAMES, icon: 'fa-shield-halved', label: 'Arena', badge: notificationsCount },
    { id: Tab.VOICE, icon: 'fa-microphone-lines', label: 'Voice' },
    { id: Tab.MESSAGE, icon: 'fa-paper-plane', label: 'Chat' },
    { id: Tab.FRIENDS, icon: 'fa-user-group', label: 'Friends' },
    { id: Tab.ME, icon: 'fa-user-astronaut', label: 'Me' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#0d0d0d]/90 backdrop-blur-xl border-t border-white/5 flex justify-around py-3 z-50 max-w-[480px] mx-auto shadow-2xl">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex flex-col items-center flex-1 transition-all duration-300 relative ${
            activeTab === tab.id ? 'text-indigo-400 scale-110' : 'text-gray-600 hover:text-gray-400'
          }`}
        >
          <div className="relative">
            <i className={`fa-solid ${tab.icon} text-xl mb-1`}></i>
            {tab.id === Tab.GAMES && tab.badge > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[7px] font-black w-4 h-4 flex items-center justify-center rounded-full border-2 border-[#0d0d0d]">
                {tab.badge > 9 ? '9+' : tab.badge}
              </span>
            )}
          </div>
          <span className="text-[9px] font-black uppercase tracking-tighter">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
};

export default Navbar;
