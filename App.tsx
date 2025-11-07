


import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import type { Page, Post, User, ChatMessage, ReactionType, LiveStream, StreamComment, Event, Poll, DocumentAttachment, Notification, Comment, DigitalAsset } from './types';
import GeminiStudio from './components/GeminiStudio';
import GeminiChatWidget from './components/GeminiChatWidget';
import LiveConversation from './components/LiveConversation';
import SettingsPage from './components/SettingsPage';
import LiveHubPage from './components/LiveHubPage';
import LiveStreamPage from './components/LiveStreamPage';
import EventsPage from './components/EventsPage';
import * as geminiService from './services/geminiService';
import MessagesPage from './components/MessagesPage';
import GifPickerModal from './components/GifPickerModal';
import PeoplePage from './components/PeoplePage';
import FollowListModal from './components/FollowListModal';
import PagesHubPage from './components/PagesHubPage';
import CreatePageModal from './components/CreatePageModal';
import EditPostModal from './components/EditPostModal';
import EditBannerModal from './components/EditBannerModal';
import PostComponent from './components/PostComponent';
import ConnectVersePage from './components/ConnectVersePage';
// FIX: Imported the ProfilePage component to resolve the 'Cannot find name ProfilePage' error.
import ProfilePage from './components/ProfilePage';

type FontSize = 'small' | 'medium' | 'large';

// --- HAPTIC FEEDBACK UTILITY ---
const triggerHapticFeedback = (pattern: number | number[] = 50) => {
  if (window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(pattern);
  }
};

// --- MOCK DATA GENERATION ---

const firstNames = ['Liam', 'Olivia', 'Noah', 'Emma', 'Oliver', 'Ava', 'Elijah', 'Charlotte', 'William', 'Sophia', 'James', 'Amelia', 'Benjamin', 'Isabella', 'Lucas', 'Mia', 'Henry', 'Evelyn', 'Alexander', 'Harper', 'Michael', 'Camila', 'Ethan', 'Gianna', 'Daniel', 'Abigail', 'Matthew', 'Luna', 'Aiden', 'Ella', 'Joseph', 'Elizabeth', 'Jackson', 'Avery', 'Samuel', 'Sofia', 'Sebastian', 'Emily', 'David', 'Eleanor', 'Carter', 'Madison', 'Wyatt', 'Scarlett', 'Jayden', 'Victoria', 'John', 'Aria', 'Owen', 'Grace', 'Dylan', 'Chloe', 'Luke', 'Penelope'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores', 'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts'];
const titles = ['Software Engineer', 'Product Designer', 'UX Researcher', 'Marketing Manager', 'Data Scientist', 'Content Strategist', 'Photographer', 'Videographer', 'Frontend Developer', 'DevOps Engineer', 'Founder', 'CEO', 'Community Manager', 'Illustrator', 'Musician', 'Student'];
const bioTopics = ['AI ethics', 'sustainable design', 'indie music', 'travel photography', 'open-source software', 'gourmet coffee', 'urban gardening', 'classic literature', 'React frameworks', 'data visualization'];
const bioTemplates = [
    (topic: string) => `Passionate about ${topic}.`,
    (topic: string) => `Exploring the world of ${topic}. Let's connect!`,
    (topic: string) => `Building the future, one project at a time. Currently focused on ${topic}.`,
    (topic: string) => `Just a creator sharing my journey with ${topic}.`,
    (topic: string) => `Lover of ${topic}, hiking, and good books.`,
];
const postTemplates = [
    () => `Just deployed a new feature I've been working on for weeks. So satisfying to see it go live! #devlife #coding`,
    () => `Morning coffee and a blank canvas. Time to create something beautiful. #design #inspiration`,
    () => `Deep in thought about the future of AI. The possibilities are both exciting and a bit terrifying. #AI #Tech`,
    () => `My happy place. 🌲 Nothing beats a weekend in the mountains to recharge. #nature #hiking`,
    () => `Experimenting with some new color palettes for a branding project. Which one do you prefer? #uidesign #colors`,
    () => `Finally finished this book! A truly captivating read from start to finish. Highly recommend it. #bookworm #reading`,
    () => `Trying out a new recipe tonight. Wish me luck! 🍝 #foodie #cooking`,
    () => `There's something magical about capturing a city as it wakes up. #photography #sunrise`,
    () => `Just published a new article on my blog about the importance of accessibility in web design. Link in bio! #a11y #webdev`,
    () => `Brainstorming session in full effect. The energy in this room is incredible! #startup #collaboration`,
];

const formatFollowers = (num: number): string => {
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
    return String(num);
};

const generateRandomDate = (): Date => {
    const now = new Date();
    const pastDate = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000); // up to 30 days ago
    return pastDate;
}

const formatRelativeTime = (date: Date): string => {
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return `${Math.floor(interval)} years ago`;
    interval = seconds / 2592000;
    if (interval > 1) return `${Math.floor(interval)} months ago`;
    interval = seconds / 86400;
    if (interval > 1) return `${Math.floor(interval)} days ago`;
    interval = seconds / 3600;
    if (interval > 1) return `${Math.floor(interval)} hours ago`;
    interval = seconds / 60;
    if (interval > 1) return `${Math.floor(interval)} minutes ago`;
    return 'Just now';
};


const generateUsers = (count: number): Record<string, User> => {
    const users: Record<string, User> = {};
    const handles: string[] = [];
    for (let i = 0; i < count; i++) {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const name = `${firstName} ${lastName}`;
        const handle = `${firstName.toLowerCase()}${lastName.toLowerCase()}${i}`;
        handles.push(handle);

        users[handle] = {
            name,
            avatar: `https://i.pravatar.cc/150?u=${handle}`,
            handle,
            bio: bioTemplates[Math.floor(Math.random() * bioTemplates.length)](bioTopics[Math.floor(Math.random() * bioTopics.length)]),
            title: titles[Math.floor(Math.random() * titles.length)],
            bannerImage: `https://picsum.photos/seed/${handle}/1200/400`,
            website: `https://${handle}.io`,
            socials: {
                x: `https://twitter.com/${handle}`,
                instagram: `https://instagram.com/${handle}`,
            },
            stats: {
                posts: Math.floor(Math.random() * 300),
                followers: formatFollowers(Math.floor(Math.random() * 500000)),
                following: Math.floor(Math.random() * 1000),
            },
            followers: [],
            following: [],
            connectCoins: Math.floor(Math.random() * 10000),
        };
    }
    
    // Populate followers/following
    handles.forEach(handle => {
        const numFollowing = Math.floor(Math.random() * 50) + 5;
        for (let i = 0; i < numFollowing; i++) {
            const followTarget = handles[Math.floor(Math.random() * handles.length)];
            if (handle !== followTarget && !users[handle].following.includes(followTarget)) {
                users[handle].following.push(followTarget);
                users[followTarget].followers.push(handle);
            }
        }
    });

    return users;
};


const generatePosts = (count: number, allUsers: Record<string, User>): Post[] => {
    const posts: Post[] = [];
    const userHandles = Object.keys(allUsers).filter(h => !allUsers[h].isPageAccount);
    let commentIdCounter = 1000;

    for (let i = 0; i < count; i++) {
        const user = allUsers[userHandles[Math.floor(Math.random() * userHandles.length)]];
        const hasImage = Math.random() > 0.4;
        const numImages = hasImage ? Math.floor(Math.random() * 3) + 1 : 0;
        
        const generateComments = (num: number): Comment[] => {
            const comments: Comment[] = [];
            for(let j=0; j < num; j++) {
                const commentUser = allUsers[userHandles[Math.floor(Math.random() * userHandles.length)]];
                comments.push({
                    id: commentIdCounter++,
                    user: commentUser,
                    content: "Great post!",
                    timestamp: "1h ago",
                    likes: Math.floor(Math.random() * 20),
                    userLiked: Math.random() > 0.8,
                    replies: [],
                })
            }
            return comments;
        }

        posts.push({
            id: 1000 + i,
            user,
            timestamp: formatRelativeTime(generateRandomDate()),
            scope: 'Public',
            content: postTemplates[Math.floor(Math.random() * postTemplates.length)](),
            images: Array.from({ length: numImages }, (_, j) => `https://picsum.photos/seed/post${1000 + i}_${j}/600/400`),
            reactions: {
                like: Math.floor(Math.random() * 500),
                love: Math.floor(Math.random() * 200),
                laugh: Math.floor(Math.random() * 50),
                wow: Math.floor(Math.random() * 80),
                sad: Math.floor(Math.random() * 10),
                angry: Math.floor(Math.random() * 5),
            },
            comments: generateComments(Math.floor(Math.random() * 10)),
            shares: Math.floor(Math.random() * 150),
            bookmarked: Math.random() > 0.9,
            category: ['Photos', 'Articles', 'Lifestyle', 'Tech'][Math.floor(Math.random() * 4)],
        });
    }
    return posts;
}

const generatedUsers = generateUsers(100);

const pageAdjectives = ['Quantum', 'Digital', 'Stellar', 'Eco', 'Urban', 'Future', 'Vintage', 'Gourmet', 'Global', 'Mindful', 'Creative', 'Tech', 'Health', 'Travel', 'Artisan'];
const pageNouns = ['Ventures', 'Labs', 'Creations', 'Eats', 'Threads', 'Designs', 'Solutions', 'Collective', 'Gazette', 'Studio', 'Hub', 'Network', 'Journal', 'Forward', 'Works'];
const pageCategories = ['Technology', 'Food & Drink', 'Marketing Agency', 'Community', 'News & Media', 'Fashion', 'Art & Design', 'Consulting', 'Non-profit', 'Education', 'Lifestyle', 'Health & Wellness'];

const generatePages = (count: number, adminPool: Record<string, User>): Record<string, User> => {
    const pages: Record<string, User> = {};
    const adminHandles = Object.keys(adminPool);

    if (adminHandles.length === 0) {
        console.warn("Cannot generate pages without a pool of users to act as admins.");
        return {};
    }

    for (let i = 0; i < count; i++) {
        const adj = pageAdjectives[Math.floor(Math.random() * pageAdjectives.length)];
        const noun = pageNouns[Math.floor(Math.random() * pageNouns.length)];
        const name = `${adj} ${noun}`;
        const handle = `${adj.toLowerCase()}_${noun.toLowerCase()}_page_${i}`;
        const adminHandle = adminHandles[Math.floor(Math.random() * adminHandles.length)];
        
        pages[handle] = {
            name,
            avatar: `https://i.pravatar.cc/150?u=${handle}`,
            handle,
            bio: `Welcome to ${name}. We are dedicated to providing the best in ${pageCategories[Math.floor(Math.random() * pageCategories.length)]}.`,
            title: pageCategories[Math.floor(Math.random() * pageCategories.length)],
            bannerImage: `https://picsum.photos/seed/${handle}/1200/400`,
            website: `https://${handle.replace(/_/g, '')}.com`,
            stats: {
                posts: Math.floor(Math.random() * 200),
                followers: formatFollowers(Math.floor(Math.random() * 200000)), // Likes
                following: 0,
            },
            followers: [], // User handles who liked the page
            following: [],
            isPageAccount: true,
            admins: [adminHandle],
        };
    }
    return pages;
};

const generatedPages = generatePages(100, generatedUsers);


// --- MOCK USER DATABASE ---
const users: Record<string, User> = {
    tommycrypto: { 
        name: 'Thomas Darrow', 
        avatar: 'https://i.pravatar.cc/150?u=tommycrypto',
        handle: 'TommyCrypto',
        bio: 'Creator of ConnectSphere. Pushing the boundaries of social media with AI. Let\'s build the future together. #AI #SoftwareEngineering #Crypto',
        title: 'Creator of ConnectSphere, Software Engineer, AI Engineer',
        bannerImage: 'https://picsum.photos/seed/tommycrypto/1200/400',
        website: 'https://connectsphere.dev',
        socials: { x: 'https://twitter.com/TommyCrypto', instagram: 'https://instagram.com/TommyCrypto', linkedin: 'https://linkedin.com/in/ThomasDarrow' },
        stats: { posts: 12, followers: '1.2M', following: 480 },
        followers: ['sarah_j', 'michaelc', 'emma_r', 'davidw', 'jessicak', 'alex_morgan'],
        following: ['sarah_j', 'michaelc', 'emma_r', 'techweekly'],
        connectCoins: 5000,
    },
    sarah: { 
        name: 'Sarah Johnson', 
        avatar: 'https://i.pravatar.cc/150?u=sarah', 
        handle: 'sarah_j', 
        title: 'UX Designer', 
        bio: 'Creating intuitive and beautiful user experiences that put people first.', 
        bannerImage: 'https://picsum.photos/seed/sarahbanner/1200/400',
        website: 'https://sarahj.design',
        socials: { x: 'https://twitter.com/sarahj', instagram: 'https://instagram.com/sarahj', linkedin: 'https://linkedin.com/in/sarahj' },
        stats: { posts: 45, followers: '5.2K', following: 310 },
        followers: ['TommyCrypto'], 
        following: ['TommyCrypto', 'michaelc'],
        connectCoins: 1200,
    },
    michael: { 
        name: 'Michael Chen', 
        avatar: 'https://i.pravatar.cc/150?u=michael', 
        handle: 'michaelc', 
        title: 'Software Engineer', 
        bio: 'Building the future, one line of code at a time. Specializing in full-stack development.', 
        bannerImage: 'https://picsum.photos/seed/michaelbanner/1200/400',
        website: 'https://michaelchen.dev',
        socials: { x: 'https://twitter.com/michaelc', linkedin: 'https://linkedin.com/in/michaelc' },
        stats: { posts: 98, followers: '10.1K', following: 150 },
        followers: ['TommyCrypto'], 
        following: ['TommyCrypto', 'sarah_j'],
        connectCoins: 3500,
    },
    emma: { 
        name: 'Emma Rodriguez', 
        avatar: 'https://i.pravatar.cc/150?u=emma', 
        handle: 'emma_r', 
        title: 'Food Blogger', 
        bio: 'Sharing my passion for cooking and delicious food from around the world.', 
        bannerImage: 'https://picsum.photos/seed/emmabanner/1200/400',
        website: 'https://emmasfood.blog',
        socials: { instagram: 'https://instagram.com/emmasfood' },
        stats: { posts: 210, followers: '150K', following: 800 },
        followers: ['TommyCrypto'], 
        following: ['TommyCrypto'],
        connectCoins: 800,
    },
    david: { 
        name: 'David Wilson', 
        avatar: 'https://i.pravatar.cc/150?u=david', 
        handle: 'davidw', 
        title: 'Photographer', 
        bio: 'Capturing moments from around the world through my lens.', 
        bannerImage: 'https://picsum.photos/seed/davidbanner/1200/400',
        website: 'https://davidwilson.photo',
        socials: { instagram: 'https://instagram.com/davidw' },
        stats: { posts: 150, followers: '85K', following: 220 },
        followers: ['TommyCrypto'], 
        following: [],
        connectCoins: 2500,
    },
    jessica: { 
        name: 'Jessica Kim', 
        avatar: 'https://i.pravatar.cc/150?u=jessica', 
        handle: 'jessicak', 
        title: 'AI Researcher', 
        bio: 'Exploring the frontiers of machine learning and its impact on society.', 
        bannerImage: 'https://picsum.photos/seed/jessicabanner/1200/400',
        website: 'https://jessicakim.ai',
        socials: { x: 'https://twitter.com/jessicak', linkedin: 'https://linkedin.com/in/jessicak' },
        stats: { posts: 35, followers: '25.8K', following: 88 },
        followers: ['TommyCrypto'], 
        following: [],
        connectCoins: 10000,
    },
    alex: { 
        name: 'Alex Morgan', 
        avatar: 'https://i.pravatar.cc/150?u=alex', 
        handle: 'alex_morgan', 
        title: 'Fitness Coach', 
        bio: 'Helping people achieve their fitness goals through personalized training and nutrition plans.', 
        bannerImage: 'https://picsum.photos/seed/alexbanner/1200/400',
        website: 'https://alexmorgan.fit',
        socials: { instagram: 'https://instagram.com/alexmorganfit' },
        stats: { posts: 320, followers: '212K', following: 1200 },
        followers: ['TommyCrypto'], 
        following: [],
        connectCoins: 500,
    },
    techweekly: { 
        name: 'Tech Weekly', 
        avatar: 'https://i.pravatar.cc/150?u=techweekly', 
        handle: 'techweekly', 
        title: 'Tech News Outlet', 
        bio: 'Your source for the latest in tech news, reviews, and analysis.', 
        bannerImage: 'https://picsum.photos/seed/techweeklybanner/1200/400',
        website: 'https://techweekly.news',
        socials: { x: 'https://twitter.com/techweekly' },
        stats: { posts: 550, followers: '2.5M', following: 50 },
        followers: ['TommyCrypto'], 
        following: [],
        connectCoins: 99999,
    },
    // Page Accounts
    creativeMinds: { 
        name: 'Creative Minds Agency',
        avatar: 'https://i.pravatar.cc/150?u=creativeminds',
        handle: 'creative_minds',
        bio: 'A full-service digital agency specializing in branding, web design, and marketing. Let\'s create something amazing together.',
        title: 'Marketing Agency',
        bannerImage: 'https://picsum.photos/seed/agency/1200/400',
        website: 'https://creativeminds.agency',
        socials: { x: 'https://twitter.com/creativeminds', instagram: 'https://instagram.com/creativeminds', linkedin: 'https://linkedin.com/in/creativeminds' },
        stats: { posts: 42, followers: '18.3K', following: 0 },
        followers: [], // Represents users who liked the page
        following: [],
        isPageAccount: true,
        admins: ['TommyCrypto'],
    },
    foodieFinds: {
        name: 'Foodie Finds',
        avatar: 'https://i.pravatar.cc/150?u=foodiefinds',
        handle: 'foodie_finds',
        bio: 'Discovering the best hidden gems and culinary delights from around the world. Tag your finds with #FoodieFinds!',
        title: 'Food & Drink',
        bannerImage: 'https://picsum.photos/seed/foodbanner/1200/400',
        website: 'https://foodiefinds.blog',
        socials: { instagram: 'https://instagram.com/foodiefinds' },
        stats: { posts: 156, followers: '254K', following: 0 },
        followers: [],
        following: [],
        isPageAccount: true,
        admins: ['emma_r'],
    },
    ...generatedUsers,
    ...generatedPages,
};
const mockUser: User = users.tommycrypto;
const generatedPosts = generatePosts(100, users);

// --- MOCK DATA ---
const initialMockPosts: Post[] = [
    { id: 1, user: users.sarah, timestamp: '2 hours ago', scope: 'Public', content: 'Just finished my morning hike! The view from the top was absolutely breathtaking. Nature never fails to amaze me. 🌄 #NatureLover #Hiking', images: ['https://picsum.photos/seed/hike/600/400'], reactions: { like: 150, love: 80, laugh: 5, wow: 10, sad: 0, angry: 0 }, comments: [ { id: 101, user: users.michael, content: 'Wow, that looks incredible!', timestamp: '1h ago', likes: 15, userLiked: true, replies: [{ id: 103, user: users.sarah, content: 'Right? I wish I was there!', timestamp: '45m ago', likes: 5, userLiked: false, replies: [] }] }, { id: 102, user: users.emma, content: 'So jealous! I need a vacation like this.', timestamp: '30m ago', likes: 8, userLiked: false, replies: [] } ], shares: 15, bookmarked: false, category: 'Photos' },
    { 
        id: 12, 
        user: users.techweekly, 
        timestamp: '4 hours ago', 
        scope: 'Public', 
        content: 'We\'re curious about the community\'s preference. Which frontend framework are you most excited about in 2024? #WebDevelopment', 
        poll: {
            question: 'Most exciting frontend framework?',
            options: [ { text: 'React', votes: 120 }, { text: 'Vue', votes: 65 }, { text: 'Svelte', votes: 88 }, { text: 'Solid.js', votes: 35 } ],
            totalVotes: 308, userVote: 0,
        },
        reactions: { like: 112, love: 10, laugh: 4, wow: 30, sad: 1, angry: 0 }, 
        comments: [ { id: 201, user: users.jessica, content: 'Definitely Svelte for me. The developer experience is amazing.', timestamp: '3h ago', likes: 22, userLiked: false, replies: [] } ], shares: 21, bookmarked: false, category: 'Articles' 
    },
    // FIX: Cast string literal to ReactionType to satisfy TypeScript's strict type checking for the Post interface.
    { id: 10, user: mockUser, timestamp: '3 hours ago', scope: 'Public', content: 'Working on a new UI concept for a mobile banking app. Trying to make it clean, intuitive, and accessible for everyone. #UIDesign #ProductDesign', images: ['https://picsum.photos/seed/uidesign/600/400'], reactions: { like: 300, love: 120, laugh: 0, wow: 11, sad: 0, angry: 0 }, comments: [], shares: 28, userReaction: 'like' as ReactionType, bookmarked: false, category: 'Articles' },
    { id: 20, user: users.creativeMinds, timestamp: '6 hours ago', scope: 'Public', content: 'Excited to unveil our latest branding project for a new eco-friendly startup! 🌱 Check out the new look and feel. #Branding #DesignAgency', images: ['https://picsum.photos/seed/branding/600/400'], reactions: { like: 520, love: 210, laugh: 2, wow: 45, sad: 0, angry: 0 }, comments: [], shares: 68, bookmarked: false, category: 'Design' },
    { 
        id: 13, 
        user: users.david, 
        timestamp: '3 days ago', 
        scope: 'Public', 
        content: 'A few shots from my recent trip to the coast. The light was just perfect! #TravelPhotography', 
        images: [
            'https://picsum.photos/seed/coast1/600/400',
            'https://picsum.photos/seed/coast2/600/400',
            'https://picsum.photos/seed/coast3/600/400',
        ], 
        reactions: { like: 450, love: 180, laugh: 3, wow: 55, sad: 1, angry: 0 }, 
        comments: [], 
        shares: 42, 
        bookmarked: true, 
        category: 'Photos' 
    },
    { id: 2, user: users.michael, timestamp: '5 hours ago', scope: 'Friends', content: 'Just launched my new app! After months of hard work, it\'s finally live on the app store. Would love your feedback! 🔥 #AppDevelopment #StartupLife', reactions: { like: 150, love: 25, laugh: 14, wow: 0, sad: 0, angry: 0 }, comments: [], shares: 8, bookmarked: false, category: 'Articles' },
    { id: 3, user: users.emma, timestamp: 'Yesterday', scope: 'Public', content: 'My new recipe turned out amazing! Who else loves cooking? 🍝 #HomeCooking #Foodie', images: ['https://picsum.photos/seed/pasta/600/400'], reactions: { like: 200, love: 110, laugh: 2, wow: 0, sad: 0, angry: 0 }, comments: [], shares: 22, bookmarked: false, category: 'Recipes' },
    { id: 4, user: users.david, timestamp: '2 days ago', scope: 'Public', content: 'Exploring the city streets and capturing moments. Photography is my passion. 📸 #StreetPhotography #UrbanExploration', images: ['https://picsum.photos/seed/city/600/400'], reactions: { like: 350, love: 90, laugh: 0, wow: 10, sad: 0, angry: 0 }, comments: [], shares: 30, bookmarked: false, category: 'Photos' },
    // FIX: Cast string literal to ReactionType to satisfy TypeScript's strict type checking for the Post interface.
    { id: 11, user: mockUser, timestamp: '2 days ago', scope: 'Public', content: 'Weekend getaway to the mountains was just what I needed. Disconnecting to reconnect. Highly recommend it!', images: ['https://picsum.photos/seed/mountains/600/400'], reactions: { like: 300, love: 250, laugh: 8, wow: 40, sad: 0, angry: 0 }, comments: [], shares: 45, userReaction: 'love' as ReactionType, bookmarked: true, category: 'Photos' },
    { id: 21, user: users.foodieFinds, timestamp: 'yesterday', scope: 'Public', content: 'We found the BEST tacos in the city! 🌮 If you\'re in the area, you have to check out this spot. Let us know your favorite taco place! #TacoTuesday', images: ['https://picsum.photos/seed/tacos/600/400'], reactions: { like: 890, love: 650, laugh: 25, wow: 80, sad: 0, angry: 0 }, comments: [], shares: 112, bookmarked: false, category: 'Food' },
    { id: 5, user: users.jessica, timestamp: '3 days ago', scope: 'Friends', content: 'A deep dive into the latest advancements in AI. Fascinating read! #AI #MachineLearning #AIInnovation', reactions: { like: 180, love: 10, laugh: 0, wow: 20, sad: 0, angry: 0 }, comments: [], shares: 12, bookmarked: false, category: 'Articles' },
    { id: 6, user: users.alex, timestamp: '4 days ago', scope: 'Public', content: 'Morning coffee and coding session. The perfect start to my day! 💻☕ #DeveloperLife #Code', images: ['https://picsum.photos/seed/code/600/400'], reactions: { like: 300, love: 50, laugh: 30, wow: 0, sad: 0, angry: 0 }, comments: [], shares: 18, bookmarked: false, category: 'Lifestyle' },
    { id: 7, user: users.sarah, timestamp: '5 days ago', scope: 'Public', content: 'Another beautiful sunset. Feeling grateful for these simple moments. #Sunset #Gratitude', images: ['https://picsum.photos/seed/sunset/600/400'], reactions: { like: 300, love: 210, laugh: 0, wow: 10, sad: 0, angry: 0 }, comments: [], shares: 40, bookmarked: false, category: 'Photos' },
    { id: 8, user: users.michael, timestamp: '6 days ago', scope: 'Friends', content: 'Excited to announce that our team won the hackathon! What an incredible experience. #Hackathon #Teamwork', reactions: { like: 250, love: 20, laugh: 10, wow: 20, sad: 0, angry: 0 }, comments: [], shares: 25, bookmarked: false, category: 'Achievements' },
    { id: 9, user: users.emma, timestamp: '1 week ago', scope: 'Public', content: 'Trying out a new vegan chocolate cake recipe. Fingers crossed it turns out delicious! 🍰 #Baking #Vegan', images: ['https://picsum.photos/seed/cake/600/400'], reactions: { like: 200, love: 200, laugh: 10, wow: 0, sad: 0, angry: 0 }, comments: [], shares: 35, bookmarked: false, category: 'Recipes' },
    ...generatedPosts,
].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); // A simple sort won't work perfectly with relative strings, but it's good enough for mock data. A better approach would be to store real dates.


const initialMockNotifications: Notification[] = [
    { id: 1, user: users.sarah, type: 'like', text: 'liked your post.', time: '10m ago', unread: true, postId: 10 },
    { id: 2, user: users.michael, type: 'comment', text: 'commented: "Looks great! Can\'t wait to see the final version."', time: '45m ago', unread: true, postId: 10 },
    { id: 3, user: users.emma, type: 'follow', text: 'started following you.', time: '2h ago', unread: true },
    { id: 4, user: users.alex, type: 'share', text: 'shared your post.', time: '5h ago', unread: false, postId: 11 },
    { id: 5, user: users.jessica, type: 'mention', text: 'mentioned you in a comment.', time: '1d ago', unread: false },
];


const initialMockStreams: LiveStream[] = [
    { id: 1, streamer: users.alex, title: 'Live Coding Session: Building a React App', viewers: 1250, startTime: new Date(Date.now() - 10 * 60000), comments: [], videoUrl: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h24/360/Big_Buck_Bunny_360_10s_1MB.mp4' },
    { id: 2, streamer: users.jessica, title: 'Morning Yoga and Mindfulness', viewers: 840, startTime: new Date(Date.now() - 30 * 60000), comments: [], videoUrl: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h24/360/Big_Buck_Bunny_360_10s_1MB.mp4' },
    { id: 3, streamer: users.david, title: 'Street Photography Q&A', viewers: 2300, startTime: new Date(Date.now() - 55 * 60000), comments: [], videoUrl: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h24/360/Big_Buck_Bunny_360_10s_1MB.mp4' },
];

const getFutureDate = (days: number): Date => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date;
};

const initialMockEvents: Event[] = [
    { id: 1, title: 'Web Development Workshop', description: 'Join us for a hands-on workshop covering the latest in React and Tailwind CSS.', date: getFutureDate(7).toISOString().split('T')[0], time: '10:00 AM', location: 'Online', category: 'Workshop', host: users.michael, attendees: 45, image: 'https://picsum.photos/seed/workshop/600/300', isRsvpd: false },
    { id: 2, title: 'Designers Meetup', description: 'A casual meetup for designers to network, share ideas, and talk about the latest trends.', date: getFutureDate(12).toISOString().split('T')[0], time: '6:30 PM', location: 'Downtown Cafe', category: 'Meetup', host: mockUser, attendees: 88, image: 'https://picsum.photos/seed/meetup/600/300', isRsvpd: true },
    { id: 3, title: 'Photography Walk', description: 'Explore the city and capture stunning photos with fellow photographers.', date: getFutureDate(20).toISOString().split('T')[0], time: '2:00 PM', location: 'City Park', category: 'Social', host: users.david, attendees: 120, image: 'https://picsum.photos/seed/photowalk/600/300', isRsvpd: false },
];

const initialMarketplaceAssets: DigitalAsset[] = [
    { id: 'jacket1', name: 'Cyberpunk Jacket', description: 'A sleek, neon-trimmed jacket for the modern digital explorer.', type: 'Jacket', rarity: 'Rare', price: 1200, creatorHandle: 'TommyCrypto', icon: 'fa-user-secret', edition: 1, maxEditions: 100 },
    { id: 'hat1', name: 'Holographic Cap', description: 'A cap that displays shifting holographic patterns.', type: 'Headwear', rarity: 'Common', price: 250, creatorHandle: 'sarah_j', icon: 'fa-hat-wizard', edition: 1, maxEditions: 1000 },
    { id: 'glasses1', name: 'AR Visor', description: 'An augmented reality visor with a customizable HUD.', type: 'Glasses', rarity: 'Epic', price: 3500, creatorHandle: 'michaelc', icon: 'fa-glasses', edition: 1, maxEditions: 50 },
    { id: 'cloak1', name: 'Starlight Cloak', description: 'A flowing cloak that glitters with the light of a distant galaxy.', type: 'Jacket', rarity: 'Legendary', price: 10000, creatorHandle: 'jessicak', icon: 'fa-user-ninja', edition: 1, maxEditions: 10 },
    { id: 'beanie1', name: 'Neon Beanie', description: 'A comfortable beanie with glowing neon threads.', type: 'Headwear', rarity: 'Common', price: 150, creatorHandle: 'alex_morgan', icon: 'fa-redhat', edition: 1, maxEditions: 1000 },
    { id: 'shades1', name: 'Retro Shades', description: 'Pixel-perfect shades for a throwback vibe.', type: 'Glasses', rarity: 'Rare', price: 800, creatorHandle: 'davidw', icon: 'fa-glasses-alt', edition: 1, maxEditions: 100 },
    { id: 'pet1', name: 'Floating Orb', description: 'A small, friendly orb that follows you around.', type: 'Accessory', rarity: 'Epic', price: 5000, creatorHandle: 'techweekly', icon: 'fa-robot', edition: 1, maxEditions: 50 },
];


const POSTS_PER_PAGE = 10;

type PredictiveResult = 
    | { type: 'user'; data: User }
    | { type: 'hashtag'; data: string }
    | { type: 'content'; data: Post };

// --- HELPER & UI COMPONENTS (defined outside main component) ---

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`${icon} ${className || ''}`}></i>;

interface SidebarProps {
    currentPage: Page;
    onNavigate: (page: Page) => void;
}
const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
    const navItems: { page: Page; icon: string; label: string }[] = [
        { page: 'home', icon: 'fas fa-home', label: 'Home' },
        { page: 'explore', icon: 'fas fa-compass', label: 'Explore' },
        { page: 'people', icon: 'fas fa-users', label: 'People' },
        { page: 'pages', icon: 'fas fa-flag', label: 'Pages' },
        { page: 'events', icon: 'fas fa-calendar-alt', label: 'Events' },
        { page: 'live-hub', icon: 'fas fa-broadcast-tower', label: 'Live' },
        { page: 'notifications', icon: 'fas fa-bell', label: 'Notifications' },
        { page: 'messages', icon: 'fas fa-envelope', label: 'Messages' },
        { page: 'bookmarks', icon: 'fas fa-bookmark', label: 'Bookmarks' },
        { page: 'profile', icon: 'fas fa-user', label: 'Profile' },
        { page: 'gemini-studio', icon: 'fas fa-wand-magic-sparkles', label: 'Gemini Studio' },
        { page: 'settings', icon: 'fas fa-cog', label: 'Settings' },
    ];
    return (
        <div className="fixed top-0 left-0 h-full w-20 lg:w-64 bg-elevated shadow-md z-20 flex flex-col transition-all duration-300">
            <div className="flex items-center justify-center lg:justify-start px-4 h-16 border-b">
                <Icon icon="fas fa-globe-americas" className="text-primary text-3xl"/>
                <h1 className="hidden lg:block ml-3 text-2xl font-bold text-primary">ConnectSphere</h1>
            </div>
            <nav className="flex-1 p-2 space-y-2 overflow-y-auto">
                {navItems.map(({ page, icon, label }) => (
                    <a
                        key={page}
                        href="#"
                        onClick={(e) => { e.preventDefault(); onNavigate(page); }}
                        className={`flex items-center p-3 rounded-lg transition-colors duration-200 ${
                            currentPage === page
                                ? 'bg-light-gray text-primary'
                                : 'hover:bg-secondary text-secondary hover:text-primary'
                        }`}
                    >
                        <Icon icon={icon} className="w-6 text-xl text-center"/>
                        <span className="hidden lg:block ml-4 font-medium">{label}</span>
                    </a>
                ))}
            </nav>
            <div className="p-4 text-center lg:text-left text-xs text-muted mt-auto">
                <span className="lg:hidden">&reg;</span>
                <span className="hidden lg:inline">ConnectSphere&reg; 2024</span>
            </div>
        </div>
    );
};

const NotificationDropdown: React.FC<{
    notifications: Notification[];
    onClose: () => void;
    onViewProfile: (user: User) => void;
    onNavigate: (page: Page) => void;
}> = ({ notifications, onClose, onViewProfile, onNavigate }) => {
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    const iconMap = { like: 'fas fa-heart text-danger', comment: 'fas fa-comment text-primary', follow: 'fas fa-user-plus text-success', share: 'fas fa-share text-warning', mention: 'fas fa-at text-secondary' };

    return (
        <div ref={dropdownRef} className="absolute top-14 right-0 w-80 md:w-96 bg-elevated rounded-xl shadow-2xl border animate-fade-in-up origin-top-right z-50">
            <div className="p-4 border-b flex justify-between items-center">
                <h3 className="font-bold text-lg text-primary">Notifications</h3>
                <button onClick={() => { onNavigate('settings'); onClose(); }} className="text-sm text-primary hover:underline">Settings</button>
            </div>
            <div className="max-h-96 overflow-y-auto">
                {notifications.length > 0 ? notifications.map(item => (
                    <div key={item.id} className={`flex items-start gap-3 p-4 border-b hover:bg-secondary transition cursor-pointer ${item.unread ? 'bg-primary/10' : ''}`}>
                        <div className="relative">
                            <img src={item.user.avatar} alt={item.user.name} className="w-10 h-10 rounded-full" onClick={() => { onViewProfile(item.user); onClose(); }}/>
                            <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs border-2 border-elevated ${iconMap[item.type].split(' ')[2]}`}>
                                <Icon icon={iconMap[item.type].split(' ')[0]} />
                            </div>
                        </div>
                        <div className="flex-1">
                            <p className="text-sm text-primary">
                                <strong className="font-semibold hover:underline" onClick={() => { onViewProfile(item.user); onClose(); }}>{item.user.name}</strong> {item.text}
                            </p>
                            <p className="text-xs text-secondary mt-1">{item.time}</p>
                        </div>
                    </div>
                )) : (
                    <div className="p-8 text-center text-secondary">
                        <p>No new notifications.</p>
                    </div>
                )}
            </div>
             <div className="p-2 text-center bg-light-gray rounded-b-xl">
                <button onClick={() => { onNavigate('notifications'); onClose(); }} className="w-full text-sm font-semibold text-primary p-2 rounded-lg hover:bg-secondary transition">
                    View All Notifications
                </button>
            </div>
        </div>
    );
};


interface HeaderProps {
    searchQuery: string;
    onProfileClick: () => void;
    notifications: Notification[];
    onViewProfile: (user: User) => void;
    onNavigate: (page: Page) => void;
    theme: 'light' | 'dark';
    onToggleTheme: () => void;
    onOpenSearchModal: () => void;
}
const Header: React.FC<HeaderProps> = ({ searchQuery, onProfileClick, notifications, onViewProfile, onNavigate, theme, onToggleTheme, onOpenSearchModal }) => {
    const title = searchQuery ? `Results for "${searchQuery}"` : 'Feed';
    const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);
    const unreadCount = notifications.filter(n => n.unread).length;

    return (
        <div className="flex items-center justify-between h-16 px-4 md:px-8">
            <h2 className="text-2xl font-bold text-primary truncate" title={title}>{title}</h2>
            <div className="flex items-center gap-4">
                <div className="relative w-48 md:w-64">
                    <button
                        onClick={onOpenSearchModal}
                        className="w-full text-left pl-4 pr-10 py-2 rounded-full bg-secondary text-secondary border border-transparent hover:bg-light-gray transition"
                    >
                        Search...
                    </button>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-primary pointer-events-none">
                        <Icon icon="fas fa-search"/>
                    </div>
                </div>
                <div className="relative">
                    <button onClick={() => setIsNotificationDropdownOpen(prev => !prev)} className="relative cursor-pointer focus:outline-none">
                        <Icon icon="fas fa-bell" className="text-2xl text-secondary"/>
                        {unreadCount > 0 && (
                             <div className="absolute -top-1 -right-1 w-4 h-4 bg-danger text-white text-xs rounded-full flex items-center justify-center">{unreadCount}</div>
                        )}
                    </button>
                    {isNotificationDropdownOpen && <NotificationDropdown notifications={notifications} onClose={() => setIsNotificationDropdownOpen(false)} onViewProfile={onViewProfile} onNavigate={onNavigate} />}
                </div>
                <button onClick={onToggleTheme} className="w-10 h-10 rounded-full bg-secondary text-primary flex items-center justify-center font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary focus:ring-offset-secondary">
                    <Icon icon={theme === 'dark' ? 'fa-sun' : 'fa-moon'} className="text-xl"/>
                </button>
                <button onClick={onProfileClick} className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-secondary text-white flex items-center justify-center font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary focus:ring-offset-secondary">
                    <img src={mockUser.avatar} alt="My Profile" className="w-full h-full rounded-full object-cover" />
                </button>
            </div>
        </div>
    );
};

interface CreatePostProps {
    onCreatePost: (postData: { content: string; images?: string[]; poll?: { question: string; options: string[] }; document?: DocumentAttachment; audio?: { url: string; duration: number; }; video?: { url: string; } }) => void;
    onGoLive: () => void;
}

const CreatePost: React.FC<CreatePostProps> = ({ onCreatePost, onGoLive }) => {
    const [postText, setPostText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isCreatingPoll, setIsCreatingPoll] = useState(false);
    const [pollQuestion, setPollQuestion] = useState('');
    const [pollOptions, setPollOptions] = useState(['', '']);
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [selectedGif, setSelectedGif] = useState<string | null>(null);
    const [isGifPickerOpen, setIsGifPickerOpen] = useState(false);
    const [documentFile, setDocumentFile] = useState<File | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingDuration, setRecordingDuration] = useState(0);
    const [recordedAudio, setRecordedAudio] = useState<{ url: string; blob: Blob; duration: number } | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const documentInputRef = useRef<HTMLInputElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordingIntervalRef = useRef<number | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    
    const formatDuration = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const handleOptionChange = (index: number, value: string) => {
        const newOptions = [...pollOptions];
        newOptions[index] = value;
        setPollOptions(newOptions);
    };

    const addPollOption = () => {
        if (pollOptions.length < 5) {
            setPollOptions([...pollOptions, '']);
        }
    };

    const removePollOption = (index: number) => {
        if (pollOptions.length > 2) {
            setPollOptions(pollOptions.filter((_, i) => i !== index));
        }
    };
    
    const resetPoll = () => {
        setIsCreatingPoll(false);
        setPollQuestion('');
        setPollOptions(['', '']);
    };
    
    const removeImage = (indexToRemove: number) => {
        setImageFiles(prev => prev.filter((_, index) => index !== indexToRemove));
        setImagePreviews(prev => {
            const newPreviews = prev.filter((_, index) => index !== indexToRemove);
            URL.revokeObjectURL(prev[indexToRemove]); // Clean up memory
            return newPreviews;
        });
    };

    const removeMedia = () => {
        imagePreviews.forEach(url => URL.revokeObjectURL(url));
        setImageFiles([]);
        setImagePreviews([]);
        setSelectedGif(null);
        setDocumentFile(null);
        if (recordedAudio?.url) {
            URL.revokeObjectURL(recordedAudio.url);
        }
        setRecordedAudio(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        if (documentInputRef.current) documentInputRef.current.value = '';
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = e.target.files;
            if (files.length === 0) return;

            if (files.length > 4) {
                alert("You can upload a maximum of 4 images.");
                return;
            }

            removeMedia(); // Clear previous selections

            const newImageFiles: File[] = [];
            const newImagePreviews: string[] = [];
            
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                if (file) {
                    newImageFiles.push(file);
                    newImagePreviews.push(URL.createObjectURL(file));
                }
            }

            setImageFiles(newImageFiles);
            setImagePreviews(newImagePreviews);

            setSelectedGif(null); 
            setDocumentFile(null);
            resetPoll();
        }
    };
    
    const handleSelectGif = (gifUrl: string) => {
        removeMedia();
        setSelectedGif(gifUrl);
        resetPoll();
        setIsGifPickerOpen(false);
    };

    const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            removeMedia();
            setDocumentFile(e.target.files[0]);
            resetPoll();
        }
    };
    
    const togglePollCreation = () => {
        const isEnabling = !isCreatingPoll;
        setIsCreatingPoll(isEnabling);
        if (isEnabling) {
            removeMedia();
        }
    };

    const handleStartRecording = async () => {
        removeMedia();
        resetPoll();
        triggerHapticFeedback();
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaRecorderRef.current = new MediaRecorder(stream);
                audioChunksRef.current = [];

                mediaRecorderRef.current.ondataavailable = (event) => {
                    audioChunksRef.current.push(event.data);
                };

                mediaRecorderRef.current.onstop = () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    const audioUrl = URL.createObjectURL(audioBlob);
                    setRecordedAudio({ url: audioUrl, blob: audioBlob, duration: recordingDuration });
                    stream.getTracks().forEach(track => track.stop());
                };

                mediaRecorderRef.current.start();
                setIsRecording(true);
                setRecordingDuration(0);
                recordingIntervalRef.current = window.setInterval(() => {
                    setRecordingDuration(prev => prev + 1);
                }, 1000);
            } catch (err) {
                console.error("Error accessing microphone:", err);
                alert("Microphone access was denied. Please allow it in your browser settings.");
            }
        } else {
            alert("Audio recording is not supported by your browser.");
        }
    };

    const handleStopRecording = () => {
        triggerHapticFeedback();
        if (mediaRecorderRef.current && recordingIntervalRef.current) {
            mediaRecorderRef.current.stop();
            clearInterval(recordingIntervalRef.current);
        }
        setIsRecording(false);
    };


    const handlePost = () => {
        if (!postText.trim() && imagePreviews.length === 0 && !selectedGif && !documentFile && !isCreatingPoll && !recordedAudio) return;
        triggerHapticFeedback([100]);
        let pollData;
        if (isCreatingPoll) {
            if (!pollQuestion.trim() || pollOptions.some(opt => !opt.trim())) {
                alert('Please fill out the poll question and all options.');
                return;
            }
            pollData = { question: pollQuestion, options: pollOptions };
        }

        let documentData: DocumentAttachment | undefined;
        if (documentFile) {
            documentData = {
                name: documentFile.name,
                size: documentFile.size,
                type: documentFile.type,
                url: URL.createObjectURL(documentFile),
            };
        }
        
        let audioData;
        if (recordedAudio) {
            audioData = {
                url: recordedAudio.url,
                duration: recordedAudio.duration,
            };
        }
        
        const imagesData = imagePreviews.length > 0 ? imagePreviews : (selectedGif ? [selectedGif] : undefined);

        onCreatePost({ content: postText, poll: pollData, images: imagesData, document: documentData, audio: audioData });
        
        setPostText('');
        resetPoll();
        removeMedia();
    };

    const generatePostWithAI = async () => {
        triggerHapticFeedback();
        setIsLoading(true);
        const prompt = "Write a short, engaging social media post about the importance of technology in our daily lives. Include a positive and inspiring tone.";
        const result = await geminiService.generateText(prompt);
        setPostText(result);
        setIsLoading(false);
    };
    
    const MiniAudioPlayer: React.FC<{ url: string; duration: number }> = ({ url, duration }) => {
        const audioRef = useRef<HTMLAudioElement>(null);
        const [isPlaying, setIsPlaying] = useState(false);
        const [progress, setProgress] = useState(0);

        const togglePlay = () => {
            if (!audioRef.current) return;
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current.play();
            }
            setIsPlaying(!isPlaying);
        };

        useEffect(() => {
            const audio = audioRef.current;
            if (!audio) return;
            
            const updateProgress = () => {
                setProgress((audio.currentTime / audio.duration) * 100);
            };
            const onEnded = () => setIsPlaying(false);

            audio.addEventListener('timeupdate', updateProgress);
            audio.addEventListener('ended', onEnded);
            return () => {
                audio.removeEventListener('timeupdate', updateProgress);
                audio.removeEventListener('ended', onEnded);
            }
        }, []);

        return (
            <div className="flex items-center gap-2">
                <audio ref={audioRef} src={url} preload="metadata"></audio>
                <button type="button" onClick={togglePlay} className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0">
                    <Icon icon={isPlaying ? 'fa-pause' : 'fa-play'} />
                </button>
                <div className="w-full h-1.5 bg-light-gray rounded-full">
                     <div className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
                <span className="text-xs text-secondary ml-2">{formatDuration(duration)}</span>
            </div>
        )
    }

    return (
        <>
            {isGifPickerOpen && (
                <GifPickerModal
                    onClose={() => setIsGifPickerOpen(false)}
                    onSelectGif={handleSelectGif}
                />
            )}
            <div className="bg-elevated rounded-xl shadow-md p-4 sm:p-6 mb-6">
                <div className="flex items-start mb-4">
                    <img src={mockUser.avatar} alt={mockUser.name} className="w-12 h-12 rounded-full mr-4"/>
                    <textarea 
                      value={postText}
                      onChange={(e) => setPostText(e.target.value)}
                      placeholder="What's on your mind?" 
                      className="w-full p-3 rounded-lg bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none resize-none transition"
                    />
                </div>
                {isRecording && (
                    <div className="ml-16 mb-4 flex items-center gap-3 text-danger animate-pulse">
                        <Icon icon="fas fa-microphone" />
                        <span>Recording... {formatDuration(recordingDuration)}</span>
                    </div>
                )}
                {recordedAudio && (
                    <div className="ml-16 mb-4 relative w-full pr-16">
                        <div className="bg-secondary p-3 rounded-lg border">
                           <MiniAudioPlayer url={recordedAudio.url} duration={recordedAudio.duration} />
                        </div>
                        <button 
                            onClick={removeMedia} 
                            className="absolute -top-2 -right-2 w-8 h-8 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
                            aria-label="Remove media"
                        >
                            <Icon icon="fas fa-times" />
                        </button>
                    </div>
                )}
                {imagePreviews.length > 0 && (
                     <div className="ml-16 mb-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {imagePreviews.map((preview, index) => (
                            <div key={index} className="relative aspect-square">
                                <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-full object-cover rounded-lg" />
                                <button 
                                    onClick={() => removeImage(index)} 
                                    className="absolute top-1 right-1 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors text-sm"
                                    aria-label="Remove image"
                                >
                                    <Icon icon="fas fa-times" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
                {selectedGif && (
                    <div className="ml-16 mb-4 relative w-fit">
                        <img src={selectedGif} alt="Post preview" className="rounded-lg max-h-80 w-auto" />
                        <button 
                            onClick={removeMedia} 
                            className="absolute top-2 right-2 w-8 h-8 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
                            aria-label="Remove media"
                        >
                            <Icon icon="fas fa-times" />
                        </button>
                    </div>
                )}
                {documentFile && (
                    <div className="ml-16 mb-4 relative w-fit">
                        <div className="bg-secondary p-4 rounded-lg flex items-center gap-4 border">
                            <Icon icon={documentFile.type.includes('pdf') ? 'fas fa-file-pdf' : 'fas fa-file-alt'} className="text-4xl text-primary" />
                            <div>
                                <p className="font-semibold text-primary">{documentFile.name}</p>
                                <p className="text-sm text-secondary">{(documentFile.size / 1024).toFixed(2)} KB</p>
                            </div>
                        </div>
                        <button 
                            onClick={removeMedia} 
                            className="absolute -top-2 -right-2 w-8 h-8 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
                            aria-label="Remove media"
                        >
                            <Icon icon="fas fa-times" />
                        </button>
                    </div>
                )}
                {isCreatingPoll && (
                    <div className="ml-16 mb-4 p-4 border rounded-lg space-y-3 animate-fade-in-up">
                        <input 
                            type="text"
                            placeholder="Poll question..."
                            value={pollQuestion}
                            onChange={e => setPollQuestion(e.target.value)}
                            className="w-full p-2 rounded-md bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none"
                        />
                        {pollOptions.map((option, index) => (
                            <div key={index} className="flex items-center gap-2">
                                 <input 
                                    type="text"
                                    placeholder={`Option ${index + 1}`}
                                    value={option}
                                    onChange={e => handleOptionChange(index, e.target.value)}
                                    className="w-full p-2 rounded-md bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none"
                                />
                                {pollOptions.length > 2 && <button onClick={() => removePollOption(index)} className="w-8 h-8 rounded-full hover:bg-danger/20 text-danger"><Icon icon="fas fa-times"/></button>}
                            </div>
                        ))}
                        {pollOptions.length < 5 && <button onClick={addPollOption} className="text-sm text-primary font-medium hover:underline">+ Add option</button>}
                    </div>
                )}
                <div className="flex flex-col sm:flex-row justify-between items-center border-t pt-4">
                    <div className="flex gap-4 text-secondary mb-4 sm:mb-0 flex-wrap">
                         <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileChange} 
                            accept="image/*" 
                            className="hidden" 
                            multiple
                         />
                         <input
                            type="file"
                            ref={documentInputRef}
                            onChange={handleDocumentChange}
                            accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.xls,.xlsx"
                            className="hidden"
                         />
                         <button onClick={() => { triggerHapticFeedback(); fileInputRef.current?.click(); }} className="flex items-center gap-2 hover:text-success"><Icon icon="fas fa-images"/> Photo</button>
                         <button onClick={isRecording ? handleStopRecording : handleStartRecording} className={`flex items-center gap-2 ${isRecording ? 'text-danger' : 'hover:text-danger'}`}><Icon icon="fas fa-microphone"/> {isRecording ? 'Stop' : 'Voice'}</button>
                         <button onClick={() => { triggerHapticFeedback(); setIsGifPickerOpen(true); }} className="flex items-center gap-2 hover:text-warning"><Icon icon="fas fa-film"/> GIF</button>
                         <button onClick={() => { triggerHapticFeedback(); documentInputRef.current?.click(); }} className="flex items-center gap-2 hover:text-accent"><Icon icon="fas fa-file-alt"/> Document</button>
                         <button onClick={() => { triggerHapticFeedback(); togglePollCreation(); }} className={`flex items-center gap-2 ${isCreatingPoll ? 'text-primary' : 'hover:text-primary'}`}><Icon icon="fas fa-poll"/> Poll</button>
                         <button onClick={() => { triggerHapticFeedback(); onGoLive(); }} className="flex items-center gap-2 text-danger hover:opacity-80"><Icon icon="fas fa-video"/> Go Live</button>
                    </div>
                     <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button 
                          onClick={generatePostWithAI}
                          disabled={isLoading}
                          className="px-4 py-2 bg-secondary text-white rounded-full font-semibold hover:bg-accent disabled:opacity-50 transition flex items-center justify-center gap-2"
                        >
                            <Icon icon="fas fa-wand-magic-sparkles" />
                            <span className="hidden sm:inline">{isLoading ? 'Generating...' : 'Generate with AI'}</span>
                        </button>
                         <button 
                          onClick={handlePost}
                          disabled={(!postText.trim() && imagePreviews.length === 0 && !selectedGif && !documentFile && !isCreatingPoll && !recordedAudio) || isLoading}
                          className="px-6 py-2 bg-primary text-white rounded-full font-semibold hover:bg-secondary disabled:opacity-50 transition"
                        >
                            Post
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

interface RightSidebarProps {
    onViewProfile: (user: User) => void;
    followedTopics: string[];
    onFollowTopic: (topic: string) => void;
    onTopicClick: (topic: string) => void;
}
const RightSidebar: React.FC<RightSidebarProps> = ({ onViewProfile, followedTopics, onFollowTopic, onTopicClick }) => {
    const trendingTopics = ['WebDevelopment', 'TravelPhotography', 'ClimateAction', 'AIInnovation'];

    return (
        <div className="space-y-6">
            <div className="bg-elevated rounded-xl shadow-md p-6">
                <h3 className="font-bold text-lg mb-4 pb-2 border-b text-primary">Trending Topics</h3>
                <div className="space-y-3">
                    {trendingTopics.map((topic, i) => {
                        const isFollowing = followedTopics.includes(topic);
                        return (
                            <div key={topic} className="flex items-center justify-between group">
                                <div className="flex items-center cursor-pointer" onClick={() => { triggerHapticFeedback(); onTopicClick(`#${topic}`); }}>
                                    <Icon icon="fas fa-hashtag" className="text-secondary mr-3 group-hover:text-primary transition-colors" />
                                    <div>
                                        <h4 className="font-semibold text-primary group-hover:underline">{topic}</h4>
                                        <p className="text-xs text-secondary">{((15 - i) * 1.2).toFixed(1)}K posts</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => onFollowTopic(topic)}
                                    className={`px-3 py-1 text-xs font-semibold rounded-full transition ${
                                        isFollowing
                                            ? 'bg-success/20 text-success'
                                            : 'bg-secondary text-primary hover:bg-light-gray'
                                    }`}
                                >
                                    <Icon icon={isFollowing ? 'fa-check' : 'fa-plus'} className="mr-1" />
                                    {isFollowing ? 'Following' : 'Follow'}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}


// --- PAGE COMPONENTS ---

interface HomePageProps {
    posts: Post[];
    currentUser: User;
    onReaction: (postId: number, reaction: ReactionType) => void;
    onSave: (post: Post) => void;
    onVote: (postId: number, optionIndex: number) => void;
    onCreatePost: (postData: { content: string; images?: string[]; poll?: { question: string; options: string[] }; document?: DocumentAttachment; audio?: { url: string; duration: number; }; video?: { url: string; } }) => void;
    searchQuery: string;
    onLoadMore: () => void;
    hasMorePosts: boolean;
    onProfileClick: () => void;
    onViewProfile: (user: User) => void;
    notifications: Notification[];
    onNavigate: (page: Page) => void;
    onAddTopLevelComment: (postId: number, commentText: string) => void;
    onOpenShareModal: (post: Post) => void;
    onRefresh: () => void;
    isRefreshing: boolean;
    theme: 'light' | 'dark';
    onToggleTheme: () => void;
    followedTopics: string[];
    onFollowTopic: (topic: string) => void;
    onOpenSearchModal: () => void;
    onTopicClick: (topic: string) => void;
    onOpenEditModal: (post: Post) => void;
    onLikeComment: (postId: number, commentId: number) => void;
    onAddReply: (postId: number, parentCommentId: number, replyText: string) => void;
    onGoLive: () => void;
}
const HomePage: React.FC<HomePageProps> = ({ posts, currentUser, onReaction, onSave, onVote, onCreatePost, searchQuery, onLoadMore, hasMorePosts, onProfileClick, onViewProfile, notifications, onNavigate, onAddTopLevelComment, onOpenShareModal, onRefresh, isRefreshing, theme, onToggleTheme, followedTopics, onFollowTopic, onOpenSearchModal, onTopicClick, onOpenEditModal, onLikeComment, onAddReply, onGoLive }) => {
    const observer = useRef<IntersectionObserver>();
    const loaderRef = useCallback(node => {
        if (isRefreshing) return;
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMorePosts) {
                onLoadMore();
            }
        });
        if (node) observer.current.observe(node);
    }, [isRefreshing, hasMorePosts, onLoadMore]);

    const touchStartY = useRef(0);
    const [pullDistance, setPullDistance] = useState(0);

    const onTouchStart = (e: React.TouchEvent) => {
        if (window.scrollY === 0) {
            touchStartY.current = e.touches[0].clientY;
        } else {
            touchStartY.current = 0;
        }
    };

    const onTouchMove = (e: React.TouchEvent) => {
        if (touchStartY.current > 0) {
            const pullDist = e.touches[0].clientY - touchStartY.current;
            if (pullDist > 0) {
                e.preventDefault();
                setPullDistance(pullDist);
            }
        }
    };

    const onTouchEnd = () => {
        if (pullDistance > 80) { // Refresh threshold
            onRefresh();
        }
        touchStartY.current = 0;
        setPullDistance(0);
    };

    const PULL_THRESHOLD = 80;
    const pullRotation = Math.min(pullDistance / PULL_THRESHOLD, 1) * 360;

    return (
        <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} className="relative">
            <div
                className="fixed top-16 left-20 lg:left-64 right-0 z-10 flex justify-center items-center transition-opacity duration-300 text-primary"
                style={{
                    opacity: isRefreshing || pullDistance > 0 ? 1 : 0,
                    transform: `translateY(${Math.min(pullDistance, PULL_THRESHOLD)}px)`,
                    height: '0px'
                }}
            >
                <div className="bg-elevated p-3 rounded-full shadow-lg">
                    {isRefreshing ? (
                        <Icon icon="fas fa-spinner fa-spin" className="text-xl" />
                    ) : (
                        <Icon icon="fas fa-arrow-down" className="text-xl transition-transform" style={{ transform: `rotate(${pullRotation}deg)` }} />
                    )}
                </div>
            </div>

            <Header 
                searchQuery={searchQuery} 
                onProfileClick={onProfileClick} 
                notifications={notifications}
                onViewProfile={onViewProfile}
                onNavigate={onNavigate}
                theme={theme}
                onToggleTheme={onToggleTheme}
                onOpenSearchModal={onOpenSearchModal}
            />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6 px-4 md:px-8">
                <div className="lg:col-span-2">
                    <CreatePost onCreatePost={onCreatePost} onGoLive={onGoLive} />
                    <div>
                        {posts.length > 0 ? (
                            posts.map(post => <PostComponent key={post.id} post={post} currentUser={currentUser} onReaction={onReaction} onSave={onSave} onVote={onVote} onViewProfile={onViewProfile} onAddTopLevelComment={onAddTopLevelComment} onOpenShareModal={onOpenShareModal} onOpenEditModal={onOpenEditModal} onLikeComment={onLikeComment} onAddReply={onAddReply} />)
                        ) : (
                            <div className="bg-elevated rounded-xl shadow-md p-8 text-center">
                                <Icon icon="fas fa-search" className="text-4xl text-muted mb-4" />
                                <h3 className="text-xl font-semibold mb-2 text-primary">No Posts Found</h3>
                                <p className="text-secondary">
                                    Your search for "<span className="font-semibold">{searchQuery}</span>" did not match any posts.
                                </p>
                            </div>
                        )}
                    </div>
                    <div ref={loaderRef}>
                        {hasMorePosts && (
                            <div className="flex justify-center items-center py-8">
                                <Icon icon="fas fa-spinner fa-spin" className="text-3xl text-primary"/>
                            </div>
                        )}
                    </div>
                </div>
                <div className="hidden lg:block">
                    <RightSidebar onViewProfile={onViewProfile} followedTopics={followedTopics} onFollowTopic={onFollowTopic} onTopicClick={onTopicClick} />
                </div>
            </div>
        </div>
    );
};

interface ExplorePageProps {
    onViewProfile: (user: User) => void;
    onNavigate: (page: Page) => void;
    onSearchChange: (query: string) => void;
    posts: Post[];
    events: Event[];
    onViewPostDetail: (post: Post) => void;
    onViewEventDetail: (event: Event) => void;
    onRsvp: (id: number) => void;
}
const ExplorePage: React.FC<ExplorePageProps> = ({ onViewProfile, onNavigate, onSearchChange, posts, events: allEvents, onViewPostDetail, onViewEventDetail, onRsvp }) => {
    const categories = [
        { name: 'Technology', icon: 'fas fa-code' }, { name: 'Design', icon: 'fas fa-paint-brush' },
        { name: 'Music', icon: 'fas fa-music' }, { name: 'Photography', icon: 'fas fa-camera' },
        { name: 'Food', icon: 'fas fa-utensils' }, { name: 'Fitness', icon: 'fas fa-running' },
        { name: 'Travel', icon: 'fas fa-plane' }, { name: 'Education', icon: 'fas fa-book' },
    ];

    const trendingPosts = [
        { id: 1, postId: 1, img: 'https://picsum.photos/seed/hike/600/400', topic: 'NatureLover', title: 'Just finished my morning hike!', views: '12.5K', comments: 2 },
        { id: 2, postId: 12, img: 'https://picsum.photos/seed/framework/600/400', topic: 'WebDevelopment', title: 'Which frontend framework are you most excited about in 2024?', views: '8.7K', comments: 1 },
        { id: 3, postId: 13, img: 'https://picsum.photos/seed/coast1/600/400', topic: 'TravelPhotography', title: 'A few shots from my recent trip to the coast.', views: '15.2K', comments: 0 },
        { id: 4, postId: 5, img: 'https://picsum.photos/seed/ai/600/400', topic: 'AIInnovation', title: 'A deep dive into the latest advancements in AI.', views: '9.3K', comments: 0 },
    ];
    
    const initialPeople = [
        { ...users.sarah, id: 1, title: 'UX Designer', followers: '2.4K', posts: 342, following: false },
        { ...users.michael, id: 2, title: 'Software Engineer', followers: '5.7K', posts: 621, following: false },
        { ...users.emma, id: 3, title: 'Photographer', followers: '8.2K', posts: '1.2K', following: false },
        { ...users.alex, id: 4, title: 'Fitness Coach', followers: '12.5K', posts: 843, following: false },
    ];
    
    const trendingTopics = [
        { name: 'WebDevelopment', posts: '12.5K' }, { name: 'TravelPhotography', posts: '8.7K' },
        { name: 'ClimateAction', posts: '15.2K' }, { name: 'AIInnovation', posts: '9.3K' },
        { name: 'HealthyLiving', posts: '7.8K' },
    ];
    
    const sidebarEvents = allEvents.slice(0, 3).map(event => {
        const eventDate = new Date(event.date);
        return {
            id: event.id,
            day: eventDate.getDate(),
            month: eventDate.toLocaleString('default', { month: 'short' }).toUpperCase(),
            title: event.title,
            location: `${event.location} • ${event.time}`,
            isRsvpd: event.isRsvpd,
        };
    });
    
    const [people, setPeople] = useState(initialPeople);

    const handleFollow = (id: number) => {
        triggerHapticFeedback();
        setPeople(prev => prev.map(p => p.id === id ? { ...p, following: !p.following } : p));
    };

    return (
        <div className="p-4 md:p-6 font-sans text-primary">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-5">
                <div className="flex flex-col gap-5">
                    <div className="bg-elevated rounded-xl p-5 shadow-md">
                        <h3 className="text-xl font-semibold mb-4">Discover New Content</h3>
                        <p className="text-secondary mb-5">Find posts, people, and communities that match your interests</p>
                    </div>

                    <div className="bg-elevated rounded-xl p-5 shadow-md">
                        <h3 className="text-lg font-semibold mb-4">Browse Categories</h3>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4">
                            {categories.map(cat => (
                                <div key={cat.name} className="bg-secondary rounded-lg p-5 text-center cursor-pointer transition transform hover:-translate-y-1 hover:shadow-lg hover:border-primary border border-transparent" onClick={() => { triggerHapticFeedback(); onSearchChange(`#${cat.name.replace(/\s/g, '')}`); onNavigate('home'); }}>
                                    <div className="text-2xl mb-2 text-primary"><Icon icon={cat.icon} /></div>
                                    <div className="font-semibold text-sm text-primary">{cat.name}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-elevated rounded-xl p-5 shadow-md">
                        <div className="flex justify-between items-center mb-5">
                            <h3 className="text-lg font-semibold">Trending Now</h3>
                            <div className="text-primary text-sm font-medium cursor-pointer" onClick={() => { triggerHapticFeedback(); onSearchChange('#trending'); onNavigate('home'); }}>View All</div>
                        </div>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
                            {trendingPosts.map(post => (
                                <div key={post.id} className="rounded-lg overflow-hidden shadow-sm transition transform hover:-translate-y-1 cursor-pointer bg-elevated" onClick={() => {
                                    const fullPost = posts.find(p => p.id === post.postId);
                                    if (fullPost) {
                                        triggerHapticFeedback();
                                        onViewPostDetail(fullPost);
                                    }
                                }}>
                                    <img src={post.img} alt={post.topic} className="w-full h-40 object-cover"/>
                                    <div className="p-4">
                                        <div className="flex items-center mb-2">
                                            <Icon icon="fas fa-hashtag" className="text-primary mr-2 text-sm" />
                                            <span className="text-xs text-secondary font-medium">{post.topic}</span>
                                        </div>
                                        <h4 className="text-base font-semibold mb-2 leading-snug text-primary">{post.title}</h4>
                                        <div className="flex items-center text-xs text-secondary">
                                            <span className="mr-3 flex items-center"><Icon icon="fas fa-eye" className="mr-1 text-xs" /> {post.views}</span>
                                            <span className="flex items-center"><Icon icon="fas fa-comment" className="mr-1 text-xs" /> {post.comments}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <div className="bg-elevated rounded-xl p-5 shadow-md">
                        <div className="flex justify-between items-center mb-5">
                             <h3 className="text-lg font-semibold">People You May Know</h3>
                             <div className="text-primary text-sm font-medium cursor-pointer" onClick={() => { triggerHapticFeedback(); onNavigate('people'); }}>View All</div>
                        </div>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
                           {people.map(person => (
                               <div key={person.id} className="flex flex-col items-center p-5 rounded-lg bg-secondary transition transform hover:-translate-y-1">
                                   <img src={person.avatar} alt={person.name} className="w-20 h-20 rounded-full object-cover mb-3 border-4 border-elevated shadow-lg cursor-pointer" onClick={() => onViewProfile(person)} />
                                   <h4 className="font-semibold mb-1 text-center text-primary cursor-pointer hover:underline" onClick={() => onViewProfile(person)}>{person.name}</h4>
                                   <p className="text-sm text-secondary mb-2 text-center">{person.title}</p>
                                   <div className="flex gap-4 mb-4">
                                       <div className="text-center"><div className="font-semibold text-sm">{person.followers}</div><div className="text-xs text-secondary">Followers</div></div>
                                       <div className="text-center"><div className="font-semibold text-sm">{person.posts}</div><div className="text-xs text-secondary">Posts</div></div>
                                   </div>
                                   <button onClick={() => handleFollow(person.id)} className={`w-full px-4 py-2 text-sm rounded-full transition ${person.following ? 'bg-success text-white' : 'bg-primary text-white hover:bg-secondary'}`}>
                                       {person.following ? 'Following' : 'Follow'}
                                   </button>
                               </div>
                           ))}
                        </div>
                    </div>
                </div>
                
                <div className="hidden lg:block sticky top-5 h-fit">
                    <div className="bg-elevated rounded-xl p-5 shadow-md">
                        <h3 className="text-lg font-semibold mb-4 pb-2 border-b">Trending Topics</h3>
                        {trendingTopics.map(topic => (
                           <div key={topic.name} className="flex items-center py-3 border-b last:border-b-0 cursor-pointer hover:bg-secondary -mx-5 px-5 rounded-md" onClick={() => { triggerHapticFeedback(); onSearchChange(`#${topic.name}`); onNavigate('home'); }}>
                                <Icon icon="fas fa-hashtag" className="text-xl text-primary mr-3"/>
                                <div>
                                    <h4 className="font-medium text-primary">{topic.name}</h4>
                                    <p className="text-sm text-secondary">{topic.posts} posts</p>
                                </div>
                           </div>
                        ))}
                    </div>
                     <div className="bg-elevated rounded-xl p-5 shadow-md mt-5">
                         <h3 className="text-lg font-semibold mb-4 pb-2 border-b">Upcoming Events</h3>
                         {sidebarEvents.map(event => (
                            <div key={event.id} className="flex items-center py-3 border-b last:border-b-0">
                                <div className="flex-1 cursor-pointer" onClick={() => {
                                    const fullEvent = allEvents.find(e => e.id === event.id);
                                    if (fullEvent) onViewEventDetail(fullEvent);
                                }}>
                                    <div className="flex items-center">
                                        <div className="flex flex-col items-center justify-center bg-primary text-white w-14 h-14 rounded-lg mr-3 flex-shrink-0">
                                            <div className="text-lg font-bold">{event.day}</div>
                                            <div className="text-xs">{event.month}</div>
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-medium text-primary">{event.title}</h4>
                                            <p className="text-sm text-secondary">{event.location}</p>
                                        </div>
                                    </div>
                                </div>
                                <button onClick={(e) => { e.stopPropagation(); onRsvp(event.id); }} className={`px-3 py-1 text-xs rounded-full transition ${event.isRsvpd ? 'bg-success text-white' : 'bg-primary text-white hover:bg-secondary'}`}>
                                    {event.isRsvpd ? 'Going' : 'RSVP'}
                                </button>
                            </div>
                         ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const NotificationsPage: React.FC<{onViewProfile: (user: User) => void;}> = ({ onViewProfile }) => {
    type NotificationType = 'like' | 'comment' | 'follow' | 'share' | 'mention';
    type FilterType = 'All' | 'Likes' | 'Comments' | 'Follows' | 'Shares' | 'Mentions';
    // FIX: Define a specific type for friend suggestions to include properties not on the base User type, resolving type errors.
    type FriendSuggestion = User & { id: number; mutual: number; isFollowing: boolean; };

    const initialNotifications = [
        { id: 1, user: users.sarah, type: 'like' as NotificationType, text: 'liked your post: "Just finished my morning hike! The view was amazing!"', time: '10 minutes ago', unread: true },
        { id: 2, user: users.michael, type: 'comment' as NotificationType, text: 'commented on your post: "Great shot! Which trail is this?"', time: '45 minutes ago', unread: true, preview: { type: 'text', content: 'That\'s the Sunrise Peak trail! It\'s about 2 hours from the city. Definitely worth the early start!' } },
        { id: 3, user: users.emma, type: 'follow' as NotificationType, text: 'started following you', time: '2 hours ago', unread: false },
        { id: 4, user: users.alex, type: 'share' as NotificationType, text: 'shared your post about web development resources', time: '5 hours ago', unread: false },
        { id: 5, user: users.jessica, type: 'mention' as NotificationType, text: 'mentioned you in a comment', time: 'Yesterday', unread: false, preview: { type: 'text', content: 'You should ask @JohnDoe about this - he\'s an expert in React!' } },
        { id: 6, user: users.david, type: 'like' as NotificationType, text: 'and 12 others liked your photo', time: 'Yesterday', unread: false, preview: { type: 'image', content: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=500' } },
    ];
    
    // FIX: Expanded 'initialFriends' objects to be compatible with the 'User' type, adding required properties. Renamed the boolean 'following' state to 'isFollowing' to avoid conflicts with the 'User.following' string array.
    const initialFriends: FriendSuggestion[] = [
        { id: 1, name: 'Emma Wilson', avatar: 'https://randomuser.me/api/portraits/women/28.jpg', mutual: 5, isFollowing: false, handle: 'emma_w', followers: [], following: [] },
        { id: 2, name: 'James Rodriguez', avatar: 'https://randomuser.me/api/portraits/men/33.jpg', mutual: 2, isFollowing: false, handle: 'james_r', followers: [], following: [] },
        { id: 3, name: 'Olivia Parker', avatar: 'https://randomuser.me/api/portraits/women/52.jpg', mutual: 8, isFollowing: false, handle: 'olivia_p', followers: [], following: [] },
    ];

    const [notifications, setNotifications] = useState(initialNotifications);
    const [friends, setFriends] = useState<FriendSuggestion[]>(initialFriends);
    const [activeFilter, setActiveFilter] = useState<FilterType>('All');
    
    const filters: { name: FilterType, icon: string }[] = [
        { name: 'All', icon: 'fas fa-list' }, { name: 'Likes', icon: 'fas fa-heart' }, { name: 'Comments', icon: 'fas fa-comment' },
        { name: 'Follows', icon: 'fas fa-user-plus' }, { name: 'Shares', icon: 'fas fa-share' }, { name: 'Mentions', icon: 'fas fa-at' },
    ];

    const handleDismiss = (id: number) => {
        triggerHapticFeedback();
        const item = document.getElementById(`notification-${id}`);
        if(item) {
            item.classList.add('opacity-0', 'translate-x-5');
            setTimeout(() => {
                setNotifications(prev => prev.filter(n => n.id !== id));
            }, 300);
        }
    };
    
    const handleMarkAsRead = (id: number) => {
        triggerHapticFeedback();
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
    };

    const handleMarkAllAsRead = () => {
        triggerHapticFeedback();
        setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
    };
    
    const handleFollow = (id: number) => {
        triggerHapticFeedback();
        setFriends(prev => prev.map(f => f.id === id ? { ...f, isFollowing: true } : f));
    };

    const filterTypeMap: Record<FilterType, NotificationType | 'All'> = {
        'All': 'All', 'Likes': 'like', 'Comments': 'comment', 'Follows': 'follow', 'Shares': 'share', 'Mentions': 'mention'
    };
    
    const filteredNotifications = notifications.filter(n => {
        const type = filterTypeMap[activeFilter];
        return type === 'All' || n.type === type;
    });

    const unreadCount = notifications.filter(n => n.unread).length;
    
    const iconMap: Record<NotificationType, string> = { like: 'fas fa-heart', comment: 'fas fa-comment', follow: 'fas fa-user-plus', share: 'fas fa-share', mention: 'fas fa-at' };
    const colorMap: Record<NotificationType, string> = { like: 'bg-danger', comment: 'bg-primary', follow: 'bg-success', share: 'bg-warning', mention: 'bg-secondary' };

    return (
        <div className="p-4 md:p-6 font-sans text-primary">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-8">
                <div className="bg-elevated rounded-xl shadow-md">
                    <div className="p-5 border-b flex justify-between items-center">
                        <h2 className="text-xl font-semibold">Notifications</h2>
                        {unreadCount > 0 && <button className="text-sm font-medium text-primary hover:underline" onClick={handleMarkAllAsRead}>Mark all as read</button>}
                    </div>
                    <div className="flex border-b overflow-x-auto">
                        {filters.map(filter => (
                            <button key={filter.name} onClick={() => setActiveFilter(filter.name)}
                                className={`flex-shrink-0 px-5 py-3 text-sm font-semibold transition-colors border-b-2 ${activeFilter === filter.name ? 'text-primary border-primary' : 'text-secondary border-transparent hover:text-primary'}`}>
                                <Icon icon={filter.icon} className="mr-2"/> {filter.name}
                            </button>
                        ))}
                    </div>
                    <div>
                        {filteredNotifications.length > 0 ? filteredNotifications.map(item => (
                             // FIX: Changed `id` to `item.id` to correctly reference the notification's ID within the map function.
                             <div key={item.id} id={`notification-${item.id}`} className={`flex items-start gap-4 p-5 border-b last:border-b-0 group transition-all duration-300 ${item.unread ? 'bg-primary/10' : ''}`}>
                                <div className="relative">
                                    <img src={item.user.avatar} alt={item.user.name} className="w-12 h-12 rounded-full cursor-pointer" onClick={() => onViewProfile(item.user)}/>
                                    <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-white border-2 border-elevated ${colorMap[item.type]}`}>
                                        <Icon icon={iconMap[item.type]}/>
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <p className="text-primary"><strong className="font-semibold hover:underline cursor-pointer" onClick={() => onViewProfile(item.user)}>{item.user.name}</strong> {item.text}</p>
                                    <p className="text-xs text-secondary mt-1">{item.time}</p>
                                    {item.preview && (
                                        <div className="mt-3 p-3 bg-secondary rounded-lg">
                                            {item.preview.type === 'image' ? <img src={item.preview.content} alt="preview" className="rounded-md max-h-40"/> : <p className="text-sm text-primary italic">"{item.preview.content}"</p>}
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-col items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {item.unread && <button className="w-8 h-8 rounded-full hover:bg-light-gray flex items-center justify-center" title="Mark as read" onClick={() => handleMarkAsRead(item.id)}><Icon icon="fa-envelope-open"/></button>}
                                    <button className="w-8 h-8 rounded-full hover:bg-light-gray flex items-center justify-center" title="Dismiss" onClick={() => handleDismiss(item.id)}><Icon icon="fa-times"/></button>
                                </div>
                             </div>
                        )) : (
                            <div className="p-8 text-center text-secondary">No notifications for this category.</div>
                        )}
                    </div>
                </div>
                <div className="space-y-6">
                     <div className="bg-elevated rounded-xl shadow-md p-6">
                        <h3 className="text-lg font-semibold mb-4 pb-2 border-b">Friend Suggestions</h3>
                         <div className="space-y-4">
                            {friends.map(friend => (
                                 <div key={friend.id} className="flex items-center gap-3">
                                     <img src={friend.avatar} alt={friend.name} className="w-12 h-12 rounded-full cursor-pointer" onClick={() => onViewProfile(friend)}/>
                                     <div className="flex-1">
                                         <h4 className="font-semibold text-primary hover:underline cursor-pointer" onClick={() => onViewProfile(friend)}>{friend.name}</h4>
                                         <p className="text-xs text-secondary">{friend.mutual} mutual friends</p>
                                     </div>
                                     <button onClick={() => handleFollow(friend.id)} disabled={friend.isFollowing} className="px-4 py-1.5 text-sm font-semibold rounded-full transition bg-primary text-white hover:bg-secondary disabled:bg-success disabled:text-white">
                                         {friend.isFollowing ? 'Following' : 'Follow'}
                                     </button>
                                 </div>
                            ))}
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- ROOT APP COMPONENT ---
// FIX: Added the main 'App' component to orchestrate the application's state, navigation, and logic, resolving the export error.
export const App: React.FC = () => {
    // --- STATE MANAGEMENT ---
    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
        if (savedTheme) return savedTheme;
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    });
    const [fontSize, setFontSize] = useState<FontSize>(() => {
        return (localStorage.getItem('fontSize') as FontSize | null) || 'medium';
    });

    const [currentPage, setCurrentPage] = useState<Page>('home');
    const [allUsers, setAllUsers] = useState<Record<string, User>>(users);
    const [currentUserHandle, setCurrentUserHandle] = useState('tommycrypto');
    const [posts, setPosts] = useState<Post[]>(initialMockPosts);
    const [notifications, setNotifications] = useState<Notification[]>(initialMockNotifications);
    const [liveStreams, setLiveStreams] = useState<LiveStream[]>(initialMockStreams);
    const [events, setEvents] = useState<Event[]>(initialMockEvents);
    const [marketplaceAssets, setMarketplaceAssets] = useState<DigitalAsset[]>(initialMarketplaceAssets);
    const [ownedAssetIds, setOwnedAssetIds] = useState<string[]>(['jacket1', 'hat1']);
    const [equippedAssetIds, setEquippedAssetIds] = useState<string[]>(['jacket1']);

    const [viewedProfileHandle, setViewedProfileHandle] = useState<string | null>(null);
    const [currentStreamId, setCurrentStreamId] = useState<number | null>(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [followedTopics, setFollowedTopics] = useState<string[]>(['WebDevelopment']);
    
    // Pagination state
    const [visiblePostsCount, setVisiblePostsCount] = useState(POSTS_PER_PAGE);

    // Modal states
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [isSearchModalOpen, setIsSearchModalOpen] = useState(false); // To be implemented
    const [postToShare, setPostToShare] = useState<Post | null>(null); // To be implemented
    const [postToEdit, setPostToEdit] = useState<Post | null>(null);
    const [isFollowModalOpen, setIsFollowModalOpen] = useState(false);
    const [followModalTitle, setFollowModalTitle] = useState<'Followers' | 'Following'>('Followers');
    const [followModalUsers, setFollowModalUsers] = useState<string[]>([]);
    const [isCreatePageModalOpen, setIsCreatePageModalOpen] = useState(false);
    const [isEditBannerModalOpen, setIsEditBannerModalOpen] = useState(false);
    
    // Refreshing state
    const [isRefreshing, setIsRefreshing] = useState(false);
    
    // --- DERIVED STATE & MEMOS ---
    const currentUser = useMemo(() => allUsers[currentUserHandle], [allUsers, currentUserHandle]);
    const viewedProfile = useMemo(() => viewedProfileHandle ? allUsers[viewedProfileHandle] : null, [allUsers, viewedProfileHandle]);
    const currentStream = useMemo(() => liveStreams.find(s => s.id === currentStreamId), [liveStreams, currentStreamId]);
    // FIX: Explicitly type the parameters of filter and map to resolve `unknown` type errors, which can occur due to TypeScript's type inference limitations with Object.values.
    const likedPageHandles = useMemo(() => Object.values(allUsers).filter((u: User) => u.isPageAccount && u.followers.includes(currentUserHandle)).map((p: User) => p.handle), [allUsers, currentUserHandle]);
    
    const filteredPosts = useMemo(() => {
        if (!searchQuery) return posts;
        const lowercasedQuery = searchQuery.toLowerCase();
        return posts.filter(post =>
            post.content.toLowerCase().includes(lowercasedQuery) ||
            post.user.name.toLowerCase().includes(lowercasedQuery) ||
            post.user.handle.toLowerCase().includes(lowercasedQuery) ||
            (lowercasedQuery.startsWith('#') && post.content.toLowerCase().includes(lowercasedQuery))
        );
    }, [posts, searchQuery]);
    
    const displayedPosts = useMemo(() => filteredPosts.slice(0, visiblePostsCount), [filteredPosts, visiblePostsCount]);
    const hasMorePosts = useMemo(() => visiblePostsCount < filteredPosts.length, [visiblePostsCount, filteredPosts.length]);

    // --- EFFECTS ---
    useEffect(() => {
        // Apply theme and font size and save to localStorage for persistence
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        document.documentElement.setAttribute('data-font-size', fontSize);
        localStorage.setItem('fontSize', fontSize);
    }, [theme, fontSize]);

    useEffect(() => {
        // Close modals on page change
        setIsSearchModalOpen(false);
        setPostToShare(null);
        window.scrollTo(0, 0);
    }, [currentPage]);

    // --- HANDLERS ---
    const handleNavigate = useCallback((page: Page) => {
        triggerHapticFeedback();
        if (page === 'profile') {
            setViewedProfileHandle(currentUserHandle);
        } else {
            setViewedProfileHandle(null);
        }
        setCurrentPage(page);
        setCurrentStreamId(null);
    }, [currentUserHandle]);

    const handleViewProfile = useCallback((user: User) => {
        triggerHapticFeedback();
        setViewedProfileHandle(user.handle);
        setCurrentPage('profile');
    }, []);
    
    const handleToggleTheme = useCallback(() => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    }, []);

    const handleCreatePost = useCallback((postData: { content: string; images?: string[]; poll?: { question: string; options: string[] }; document?: DocumentAttachment; audio?: { url: string; duration: number; }; video?: { url: string; } }) => {
        const newPost: Post = {
            id: Date.now(),
            user: currentUser,
            timestamp: 'Just now',
            scope: 'Public',
            content: postData.content,
            images: postData.images,
            poll: postData.poll ? { ...postData.poll, options: postData.poll.options.map(opt => ({ text: opt, votes: 0 })), totalVotes: 0 } : undefined,
            document: postData.document,
            audio: postData.audio,
            video: postData.video,
            reactions: { like: 0, love: 0, laugh: 0, wow: 0, sad: 0, angry: 0 },
            comments: [],
            shares: 0,
            category: 'General'
        };
        setPosts(prevPosts => [newPost, ...prevPosts]);
        window.scrollTo(0, 0);
    }, [currentUser]);

    const handleReaction = useCallback((postId: number, reaction: ReactionType) => {
        setPosts(prevPosts => prevPosts.map(p => {
            if (p.id !== postId) return p;
            const currentReaction = p.userReaction;
            const newReactions = { ...p.reactions };
            if (currentReaction) newReactions[currentReaction]--;
            if (currentReaction !== reaction) newReactions[reaction]++;
            return { ...p, reactions: newReactions, userReaction: currentReaction === reaction ? undefined : reaction };
        }));
    }, []);

    const handleSavePost = useCallback((postToSave: Post) => {
        setPosts(prevPosts => prevPosts.map(p => p.id === postToSave.id ? { ...p, bookmarked: !p.bookmarked } : p));
    }, []);

    const handleVote = useCallback((postId: number, optionIndex: number) => {
        setPosts(prevPosts => prevPosts.map(p => {
            if (p.id !== postId || !p.poll || p.poll.userVote !== undefined) return p;
            const newOptions = p.poll.options.map((opt, idx) => idx === optionIndex ? { ...opt, votes: opt.votes + 1 } : opt);
            return { ...p, poll: { ...p.poll, options: newOptions, totalVotes: p.poll.totalVotes + 1, userVote: optionIndex }};
        }));
    }, []);

    const handleLoadMore = useCallback(() => {
        setVisiblePostsCount(prev => prev + POSTS_PER_PAGE);
    }, []);

    const handleRefresh = useCallback(() => {
        setIsRefreshing(true);
        setTimeout(() => {
            setPosts(prev => [...prev].sort(() => Math.random() - 0.5)); // shuffle for demo
            setVisiblePostsCount(POSTS_PER_PAGE);
            setIsRefreshing(false);
        }, 1500);
    }, []);

    const handleSearchChange = (query: string) => {
        setSearchQuery(query);
        setVisiblePostsCount(POSTS_PER_PAGE);
        handleNavigate('home');
    };

    const handleFollowToggle = useCallback((userHandle: string) => {
        setAllUsers(prevUsers => {
            const newUsers = { ...prevUsers };
            const me = { ...newUsers[currentUserHandle] };
            const them = { ...newUsers[userHandle] };
            
            const isFollowing = me.following.includes(userHandle);

            if (isFollowing) {
                me.following = me.following.filter(handle => handle !== userHandle);
                them.followers = them.followers.filter(handle => handle !== currentUserHandle);
            } else {
                me.following = [...me.following, userHandle];
                them.followers = [...them.followers, currentUserHandle];
            }

            newUsers[currentUserHandle] = me;
            newUsers[userHandle] = them;
            return newUsers;
        });
    }, [currentUserHandle]);

    const handleOpenFollowModal = useCallback((title: 'Followers' | 'Following', userHandles: string[]) => {
        setFollowModalTitle(title);
        setFollowModalUsers(userHandles);
        setIsFollowModalOpen(true);
    }, []);
    
    const handleLikePage = useCallback((pageHandle: string) => {
         setAllUsers(prevUsers => {
            const newUsers = { ...prevUsers };
            const page = { ...newUsers[pageHandle] };
            const isLiked = page.followers.includes(currentUserHandle);

            if (isLiked) {
                page.followers = page.followers.filter(handle => handle !== currentUserHandle);
            } else {
                page.followers = [...page.followers, currentUserHandle];
            }
            newUsers[pageHandle] = page;
            return newUsers;
        });
    }, [currentUserHandle]);

    const handleSavePostEdit = useCallback((postId: number, newContent: string) => {
        setPosts(prev => prev.map(p => p.id === postId ? { ...p, content: newContent } : p));
        setPostToEdit(null);
    }, []);
    
    const handleSaveBannerEdit = useCallback((userHandle: string, newBannerUrl: string | null) => {
        setAllUsers(prev => ({ ...prev, [userHandle]: { ...prev[userHandle], bannerImage: newBannerUrl || undefined }}));
        setIsEditBannerModalOpen(false);
    }, []);

    const handleAddTopLevelComment = useCallback((postId: number, commentText: string) => {
        const newComment: Comment = { id: Date.now(), user: currentUser, content: commentText, timestamp: 'Just now', likes: 0, replies: [] };
        setPosts(prev => prev.map(p => p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p));
    }, [currentUser]);

    const handleLikeComment = useCallback((postId: number, commentId: number) => {
        setPosts(prevPosts => prevPosts.map(p => {
            if (p.id !== postId) return p;
            const updateReplies = (comments: Comment[]): Comment[] => {
                return comments.map(c => {
                    if (c.id === commentId) {
                        return { ...c, userLiked: !c.userLiked, likes: c.userLiked ? c.likes - 1 : c.likes + 1 };
                    }
                    return { ...c, replies: updateReplies(c.replies) };
                });
            };
            return { ...p, comments: updateReplies(p.comments) };
        }));
    }, []);

    const handleAddReply = useCallback((postId: number, parentCommentId: number, replyText: string) => {
        const newReply: Comment = { id: Date.now(), user: currentUser, content: replyText, timestamp: 'Just now', likes: 0, replies: [] };
        setPosts(prevPosts => prevPosts.map(p => {
            if (p.id !== postId) return p;
            const addReplyToComment = (comments: Comment[]): Comment[] => {
                return comments.map(c => {
                    if (c.id === parentCommentId) {
                        return { ...c, replies: [...c.replies, newReply] };
                    }
                    if (c.replies.length > 0) {
                        return { ...c, replies: addReplyToComment(c.replies) };
                    }
                    return c;
                });
            };
            return { ...p, comments: addReplyToComment(p.comments) };
        }));
    }, [currentUser]);
    
    const handleViewStream = useCallback((id: number) => {
        setCurrentStreamId(id);
        setCurrentPage('stream');
    }, []);
    
    const handleAddStreamComment = useCallback(async (id: number, text: string) => {
        const newComment: StreamComment = { id: Date.now(), user: { name: currentUser.name, avatar: currentUser.avatar }, text, timestamp: 'Just now' };
        const moderationResult = await geminiService.moderateComment(text);
        if (moderationResult.flagged) {
            newComment.isFlagged = true;
            console.warn(`Comment flagged: ${moderationResult.reason}`);
        }
        setLiveStreams(prev => prev.map(s => s.id === id ? { ...s, comments: [...s.comments, newComment] } : s));
    }, [currentUser]);
    
    const handleCreateEvent = useCallback((eventData: Omit<Event, 'id' | 'host' | 'attendees' | 'isRsvpd'>) => {
        const newEvent: Event = { ...eventData, id: Date.now(), host: currentUser, attendees: 1, isRsvpd: true };
        setEvents(prev => [newEvent, ...prev]);
    }, [currentUser]);
    
    const handleRsvp = useCallback((id: number) => {
        setEvents(prev => prev.map(e => e.id === id ? { ...e, isRsvpd: !e.isRsvpd, attendees: e.isRsvpd ? e.attendees - 1 : e.attendees + 1 } : e));
    }, []);
    
    const handleCreatePage = useCallback((pageData: { name: string, category: string, bio: string }) => {
        const handle = `${pageData.name.toLowerCase().replace(/\s/g, '_')}_${Date.now()}`;
        const newPage: User = {
            name: pageData.name,
            handle,
            avatar: `https://i.pravatar.cc/150?u=${handle}`,
            title: pageData.category,
            bio: pageData.bio,
            bannerImage: `https://picsum.photos/seed/${handle}/1200/400`,
            isPageAccount: true,
            admins: [currentUserHandle],
            followers: [],
            following: [],
            stats: { posts: 0, followers: '0', following: 0 },
        };
        setAllUsers(prev => ({ ...prev, [handle]: newPage }));
        setIsCreatePageModalOpen(false);
        handleViewProfile(newPage);
    }, [currentUserHandle, handleViewProfile]);
    
    const handlePurchaseAsset = useCallback((asset: DigitalAsset) => {
        const price = asset.price;
        if ((currentUser.connectCoins ?? 0) >= price && !ownedAssetIds.includes(asset.id)) {
            setOwnedAssetIds(prev => [...prev, asset.id]);
            setAllUsers(prev => ({...prev, [currentUserHandle]: {...currentUser, connectCoins: (currentUser.connectCoins ?? 0) - price }}));
            alert(`Successfully purchased ${asset.name}!`);
        }
    }, [currentUser, currentUserHandle, ownedAssetIds]);

    const handleMintAsset = useCallback((assetData: Omit<DigitalAsset, 'id' | 'creatorHandle' | 'edition' | 'maxEditions'>) => {
        const newAsset: DigitalAsset = {
            ...assetData,
            id: `asset_${Date.now()}`,
            creatorHandle: currentUserHandle,
            edition: 1,
            maxEditions: 100, // default
        };
        setMarketplaceAssets(prev => [newAsset, ...prev]);
    }, [currentUserHandle]);

    const handleUpdateEquippedAssets = useCallback((assetIds: string[]) => {
        setEquippedAssetIds(assetIds);
    }, []);

    const handleStartStream = useCallback(() => {
        triggerHapticFeedback();
        const newStream: LiveStream = {
            id: Date.now(),
            streamer: currentUser,
            title: `${currentUser.name}'s New Stream`, // Default title
            viewers: 1,
            startTime: new Date(),
            comments: [],
            videoUrl: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h24/360/Big_Buck_Bunny_360_10s_1MB.mp4', // Placeholder
        };
        setLiveStreams(prev => [newStream, ...prev]);
        setCurrentStreamId(newStream.id);
        setCurrentPage('stream');
    }, [currentUser]);

    const handleUpdateProfile = useCallback((updatedData: Partial<User> & { socials?: User['socials'] }) => {
        setAllUsers(prev => {
            const currentUserData = prev[currentUserHandle];
            const newSocials = { ...currentUserData.socials, ...updatedData.socials };
            const newUserData = { 
                ...currentUserData, 
                ...updatedData,
                socials: newSocials,
            };
            return {
                ...prev,
                [currentUserHandle]: newUserData
            };
        });
    }, [currentUserHandle]);


    const renderPage = () => {
        switch (currentPage) {
            case 'home':
                return <HomePage posts={displayedPosts} currentUser={currentUser} onReaction={handleReaction} onSave={handleSavePost} onVote={handleVote} onCreatePost={handleCreatePost} searchQuery={searchQuery} onLoadMore={handleLoadMore} hasMorePosts={hasMorePosts} onProfileClick={() => handleNavigate('profile')} onViewProfile={handleViewProfile} notifications={notifications} onNavigate={handleNavigate} onAddTopLevelComment={handleAddTopLevelComment} onOpenShareModal={setPostToShare} onRefresh={handleRefresh} isRefreshing={isRefreshing} theme={theme} onToggleTheme={handleToggleTheme} followedTopics={followedTopics} onFollowTopic={(topic) => setFollowedTopics(prev => prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic])} onOpenSearchModal={() => setIsSearchModalOpen(true)} onTopicClick={(topic) => handleSearchChange(topic)} onOpenEditModal={setPostToEdit} onLikeComment={handleLikeComment} onAddReply={handleAddReply} onGoLive={() => handleNavigate('live-hub')} />;
            case 'explore':
                return <ExplorePage posts={posts} events={events} onNavigate={handleNavigate} onSearchChange={handleSearchChange} onViewProfile={handleViewProfile} onViewPostDetail={() => {}} onViewEventDetail={() => {}} onRsvp={handleRsvp} />;
            case 'notifications':
                return <NotificationsPage onViewProfile={handleViewProfile} />;
            case 'messages':
                return <MessagesPage onNavigate={handleNavigate} onViewProfile={handleViewProfile} />;
            case 'people':
// FIX: Replaced Object.values with Object.keys().map() to prevent `unknown` type error and ensure correct type inference for the `users` prop.
                return <PeoplePage users={Object.keys(allUsers).map(key => allUsers[key]).filter((u: User) => !u.isPageAccount)} currentUser={currentUser} onViewProfile={handleViewProfile} onFollowToggle={handleFollowToggle} />;
            case 'pages':
// FIX: Replaced Object.values with Object.keys().map() to ensure correct type inference, as casting `unknown[]` to `User[]` was failing.
                return <PagesHubPage allUsers={Object.keys(allUsers).map(key => allUsers[key])} currentUser={currentUser} likedPageHandles={likedPageHandles} onViewPage={handleViewProfile} onCreatePage={() => setIsCreatePageModalOpen(true)} />;
            case 'events':
// FIX: Corrected a typo by passing `handleViewProfile` to the `onViewProfile` prop instead of the undefined `onViewProfile` variable.
                return <EventsPage events={events} currentUser={currentUser} onCreateEvent={handleCreateEvent} onRsvp={handleRsvp} onViewProfile={handleViewProfile} />;
            case 'gemini-studio':
                return <GeminiStudio />;
            case 'ai-conversation':
                return <LiveConversation onStartStream={handleStartStream} />;
            case 'settings':
                return <SettingsPage 
                    theme={theme} 
                    toggleTheme={handleToggleTheme} 
                    fontSize={fontSize} 
                    onFontSizeChange={setFontSize}
                    currentUser={currentUser}
                    onSaveProfile={handleUpdateProfile}
                />;
            case 'profile':
                const userToView = viewedProfile || currentUser;
                const profilePosts = posts.filter(p => p.user.handle === userToView.handle);
                return <ProfilePage user={userToView} currentUser={currentUser} posts={profilePosts} isCurrentUser={userToView.handle === currentUserHandle} onReaction={handleReaction} onSave={handleSavePost} onVote={handleVote} onEditProfile={() => handleNavigate('settings')} onViewProfile={handleViewProfile} onOpenFollowModal={handleOpenFollowModal} onAddTopLevelComment={handleAddTopLevelComment} onOpenShareModal={setPostToShare} isLiked={userToView.isPageAccount ? likedPageHandles.includes(userToView.handle) : false} onLikePage={handleLikePage} onOpenEditModal={setPostToEdit} onOpenEditBannerModal={() => setIsEditBannerModalOpen(true)} onFollowToggle={handleFollowToggle} onLikeComment={handleLikeComment} onAddReply={handleAddReply} onCreatePost={handleCreatePost} />;
            case 'live-hub':
                return <LiveHubPage streams={liveStreams} onViewStream={handleViewStream} onViewProfile={handleViewProfile} onGoLive={handleStartStream} />;
            case 'stream':
                if (currentStream) return <LiveStreamPage stream={currentStream} isStreamer={currentStream.streamer.handle === currentUserHandle} onEndStream={() => handleNavigate('live-hub')} onAddComment={handleAddStreamComment} onUpdateTitle={(id, title) => setLiveStreams(prev => prev.map(s => s.id === id ? {...s, title} : s))} onViewProfile={handleViewProfile} onStartStream={handleStartStream} />;
                return <LiveHubPage streams={liveStreams} onViewStream={handleViewStream} onViewProfile={handleViewProfile} onGoLive={handleStartStream} />;
            case 'connect-verse':
// FIX: Replaced Object.values with Object.keys().map() to ensure correct type inference for `allUsers`.
                 return <ConnectVersePage 
                    currentUser={currentUser} 
                    allUsers={Object.keys(allUsers).map(key => allUsers[key])} 
                    marketplaceAssets={marketplaceAssets} 
                    ownedAssetIds={ownedAssetIds} 
                    // FIX: Corrected a typo. The handler is named 'handlePurchaseAsset', not 'onPurchaseAsset'.
                    onPurchaseAsset={handlePurchaseAsset} 
                    onMintAsset={handleMintAsset}
                    equippedAssetIds={equippedAssetIds}
                    onUpdateEquippedAssets={handleUpdateEquippedAssets}
                />;
            default:
                return <HomePage posts={displayedPosts} currentUser={currentUser} onReaction={handleReaction} onSave={handleSavePost} onVote={handleVote} onCreatePost={handleCreatePost} searchQuery={searchQuery} onLoadMore={handleLoadMore} hasMorePosts={hasMorePosts} onProfileClick={() => handleNavigate('profile')} onViewProfile={handleViewProfile} notifications={notifications} onNavigate={handleNavigate} onAddTopLevelComment={handleAddTopLevelComment} onOpenShareModal={setPostToShare} onRefresh={handleRefresh} isRefreshing={isRefreshing} theme={theme} onToggleTheme={handleToggleTheme} followedTopics={followedTopics} onFollowTopic={(topic) => setFollowedTopics(prev => prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic])} onOpenSearchModal={() => setIsSearchModalOpen(true)} onTopicClick={(topic) => handleSearchChange(topic)} onOpenEditModal={setPostToEdit} onLikeComment={handleLikeComment} onAddReply={handleAddReply} onGoLive={() => handleNavigate('live-hub')} />;
        }
    };
    
    return (
        <div data-theme={theme}>
            <div className="bg-background text-primary font-sans min-h-screen">
                <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />
                <main className="ml-20 lg:ml-64">
                    {renderPage()}
                </main>
                {isChatOpen && <GeminiChatWidget onClose={() => setIsChatOpen(false)} />}
                {postToEdit && <EditPostModal post={postToEdit} onClose={() => setPostToEdit(null)} onSave={handleSavePostEdit} />}
                {/* FIX: Filtered the mapped user array to remove potential undefined values and ensure it conforms to the expected `User[]` type, resolving a type error. */}
                {isFollowModalOpen && <FollowListModal isOpen={isFollowModalOpen} onClose={() => setIsFollowModalOpen(false)} title={followModalTitle} users={followModalUsers.map(handle => allUsers[handle]).filter((user): user is User => !!user)} currentUser={currentUser} onFollowToggle={handleFollowToggle} onViewProfile={(user) => { handleViewProfile(user); setIsFollowModalOpen(false); }} />}
                {isCreatePageModalOpen && <CreatePageModal onClose={() => setIsCreatePageModalOpen(false)} onCreatePage={handleCreatePage} />}
                {isEditBannerModalOpen && <EditBannerModal currentUser={currentUser} onClose={() => setIsEditBannerModalOpen(false)} onSave={handleSaveBannerEdit} />}

                {!isChatOpen && (
                    <button
                        onClick={() => setIsChatOpen(true)}
                        className="fixed bottom-5 right-5 w-16 h-16 bg-gradient-to-tr from-primary to-secondary text-white rounded-full shadow-lg flex items-center justify-center text-2xl z-30 transform hover:scale-110 transition-transform animate-fade-in-up"
                    >
                        <Icon icon="fas fa-headset" />
                    </button>
                )}
            </div>
        </div>
    );
};