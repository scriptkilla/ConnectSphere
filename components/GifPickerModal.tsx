import React, { useState, useEffect, useRef, useCallback } from 'react';

const GIPHY_API_KEY = 'gLCzOuI9WiPhZI4vjYEzR57DLi9NL8Ev'; // Public API key for demos.
const GIPHY_API_URL = 'https://api.giphy.com/v1/gifs';
const PAGE_SIZE = 24;

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

interface Gif {
    id: string;
    url: string;
    title: string;
    previewUrl: string;
}

interface GifPickerModalProps {
    onClose: () => void;
    onSelectGif: (gifUrl: string) => void;
}

export default function GifPickerModal({ onClose, onSelectGif }: GifPickerModalProps) {
    const [gifs, setGifs] = useState<Gif[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const gridRef = useRef<HTMLDivElement>(null);

    const fetchGifs = useCallback(async (query: string, currentOffset: number) => {
        setIsLoading(true);
        const endpoint = query 
            ? `${GIPHY_API_URL}/search?q=${encodeURIComponent(query)}`
            : `${GIPHY_API_URL}/trending?`;
        
        const url = `${endpoint}&api_key=${GIPHY_API_KEY}&limit=${PAGE_SIZE}&offset=${currentOffset}`;

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Giphy API request failed with status ${response.status}`);
            }
            const data = await response.json();

            // Defensive coding: check if data and its properties exist
            if (data && data.data && data.pagination) {
                const newGifs = data.data.map((item: any) => ({
                    id: item.id,
                    url: item.images.fixed_width.url,
                    title: item.title,
                    previewUrl: item.images.fixed_width_still.url,
                }));

                setGifs(prev => currentOffset === 0 ? newGifs : [...prev, ...newGifs]);
                setHasMore(data.pagination.total_count > currentOffset + PAGE_SIZE);
            } else {
                // Handle cases where the API response is not as expected
                console.error("Unexpected Giphy API response format:", data);
                setHasMore(false); // Stop trying to fetch more
            }
        } catch (error) {
            console.error("Failed to fetch GIFs:", error);
            setHasMore(false); // Stop trying to fetch more on error
        } finally {
            setIsLoading(false);
        }
    }, []);
    
    // Debounce search term
    useEffect(() => {
        const handler = setTimeout(() => {
            setGifs([]);
            setOffset(0);
            setHasMore(true);
            fetchGifs(searchTerm, 0);
        }, 500); // 500ms debounce delay

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm, fetchGifs]);

    // Initial load (trending)
    useEffect(() => {
        fetchGifs('', 0);
    }, [fetchGifs]);
    
    const handleScroll = () => {
        if (gridRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = gridRef.current;
            if (scrollHeight - scrollTop < clientHeight + 200 && !isLoading && hasMore) {
                const newOffset = offset + PAGE_SIZE;
                setOffset(newOffset);
                fetchGifs(searchTerm, newOffset);
            }
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div 
                className="bg-elevated rounded-xl shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col animate-fade-in-up" 
                onClick={e => e.stopPropagation()}
            >
                <div className="p-4 border-b flex justify-between items-center flex-shrink-0">
                    <h2 className="text-xl font-bold text-primary">Choose a GIF</h2>
                    <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center">
                        <Icon icon="fa-times"/>
                    </button>
                </div>
                <div className="p-4 flex-shrink-0">
                    <div className="relative">
                         <Icon icon="fa-search" className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"/>
                        <input
                            type="text"
                            placeholder="Search Giphy..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 rounded-full bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none transition"
                        />
                    </div>
                </div>
                <div ref={gridRef} onScroll={handleScroll} className="flex-1 p-4 overflow-y-auto">
                    {gifs.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                            {gifs.map(gif => (
                                <div 
                                    key={gif.id}
                                    className="aspect-square bg-secondary rounded-md cursor-pointer group relative"
                                    onClick={() => onSelectGif(gif.url)}
                                >
                                    <img 
                                        src={gif.previewUrl} 
                                        alt={gif.title} 
                                        className="w-full h-full object-cover rounded-md" 
                                    />
                                    <img 
                                        src={gif.url} 
                                        alt={gif.title} 
                                        className="w-full h-full object-cover rounded-md absolute top-0 left-0 opacity-0 group-hover:opacity-100 transition-opacity" 
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                    {isLoading && (
                        <div className="flex justify-center items-center py-8">
                            <Icon icon="fa-spinner fa-spin" className="text-3xl text-primary"/>
                        </div>
                    )}
                    {!isLoading && gifs.length === 0 && (
                        <div className="text-center py-16">
                            <Icon icon="fa-sad-tear" className="text-5xl text-muted mb-4" />
                            <h3 className="text-lg font-semibold text-primary">No GIFs Found</h3>
                            <p className="text-secondary">Try a different search term.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}