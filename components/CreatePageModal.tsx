import React, { useState } from 'react';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

interface CreatePageModalProps {
    onClose: () => void;
    onCreatePage: (pageData: { name: string, category: string, bio: string }) => void;
}

export default function CreatePageModal({ onClose, onCreatePage }: CreatePageModalProps) {
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [bio, setBio] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !category.trim() || !bio.trim()) {
            alert('Please fill out all fields.');
            return;
        }
        onCreatePage({ name, category, bio });
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-elevated rounded-xl shadow-2xl w-full max-w-lg animate-fade-in-up" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b flex justify-between items-center">
                    <h2 className="text-xl font-bold text-primary">Create a Page</h2>
                    <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center"><Icon icon="fa-times"/></button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-4">
                        <div>
                            <label htmlFor="page-name" className="block mb-1 font-medium text-sm text-secondary">Page Name*</label>
                            <input 
                                type="text" 
                                id="page-name" 
                                value={name} 
                                onChange={e => setName(e.target.value)} 
                                required 
                                className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none" 
                                placeholder="e.g., My Awesome Business"
                            />
                        </div>
                        <div>
                            <label htmlFor="page-category" className="block mb-1 font-medium text-sm text-secondary">Category*</label>
                            <input 
                                type="text" 
                                id="page-category" 
                                value={category} 
                                onChange={e => setCategory(e.target.value)} 
                                required 
                                className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none" 
                                placeholder="e.g., Local Business, Community, Brand"
                            />
                        </div>
                         <div>
                            <label htmlFor="page-bio" className="block mb-1 font-medium text-sm text-secondary">Bio*</label>
                            <textarea 
                                id="page-bio" 
                                value={bio} 
                                onChange={e => setBio(e.target.value)} 
                                required 
                                rows={4}
                                className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none resize-y"
                                placeholder="Tell people a little about your page."
                            ></textarea>
                        </div>
                    </div>
                    <div className="p-4 bg-secondary flex justify-end gap-2 rounded-b-xl">
                        <button type="button" onClick={onClose} className="px-4 py-2 font-semibold bg-light-gray rounded-lg hover:bg-gray transition">Cancel</button>
                        <button type="submit" className="px-4 py-2 font-semibold text-white bg-primary rounded-lg hover:bg-secondary transition">Create Page</button>
                    </div>
                </form>
            </div>
        </div>
    );
}