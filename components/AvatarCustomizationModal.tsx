import React, { useState } from 'react';
import { DigitalAsset } from '../types';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

const triggerHapticFeedback = (pattern: number | number[] = 50) => {
  if (window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(pattern);
  }
};

// This is now a master list of all possible assets. The user's owned assets will be a subset of this.
const allPossibleAssets: DigitalAsset[] = [
  { id: 'jacket1', name: 'Cyberpunk Jacket', description: '', type: 'Jacket', rarity: 'Rare', price: 1200, creatorHandle: 'TommyCrypto', icon: 'fa-user-secret', edition: 1, maxEditions: 100 },
  { id: 'hat1', name: 'Holographic Cap', description: '', type: 'Headwear', rarity: 'Common', price: 250, creatorHandle: 'sarah_j', icon: 'fa-hat-wizard', edition: 1, maxEditions: 1000 },
  { id: 'glasses1', name: 'AR Visor', description: '', type: 'Glasses', rarity: 'Epic', price: 3500, creatorHandle: 'michaelc', icon: 'fa-glasses', edition: 1, maxEditions: 50 },
  { id: 'cloak1', name: 'Starlight Cloak', description: '', type: 'Jacket', rarity: 'Legendary', price: 10000, creatorHandle: 'jessicak', icon: 'fa-user-ninja', edition: 1, maxEditions: 10 },
  { id: 'beanie1', name: 'Neon Beanie', description: '', type: 'Headwear', rarity: 'Common', price: 150, creatorHandle: 'alex_morgan', icon: 'fa-redhat', edition: 1, maxEditions: 1000 },
  { id: 'shades1', name: 'Retro Shades', description: '', type: 'Glasses', rarity: 'Rare', price: 800, creatorHandle: 'davidw', icon: 'fa-glasses-alt', edition: 1, maxEditions: 100 },
  { id: 'pet1', name: 'Floating Orb', description: '', type: 'Accessory', rarity: 'Epic', price: 5000, creatorHandle: 'techweekly', icon: 'fa-robot', edition: 1, maxEditions: 50 },
];

const emotions = [
    { name: 'Neutral', icon: '🙂' },
    { name: 'Happy', icon: '😀' },
    { name: 'Sad', icon: '😢' },
    { name: 'Angry', icon: '😠' },
    { name: 'Surprised', icon: '😮' },
    { name: 'Thinking', icon: '🤔' },
];

interface AvatarCustomizationModalProps {
    onClose: () => void;
    ownedAssetIds: string[];
    equippedAssetIds: string[];
    onSave: (assetIds: string[]) => void;
}

export default function AvatarCustomizationModal({ onClose, ownedAssetIds, equippedAssetIds, onSave }: AvatarCustomizationModalProps) {
    const [activeTab, setActiveTab] = useState('appearance');
    const [wornAssets, setWornAssets] = useState<string[]>(equippedAssetIds);
    const [activeEmotion, setActiveEmotion] = useState('Neutral');
    const [isProcessing, setIsProcessing] = useState(false);
    const [processStatus, setProcessStatus] = useState('');

    const userOwnedAssets = allPossibleAssets.filter(asset => ownedAssetIds.includes(asset.id));

    const handleProcess = (action: 'scan' | 'voice') => {
        triggerHapticFeedback();
        setIsProcessing(true);
        if (action === 'scan') {
            setProcessStatus('Analyzing profile photos...');
            setTimeout(() => setProcessStatus('Generating 3D mesh...'), 1500);
            setTimeout(() => setProcessStatus('Applying textures...'), 3000);
            setTimeout(() => {
                setProcessStatus('✅ Scan complete! Avatar generated.');
                setTimeout(() => {
                    setIsProcessing(false);
                    setProcessStatus('');
                }, 2000);
            }, 4500);
        } else {
            setProcessStatus('Analyzing voice samples...');
            setTimeout(() => setProcessStatus('Training spatial audio model...'), 1500);
            setTimeout(() => {
                setProcessStatus('✅ Voice model trained successfully!');
                setTimeout(() => {
                    setIsProcessing(false);
                    setProcessStatus('');
                }, 2000);
            }, 3000);
        }
    };

    const toggleAsset = (assetId: string) => {
        triggerHapticFeedback();
        setWornAssets(prev => 
            prev.includes(assetId) 
                ? prev.filter(id => id !== assetId)
                : [...prev, assetId]
        );
    };

    const handleSave = () => {
        triggerHapticFeedback();
        onSave(wornAssets);
        onClose();
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'appearance':
                return (
                    <div className="space-y-6 animate-fade-in-up">
                        <h3 className="text-xl font-semibold">Appearance</h3>
                        <div>
                            <h4 className="font-medium text-secondary mb-2">Generate from Profile</h4>
                            <button onClick={() => handleProcess('scan')} disabled={isProcessing} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-secondary text-primary font-semibold rounded-lg hover:bg-light-gray transition disabled:opacity-70">
                                <Icon icon="fa-user-scan" /> Scan Profile & Generate Avatar
                            </button>
                        </div>
                        <div>
                            <h4 className="font-medium text-secondary mb-2">Fashion Style</h4>
                            <div className="flex gap-2">
                                {['Cyberpunk', 'Fantasy', 'Casual'].map(style => (
                                    <button key={style} className="flex-1 px-3 py-2 text-sm bg-secondary rounded-md hover:bg-primary hover:text-white transition">{style}</button>
                                ))}
                            </div>
                        </div>
                    </div>
                );
            case 'emotions':
                return (
                    <div className="space-y-6 animate-fade-in-up">
                        <h3 className="text-xl font-semibold">Emotions & Voice</h3>
                        <div>
                            <h4 className="font-medium text-secondary mb-2">Set Current Emotion</h4>
                            <div className="grid grid-cols-3 gap-2">
                                {emotions.map(e => (
                                    <button key={e.name} onClick={() => { triggerHapticFeedback(); setActiveEmotion(e.name); }} className={`p-3 rounded-lg text-center transition ${activeEmotion === e.name ? 'bg-primary text-white' : 'bg-secondary hover:bg-light-gray'}`}>
                                        <span className="text-3xl">{e.icon}</span>
                                        <p className="text-xs mt-1 font-medium">{e.name}</p>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h4 className="font-medium text-secondary mb-2">Spatial Voice</h4>
                            <button onClick={() => handleProcess('voice')} disabled={isProcessing} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-secondary text-primary font-semibold rounded-lg hover:bg-light-gray transition disabled:opacity-70">
                                <Icon icon="fa-microphone-alt" /> Train Voice Model
                            </button>
                        </div>
                    </div>
                );
            case 'assets':
                return (
                     <div className="animate-fade-in-up">
                        <h3 className="text-xl font-semibold mb-4">Your Digital Wardrobe</h3>
                        {userOwnedAssets.length > 0 ? (
                            <div className="grid grid-cols-2 gap-3">
                                {userOwnedAssets.map(asset => {
                                    const isWorn = wornAssets.includes(asset.id);
                                    return (
                                        <button key={asset.id} onClick={() => toggleAsset(asset.id)} className={`p-4 rounded-lg text-center transition border-2 ${isWorn ? 'bg-primary/20 border-primary' : 'bg-secondary border-transparent hover:border-primary/50'}`}>
                                            <Icon icon={asset.icon} className="text-3xl text-primary mb-2" />
                                            <p className="text-sm font-semibold">{asset.name}</p>
                                            <p className="text-xs text-secondary">{asset.type}</p>
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center p-8 bg-secondary rounded-lg">
                                <Icon icon="fa-shopping-bag" className="text-4xl text-muted mb-3" />
                                <p className="font-semibold">Your wardrobe is empty!</p>
                                <p className="text-sm text-secondary">Visit the Marketplace to acquire new assets.</p>
                            </div>
                        )}
                    </div>
                );
            default: return null;
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-bg-secondary rounded-2xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col animate-fade-in-up text-primary overflow-hidden border border-border-color">
                <div className="p-4 border-b flex justify-between items-center flex-shrink-0">
                    <h2 className="text-xl font-bold flex items-center gap-2"><Icon icon="fa-user-astronaut" /> Avatar Studio</h2>
                    <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center"><Icon icon="fa-times"/></button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] flex-1 overflow-hidden">
                    {/* Left Panel: Controls */}
                    <div className="flex flex-col overflow-hidden">
                        <div className="p-4 flex gap-2 border-b flex-shrink-0">
                            {['appearance', 'emotions', 'assets'].map(tab => (
                                <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 capitalize px-3 py-2 text-sm font-semibold rounded-md transition ${activeTab === tab ? 'bg-primary text-white' : 'hover:bg-secondary'}`}>
                                    {tab}
                                </button>
                            ))}
                        </div>
                        <div className="p-6 overflow-y-auto">
                            {renderTabContent()}
                        </div>
                    </div>

                    {/* Right Panel: Preview */}
                    <div className="bg-bg-primary p-6 flex flex-col items-center justify-center border-l border-border-color">
                        <div className="w-64 h-64 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center mb-4 relative">
                            <Icon icon="fa-user" className="text-8xl text-white opacity-50" />
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-6xl">{emotions.find(e => e.name === activeEmotion)?.icon}</div>
                        </div>
                        <h3 className="text-2xl font-bold">Your Avatar</h3>
                        <p className="text-secondary mb-4">This is a preview of your digital self.</p>
                        
                        <div className="w-full space-y-2 text-center">
                            <h4 className="font-semibold text-secondary text-sm">Equipped Assets:</h4>
                            {wornAssets.length > 0 ? wornAssets.map(id => (
                                <div key={id} className="bg-secondary px-3 py-1 rounded-full text-sm font-medium text-primary w-fit mx-auto">
                                    {allPossibleAssets.find(a => a.id === id)?.name}
                                </div>
                            )) : <p className="text-xs text-muted">No assets equipped.</p>}
                        </div>
                    </div>
                </div>
                 {(isProcessing) && (
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-20 animate-fade-in-up">
                        <div className="bg-elevated p-6 rounded-lg shadow-lg flex items-center gap-4">
                            <Icon icon="fa-spinner fa-spin" className="text-primary text-2xl" />
                            <p className="font-semibold">{processStatus}</p>
                        </div>
                    </div>
                )}
                <div className="p-4 bg-secondary flex justify-end gap-2 border-t flex-shrink-0">
                    <button onClick={handleSave} className="px-5 py-2 font-semibold text-white bg-primary rounded-lg hover:bg-secondary transition">Save & Close</button>
                </div>
            </div>
        </div>
    );
}