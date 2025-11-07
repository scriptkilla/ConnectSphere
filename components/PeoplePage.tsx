import React, { useState, useMemo } from 'react';
import type { User } from '../types';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

const triggerHapticFeedback = (pattern: number | number[] = 50) => {
  if (window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(pattern);
  }
};

interface UserCardProps {
    user: User;
    onViewProfile: (user: User) => void;
    isFollowing: boolean;
    onFollowToggle: (userHandle: string) => void;
}

const UserCard: React.FC<UserCardProps> = ({ user, onViewProfile, isFollowing, onFollowToggle }) => {
    const [isHovering, setIsHovering] = useState(false);

    const handleFollow = () => {
        triggerHapticFeedback();
        onFollowToggle(user.handle);
    };

    return (
        <div className="bg-elevated rounded-xl shadow-md p-6 flex flex-col items-center text-center transition transform hover:-translate-y-1 hover:shadow-lg">
            <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-24 h-24 rounded-full object-cover mb-4 border-4 border-secondary shadow-lg cursor-pointer"
                onClick={() => onViewProfile(user)}
            />
            <h3 
                className="font-bold text-lg text-primary cursor-pointer hover:underline"
                onClick={() => onViewProfile(user)}
            >
                {user.name}
            </h3>
            <p className="text-sm text-secondary mb-2">@{user.handle}</p>
            <p className="text-sm text-primary mb-4 flex-grow">{user.title || user.bio?.substring(0, 50) + '...'}</p>
            <button 
                onClick={handleFollow}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
                className={`w-full px-4 py-2 text-sm font-semibold rounded-full transition ${
                    isFollowing 
                        ? isHovering 
                            ? 'bg-danger/10 text-danger border border-danger'
                            : 'bg-secondary text-primary'
                        : 'bg-primary text-white hover:bg-secondary'
                }`}
            >
                <Icon icon={isFollowing ? (isHovering ? 'fa-user-minus' : 'fa-user-check') : 'fa-user-plus'} className="mr-2" />
                {isFollowing ? (isHovering ? 'Unfollow' : 'Following') : 'Follow'}
            </button>
        </div>
    );
};


interface PeoplePageProps {
    users: User[];
    onViewProfile: (user: User) => void;
    currentUser: User;
    onFollowToggle: (userHandle: string) => void;
}

export default function PeoplePage({ users, onViewProfile, currentUser, onFollowToggle }: PeoplePageProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('All');

    const titles = useMemo(() => {
        const uniqueTitles = new Set(users.map(u => u.title).filter((t): t is string => !!t));
        return ['All', ...Array.from(uniqueTitles).sort()];
    }, [users]);

    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            const searchLower = searchQuery.toLowerCase();
            const matchesSearch = 
                user.name.toLowerCase().includes(searchLower) ||
                user.handle.toLowerCase().includes(searchLower) ||
                (user.title && user.title.toLowerCase().includes(searchLower));

            const matchesFilter = activeFilter === 'All' || user.title === activeFilter;

            return matchesSearch && matchesFilter;
        });
    }, [users, searchQuery, activeFilter]);

    return (
        <div className="p-4 md:p-8 text-primary">
            <div className="mb-6">
                <h2 className="text-3xl font-bold">Discover People</h2>
                <p className="text-secondary">Connect with others in the ConnectSphere community.</p>
            </div>
            
            <div className="mb-4 relative">
                <Icon icon="fa-search" className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input 
                    type="text"
                    placeholder="Search for people by name, handle, or title..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full max-w-lg pl-12 pr-4 py-3 rounded-full bg-elevated text-primary border focus:ring-2 focus:ring-primary outline-none transition"
                />
            </div>

            <div className="mb-6 flex flex-wrap gap-2">
                {titles.map(title => (
                    <button
                        key={title}
                        onClick={() => setActiveFilter(title)}
                        className={`px-4 py-2 text-sm font-semibold rounded-full transition ${
                            activeFilter === title
                                ? 'bg-primary text-white'
                                : 'bg-elevated text-primary hover:bg-secondary'
                        }`}
                    >
                        {title}
                    </button>
                ))}
            </div>

            {filteredUsers.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {filteredUsers.map(user => {
                        if (user.handle === currentUser.handle) return null;
                        const isFollowing = currentUser.following.includes(user.handle);
                        return (
                            <UserCard 
                                key={user.handle} 
                                user={user} 
                                onViewProfile={onViewProfile}
                                isFollowing={isFollowing}
                                onFollowToggle={onFollowToggle}
                            />
                        );
                    })}
                </div>
            ) : (
                 <div className="bg-elevated rounded-xl shadow-md p-16 text-center mt-8">
                    <Icon icon="fa-user-slash" className="text-6xl text-muted mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No One Found</h3>
                    <p className="text-secondary">Your search for "{searchQuery}" didn't match any users. Try another search or filter!</p>
                </div>
            )}
        </div>
    );
}