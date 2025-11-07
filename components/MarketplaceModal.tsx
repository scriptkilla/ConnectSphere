import React, { useState, useMemo } from 'react';
import type { DigitalAsset, User } from '../types';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;
const triggerHapticFeedback = (pattern: number | number[] = 50) => {
  if (window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(pattern);
  }
};

const rarityStyles = {
    Common: { bg: 'bg-gray-500', text: 'text-white', border: 'border-gray-500' },
    Rare: { bg: 'bg-blue-500', text: 'text-white', border: 'border-blue-500' },
    Epic: { bg: 'bg-purple-600', text: 'text-white', border: 'border-purple-600' },
    Legendary: { bg: 'bg-amber-500', text: 'text-white', border: 'border-amber-500' },
};

interface MarketplaceModalProps {
    onClose: () => void;
    allUsers: User[];
    marketplaceAssets: DigitalAsset[];
    ownedAssetIds: string[];
    currentUser: User;
    onPurchaseAsset: (asset: DigitalAsset) => void;
    onMintAsset: (assetData: Omit<DigitalAsset, 'id' | 'creatorHandle' | 'edition' | 'maxEditions'>) => void;
}

export default function MarketplaceModal({ onClose, allUsers, marketplaceAssets, ownedAssetIds, currentUser, onPurchaseAsset, onMintAsset }: MarketplaceModalProps) {
    const [activeTab, setActiveTab] = useState('marketplace');
    const [selectedAsset, setSelectedAsset] = useState<DigitalAsset | null>(null);
    
    // Creator Studio State
    const [newName, setNewName] = useState('');
    const [newDescription, setNewDescription] = useState('');
    const [newType, setNewType] = useState<DigitalAsset['type']>('Accessory');
    const [newRarity, setNewRarity] = useState<DigitalAsset['rarity']>('Common');
    const [newPrice, setNewPrice] = useState('100');
    const [isMinting, setIsMinting] = useState(false);

    const handleMint = (e: React.FormEvent) => {
        e.preventDefault();
        const price = parseInt(newPrice, 10);
        if (!newName.trim() || !newDescription.trim() || isNaN(price) || price <= 0) {
            alert('Please fill out all fields with valid values.');
            return;
        }
        setIsMinting(true);
        // Simulate blockchain delay
        setTimeout(() => {
            onMintAsset({
                name: newName,
                description: newDescription,
                type: newType,
                rarity: newRarity,
                price: price,
                icon: 'fa-gem', // Default icon for new items
            });
            // Reset form
            setNewName('');
            setNewDescription('');
            setNewType('Accessory');
            setNewRarity('Common');
            setNewPrice('100');
            setIsMinting(false);
            setActiveTab('marketplace'); // Switch back to see the new item
        }, 2000);
    };

    const renderMarketplace = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {marketplaceAssets.map(asset => {
                const isOwned = ownedAssetIds.includes(asset.id);
                const creator = allUsers.find(u => u.handle === asset.creatorHandle);
                const rarityStyle = rarityStyles[asset.rarity];

                return (
                    <div key={asset.id} className="bg-elevated rounded-xl shadow-md p-4 flex flex-col group transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-2 border-transparent hover:border-primary">
                        <div className="flex justify-between items-start">
                             <div className={`text-xs font-bold px-2 py-1 rounded-full ${rarityStyle.bg} ${rarityStyle.text}`}>{asset.rarity}</div>
                             <div className="flex items-center gap-1 text-amber-400 font-bold">
                                <Icon icon="fa-coins" />
                                <span>{asset.price.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="flex-1 flex flex-col items-center justify-center my-4">
                            <Icon icon={asset.icon} className="text-5xl text-primary" />
                            <h4 className="font-bold text-lg mt-3 text-center">{asset.name}</h4>
                        </div>
                        <div className="text-center text-xs text-secondary mb-3">
                            Created by <strong className="hover:underline cursor-pointer">{creator?.name || asset.creatorHandle}</strong>
                        </div>
                         <button 
                            onClick={() => onPurchaseAsset(asset)}
                            disabled={isOwned || (currentUser.connectCoins ?? 0) < asset.price}
                            className={`w-full px-4 py-2 text-sm font-semibold rounded-lg transition ${
                                isOwned 
                                ? 'bg-success/20 text-success cursor-not-allowed' 
                                : (currentUser.connectCoins ?? 0) < asset.price 
                                    ? 'bg-danger/20 text-danger cursor-not-allowed'
                                    : 'bg-primary text-white hover:bg-secondary'
                            }`}
                        >
                            {isOwned ? 'Owned' : (currentUser.connectCoins ?? 0) < asset.price ? 'Insufficient Funds' : 'Purchase'}
                        </button>
                    </div>
                );
            })}
        </div>
    );
    
    const renderCreatorStudio = () => (
        <div className="max-w-2xl mx-auto bg-elevated p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-semibold mb-1">Mint a New Digital Asset</h3>
            <p className="text-sm text-secondary mb-4">Create a unique item and add it to the ConnectVerse marketplace. This will simulate minting it as an NFT.</p>
            <form onSubmit={handleMint} className="space-y-4">
                <div>
                    <label htmlFor="asset-name" className="block text-sm font-medium text-secondary mb-1">Asset Name</label>
                    <input type="text" id="asset-name" value={newName} onChange={e => setNewName(e.target.value)} required className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div>
                    <label htmlFor="asset-desc" className="block text-sm font-medium text-secondary mb-1">Description</label>
                    <textarea id="asset-desc" value={newDescription} onChange={e => setNewDescription(e.target.value)} required rows={3} className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="asset-type" className="block text-sm font-medium text-secondary mb-1">Type</label>
                        <select id="asset-type" value={newType} onChange={e => setNewType(e.target.value as DigitalAsset['type'])} className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none">
                            <option>Accessory</option><option>Jacket</option><option>Headwear</option><option>Glasses</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="asset-rarity" className="block text-sm font-medium text-secondary mb-1">Rarity</label>
                        <select id="asset-rarity" value={newRarity} onChange={e => setNewRarity(e.target.value as DigitalAsset['rarity'])} className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none">
                            <option>Common</option><option>Rare</option><option>Epic</option><option>Legendary</option>
                        </select>
                    </div>
                     <div>
                        <label htmlFor="asset-price" className="block text-sm font-medium text-secondary mb-1">Price (CC)</label>
                        <input type="number" id="asset-price" value={newPrice} onChange={e => setNewPrice(e.target.value)} required min="1" className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none" />
                    </div>
                </div>
                <button type="submit" disabled={isMinting} className="w-full px-4 py-3 font-semibold text-white bg-accent rounded-lg hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2">
                     {isMinting ? <><Icon icon="fa-spinner fa-spin" /> Minting on blockchain...</> : <><Icon icon="fa-hammer" /> Mint Asset</>}
                </button>
            </form>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-bg-secondary rounded-2xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col animate-fade-in-up text-primary overflow-hidden border border-border-color">
                <div className="p-4 border-b flex justify-between items-center flex-shrink-0">
                    <h2 className="text-xl font-bold flex items-center gap-2"><Icon icon="fa-store" /> Marketplace</h2>
                    <div className="flex items-center gap-4">
                        <div className="px-3 py-1.5 rounded-full bg-amber-400/20 text-amber-500 font-bold text-sm flex items-center gap-2">
                            <Icon icon="fa-coins" />
                            <span>{(currentUser.connectCoins ?? 0).toLocaleString()} CC</span>
                        </div>
                        <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center"><Icon icon="fa-times"/></button>
                    </div>
                </div>
                 <div className="p-2 flex gap-2 border-b flex-shrink-0 bg-elevated">
                    <button onClick={() => setActiveTab('marketplace')} className={`flex-1 capitalize px-3 py-2 text-sm font-semibold rounded-md transition ${activeTab === 'marketplace' ? 'bg-primary text-white' : 'hover:bg-secondary'}`}>
                        Marketplace
                    </button>
                     <button onClick={() => setActiveTab('creator')} className={`flex-1 capitalize px-3 py-2 text-sm font-semibold rounded-md transition ${activeTab === 'creator' ? 'bg-primary text-white' : 'hover:bg-secondary'}`}>
                        Creator Studio
                    </button>
                </div>

                <div className="flex-1 p-6 overflow-y-auto">
                    {activeTab === 'marketplace' && renderMarketplace()}
                    {activeTab === 'creator' && renderCreatorStudio()}
                </div>
            </div>
        </div>
    );
}