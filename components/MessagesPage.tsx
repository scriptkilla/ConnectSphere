import React, { useState, useRef, useEffect } from 'react';
import type { Page, User } from '../types';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

// --- HAPTIC FEEDBACK UTILITY ---
const triggerHapticFeedback = (pattern: number | number[] = 50) => {
  if (window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(pattern);
  }
};

type Message = {
    sender: string;
    text?: string;
    time: string;
    audio?: {
        url: string;
        duration: string;
    };
};

const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const AudioPlayer: React.FC<{ url: string, duration: string }> = ({ url, duration }) => {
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
            <button onClick={togglePlay} className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center flex-shrink-0">
                <Icon icon={isPlaying ? 'fa-pause' : 'fa-play'} />
            </button>
            <div className="w-full h-1.5 bg-white/20 rounded-full">
                 <div className="h-full bg-white rounded-full" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="text-xs text-blue-200 ml-2">{duration}</span>
        </div>
    )
}


interface MessagesPageProps {
    onNavigate: (page: Page) => void;
    onViewProfile: (user: User) => void;
}

export default function MessagesPage({ onNavigate, onViewProfile }: MessagesPageProps) {
    const initialConversations = [
        { id: 1, name: 'Sarah Johnson', avatar: 'https://randomuser.me/api/portraits/women/44.jpg', handle: 'sarah_j', lastMessage: 'Looking forward to the hike this weekend!', time: '10:24 AM', unread: 2, online: true },
        { id: 2, name: 'Michael Chen', avatar: 'https://randomuser.me/api/portraits/men/22.jpg', handle: 'michaelc', lastMessage: 'Thanks for the feedback on the app!', time: 'Yesterday', unread: 0, online: false },
        { id: 3, name: 'Emma Rodriguez', avatar: 'https://randomuser.me/api/portraits/women/68.jpg', handle: 'emma_r', lastMessage: 'I\'ll send you that recipe later today', time: 'Yesterday', unread: 0, online: true },
        { id: 4, name: 'Alex Morgan', avatar: 'https://randomuser.me/api/portraits/men/41.jpg', handle: 'alex_morgan', lastMessage: 'Are we still meeting on Friday?', time: '2 days ago', unread: 0, online: false },
        { id: 5, name: 'Jessica Kim', avatar: 'https://randomuser.me/api/portraits/women/65.jpg', handle: 'jessicak', lastMessage: 'The photos from the trip are amazing!', time: '3 days ago', unread: 0, online: true },
    ];
    
    const initialMessages: Record<number, Message[]> = {
        1: [
            { sender: 'other', text: 'Hey! How\'s your week going?', time: '10:15 AM' },
            { sender: 'me', text: 'Pretty good! Just finished a big project at work. How about you?', time: '10:17 AM' },
            { sender: 'other', text: 'That\'s great to hear! I\'m doing well too. Looking forward to the hike this weekend!', time: '10:20 AM' },
            { sender: 'me', audio: { url: '/placeholder.mp3', duration: '0:12' }, time: '10:21 AM' },
            { sender: 'me', text: 'Me too! The weather forecast looks perfect. Should we meet at the trailhead at 8 AM?', time: '10:22 AM' },
            { sender: 'other', text: '8 AM sounds perfect! I\'ll bring some snacks for us. Do you need me to pick up anything else?', time: '10:24 AM' },
        ],
        2: [{ sender: 'other', text: 'Thanks for the feedback on the app!', time: 'Yesterday' }],
        3: [{ sender: 'other', text: 'I\'ll send you that recipe later today', time: 'Yesterday' }],
        4: [{ sender: 'me', text: 'Are we still meeting on Friday?', time: '2 days ago' }],
        5: [{ sender: 'other', text: 'The photos from the trip are amazing!', time: '3 days ago' }],
    };

    const [conversations, setConversations] = useState(initialConversations);
    const [messages, setMessages] = useState(initialMessages);
    const [activeConversationId, setActiveConversationId] = useState(1);
    const [newMessage, setNewMessage] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isAudioCallActive, setIsAudioCallActive] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    
    // Voice Note State
    const [isRecording, setIsRecording] = useState(false);
    const [recordingDuration, setRecordingDuration] = useState(0);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordingIntervalRef = useRef<number | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);


    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, activeConversationId]);

    const handleSendTextMessage = () => {
        if (!newMessage.trim()) return;

        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const msg: Message = { sender: 'me', text: newMessage, time };

        setMessages(prev => ({...prev, [activeConversationId]: [...(prev[activeConversationId] || []), msg]}));
        setNewMessage('');
    };

    const handleSendVoiceNote = (audioBlob: Blob, duration: number) => {
        const audioUrl = URL.createObjectURL(audioBlob);
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const msg: Message = { sender: 'me', audio: { url: audioUrl, duration: formatDuration(duration) }, time };
        
        setMessages(prev => ({...prev, [activeConversationId]: [...(prev[activeConversationId] || []), msg]}));
    };

    const startRecording = async () => {
        triggerHapticFeedback();
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = event => {
                audioChunksRef.current.push(event.data);
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                handleSendVoiceNote(audioBlob, recordingDuration);
                stream.getTracks().forEach(track => track.stop()); // Release microphone
            };
            
            mediaRecorder.start();
            setIsRecording(true);
            setRecordingDuration(0);
            recordingIntervalRef.current = window.setInterval(() => {
                setRecordingDuration(prev => prev + 1);
            }, 1000);

        } catch (err) {
            console.error("Error starting recording:", err);
            alert("Could not start recording. Please ensure microphone access is allowed.");
        }
    };

    const stopRecording = () => {
        triggerHapticFeedback();
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
        if (recordingIntervalRef.current) {
            clearInterval(recordingIntervalRef.current);
        }
        setIsRecording(false);
    };

    const handleSelectConversation = (id: number) => {
        triggerHapticFeedback();
        setActiveConversationId(id);
        setIsMobileSidebarOpen(false);
        setConversations(convos => convos.map(c => c.id === id ? { ...c, unread: 0 } : c));
    };

    const activeConversation = conversations.find(c => c.id === activeConversationId);
    const filteredConversations = conversations.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <div className="p-4 md:p-6 h-[calc(100vh-4rem)]">
             <button onClick={() => { triggerHapticFeedback(); setIsMobileSidebarOpen(true); }} className="lg:hidden fixed top-20 left-4 z-30 w-10 h-10 bg-elevated rounded-full shadow-md flex items-center justify-center"><Icon icon="fa-comments"/></button>
            <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] h-full bg-elevated rounded-xl shadow-md overflow-hidden">
                <div className={`border-r flex flex-col h-full bg-elevated
                    lg:static lg:transform-none transition-transform duration-300 z-40
                    ${isMobileSidebarOpen ? 'fixed top-0 left-0 w-full max-w-sm transform-none' : 'fixed top-0 left-0 w-full max-w-sm -translate-x-full'}`}>
                    <div className="p-5 border-b flex justify-between items-center">
                        <h3 className="text-xl font-semibold text-primary">Conversations</h3>
                         <button className="w-9 h-9 bg-primary text-white rounded-full flex items-center justify-center hover:bg-secondary transition" onClick={() => { triggerHapticFeedback(); alert('New message!'); }}><Icon icon="fa-edit"/></button>
                         <button className="lg:hidden w-9 h-9 bg-secondary rounded-full flex items-center justify-center" onClick={() => { triggerHapticFeedback(); setIsMobileSidebarOpen(false); }}><Icon icon="fa-times"/></button>
                    </div>
                    <div className="p-3 border-b">
                        <input type="text" placeholder="Search conversations..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} 
                        className="w-full px-4 py-2 rounded-full bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none text-primary"/>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {filteredConversations.map(conv => (
                            <div key={conv.id} className={`flex items-center p-4 border-b cursor-pointer transition ${activeConversationId === conv.id ? 'bg-primary/10 border-l-4 border-primary pl-3' : 'hover:bg-secondary'}`} onClick={() => handleSelectConversation(conv.id)}>
                                <div className="relative mr-4">
                                    <img src={conv.avatar} alt={conv.name} className="w-12 h-12 rounded-full" />
                                    {conv.online && <div className="absolute bottom-0 right-0 w-3 h-3 bg-success rounded-full border-2 border-elevated"></div>}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-center mb-1">
                                        <h4 className="font-semibold truncate text-primary">{conv.name}</h4>
                                        <p className="text-xs text-muted">{conv.time}</p>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <p className="text-sm text-secondary truncate">{conv.lastMessage}</p>
                                        {conv.unread > 0 && <div className="w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center flex-shrink-0">{conv.unread}</div>}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex flex-col h-full bg-secondary relative">
                    {activeConversation ? (
                        <>
                            <div className="p-4 border-b flex justify-between items-center bg-elevated">
                                <div className="flex items-center cursor-pointer" onClick={() => onViewProfile(activeConversation as User)}>
                                    <img src={activeConversation.avatar} alt={activeConversation.name} className="w-10 h-10 rounded-full mr-3" />
                                    <div>
                                        <h4 className="font-semibold text-primary hover:underline">{activeConversation.name}</h4>
                                        <p className={`text-sm ${activeConversation.online ? 'text-success' : 'text-secondary'}`}>{activeConversation.online ? 'Online' : 'Offline'}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2 text-secondary">
                                    <button onClick={() => { triggerHapticFeedback(); setIsAudioCallActive(true); }} className="w-9 h-9 rounded-full hover:bg-secondary"><Icon icon="fa-phone-alt"/></button>
                                    <button onClick={() => { triggerHapticFeedback(); onNavigate('ai-conversation'); }} className="w-9 h-9 rounded-full hover:bg-secondary"><Icon icon="fa-video"/></button>
                                    <button onClick={() => triggerHapticFeedback()} className="w-9 h-9 rounded-full hover:bg-secondary"><Icon icon="fa-info-circle"/></button>
                                </div>
                            </div>
                            <div className="flex-1 p-5 overflow-y-auto space-y-4">
                                {messages[activeConversationId]?.map((msg, index) => (
                                    <div key={index} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-xs md:max-w-md p-3 rounded-2xl ${msg.sender === 'me' ? 'bg-primary text-white rounded-br-none' : 'bg-elevated text-primary rounded-bl-none shadow-sm'}`}>
                                            {msg.text && <p>{msg.text}</p>}
                                            {msg.audio && <AudioPlayer url={msg.audio.url} duration={msg.audio.duration} />}
                                            <p className={`text-xs mt-1 text-right ${msg.sender === 'me' ? 'text-blue-200' : 'text-muted'}`}>{msg.time}</p>
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>
                            <div className="p-4 border-t flex items-center gap-3 bg-elevated">
                                {isRecording ? (
                                    <div className="flex-1 flex items-center justify-between bg-secondary p-2 rounded-full">
                                        <div className="flex items-center gap-2 text-danger">
                                            <div className="w-3 h-3 bg-danger rounded-full animate-pulse"></div>
                                            <span>Recording...</span>
                                        </div>
                                        <span>{formatDuration(recordingDuration)}</span>
                                    </div>
                                ) : (
                                    <>
                                        <button onClick={() => triggerHapticFeedback()} className="w-9 h-9 text-secondary rounded-full hover:bg-secondary"><Icon icon="fa-smile" className="text-xl"/></button>
                                        <button onClick={() => triggerHapticFeedback()} className="w-9 h-9 text-secondary rounded-full hover:bg-secondary"><Icon icon="fa-paperclip" className="text-xl"/></button>
                                        <textarea 
                                            className="flex-1 p-3 rounded-2xl bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none resize-none" 
                                            placeholder="Type a message..." 
                                            rows={1}
                                            value={newMessage}
                                            onChange={e => setNewMessage(e.target.value)}
                                            onKeyPress={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendTextMessage())}
                                        ></textarea>
                                    </>
                                )}
                                 {newMessage.trim() ? (
                                    <button className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center hover:bg-secondary transition disabled:opacity-50" onClick={handleSendTextMessage}>
                                        <Icon icon="fa-paper-plane"/>
                                    </button>
                                ) : (
                                     <button 
                                        className={`w-10 h-10 rounded-full flex items-center justify-center text-white transition ${isRecording ? 'bg-danger' : 'bg-primary hover:bg-secondary'}`}
                                        onMouseDown={startRecording}
                                        onMouseUp={stopRecording}
                                        onTouchStart={startRecording}
                                        onTouchEnd={stopRecording}
                                     >
                                        <Icon icon="fa-microphone"/>
                                    </button>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center text-secondary">
                            <Icon icon="fa-comments" className="text-6xl mb-4" />
                            <h3 className="text-xl font-semibold text-primary">Select a conversation</h3>
                            <p>Choose from your existing conversations to start chatting.</p>
                        </div>
                    )}
                    
                    {isAudioCallActive && activeConversation && (
                        <div className="absolute inset-0 bg-black/80 z-20 flex flex-col items-center justify-center text-white animate-fade-in-up">
                            <img src={activeConversation.avatar} alt={activeConversation.name} className="w-24 h-24 rounded-full mb-4 border-4 border-white shadow-lg" />
                            <h3 className="text-2xl font-bold">Calling {activeConversation.name}...</h3>
                            <p className="text-gray-300">Connecting audio call</p>
                            <div className="flex items-center gap-2 mt-4">
                                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                            </div>
                            <button
                                onClick={() => { triggerHapticFeedback(); setIsAudioCallActive(false); }}
                                className="mt-8 px-6 py-3 bg-danger text-white font-semibold rounded-full hover:opacity-90 flex items-center gap-2"
                            >
                                <Icon icon="fa-phone-slash" /> End Call
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};