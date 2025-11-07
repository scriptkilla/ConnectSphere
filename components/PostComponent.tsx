

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { Post, User, ReactionType, Comment, DocumentAttachment } from '../types';

// --- HAPTIC FEEDBACK UTILITY ---
const triggerHapticFeedback = (pattern: number | number[] = 50) => {
  if (window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(pattern);
  }
};

// --- HELPER & UI COMPONENTS ---

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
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

// --- HELPER HOOK ---
// Detects when an element is visible in the viewport to trigger animations.
const useIntersectionObserver = (options: IntersectionObserverInit & { triggerOnce?: boolean }) => {
    const [ref, setRef] = useState<HTMLDivElement | null>(null);
    const [isVisible, setIsVisible] = useState(false);

    // Memoize options to prevent re-running the effect unnecessarily
    const memoizedOptions = useMemo(() => options, [options.root, options.rootMargin, options.threshold, options.triggerOnce]);

    useEffect(() => {
        const node = ref; // Capture the ref value
        if (!node) return;

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setIsVisible(true);
                if (memoizedOptions.triggerOnce) {
                    observer.unobserve(node);
                }
            }
        }, memoizedOptions);

        observer.observe(node);

        return () => observer.unobserve(node);
    }, [ref, memoizedOptions]);

    return [setRef, isVisible] as const;
};

// --- AUDIO PLAYER COMPONENT ---
const AudioPlayer: React.FC<{ url: string, duration: number }> = ({ url, duration }) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);

    const togglePlayPause = () => {
        if (!audioRef.current) return;
        const isPaused = audioRef.current.paused;
        if (isPaused) {
            audioRef.current.play();
        } else {
            audioRef.current.pause();
        }
        setIsPlaying(!isPaused);
    };

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const updateProgress = () => {
            setProgress((audio.currentTime / audio.duration) * 100);
            setCurrentTime(audio.currentTime);
        };
        const onEnded = () => {
            setIsPlaying(false);
            setProgress(0);
            setCurrentTime(0);
        };

        audio.addEventListener('timeupdate', updateProgress);
        audio.addEventListener('ended', onEnded);

        return () => {
            audio.removeEventListener('timeupdate', updateProgress);
            audio.removeEventListener('ended', onEnded);
        };
    }, []);

    return (
        <div className="bg-secondary p-4 rounded-lg flex items-center gap-4 border">
            <audio ref={audioRef} src={url} preload="metadata" />
            <button onClick={togglePlayPause} className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 text-xl hover:bg-secondary transition">
                <Icon icon={isPlaying ? 'fa-pause' : 'fa-play'} />
            </button>
            <div className="w-full">
                <div className="h-1.5 bg-light-gray rounded-full">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
                <div className="flex justify-between text-xs text-secondary mt-1">
                    <span>{formatDuration(currentTime)}</span>
                    <span>{formatDuration(duration)}</span>
                </div>
            </div>
        </div>
    );
};


// --- COMMENT COMPONENTS ---

interface CommentComponentProps {
    comment: Comment;
    currentUser: User;
    onLikeComment: (commentId: number) => void;
    onAddReply: (parentCommentId: number, replyText: string) => void;
    onViewProfile: (user: User) => void;
}
const CommentComponent: React.FC<CommentComponentProps> = ({ comment, currentUser, onLikeComment, onAddReply, onViewProfile }) => {
    const [isReplying, setIsReplying] = useState(false);
    const [replyText, setReplyText] = useState('');

    const handleReplySubmit = () => {
        if (replyText.trim()) {
            triggerHapticFeedback();
            onAddReply(comment.id, replyText);
            setReplyText('');
            setIsReplying(false);
        }
    };

    return (
        <div className="flex items-start gap-3">
            <img src={comment.user.avatar} alt={comment.user.name} className="w-9 h-9 rounded-full cursor-pointer" onClick={() => onViewProfile(comment.user)} />
            <div className="flex-1">
                <div className="bg-secondary p-3 rounded-xl rounded-tl-sm">
                    <strong className="text-sm font-semibold text-primary cursor-pointer hover:underline" onClick={() => onViewProfile(comment.user)}>{comment.user.name}</strong>
                    <p className="text-sm text-primary">{comment.content}</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-secondary mt-1 px-1">
                    <span>{comment.timestamp}</span>
                    <button onClick={() => { triggerHapticFeedback(); onLikeComment(comment.id); }} className={`font-semibold hover:underline ${comment.userLiked ? 'text-primary' : ''}`}>Like</button>
                    <button onClick={() => { triggerHapticFeedback(); setIsReplying(prev => !prev); }} className="font-semibold hover:underline">Reply</button>
                    {comment.likes > 0 && (
                        <span className="flex items-center gap-1.5 text-primary">
                            <Icon icon="fa-thumbs-up" />
                            {comment.likes}
                        </span>
                    )}
                </div>

                {isReplying && (
                    <div className="flex items-center gap-3 mt-3">
                        <img src={currentUser.avatar} alt="Your avatar" className="w-8 h-8 rounded-full" />
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                onKeyPress={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleReplySubmit(); } }}
                                placeholder={`Replying to ${comment.user.name}...`}
                                className="w-full pl-3 pr-10 py-1.5 bg-light-gray rounded-full outline-none focus:ring-2 focus:ring-primary transition text-sm"
                                autoFocus
                            />
                            <button onClick={handleReplySubmit} className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center hover:bg-secondary transition">
                                <Icon icon="fa-paper-plane" className="text-xs" />
                            </button>
                        </div>
                    </div>
                )}

                {comment.replies && comment.replies.length > 0 && (
                    <div className="mt-3 space-y-3 pl-5 border-l-2">
                        {comment.replies.map(reply => (
                            <CommentComponent
                                key={reply.id}
                                comment={reply}
                                currentUser={currentUser}
                                onLikeComment={onLikeComment}
                                onAddReply={onAddReply}
                                onViewProfile={onViewProfile}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

interface CommentSectionProps {
    comments: Comment[];
    currentUser: User;
    onAddComment: (commentText: string) => void;
    onViewProfile: (user: User) => void;
    onLikeComment: (commentId: number) => void;
    onAddReply: (parentCommentId: number, replyText: string) => void;
}
const CommentSection: React.FC<CommentSectionProps> = ({ comments, currentUser, onAddComment, onViewProfile, onLikeComment, onAddReply }) => {
    const [newComment, setNewComment] = useState('');
    const commentsEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Smooth scroll for new top-level comments
        if (comments.length > 0) {
            const lastComment = comments[comments.length - 1];
            if (lastComment.timestamp === 'Just now') {
                 commentsEndRef.current?.scrollIntoView({ behavior: "smooth" });
            }
        }
    }, [comments]);

    const handleSubmit = () => {
        if (newComment.trim()) {
            triggerHapticFeedback();
            onAddComment(newComment);
            setNewComment('');
        }
    };

    return (
        <div className="pt-4 mt-4 border-t animate-fade-in-up">
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {comments.map(comment => (
                    <CommentComponent
                        key={comment.id}
                        comment={comment}
                        currentUser={currentUser}
                        onLikeComment={onLikeComment}
                        onAddReply={onAddReply}
                        onViewProfile={onViewProfile}
                    />
                ))}
                <div ref={commentsEndRef} />
            </div>
            <div className="flex items-center gap-3 mt-4">
                <img src={currentUser.avatar} alt="Your avatar" className="w-9 h-9 rounded-full"/>
                <div className="flex-1 relative">
                    <input
                        type="text"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        onKeyPress={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSubmit(); } }}
                        placeholder="Write a comment..."
                        className="w-full pl-4 pr-12 py-2 bg-secondary rounded-full outline-none focus:ring-2 focus:ring-primary transition text-primary"
                    />
                    <button onClick={handleSubmit} className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center hover:bg-secondary disabled:opacity-50 transition">
                        <Icon icon="fa-paper-plane" />
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- POST COMPONENT ---
interface PostComponentProps {
    post: Post;
    currentUser: User;
    onReaction: (postId: number, reaction: ReactionType) => void;
    onSave: (post: Post) => void;
    onVote: (postId: number, optionIndex: number) => void;
    onViewProfile: (user: User) => void;
    onAddTopLevelComment: (postId: number, commentText: string) => void;
    onOpenShareModal: (post: Post) => void;
    onOpenEditModal: (post: Post) => void;
    onLikeComment: (postId: number, commentId: number) => void;
    onAddReply: (postId: number, parentCommentId: number, replyText: string) => void;
}
const PostComponent: React.FC<PostComponentProps> = ({ post, currentUser, onReaction, onSave, onVote, onViewProfile, onAddTopLevelComment, onOpenShareModal, onOpenEditModal, onLikeComment, onAddReply }) => {
    const [pickerVisible, setPickerVisible] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isCommentsVisible, setIsCommentsVisible] = useState(false);
    const [postRef, isVisible] = useIntersectionObserver({ threshold: 0.1, triggerOnce: true });
    const [isOptionsOpen, setIsOptionsOpen] = useState(false);
    const optionsRef = useRef<HTMLDivElement>(null);

    const isAuthor = currentUser.handle === post.user.handle;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (optionsRef.current && !optionsRef.current.contains(event.target as Node)) {
                setIsOptionsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const reactionTypes: { type: ReactionType; icon: string; color: string; label: string; }[] = [
        { type: 'like', icon: '👍', color: 'text-primary', label: 'Like' },
        { type: 'love', icon: '❤️', color: 'text-red-500', label: 'Love' },
        { type: 'laugh', icon: '😂', color: 'text-yellow-500', label: 'Haha' },
        { type: 'wow', icon: '😮', color: 'text-yellow-400', label: 'Wow' },
        { type: 'sad', icon: '😢', color: 'text-blue-500', label: 'Sad' },
        { type: 'angry', icon: '😠', color: 'text-red-600', label: 'Angry' },
    ];

    const handleReactionClick = (reaction: ReactionType) => {
        onReaction(post.id, reaction);
        setPickerVisible(false);
    };

    const handleMainButtonClick = () => {
        triggerHapticFeedback();
        if (post.userReaction) {
            onReaction(post.id, post.userReaction);
        } else {
            onReaction(post.id, 'like');
        }
    };
    
    const handleAddComment = (commentText: string) => {
        onAddTopLevelComment(post.id, commentText);
    };
    
    const handleLikeCommentCallback = (commentId: number) => {
        onLikeComment(post.id, commentId);
    };

    const handleAddReplyCallback = (parentCommentId: number, replyText: string) => {
        onAddReply(post.id, parentCommentId, replyText);
    };

    const handlePrevImage = () => {
        setCurrentImageIndex(prev => (prev === 0 ? post.images!.length - 1 : prev - 1));
    };

    const handleNextImage = () => {
        setCurrentImageIndex(prev => (prev === post.images!.length - 1 ? 0 : prev + 1));
    };

    const currentReactionInfo = reactionTypes.find(r => r.type === post.userReaction);
    const totalReactions = (Object.values(post.reactions) as number[]).reduce((sum, count) => sum + count, 0);

    const topReactions = (Object.entries(post.reactions) as [string, number][])
        .filter(([, count]) => count > 0)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([type]) => reactionTypes.find(r => r.type === type as ReactionType));

    const otherActions = [
        { key: 'share', icon: 'fas fa-share', label: 'Share', onClick: () => { triggerHapticFeedback(); onOpenShareModal(post); }, active: false },
        { key: 'save', icon: post.bookmarked ? 'fas fa-bookmark' : 'far fa-bookmark', label: 'Save', onClick: () => onSave(post), active: !!post.bookmarked }
    ];

    return (
        <div 
            ref={postRef}
            className={`bg-elevated rounded-xl shadow-md p-4 sm:p-6 mb-6 ${isVisible ? 'animate-post-enter' : 'opacity-0'}`}
        >
            <div className="flex items-center mb-4">
                <img src={post.user.avatar} alt={post.user.name} className="w-12 h-12 rounded-full mr-4 cursor-pointer" onClick={() => onViewProfile(post.user)} />
                <div className="flex-grow">
                    <h4 className="font-bold text-primary cursor-pointer hover:underline" onClick={() => onViewProfile(post.user)}>{post.user.name}</h4>
                    <p className="text-xs text-secondary">{post.timestamp} &middot; <Icon icon="fas fa-globe-americas" /> {post.scope}</p>
                </div>
                 {isAuthor && (
                    <div className="ml-auto relative" ref={optionsRef}>
                        <button onClick={() => setIsOptionsOpen(prev => !prev)} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center text-secondary">
                            <Icon icon="fas fa-ellipsis-h" />
                        </button>
                        {isOptionsOpen && (
                            <div className="absolute top-full right-0 mt-2 w-48 bg-elevated rounded-lg shadow-xl border z-20 animate-fade-in-up">
                                <ul>
                                    <li>
                                        <button onClick={() => { onOpenEditModal(post); setIsOptionsOpen(false); }} className="w-full text-left flex items-center gap-3 px-4 py-2 hover:bg-secondary transition-colors rounded-t-lg">
                                            <Icon icon="fas fa-pencil-alt" /> Edit Post
                                        </button>
                                    </li>
                                    <li>
                                        <button onClick={() => { alert('Delete feature coming soon!'); setIsOptionsOpen(false); }} className="w-full text-left flex items-center gap-3 px-4 py-2 text-danger hover:bg-secondary transition-colors rounded-b-lg">
                                            <Icon icon="fas fa-trash-alt" /> Delete Post
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>
            <p className="mb-4 text-primary whitespace-pre-wrap">{post.content}</p>
            {post.video && (
                <div className="my-4">
                    <video src={post.video.url} controls className="rounded-lg w-full max-h-[600px] object-contain bg-black/10" />
                </div>
            )}
            {post.audio && (
                <div className="my-4">
                    <AudioPlayer url={post.audio.url} duration={post.audio.duration} />
                </div>
            )}
            {post.images && post.images.length > 0 && (
                <div className="relative mb-4 group">
                    <img src={post.images[currentImageIndex]} alt="Post content" className="rounded-lg w-full max-h-[600px] object-contain bg-black/10" />
                    {post.images.length > 1 && (
                        <>
                            <div className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full z-10">
                                {currentImageIndex + 1} / {post.images.length}
                            </div>
                            <button onClick={handlePrevImage} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-opacity opacity-0 group-hover:opacity-100 z-10">
                                <Icon icon="fas fa-chevron-left" />
                            </button>
                            <button onClick={handleNextImage} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-opacity opacity-0 group-hover:opacity-100 z-10">
                                <Icon icon="fas fa-chevron-right" />
                            </button>
                        </>
                    )}
                </div>
            )}
            {post.document && (
                <div className="my-4 p-4 border rounded-lg flex items-center gap-4 bg-secondary">
                    <Icon icon={getDocumentIcon(post.document.type)} className="text-4xl text-primary flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                        <p className="font-semibold text-primary truncate">{post.document.name}</p>
                        <p className="text-sm text-secondary">{(post.document.size / 1024).toFixed(2)} KB &middot; {post.document.type}</p>
                    </div>
                    <a href={post.document.url} download={post.document.name} className="px-4 py-2 bg-primary text-white rounded-full font-semibold hover:bg-secondary transition text-sm flex items-center gap-2">
                        <Icon icon="fas fa-download" />
                        <span>Download</span>
                    </a>
                </div>
            )}
            {post.poll && (
                <div className="my-4">
                    <h5 className="font-semibold mb-3 text-primary">{post.poll.question}</h5>
                    <div className="space-y-2">
                        {post.poll.options.map((option, index) => {
                            const hasVoted = post.poll?.userVote !== undefined;
                            const percentage = post.poll!.totalVotes > 0 ? (option.votes / post.poll!.totalVotes) * 100 : 0;
                            const isUserChoice = post.poll?.userVote === index;

                            return (
                                <div key={index} onClick={() => !hasVoted && onVote(post.id, index)} className={!hasVoted ? "cursor-pointer" : ""}>
                                    {!hasVoted ? (
                                        <div className="w-full text-left p-3 rounded-lg border-2 border-secondary hover:border-primary hover:bg-primary/10 transition">
                                            {option.text}
                                        </div>
                                    ) : (
                                        <div className={`relative p-3 rounded-lg border-2 ${isUserChoice ? 'border-primary' : 'border-secondary'}`}>
                                            <div className="absolute top-0 left-0 h-full bg-primary/20 rounded-md" style={{ width: `${percentage}%` }}></div>
                                            <div className="relative flex justify-between items-center z-10">
                                                <div className="flex items-center font-medium">
                                                    <span>{option.text}</span>
                                                    {isUserChoice && <Icon icon="fas fa-check-circle" className="ml-2 text-primary" />}
                                                </div>
                                                <span className="font-semibold text-sm">{percentage.toFixed(0)}%</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <p className="text-xs text-secondary mt-2">{post.poll.totalVotes} votes</p>
                </div>
            )}
            <div className="flex justify-between text-secondary text-sm py-2 border-y">
                <div className="flex items-center">
                    {topReactions.length > 0 && (
                        <>
                            <div className="flex items-center">
                                {topReactions.map((r, index) => r && (
                                    <div key={r.type} className={`w-6 h-6 rounded-full flex items-center justify-center bg-elevated ${index > 0 ? '-ml-2' : ''} border-2 border-elevated`}>
                                       <span className="text-sm">{r.icon}</span>
                                    </div>
                                ))}
                            </div>
                            <span className="ml-2 text-sm">{totalReactions}</span>
                        </>
                    )}
                </div>
                <span>{post.comments.length} comments &middot; {post.shares} shares</span>
            </div>
            <div className="flex justify-around pt-2">
                <div 
                    className="relative flex-1"
                    onMouseEnter={() => setPickerVisible(true)}
                    onMouseLeave={() => setPickerVisible(false)}
                >
                    {pickerVisible && (
                        <div className="absolute bottom-full mb-2 flex gap-1 bg-elevated p-2 rounded-full shadow-lg border animate-fade-in-up" style={{left: '50%', transform: 'translateX(-50%)', zIndex: 10}}>
                            {reactionTypes.map(reaction => (
                                <button
                                    key={reaction.type}
                                    onClick={() => handleReactionClick(reaction.type)}
                                    className={`w-12 h-12 flex items-center justify-center rounded-full text-3xl transform hover:scale-125 transition-transform duration-150`}
                                    title={reaction.label}
                                >
                                    <span>{reaction.icon}</span>
                                </button>
                            ))}
                        </div>
                    )}
                    <button onClick={handleMainButtonClick} className={`w-full flex items-center justify-center gap-2 p-2 rounded-lg hover:bg-secondary transition`}>
                        {currentReactionInfo ? (
                            <span className="text-2xl">{currentReactionInfo.icon}</span>
                        ) : (
                            <Icon icon="far fa-thumbs-up" className="text-xl" />
                        )}
                        <span className={`font-medium ${currentReactionInfo ? currentReactionInfo.color : 'text-secondary'}`}>
                            {currentReactionInfo ? currentReactionInfo.label : 'Like'}
                        </span>
                    </button>
                </div>
                <button onClick={() => { triggerHapticFeedback(); setIsCommentsVisible(v => !v); }} className="flex-1 flex items-center justify-center gap-2 p-2 rounded-lg text-secondary hover:bg-secondary transition">
                    <Icon icon="far fa-comment" />
                    <span className="font-medium">Comment</span>
                </button>
                {otherActions.map(action => (
                    <button key={action.key} onClick={action.onClick} className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-lg ${action.active ? 'text-primary' : 'text-secondary'} hover:bg-secondary transition`}>
                        <Icon icon={action.icon} />
                        <span className="font-medium">{action.label}</span>
                    </button>
                ))}
            </div>
             {isCommentsVisible && (
                <CommentSection
                    comments={post.comments}
                    currentUser={currentUser}
                    onAddComment={handleAddComment}
                    onViewProfile={onViewProfile}
                    onLikeComment={handleLikeCommentCallback}
                    onAddReply={handleAddReplyCallback}
                />
            )}
        </div>
    );
};

export default PostComponent;