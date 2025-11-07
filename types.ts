// FIX: Removed incorrect import of 'Post'. The 'Post' type is defined within this file, and importing it from 'App.tsx' creates a circular dependency.
export type ReactionType = 'like' | 'love' | 'laugh' | 'wow' | 'sad' | 'angry';

export type Page = 'home' | 'explore' | 'notifications' | 'messages' | 'bookmarks' | 'gemini-studio' | 'ai-conversation' | 'settings' | 'profile' | 'live-hub' | 'stream' | 'events' | 'people' | 'pages' | 'connect-verse';

export interface User {
  name: string;
  avatar: string;
  handle: string;
  bio?: string;
  title?: string;
  bannerImage?: string;
  website?: string;
  socials?: {
    x?: string;
    instagram?: string;
    linkedin?: string;
  };
  stats?: {
    posts: number;
    followers: string;
    following: number;
  };
  // FIX: Added explicit followers and following lists to enable the new follow modal feature.
  followers: string[]; // array of user handles
  following: string[]; // array of user handles
  isPageAccount?: boolean; // Flag to identify a page
  admins?: string[]; // User handles of page admins
  connectCoins?: number; // Balance for the virtual economy
}

export interface PollOption {
  text: string;
  votes: number;
}

export interface Poll {
  question: string;
  options: PollOption[];
  totalVotes: number;
  userVote?: number; // index of the voted option
}

export interface DocumentAttachment {
  name: string;
  size: number;
  type: string;
  url: string;
}

// FIX: Added a new Comment interface and updated the Post.comments property to support a full comment section.
export interface Comment {
  id: number;
  user: User;
  content: string;
  timestamp: string;
  // FIX: Added likes, userLiked, and replies to support threaded conversations and comment liking.
  likes: number;
  userLiked?: boolean;
  replies: Comment[];
}

export interface Post {
  id: number;
  user: User;
  timestamp: string;
  scope: string;
  content: string;
  images?: string[];
  document?: DocumentAttachment;
  poll?: Poll;
  audio?: { url: string; duration: number; };
  video?: { url: string; };
  reactions: {
    like: number;
    love: number;
    laugh: number;
    wow: number;
    sad: number;
    angry: number;
  };
  comments: Comment[];
  shares: number;
  userReaction?: ReactionType;
  bookmarked?: boolean;
  category: string;
}

// FIX: Added a new Notification type for the header dropdown feature.
export type NotificationType = 'like' | 'comment' | 'follow' | 'share' | 'mention';
export interface Notification {
    id: number;
    user: User;
    type: NotificationType;
    text: string;
    time: string;
    unread: boolean;
    postId?: number; // Optional: link notification to a post
}


export interface ChatMessage {
    sender: 'user' | 'gemini';
    text: string;
    translation?: string;
}

export interface StreamComment {
    id: number;
    user: {
        name: string;
        avatar: string;
    };
    text: string;
    timestamp: string;
    isFlagged?: boolean;
}

export interface LiveStream {
    id: number;
    streamer: User;
    title: string;
    viewers: number;
    startTime: Date;
    comments: StreamComment[];
    videoUrl: string;
}

export interface Event {
    id: number;
    title: string;
    description: string;
    date: string;
    time: string;
    location: string;
    category: 'Workshop' | 'Meetup' | 'Conference' | 'Social' | 'Online';
    host: User;
    attendees: number;
    image: string;
    isRsvpd?: boolean;
}

export interface DigitalAsset {
  id: string;
  name: string;
  description: string;
  type: 'Jacket' | 'Headwear' | 'Glasses' | 'Accessory';
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  price: number;
  creatorHandle: string;
  icon: string;
  edition: number;
  maxEditions: number;
}


// FIX: Centralized global type definitions for window properties.
declare global {
    interface AIStudio {
        hasSelectedApiKey: () => Promise<boolean>;
        openSelectKey: () => Promise<void>;
    }
    interface Window {
        webkitAudioContext: typeof AudioContext;
        aistudio?: AIStudio;
    }
}