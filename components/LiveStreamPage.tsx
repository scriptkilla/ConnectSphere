import React, { useState, useEffect, useRef } from 'react';
import type { LiveStream, StreamComment, User } from '../types';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

interface LiveStreamPageProps {
    stream: LiveStream;
    isStreamer: boolean;
    onEndStream: (id: number) => void;
    onAddComment: (id: number, text: string) => void;
    onUpdateTitle: (id: number, title: string) => void;
    onViewProfile: (user: User) => void;
    onStartStream: () => void;
}

// FIX: Changed component to be a const of type React.FC to correctly handle props like 'key'.
const LiveStreamPage: React.FC<LiveStreamPageProps> = ({ stream, isStreamer, onEndStream, onAddComment, onUpdateTitle, onViewProfile, onStartStream }) => {
    const [streamState, setStreamState] = useState<'setup' | 'live' | 'ended'>(isStreamer ? 'setup' : 'live');
    const [newComment, setNewComment] = useState('');
    const [streamTitle, setStreamTitle] = useState(stream.title || '');
    const videoRef = useRef<HTMLVideoElement>(null);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isStreamer && videoRef.current) {
            navigator.mediaDevices.getUserMedia({ video: true, audio: true })
                .then(stream => {
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                    }
                })
                .catch(err => {
                    console.error("Error accessing camera:", err);
                    alert("Could not access your camera. Please check permissions and try again.");
                });
        }
    }, [isStreamer]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [stream.comments]);

    const handleStartStream = () => {
        if (!streamTitle.trim()) {
            alert("Please enter a title for your stream.");
            return;
        }
        onUpdateTitle(stream.id, streamTitle);
        setStreamState('live');
    };

    const handleEndStream = () => {
        if (videoRef.current?.srcObject) {
            const mediaStream = videoRef.current.srcObject as MediaStream;
            mediaStream.getTracks().forEach(track => track.stop());
        }
        onEndStream(stream.id);
    };

    const handleSendComment = () => {
        if (!newComment.trim()) return;
        onAddComment(stream.id, newComment);
        setNewComment('');
    };

    const viewersFormatted = new Intl.NumberFormat('en-US', {
        notation: "compact",
        maximumFractionDigits: 1
    }).format(stream.viewers);

    if (streamState === 'setup' && isStreamer) {
        return (
            <div className="w-full h-screen bg-black flex flex-col items-center justify-center p-4">
                <h2 className="text-3xl font-bold text-white mb-4">Setup Your Stream</h2>
                <div className="w-full max-w-2xl bg-gray-900 rounded-lg shadow-xl overflow-hidden">
                    <video ref={videoRef} autoPlay muted className="w-full h-auto aspect-video object-cover"></video>
                </div>
                <div className="mt-6 w-full max-w-lg">
                     <input 
                        type="text"
                        value={streamTitle}
                        onChange={(e) => setStreamTitle(e.target.value)}
                        placeholder="Enter a catchy title for your stream..."
                        className="w-full p-3 mb-4 rounded-lg bg-gray-800 text-white border-gray-700 focus:ring-2 focus:ring-primary outline-none"
                    />
                    <button onClick={handleStartStream} className="w-full px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:opacity-90 transition flex items-center justify-center gap-2">
                        <Icon icon="fa-broadcast-tower" /> Go Live
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full h-screen bg-black flex flex-col lg:flex-row text-white">
            {/* Main Content: Video Player */}
            <div className="flex-1 flex flex-col bg-gray-900">
                <div className="relative flex-grow w-full aspect-video self-center">
                    {isStreamer ? (
                        <video ref={videoRef} autoPlay muted className="w-full h-full object-cover"></video>
                    ) : (
                        <video src={stream.videoUrl} autoPlay controls loop className="w-full h-full object-cover"></video>
                    )}
                    <div className="absolute top-4 left-4 flex items-center gap-4">
                        <div className="bg-danger px-3 py-1 text-sm font-bold rounded-md uppercase tracking-wider">LIVE</div>
                        <div className="bg-black/50 px-3 py-1 text-sm rounded-md flex items-center gap-2">
                            <Icon icon="fa-eye" /> <span>{viewersFormatted}</span>
                        </div>
                    </div>
                </div>
                <div className="p-4 bg-elevated border-t border-border-color">
                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-primary">{stream.title}</h2>
                            <div className="flex items-center gap-3 mt-2">
                                <img src={stream.streamer.avatar} alt={stream.streamer.name} className="w-10 h-10 rounded-full cursor-pointer" onClick={() => onViewProfile(stream.streamer)}/>
                                <div>
                                    <p className="font-semibold cursor-pointer hover:underline" onClick={() => onViewProfile(stream.streamer)}>{stream.streamer.name}</p>
                                    <p className="text-sm text-secondary">@{stream.streamer.handle}</p>
                                </div>
                            </div>
                        </div>
                        {isStreamer ? (
                             <button onClick={handleEndStream} className="px-4 py-2 bg-danger text-white font-semibold rounded-lg hover:opacity-90 transition flex items-center gap-2">
                                <Icon icon="fa-stop-circle" /> End Stream
                            </button>
                        ) : (
                            <button onClick={onStartStream} className="px-4 py-2 bg-danger text-white font-semibold rounded-lg hover:opacity-90 transition flex items-center gap-2">
                                <Icon icon="fa-video" /> Go Live
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Sidebar: Live Chat */}
            <div className="w-full lg:w-96 bg-elevated flex flex-col border-l border-border-color h-1/2 lg:h-full">
                <h3 className="p-4 text-lg font-bold border-b border-border-color">Live Chat</h3>
                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                    {stream.comments.map(comment => (
                        <div key={comment.id} className="flex items-start gap-3">
                            <img src={comment.user.avatar} alt={comment.user.name} className="w-8 h-8 rounded-full" />
                            <div className="flex-1">
                                <p className="text-sm">
                                    <span className="font-semibold text-secondary mr-2">{comment.user.name}</span>
                                    {comment.isFlagged && isStreamer && <Icon icon="fa-flag" className="text-warning text-xs" title="This comment was flagged by AI." />}
                                </p>
                                <p className={`text-primary ${comment.isFlagged && isStreamer ? 'opacity-60 italic' : ''}`}>{comment.text}</p>
                            </div>
                        </div>
                    ))}
                    <div ref={chatEndRef} />
                </div>
                {!isStreamer && (
                    <div className="p-4 border-t border-border-color flex items-center gap-2">
                         <input 
                            type="text"
                            value={newComment}
                            onChange={e => setNewComment(e.target.value)}
                            onKeyPress={e => e.key === 'Enter' && handleSendComment()}
                            placeholder="Say something..."
                            className="flex-1 p-2 rounded-full bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none"
                        />
                        <button onClick={handleSendComment} className="w-9 h-9 bg-primary text-white rounded-full flex items-center justify-center hover:bg-secondary transition flex-shrink-0">
                            <Icon icon="fa-paper-plane" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LiveStreamPage;