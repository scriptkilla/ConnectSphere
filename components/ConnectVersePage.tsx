import React, { useState, useEffect, useRef } from 'react';
import AvatarCustomizationModal from './AvatarCustomizationModal';
import MarketplaceModal from './MarketplaceModal';
import { DigitalAsset, User } from '../types';


const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

const triggerHapticFeedback = (pattern: number | number[] = 50) => {
  if (window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(pattern);
  }
};

interface World {
    id: string;
    name: string;
    description: string;
    onlineCount: string;
    gradient: string;
    icon: string;
}

const worldsData: World[] = [
    {
        id: 'cybercity',
        name: 'Cyber City',
        description: 'A neon-drenched metropolis of the future. Explore towering skyscrapers and bustling digital streets.',
        onlineCount: '2.4K',
        gradient: 'from-indigo-500 via-purple-500 to-pink-500',
        icon: 'fa-city',
    },
    {
        id: 'nature-realm',
        name: 'Nature Realm',
        description: 'An enchanted forest with glowing flora and magical creatures. A peaceful escape from the digital noise.',
        onlineCount: '1.8K',
        gradient: 'from-green-400 to-blue-500',
        icon: 'fa-tree',
    },
    {
        id: 'music-festival',
        name: 'Music Festival',
        description: 'A perpetual festival with live music, dance floors, and vibrant light shows. The party never stops.',
        onlineCount: '5.2K',
        gradient: 'from-yellow-400 via-red-500 to-pink-500',
        icon: 'fa-music',
    },
    {
        id: 'art-gallery',
        name: 'Art Gallery',
        description: 'A serene space showcasing mind-bending digital art and interactive installations from top creators.',
        onlineCount: '980',
        gradient: 'from-gray-100 to-gray-300',
        icon: 'fa-palette',
    }
];

const WorldCard: React.FC<{ world: World; onEnter: (world: World) => void; }> = ({ world, onEnter }) => (
    <div className="bg-elevated rounded-xl shadow-lg overflow-hidden flex flex-col group transition-all duration-300 hover:shadow-2xl hover:-translate-y-2">
        <div className={`relative h-48 bg-gradient-to-br ${world.gradient} flex items-center justify-center`}>
            <Icon icon={world.icon} className="text-6xl text-white opacity-50 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300" />
            <div className="absolute top-3 right-3 bg-black/50 text-white px-2 py-1 text-xs font-bold rounded-md flex items-center gap-1">
                <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                <span>{world.onlineCount} online</span>
            </div>
        </div>
        <div className="p-6 flex-1 flex flex-col">
            <h3 className="text-2xl font-bold text-primary mb-2">{world.name}</h3>
            <p className="text-secondary text-sm flex-grow mb-4">{world.description}</p>
            <button
                onClick={() => onEnter(world)}
                className="w-full mt-auto px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-secondary transition-colors"
            >
                Enter World
            </button>
        </div>
    </div>
);

const NatureRealmView: React.FC<{ world: World; onExit: () => void; iframeRef: React.RefObject<HTMLIFrameElement> }> = ({ world, onExit, iframeRef }) => {
    return (
        <div className="w-full h-full relative bg-black animate-fade-in-up">
            <iframe ref={iframeRef} src="/nature-realm.html" title={world.name} className="w-full h-full border-0" />
            <button
                onClick={onExit}
                className="absolute top-5 left-5 px-4 py-2 bg-black/50 backdrop-blur-sm text-white font-semibold rounded-lg hover:bg-white/30 transition flex items-center gap-2 z-[200]"
                style={{ pointerEvents: 'all' }}
            >
                <Icon icon="fa-arrow-left" /> Back to Hub
            </button>
        </div>
    );
};

const MusicFestivalView: React.FC<{ world: World; onExit: () => void; iframeRef: React.RefObject<HTMLIFrameElement> }> = ({ world, onExit, iframeRef }) => {
    return (
        <div className="w-full h-full relative bg-black animate-fade-in-up">
            <iframe ref={iframeRef} src="/music-festival.html" title={world.name} className="w-full h-full border-0" />
            <button
                onClick={onExit}
                className="absolute top-5 left-5 px-4 py-2 bg-black/50 backdrop-blur-sm text-white font-semibold rounded-lg hover:bg-white/30 transition flex items-center gap-2 z-[200]"
                style={{ pointerEvents: 'all' }}
            >
                <Icon icon="fa-arrow-left" /> Back to Hub
            </button>
        </div>
    );
};

const CyberCityView: React.FC<{ world: World; onExit: () => void; iframeRef: React.RefObject<HTMLIFrameElement> }> = ({ world, onExit, iframeRef }) => {
    return (
        <div className="w-full h-full relative bg-black animate-fade-in-up">
            <iframe ref={iframeRef} src="/cyber-city.html" title={world.name} className="w-full h-full border-0" />
            <button
                onClick={onExit}
                className="absolute top-5 left-5 px-4 py-2 bg-black/50 backdrop-blur-sm text-white font-semibold rounded-lg hover:bg-white/30 transition flex items-center gap-2 z-[200]"
                style={{ pointerEvents: 'all' }}
            >
                <Icon icon="fa-arrow-left" /> Back to Hub
            </button>
        </div>
    );
};

const WorldView: React.FC<{ world: World; onExit: () => void; }> = ({ world, onExit }) => {
    const handleAction = (action: string) => {
        triggerHapticFeedback();
        alert(`Avatar action: ${action}`);
    };

    return (
        <div className="w-full h-full flex flex-col animate-fade-in-up">
            <div className="p-4 bg-black/50 backdrop-blur-sm flex justify-between items-center z-10">
                <div>
                    <h2 className="text-2xl font-bold text-white">Welcome to {world.name}</h2>
                    <p className="text-gray-300">{world.description}</p>
                </div>
                <button
                    onClick={onExit}
                    className="px-4 py-2 bg-secondary text-primary font-semibold rounded-lg hover:bg-light-gray transition flex items-center gap-2"
                >
                    <Icon icon="fa-arrow-left" /> Back to Hub
                </button>
            </div>
            <div className={`flex-1 relative bg-gradient-to-br ${world.gradient} overflow-hidden`}>
                {/* Placeholder for 3D Canvas */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <Icon icon={world.icon} className="text-9xl text-white opacity-20" />
                    <p className="absolute text-white font-bold text-3xl opacity-50">3D World View Placeholder</p>
                </div>

                {/* UI Overlay */}
                <div className="absolute top-4 left-4">
                    <div className="w-32 h-32 bg-black/50 backdrop-blur-sm rounded-lg border border-white/20 p-2">
                        <p className="text-white text-xs font-bold">Mini-Map</p>
                         {/* Simple dot for player position */}
                        <div className="relative w-full h-full">
                            <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-accent rounded-full -translate-x-1/2 -translate-y-1/2 border-2 border-white"></div>
                        </div>
                    </div>
                </div>

                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-8">
                    {/* Movement Controls */}
                    <div className="relative w-32 h-32">
                        <button onClick={() => handleAction('move-forward')} className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-12 bg-black/50 backdrop-blur-sm rounded-full text-white text-xl flex items-center justify-center hover:bg-white/30 transition"><Icon icon="fa-arrow-up" /></button>
                        <button onClick={() => handleAction('move-left')} className="absolute left-0 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 backdrop-blur-sm rounded-full text-white text-xl flex items-center justify-center hover:bg-white/30 transition"><Icon icon="fa-arrow-left" /></button>
                        <button onClick={() => handleAction('move-right')} className="absolute right-0 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 backdrop-blur-sm rounded-full text-white text-xl flex items-center justify-center hover:bg-white/30 transition"><Icon icon="fa-arrow-right" /></button>
                        <button onClick={() => handleAction('move-backward')} className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-12 bg-black/50 backdrop-blur-sm rounded-full text-white text-xl flex items-center justify-center hover:bg-white/30 transition"><Icon icon="fa-arrow-down" /></button>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                        <button onClick={() => handleAction('wave')} className="w-16 h-16 bg-black/50 backdrop-blur-sm rounded-full text-white text-2xl flex items-center justify-center hover:bg-white/30 transition" title="Wave">👋</button>
                        <button onClick={() => handleAction('dance')} className="w-16 h-16 bg-black/50 backdrop-blur-sm rounded-full text-white text-2xl flex items-center justify-center hover:bg-white/30 transition" title="Dance">💃</button>
                        <button onClick={() => handleAction('interact')} className="w-16 h-16 bg-accent text-white rounded-full text-2xl flex items-center justify-center hover:opacity-80 transition" title="Interact"><Icon icon="fa-hand-sparkles" /></button>
                    </div>
                </div>
            </div>
        </div>
    );
};

interface ConnectVersePageProps {
    currentUser: User;
    allUsers: User[];
    marketplaceAssets: DigitalAsset[];
    ownedAssetIds: string[];
    onPurchaseAsset: (asset: DigitalAsset) => void;
    onMintAsset: (assetData: Omit<DigitalAsset, 'id' | 'creatorHandle' | 'edition' | 'maxEditions'>) => void;
    equippedAssetIds: string[];
    onUpdateEquippedAssets: (assetIds: string[]) => void;
}

export default function ConnectVersePage({ currentUser, allUsers, marketplaceAssets, ownedAssetIds, onPurchaseAsset, onMintAsset, equippedAssetIds, onUpdateEquippedAssets }: ConnectVersePageProps) {
    const [activeWorld, setActiveWorld] = useState<World | null>(null);
    const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
    const [isMarketplaceOpen, setIsMarketplaceOpen] = useState(false);
    const iframeRef = useRef<HTMLIFrameElement>(null);

    useEffect(() => {
        const iframe = iframeRef.current;
        if (iframe && activeWorld) {
            const handleLoad = () => {
                iframe.contentWindow?.postMessage({
                    type: 'CONNECTVERSE_USER_DATA',
                    payload: {
                        user: currentUser,
                        equippedAssets: equippedAssetIds,
                    }
                }, '*');
            };
            iframe.addEventListener('load', handleLoad);
            return () => iframe.removeEventListener('load', handleLoad);
        }
    }, [activeWorld, currentUser, equippedAssetIds]);

    const handleEnterWorld = (world: World) => {
        triggerHapticFeedback();
        setActiveWorld(world);
    };

    const handleExitWorld = () => {
        triggerHapticFeedback();
        setActiveWorld(null);
    };

    if (activeWorld) {
        if (activeWorld.id === 'nature-realm') {
            return <NatureRealmView world={activeWorld} onExit={handleExitWorld} iframeRef={iframeRef} />;
        }
        if (activeWorld.id === 'music-festival') {
            return <MusicFestivalView world={activeWorld} onExit={handleExitWorld} iframeRef={iframeRef} />;
        }
        if (activeWorld.id === 'cybercity') {
            return <CyberCityView world={activeWorld} onExit={handleExitWorld} iframeRef={iframeRef} />;
        }
        return <WorldView world={activeWorld} onExit={handleExitWorld} />;
    }

    return (
        <div className="p-4 md:p-8 text-primary">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h2 className="text-4xl font-bold flex items-center gap-3">
                        <Icon icon="fa-cubes" /> ConnectVerse
                    </h2>
                    <p className="text-secondary mt-2">Step into a new dimension of social interaction. Choose a world to explore.</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                    <button
                        onClick={() => { triggerHapticFeedback(); setIsMarketplaceOpen(true); }}
                        className="px-5 py-2.5 bg-primary text-white font-semibold rounded-lg hover:bg-secondary transition flex items-center gap-2 shadow-md"
                    >
                        <Icon icon="fa-store" /> Visit Marketplace
                    </button>
                    <button
                        onClick={() => { triggerHapticFeedback(); setIsAvatarModalOpen(true); }}
                        className="px-5 py-2.5 bg-accent text-white font-semibold rounded-lg hover:opacity-90 transition flex items-center gap-2 shadow-md"
                    >
                        <Icon icon="fa-user-astronaut" /> Customize Avatar
                    </button>
                </div>
            </div>


            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {worldsData.map(world => (
                    <WorldCard key={world.id} world={world} onEnter={handleEnterWorld} />
                ))}
            </div>
            
            {isAvatarModalOpen && <AvatarCustomizationModal 
                ownedAssetIds={ownedAssetIds} 
                onClose={() => setIsAvatarModalOpen(false)} 
                equippedAssetIds={equippedAssetIds}
                onSave={onUpdateEquippedAssets}
            />}
            {isMarketplaceOpen && (
                <MarketplaceModal 
                    onClose={() => setIsMarketplaceOpen(false)}
                    allUsers={allUsers}
                    marketplaceAssets={marketplaceAssets}
                    ownedAssetIds={ownedAssetIds}
                    currentUser={currentUser}
                    onPurchaseAsset={onPurchaseAsset}
                    onMintAsset={onMintAsset}
                />
            )}
        </div>
    );
}