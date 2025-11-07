import React from 'react';
import type { LiveStream, User } from '../types';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

interface LiveHubPageProps {
    streams: LiveStream[];
    onViewStream: (id: number) => void;
    onViewProfile: (user: User) => void;
    onGoLive: () => void;
}

const StreamCard: React.FC<{ stream: LiveStream, onCardClick: () => void, onViewProfile: (user: User) => void }> = ({ stream, onCardClick, onViewProfile }) => {
    const viewersFormatted = new Intl.NumberFormat('en-US', {
        notation: "compact",
        maximumFractionDigits: 1
    }).format(stream.viewers);

    return (
        <div className="bg-elevated rounded-xl shadow-md overflow-hidden group transition transform hover:-translate-y-1 hover:shadow-lg">
            <div className="relative cursor-pointer" onClick={onCardClick}>
                <div className="w-full h-48 bg-gray-800 flex items-center justify-center">
                    <Icon icon="fa-broadcast-tower" className="text-5xl text-gray-500" />
                </div>
                 <div className="absolute top-2 left-2 bg-danger text-white px-2 py-1 text-xs font-bold rounded-md uppercase tracking-wider">LIVE</div>
                 <div className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 text-xs font-bold rounded-md flex items-center gap-1">
                    <Icon icon="fa-eye" />
                    <span>{viewersFormatted}</span>
                </div>
                <div className="absolute bottom-0 left-0 w-full h-full bg-gradient-to-t from-black/70 to-transparent flex items-end p-4">
                     <div className="flex items-center gap-3">
                        <img src={stream.streamer.avatar} alt={stream.streamer.name} className="w-10 h-10 rounded-full border-2 border-primary z-10" onClick={(e) => { e.stopPropagation(); onViewProfile(stream.streamer); }} />
                        <div>
                            <h3 className="text-white font-bold text-lg leading-tight group-hover:text-primary transition">{stream.title}</h3>
                            <p className="text-gray-300 text-sm cursor-pointer hover:underline z-10" onClick={(e) => { e.stopPropagation(); onViewProfile(stream.streamer); }}>{stream.streamer.name}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function LiveHubPage({ streams, onViewStream, onViewProfile, onGoLive }: LiveHubPageProps) {
    return (
        <div className="p-4 md:p-8 text-primary">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h2 className="text-3xl font-bold">Live Streams</h2>
                    <p className="text-secondary">Discover what's happening right now on ConnectSphere.</p>
                </div>
                <button onClick={onGoLive} className="px-5 py-2.5 bg-danger text-white font-semibold rounded-lg hover:opacity-90 transition flex items-center gap-2 shadow-md flex-shrink-0">
                    <Icon icon="fa-video" /> Go Live Now
                </button>
            </div>
            
            {streams.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {streams.map(stream => (
                        <StreamCard key={stream.id} stream={stream} onCardClick={() => onViewStream(stream.id)} onViewProfile={onViewProfile} />
                    ))}
                </div>
            ) : (
                <div className="bg-elevated rounded-xl shadow-md p-16 text-center mt-8">
                    <Icon icon="fa-satellite-dish" className="text-6xl text-muted mb-4" />
                    <h3 className="text-xl font-semibold mb-2">It's Quiet Here...</h3>
                    <p className="text-secondary">There are no active live streams right now. Why not start one?</p>
                </div>
            )}
        </div>
    );
}