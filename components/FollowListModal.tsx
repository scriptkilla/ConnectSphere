import React from 'react';
import type { User } from '../types';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

interface FollowListModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: 'Followers' | 'Following';
    users: User[];
    currentUser: User;
    onFollowToggle: (userHandle: string) => void;
    onViewProfile: (user: User) => void;
}

export default function FollowListModal({ isOpen, onClose, title, users, currentUser, onFollowToggle, onViewProfile }: FollowListModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose} aria-modal="true" role="dialog">
            <div 
                className="bg-elevated rounded-xl shadow-2xl w-full max-w-md h-[70vh] flex flex-col animate-fade-in-up" 
                onClick={e => e.stopPropagation()}
            >
                <div className="p-4 border-b flex justify-between items-center flex-shrink-0">
                    <h2 className="text-xl font-bold text-primary">{title}</h2>
                    <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center" aria-label="Close">
                        <Icon icon="fa-times"/>
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {users.length > 0 ? (
                        users.map(user => {
                            const isFollowing = currentUser.following.includes(user.handle);
                            return (
                                <div key={user.handle} className="flex items-center p-4 border-b last:border-b-0">
                                    <img 
                                        src={user.avatar} 
                                        alt={user.name} 
                                        className="w-12 h-12 rounded-full mr-4 cursor-pointer"
                                        onClick={() => onViewProfile(user)}
                                    />
                                    <div className="flex-1 min-w-0">
                                        <h4 
                                            className="font-bold truncate text-primary cursor-pointer hover:underline"
                                            onClick={() => onViewProfile(user)}
                                        >
                                            {user.name}
                                        </h4>
                                        <p className="text-sm text-secondary truncate">@{user.handle}</p>
                                    </div>
                                    {user.handle !== currentUser.handle && (
                                        <button 
                                            onClick={() => onFollowToggle(user.handle)}
                                            className={`px-4 py-2 text-sm font-semibold rounded-full transition flex-shrink-0 ${
                                                isFollowing 
                                                ? 'bg-secondary text-primary hover:bg-light-gray' 
                                                : 'bg-primary text-white hover:bg-secondary'
                                            }`}
                                        >
                                            {isFollowing ? 'Following' : 'Follow'}
                                        </button>
                                    )}
                                </div>
                            );
                        })
                    ) : (
                        <div className="p-8 text-center text-secondary">
                            <p>No users to display.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}