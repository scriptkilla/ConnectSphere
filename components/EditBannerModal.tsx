import React, { useState, useRef } from 'react';
import type { User } from '../types';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

interface EditBannerModalProps {
    currentUser: User;
    onClose: () => void;
    onSave: (userHandle: string, newBannerUrl: string | null) => void;
}

export default function EditBannerModal({ currentUser, onClose, onSave }: EditBannerModalProps) {
    const [selectedImage, setSelectedImage] = useState<string | null>(currentUser.bannerImage || null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const galleryImages = [
        'https://picsum.photos/seed/banner1/1200/400',
        'https://picsum.photos/seed/banner2/1200/400',
        'https://picsum.photos/seed/banner3/1200/400',
        'https://picsum.photos/seed/banner4/1200/400',
        'https://picsum.photos/seed/banner5/1200/400',
        'https://picsum.photos/seed/banner6/1200/400',
    ];

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        onSave(currentUser.handle, selectedImage);
    };

    const handleRemove = () => {
        setSelectedImage(null);
    }

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div 
                className="bg-elevated rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-fade-in-up" 
                onClick={e => e.stopPropagation()}
            >
                <div className="p-4 border-b flex justify-between items-center">
                    <h3 className="font-bold text-lg text-primary">Update Banner Image</h3>
                    <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center">
                        <Icon icon="fa-times"/>
                    </button>
                </div>
                <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                    <div>
                        <h4 className="font-semibold text-primary mb-2">Preview</h4>
                        <div className="w-full aspect-[3/1] bg-secondary rounded-lg overflow-hidden flex items-center justify-center">
                            {selectedImage ? (
                                <img src={selectedImage} alt="Banner preview" className="w-full h-full object-cover" />
                            ) : (
                                <p className="text-secondary">No banner selected</p>
                            )}
                        </div>
                    </div>
                    <div>
                        <h4 className="font-semibold text-primary mb-2">Upload Custom Image</h4>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/jpeg, image/png, image/webp"
                            className="hidden"
                        />
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full px-4 py-3 bg-secondary text-primary font-semibold rounded-lg hover:bg-light-gray transition flex items-center justify-center gap-2"
                        >
                            <Icon icon="fa-upload" />
                            Choose an Image
                        </button>
                    </div>
                    <div>
                        <h4 className="font-semibold text-primary mb-2">Select from Gallery</h4>
                        <div className="grid grid-cols-3 gap-2">
                            {galleryImages.map(img => (
                                <div
                                    key={img}
                                    onClick={() => setSelectedImage(img)}
                                    className={`aspect-video rounded-md overflow-hidden cursor-pointer transition ring-2 ${selectedImage === img ? 'ring-primary' : 'ring-transparent hover:ring-primary/50'}`}
                                >
                                    <img src={img} alt="Gallery option" className="w-full h-full object-cover" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="p-4 bg-secondary flex justify-between items-center rounded-b-xl">
                    <button onClick={handleRemove} className="px-4 py-2 font-semibold text-danger hover:bg-danger/10 rounded-lg transition">Remove Banner</button>
                    <div className="flex gap-2">
                        <button onClick={onClose} className="px-4 py-2 font-semibold bg-light-gray rounded-lg hover:bg-gray transition">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 font-semibold text-white bg-primary rounded-lg hover:bg-secondary transition">Save Changes</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
