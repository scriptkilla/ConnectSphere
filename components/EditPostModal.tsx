import React, { useState } from 'react';
import type { Post } from '../types';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

interface EditPostModalProps {
    post: Post;
    onClose: () => void;
    onSave: (postId: number, newContent: string) => void;
}

export default function EditPostModal({ post, onClose, onSave }: EditPostModalProps) {
    const [content, setContent] = useState(post.content);

    const handleSave = () => {
        if (content.trim()) {
            onSave(post.id, content);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div 
                className="bg-elevated rounded-xl shadow-2xl w-full max-w-lg animate-fade-in-up" 
                onClick={e => e.stopPropagation()}
            >
                <div className="p-4 border-b flex justify-between items-center">
                    <h3 className="font-bold text-lg text-primary">Edit Post</h3>
                    <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center">
                        <Icon icon="fa-times"/>
                    </button>
                </div>
                <div className="p-6">
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="w-full p-3 rounded-lg bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none resize-y min-h-[150px] transition"
                        autoFocus
                    />
                    <p className="text-xs text-secondary mt-2">Note: You can only edit the text content of your post.</p>
                </div>
                <div className="p-4 bg-secondary flex justify-end gap-2 rounded-b-xl">
                    <button onClick={onClose} className="px-4 py-2 font-semibold bg-light-gray rounded-lg hover:bg-gray transition">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 font-semibold text-white bg-primary rounded-lg hover:bg-secondary transition">Save Changes</button>
                </div>
            </div>
        </div>
    );
}
