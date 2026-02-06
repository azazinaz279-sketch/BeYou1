
export interface Title {
  name: string;
  expiry: number;
}

export interface Item {
  id: string;
  name: string;
  type: 'coin_rain' | 'frame' | 'background';
  value: number; 
  quantity: number;
}

export interface TaskProgress {
  timeSpent: number; // in minutes
  pictureMatchPlayed: number;
  snakePlayed: number;
  momentsPosted: number;
  momentsLiked: number;
  packsBought: number;
  claimed: string[]; // list of task IDs already claimed for today
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'reply' | 'friend_request' | 'gift' | 'game_invite' | 'global_alert';
  fromUserId: string;
  fromUserName: string;
  fromUserAvatar: string;
  roomId?: string; 
  text: string;
  timestamp: number;
  read: boolean;
}

export interface Post {
  id: string;
  userId: string;
  imageUrl: string;
  caption: string;
  likes: string[];
  comments: any[];
  timestamp: number;
}

export interface Visitor {
  id: string;
  name: string;
  avatar: string;
  timestamp: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string;
  level: number;
  coins: number;
  diamonds: number;
  charm: number;
  currentCharms: number;
  lifetimeCharms: number;
  region: string;
  gender: 'male' | 'female' | 'other';
  bio?: string;
  dob?: string;
  invitedCount: number;
  isFacebookLinked: boolean;
  isEmailLinked: boolean;
  titles: Title[];
  posts: Post[];
  visitors: Visitor[];
  friends: string[];
  friendRequests: string[];
  notifications: Notification[];
  arenaBanUntil: number;
  inventory: Item[];
  personalRoomId?: string;
  taskProgress: TaskProgress;
  settings: {
    hideActiveStatus: boolean;
    disableFriendRequests: boolean;
    theme: 'black' | 'white' | 'olive' | 'gray';
    soundEnabled: boolean;
    notificationsEnabled: boolean;
  };
}

export interface RoomContributor {
  userId: string;
  name: string;
  avatar: string;
  amount: number;
  timestamp?: number;
}

export interface MicRequest {
  userId: string;
  name: string;
  avatar: string;
  timestamp: number;
}

export interface VoiceRoom {
  id: string;
  title: string;
  hostId: string;
  hostName: string;
  hostAvatar: string;
  charms: number;
  listeners: number;
  type: 'voice' | 'video';
  category: 'Official' | 'Followed' | 'Voice' | 'Video' | 'Admin';
  seats: (string | null)[]; 
  seatsCount: 6 | 10 | 12 | 14 | 18;
  admins: string[]; 
  mutedSeats: number[];
  lockedSeats: number[];
  contributors: RoomContributor[];
  dailyContributors: RoomContributor[];
  background?: string;
  rules?: string;
  followers?: string[];
  isMicReqEnabled?: boolean;
  micRequests?: MicRequest[];
  isOfficial?: boolean;
  theme?: 'default' | 'white' | 'neon' | 'royal';
  isMusicEnabled?: boolean;
}

export enum Tab {
  GAMES = 'games',
  PICTURE_MATCH = 'picture_match',
  COLOR_CLASH = 'color_clash',
  MYSTERY_GIFT = 'mystery_gift',
  SNAKE = 'snake',
  VOICE = 'voice',
  ROOM_DETAILS = 'room_details',
  MESSAGE = 'message',
  FRIENDS = 'friends',
  ME = 'me'
}

export const getRoomLevel = (charms: number) => {
  if (charms >= 10000000) return 7;
  if (charms >= 3000000) return 6;
  if (charms >= 1200000) return 5;
  if (charms >= 100000) return 4;
  if (charms >= 20000) return 3;
  if (charms >= 2000) return 2;
  return 1;
};

export const LEVEL_DATA = [
  { lv: 1, charms: 0, seats: 10, admins: 1, perks: '1 Admin Slot' },
  { lv: 2, charms: 2000, seats: 10, admins: 2, perks: '2 Admin Slots' },
  { lv: 3, charms: 20000, seats: 10, admins: 3, perks: 'Unlock Toy Car Gift' },
  { lv: 4, charms: 100000, seats: 10, admins: 4, perks: 'Special Room Theme' },
  { lv: 5, charms: 1200000, seats: 12, admins: 7, perks: '12 Seats + Az Bike' },
  { lv: 6, charms: 3000000, seats: 14, admins: 9, perks: 'Elite Room Glow' },
  { lv: 7, charms: 10000000, seats: 18, admins: 11, perks: 'Grand Finale 18 Seats' },
];

export const getRoomCapacity = (charms: number) => {
  const lv = getRoomLevel(charms);
  const data = LEVEL_DATA.find(d => d.lv === lv) || LEVEL_DATA[0];
  return { seats: data.seats, admins: data.admins };
};

export const TAGS = [
  { name: 'Newbie', req: 0, color: 'text-gray-400', bg: 'bg-gray-400/10', icon: 'fa-user-tag' },
  { name: 'HO 1', req: 3000, color: 'text-indigo-300', bg: 'bg-indigo-300/10', icon: 'fa-star' },
  { name: 'HO 2', req: 7000, color: 'text-indigo-400', bg: 'bg-indigo-400/10', icon: 'fa-star' },
  { name: 'HO 3', req: 20000, color: 'text-indigo-500', bg: 'bg-indigo-500/10', icon: 'fa-star' },
  { name: 'Bronze', req: 40000, color: 'text-orange-400', bg: 'bg-orange-400/10', icon: 'fa-award' },
  { name: 'Platinum', req: 80000, color: 'text-slate-300', bg: 'bg-slate-300/10', icon: 'fa-shield' },
  { name: 'Gold', req: 200000, color: 'text-yellow-400', bg: 'bg-yellow-400/10', icon: 'fa-trophy' },
  { name: 'Diamond', req: 400000, color: 'text-cyan-400', bg: 'bg-cyan-400/10', icon: 'fa-gem' },
  { name: 'Throne 1', req: 1000000, color: 'text-purple-400', bg: 'bg-purple-400/10', icon: 'fa-crown' },
  { name: 'Throne 2', req: 2000000, color: 'text-purple-500', bg: 'bg-purple-500/10', icon: 'fa-crown' },
  { name: 'Throne 3', req: 4000000, color: 'text-purple-600', bg: 'bg-purple-600/10', icon: 'fa-crown' },
  { name: 'BeYou 1', req: 10000000, color: 'text-pink-400', bg: 'bg-pink-400/10', icon: 'fa-fire' },
  { name: 'BeYou 2', req: 30000000, color: 'text-pink-500', bg: 'bg-pink-500/10', icon: 'fa-fire' },
  { name: 'BeYou 3', req: 70000000, color: 'text-pink-600', bg: 'bg-pink-600/10', icon: 'fa-fire' },
  { name: 'Az', req: 120000000, color: 'text-red-500', bg: 'bg-red-500/10', icon: 'fa-dragon' },
  { name: 'ISHU', req: 400000000, color: 'text-fuchsia-500', bg: 'bg-fuchsia-500/10', icon: 'fa-atom' },
  { name: 'AzIshu', req: 999999999, color: 'text-fuchsia-600', bg: 'bg-fuchsia-600/10', icon: 'fa-bolt' },
];

export const getTagForCharms = (charms: number) => {
  for (let i = TAGS.length - 1; i >= 0; i--) {
    if (charms >= TAGS[i].req) return TAGS[i];
  }
  return TAGS[0];
};

export const getCharmsReqForLevel = (lv: number) => {
  const data = LEVEL_DATA.find(d => d.lv === lv);
  return data ? data.charms : 0;
};
