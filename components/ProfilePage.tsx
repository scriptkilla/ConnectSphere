
import React, { useState, useRef, useEffect } from 'react';
import type { Post, ReactionType, User, DocumentAttachment } from '../types';
import PostComponent from './PostComponent';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

// --- HAPTIC FEEDBACK UTILITY ---
const triggerHapticFeedback = (pattern: number | number[] = 50) => {
  if (window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(pattern);
  }
};

const getDocumentIcon = (mimeType: string): string => {
    if (!mimeType) return 'fas fa-file';
    if (mimeType.includes('pdf')) return 'fas fa-file-pdf';
    if (mimeType.includes('word') || mimeType.includes('doc')) return 'fas fa-file-word';
    if (mimeType.includes('excel') || mimeType.includes('sheet')) return 'fas fa-file-excel';
    if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return 'fas fa-file-powerpoint';
    if (mimeType.includes('text')) return 'fas fa-file-alt';
    if (mimeType.includes('image')) return 'fas fa-file-image';
    if (mimeType.includes('audio')) return 'fas fa-file-audio';
    if (mimeType.includes('video')) return 'fas fa-file-video';
    if (mimeType.includes('zip') || mimeType.includes('archive')) return 'fas fa-file-archive';
    return 'fas fa-file';
};

interface ProfilePageProps {
    user: User;
    currentUser: User;
    posts: Post[];
    isCurrentUser: boolean;
    onReaction: (postId: number, reaction: ReactionType) => void;
    onSave: (post: Post) => void;
    onVote: (postId: number, optionIndex: number) => void;
    onEditProfile: () => void;
    onViewProfile: (user: User) => void;
    onOpenFollowModal: (title: 'Followers' | 'Following', userHandles: string[]) => void;
    onAddTopLevelComment: (postId: number, commentText: string) => void;
    onOpenShareModal: (post: Post) => void;
    isLiked: boolean;
    onLikePage: (pageHandle: string) => void;
    onOpenEditModal: (post: Post) => void;
    onOpenEditBannerModal: () => void;
    onFollowToggle: (userHandle: string) => void;
    onLikeComment: (postId: number, commentId: number) => void;
    onAddReply: (postId: number, parentCommentId: number, replyText: string) => void;
    onCreatePost: (postData: { content: string; images?: string[]; document?: DocumentAttachment; video?: { url: string; } }) => void;
}
const ProfilePage: React.FC<ProfilePageProps> = ({ user, currentUser, posts, isCurrentUser, onReaction, onSave, onVote, onEditProfile, onViewProfile, onOpenFollowModal, onAddTopLevelComment, onOpenShareModal, isLiked, onLikePage, onOpenEditModal, onOpenEditBannerModal, onFollowToggle, onLikeComment, onAddReply, onCreatePost }) => {
    const [activeTab, setActiveTab] = useState('posts');
    const [isHoveringFollow, setIsHoveringFollow] = useState(false);
    const [isAddMediaOpen, setIsAddMediaOpen] = useState(false);
    const tabs = [{ id: 'posts', label: 'Posts', icon: 'fas fa-th' }, { id: 'media', label: 'Media', icon: 'fas fa-photo-video' }, { id: 'likes', label: 'Likes', icon: 'fas fa-heart' }];

    const imageInputRef = useRef<HTMLInputElement>(null);
    const videoInputRef = useRef<HTMLInputElement>(null);
    const documentInputRef = useRef<HTMLInputElement>(null);
    const addMediaRef = useRef<HTMLDivElement>(null);

    const isPageAdmin = user.isPageAccount && user.admins?.includes(currentUser.handle);
    const isFollowing = currentUser.following.includes(user.handle);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (addMediaRef.current && !addMediaRef.current.contains(event.target as Node)) {
                setIsAddMediaOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleFollowClick = () => {
        triggerHapticFeedback();
        onFollowToggle(user.handle);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            // FIX: Explicitly type `files` as `File[]` to resolve an issue where elements from `e.target.files` were being inferred as `unknown`, causing a type error inside `URL.createObjectURL`.
            const files: File[] = Array.from(e.target.files);
            const imageUrls = files.map(file => URL.createObjectURL(file));
            onCreatePost({
                content: `Added ${files.length} new photo(s).`,
                images: imageUrls,
            });
            if (e.target) e.target.value = '';
        }
    };

    const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const videoUrl = URL.createObjectURL(file);
            onCreatePost({
                content: `Added a new video: ${file.name}`,
                video: { url: videoUrl },
            });
            if (e.target) e.target.value = '';
        }
    };

    const handleDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            onCreatePost({
                content: `Added a new document: ${file.name}`,
                document: {
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    url: URL.createObjectURL(file),
                },
            });
            if (e.target) e.target.value = '';
        }
    };
    
    const handleUploadClick = (type: 'image' | 'video' | 'document') => () => {
        triggerHapticFeedback();
        if (type === 'image') imageInputRef.current?.click();
        if (type === 'video') videoInputRef.current?.click();
        if (type === 'document') documentInputRef.current?.click();
        setIsAddMediaOpen(false);
    };

    return (
        <div className="text-primary">
            <div className="h-48 md:h-64 bg-gradient-to-r from-primary to-secondary relative group">
                 {user.bannerImage ? <img src={user.bannerImage} alt="Cover" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-light-gray"></div>}
                 {(isCurrentUser || isPageAdmin) && (
                    <button 
                        onClick={onOpenEditBannerModal}
                        className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-2 text-sm font-semibold rounded-lg hover:bg-black/80 transition-opacity opacity-0 group-hover:opacity-100 flex items-center gap-2"
                    >
                        <Icon icon="fa-camera" />
                        Edit Banner
                    </button>
                 )}
            </div>
            <div className="p-4 md:p-8">
                <div className="relative flex flex-col md:flex-row items-center md:items-end -mt-20 md:-mt-24">
                    <img src={user.avatar} alt={user.name} className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-secondary bg-elevated shadow-lg" />
                    <div className="md:ml-6 mt-4 md:mt-0 text-center md:text-left">
                        <h2 className="text-2xl md:text-3xl font-bold">{user.name}</h2>
                        <p className="text-secondary">@{user.handle}</p>
                        {user.isPageAccount && <p className="text-sm text-secondary mt-1">{user.title}</p>}
                    </div>
                    <div className="flex gap-2 mt-4 md:mt-0 md:ml-auto">
                        {isCurrentUser ? (
                            <button onClick={() => { triggerHapticFeedback(); onEditProfile(); }} className="px-4 py-2 bg-secondary text-primary rounded-full font-semibold hover:bg-light-gray transition flex items-center gap-2">
                                <Icon icon="fas fa-edit" /> Edit Profile
                            </button>
                        ) : isPageAdmin ? (
                            <button onClick={onEditProfile} className="px-4 py-2 bg-secondary text-primary rounded-full font-semibold hover:bg-light-gray transition flex items-center gap-2">
                                <Icon icon="fas fa-cog" /> Manage Page
                            </button>
                        ) : user.isPageAccount ? (
                            <button onClick={() => onLikePage(user.handle)} className={`px-4 py-2 rounded-full font-semibold transition flex items-center gap-2 ${isLiked ? 'bg-secondary text-primary' : 'bg-primary text-white hover:bg-secondary'}`}>
                                <Icon icon="fas fa-thumbs-up" /> {isLiked ? 'Liked' : 'Like'}
                            </button>
                        ) : (
                             <button 
                                onClick={handleFollowClick}
                                onMouseEnter={() => setIsHoveringFollow(true)}
                                onMouseLeave={() => setIsHoveringFollow(false)}
                                className={`px-4 py-2 rounded-full font-semibold transition flex items-center gap-2 w-32 justify-center ${
                                    isFollowing
                                        ? isHoveringFollow
                                            ? 'bg-danger/10 text-danger border border-danger'
                                            : 'bg-secondary text-primary'
                                        : 'bg-primary text-white hover:bg-secondary'
                                }`}
                            >
                                <Icon icon={isFollowing ? (isHoveringFollow ? 'fas fa-user-minus' : 'fas fa-user-check') : 'fas fa-user-plus'} />
                                {isFollowing ? (isHoveringFollow ? 'Unfollow' : 'Following') : 'Follow'}
                            </button>
                        )}
                    </div>
                </div>

                <p className="max-w-2xl mt-4 text-center md:text-left">{user.bio}</p>

                <div className="flex justify-center md:justify-start flex-wrap items-center gap-6 mt-4">
                    {user.website && (
                        <a href={user.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-secondary hover:text-primary transition">
                            <Icon icon="fas fa-link" />
                            <span className="font-medium text-sm">{user.website.replace(/^https?:\/\//, '')}</span>
                        </a>
                    )}
                    <div className="flex items-center gap-4 text-secondary">
                        {user.socials?.x && (
                            <a href={user.socials.x} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition" title="X">
                                <Icon icon="fab fa-x-twitter" className="text-xl" />
                            </a>
                        )}
                        {user.socials?.instagram && (
                            <a href={user.socials.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition" title="Instagram">
                                <Icon icon="fab fa-instagram" className="text-xl" />
                            </a>
                        )}
                        {user.socials?.linkedin && (
                            <a href={user.socials.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition" title="LinkedIn">
                                <Icon icon="fab fa-linkedin" className="text-xl" />
                            </a>
                        )}
                    </div>
                </div>

                <div className="flex justify-center md:justify-start gap-6 mt-4 text-center border-t pt-4">
                    <div><span className="font-bold">{user.stats?.posts}</span> <span className="text-secondary">Posts</span></div>
                    {user.isPageAccount ? (
                         <div><span className="font-bold">{user.stats?.followers}</span> <span className="text-secondary">Likes</span></div>
                    ) : (
                        <>
                            <div onClick={() => onOpenFollowModal('Followers', user.followers)} className="cursor-pointer hover:text-primary">
                                <span className="font-bold">{user.stats?.followers}</span> <span className="text-secondary">Followers</span>
                            </div>
                            <div onClick={() => onOpenFollowModal('Following', user.following)} className="cursor-pointer hover:text-primary">
                                <span className="font-bold">{user.stats?.following}</span> <span className="text-secondary">Following</span>
                            </div>
                        </>
                    )}
                </div>

                <div className="mt-8 border-b">
                    <div className="flex justify-center md:justify-start gap-8">
                    {tabs.map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`py-3 px-1 font-semibold flex items-center gap-2 border-b-2 transition ${activeTab === tab.id ? 'text-primary border-primary' : 'text-secondary border-transparent hover:text-primary'}`}>
                            <Icon icon={tab.icon} /> {tab.label}
                        </button>
                    ))}
                    </div>
                </div>

                <div className="mt-6">
                    {activeTab === 'posts' && (
                        <div>
                            {posts.length > 0 ? posts.map(post => <PostComponent key={post.id} post={post} currentUser={currentUser} onReaction={onReaction} onSave={onSave} onVote={onVote} onViewProfile={onViewProfile} onAddTopLevelComment={onAddTopLevelComment} onOpenShareModal={onOpenShareModal} onOpenEditModal={onOpenEditModal} onLikeComment={onLikeComment} onAddReply={onAddReply} />)
                            : <p>No posts yet.</p>}
                        </div>
                    )}
                    {activeTab === 'media' && (
                        (() => {
                            const allMedia = posts.flatMap(p => [
                                ...(p.images || []).map(url => ({ type: 'image', url, id: `${p.id}-img-${url}` })),
                                ...(p.video ? [{ type: 'video' as const, ...p.video, id: `${p.id}-vid` }] : []),
                                ...(p.document ? [{ type: 'document' as const, ...p.document, id: `${p.id}-doc` }] : [])
                            ]);
                            return (
                                <div>
                                    {(isCurrentUser || isPageAdmin) && (
                                        <div className="mb-6 p-4 bg-secondary rounded-xl flex items-center justify-center border">
                                            <input type="file" ref={imageInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" multiple />
                                            <input type="file" ref={videoInputRef} onChange={handleVideoUpload} className="hidden" accept="video/*" />
                                            <input type="file" ref={documentInputRef} onChange={handleDocumentUpload} className="hidden" accept=".pdf,.doc,.docx,.txt,.ppt,.pptx" />
                                            
                                            <div className="relative" ref={addMediaRef}>
                                                <button 
                                                    onClick={() => setIsAddMediaOpen(prev => !prev)} 
                                                    className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-full font-semibold hover:bg-secondary transition shadow-md"
                                                >
                                                    <Icon icon="fa-plus-circle" /> Add Media
                                                </button>
            
                                                {isAddMediaOpen && (
                                                    <div className="absolute top-full mt-2 w-48 bg-elevated rounded-lg shadow-xl border z-20 animate-fade-in-up origin-top-left sm:origin-top">
                                                        <ul>
                                                            <li>
                                                                <button onClick={handleUploadClick('image')} className="w-full text-left flex items-center gap-3 px-4 py-2 hover:bg-secondary transition-colors rounded-t-lg">
                                                                    <Icon icon="fa-image" /> Photo(s)
                                                                </button>
                                                            </li>
                                                            <li>
                                                                <button onClick={handleUploadClick('video')} className="w-full text-left flex items-center gap-3 px-4 py-2 hover:bg-secondary transition-colors">
                                                                    <Icon icon="fa-video" /> Video
                                                                </button>
                                                            </li>
                                                            <li>
                                                                <button onClick={handleUploadClick('document')} className="w-full text-left flex items-center gap-3 px-4 py-2 hover:bg-secondary transition-colors rounded-b-lg">
                                                                    <Icon icon="fa-file-alt" /> Document
                                                                </button>
                                                            </li>
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {allMedia.length > 0 ? (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                                            {allMedia.map((media) => (
                                                <div key={media.id} className="aspect-square bg-secondary rounded-lg overflow-hidden cursor-pointer group">
                                                    {media.type === 'image' && (
                                                        <img src={media.url} alt="Media" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
                                                    )}
                                                    {media.type === 'video' && (
                                                        <div className="w-full h-full relative">
                                                            <video src={media.url} className="w-full h-full object-cover" />
                                                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <Icon icon="fa-play" className="text-white text-4xl" />
                                                            </div>
                                                        </div>
                                                    )}
                                                    {media.type === 'document' && (
                                                        <a href={media.url} download={media.name} className="w-full h-full flex flex-col items-center justify-center p-2 text-center hover:bg-light-gray transition">
                                                            <Icon icon={getDocumentIcon(media.type)} className="text-4xl text-primary mb-2" />
                                                            <p className="text-xs font-semibold text-primary break-words">{media.name}</p>
                                                        </a>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="bg-elevated rounded-xl shadow-md p-16 text-center">
                                            <Icon icon="fas fa-photo-video" className="text-6xl text-muted mb-4" />
                                            <h3 className="text-xl font-semibold mb-2">No Media Yet</h3>
                                            <p className="text-secondary">This user hasn't posted any photos or videos.</p>
                                        </div>
                                    )}
                                </div>
                            );
                        })()
                    )}
                    {activeTab === 'likes' && (
                       <div className="bg-elevated rounded-xl shadow-md p-16 text-center">
                           <Icon icon="fas fa-wrench" className="text-6xl text-muted mb-4" />
                           <h3 className="text-xl font-semibold mb-2">Coming Soon!</h3>
                           <p className="text-secondary">This section is under construction.</p>
                       </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
