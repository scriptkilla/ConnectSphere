import React, { useState, useMemo } from 'react';
import type { Event, User } from '../types';
import * as geminiService from '../services/geminiService';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;
const triggerHapticFeedback = (pattern: number | number[] = 50) => {
    if (window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(pattern);
    }
};

interface CreateEventModalProps {
    onClose: () => void;
    onCreateEvent: (eventData: Omit<Event, 'id' | 'host' | 'attendees' | 'isRsvpd'>) => void;
}

const CreateEventModal: React.FC<CreateEventModalProps> = ({ onClose, onCreateEvent }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [location, setLocation] = useState('');
    const [category, setCategory] = useState<Event['category']>('Meetup');
    const [image, setImage] = useState<File | null>(null);
    const [aiKeywords, setAiKeywords] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const handleGenerateDescription = async () => {
        if (!title.trim() || !aiKeywords.trim()) {
            alert('Please provide a title and some keywords for the AI.');
            return;
        }
        setIsGenerating(true);
        triggerHapticFeedback();
        const generatedDesc = await geminiService.generateEventDescription(title, aiKeywords);
        setDescription(generatedDesc);
        setIsGenerating(false);
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !description || !date || !time || !location) {
            alert('Please fill out all required fields.');
            return;
        }
        triggerHapticFeedback();
        // Use a placeholder image if none is uploaded
        const imageUrl = image ? URL.createObjectURL(image) : `https://picsum.photos/seed/${title.replace(/\s/g, '')}/600/300`;
        onCreateEvent({ title, description, date, time, location, category, image: imageUrl });
        onClose();
    };
    
    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-elevated rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-fade-in-up" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b flex justify-between items-center">
                    <h2 className="text-xl font-bold text-primary">Create a New Event</h2>
                    <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center"><Icon icon="fa-times"/></button>
                </div>
                <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-4 overflow-y-auto">
                    <div>
                        <label htmlFor="title" className="block mb-1 font-medium text-sm text-secondary">Event Title*</label>
                        <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} required className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none" />
                    </div>
                    <div>
                        <label htmlFor="description" className="block mb-1 font-medium text-sm text-secondary">Description*</label>
                        <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} required rows={5} className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none resize-y" />
                        <div className="p-3 bg-secondary rounded-lg mt-2">
                             <p className="text-sm font-medium mb-2 text-secondary">Need help? Generate with AI!</p>
                            <input type="text" value={aiKeywords} onChange={e => setAiKeywords(e.target.value)} placeholder="Enter keywords (e.g., fun, casual, networking)" className="w-full px-3 py-2 rounded-lg bg-elevated border-transparent focus:ring-2 focus:ring-primary outline-none mb-2" />
                            <button type="button" onClick={handleGenerateDescription} disabled={isGenerating} className="px-4 py-2 text-sm font-semibold text-white bg-accent rounded-lg hover:opacity-90 transition disabled:opacity-50 flex items-center gap-2">
                                <Icon icon="fa-wand-magic-sparkles" />
                                {isGenerating ? 'Generating...' : 'Generate Description'}
                            </button>
                        </div>
                    </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                             <label htmlFor="date" className="block mb-1 font-medium text-sm text-secondary">Date*</label>
                            <input type="date" id="date" value={date} onChange={e => setDate(e.target.value)} required className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none" />
                        </div>
                        <div>
                             <label htmlFor="time" className="block mb-1 font-medium text-sm text-secondary">Time*</label>
                            <input type="time" id="time" value={time} onChange={e => setTime(e.target.value)} required className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none" />
                        </div>
                    </div>
                     <div>
                        <label htmlFor="location" className="block mb-1 font-medium text-sm text-secondary">Location*</label>
                        <input type="text" id="location" value={location} onChange={e => setLocation(e.target.value)} required placeholder="e.g., Online or City Park" className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none" />
                    </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="category" className="block mb-1 font-medium text-sm text-secondary">Category</label>
                            <select id="category" value={category} onChange={e => setCategory(e.target.value as Event['category'])} className="w-full px-3 py-2 rounded-lg bg-secondary border-transparent focus:ring-2 focus:ring-primary outline-none">
                                <option>Meetup</option><option>Workshop</option><option>Conference</option><option>Social</option><option>Online</option>
                            </select>
                        </div>
                        <div>
                             <label htmlFor="image" className="block mb-1 font-medium text-sm text-secondary">Event Banner</label>
                            <input type="file" id="image" onChange={e => e.target.files && setImage(e.target.files[0])} accept="image/*" className="w-full text-sm text-primary file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-secondary" />
                        </div>
                    </div>
                </form>
                <div className="p-4 bg-secondary flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 font-semibold bg-light-gray rounded-lg hover:bg-gray transition">Cancel</button>
                    <button type="submit" onClick={handleSubmit} className="px-4 py-2 font-semibold text-white bg-primary rounded-lg hover:bg-secondary transition">Create Event</button>
                </div>
            </div>
        </div>
    );
};

interface EventCardProps {
    event: Event;
    onRsvp: (id: number) => void;
    onViewProfile: (user: User) => void;
}

const EventCard: React.FC<EventCardProps> = ({ event, onRsvp, onViewProfile }) => {
    const eventDate = new Date(event.date);
    const day = eventDate.getDate();
    const month = eventDate.toLocaleString('default', { month: 'short' }).toUpperCase();

    return (
        <div className="bg-elevated rounded-xl shadow-md overflow-hidden flex flex-col">
            <img src={event.image} alt={event.title} className="w-full h-40 object-cover" />
            <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center justify-center bg-primary text-white w-16 h-16 rounded-lg flex-shrink-0 -mt-10 shadow-lg">
                        <div className="text-2xl font-bold">{day}</div>
                        <div className="text-sm">{month}</div>
                    </div>
                    <div>
                        <span className="text-xs font-semibold text-primary bg-primary/20 px-2 py-1 rounded-full">{event.category}</span>
                        <h3 className="font-bold text-lg mt-1 text-primary">{event.title}</h3>
                    </div>
                </div>
                <p className="text-sm text-secondary mt-2 flex-1">{event.description.substring(0, 100)}...</p>
                 <div className="text-sm text-secondary mt-3 space-y-1">
                    <div className="flex items-center gap-2"><Icon icon="fa-clock" className="w-4"/> {event.time}</div>
                    <div className="flex items-center gap-2"><Icon icon="fa-map-marker-alt" className="w-4"/> {event.location}</div>
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => onViewProfile(event.host)}>
                        <img src={event.host.avatar} alt={event.host.name} className="w-4 h-4 rounded-full"/>
                        <span className="hover:underline">Hosted by {event.host.name}</span>
                    </div>
                </div>
                <div className="flex justify-between items-center mt-4 pt-3 border-t">
                    <div className="flex items-center">
                        <Icon icon="fa-users" className="text-secondary mr-2"/>
                        <span className="text-sm font-medium">{event.attendees} going</span>
                    </div>
                    <button onClick={() => onRsvp(event.id)} className={`px-4 py-2 text-sm font-semibold rounded-full transition ${event.isRsvpd ? 'bg-success text-white' : 'bg-primary text-white hover:bg-secondary'}`}>
                        <Icon icon={event.isRsvpd ? 'fa-check' : 'fa-plus'} className="mr-2"/>
                        {event.isRsvpd ? 'Going' : 'RSVP'}
                    </button>
                </div>
            </div>
        </div>
    );
};

interface EventsPageProps {
    events: Event[];
    currentUser: User;
    onCreateEvent: (eventData: Omit<Event, 'id' | 'host' | 'attendees' | 'isRsvpd'>) => void;
    onRsvp: (id: number) => void;
    onViewProfile: (user: User) => void;
}

export default function EventsPage({ events, currentUser, onCreateEvent, onRsvp, onViewProfile }: EventsPageProps) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [activeFilter, setActiveFilter] = useState<'upcoming' | 'attending' | 'hosted'>('upcoming');

    const filteredEvents = useMemo(() => {
        const now = new Date();
        switch (activeFilter) {
            case 'attending':
                return events.filter(e => e.isRsvpd && new Date(e.date) >= now);
            case 'hosted':
                return events.filter(e => e.host.handle === currentUser.handle && new Date(e.date) >= now);
            case 'upcoming':
            default:
                return events.filter(e => new Date(e.date) >= now);
        }
    }, [events, activeFilter, currentUser.handle]);

    const filters = [
        { id: 'upcoming', label: 'Upcoming', icon: 'fa-calendar-day' },
        { id: 'attending', label: 'I\'m Attending', icon: 'fa-check-circle' },
        { id: 'hosted', label: 'My Events', icon: 'fa-user-cog' },
    ];
    
    return (
        <div className="p-4 md:p-8 text-primary">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h2 className="text-3xl font-bold">Community Events</h2>
                    <p className="text-secondary">Discover and join events hosted by the ConnectSphere community.</p>
                </div>
                 <button onClick={() => { triggerHapticFeedback(); setIsCreateModalOpen(true); }} className="px-5 py-2.5 bg-primary text-white font-semibold rounded-lg hover:bg-secondary transition flex items-center gap-2 shadow-md flex-shrink-0">
                    <Icon icon="fa-plus" /> Create Event
                </button>
            </div>
            
            <div className="mb-6">
                <div className="flex flex-wrap gap-2 p-2 bg-elevated rounded-xl shadow-md">
                    {filters.map(filter => (
                        <button key={filter.id} onClick={() => { triggerHapticFeedback(); setActiveFilter(filter.id as any); }}
                            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition ${activeFilter === filter.id ? 'bg-primary text-white shadow' : 'bg-transparent hover:bg-secondary'}`}>
                            <Icon icon={filter.icon} />
                            <span>{filter.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {filteredEvents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredEvents.map(event => (
                        <EventCard key={event.id} event={event} onRsvp={onRsvp} onViewProfile={onViewProfile} />
                    ))}
                </div>
            ) : (
                <div className="bg-elevated rounded-xl shadow-md p-16 text-center mt-8">
                    <Icon icon="fa-calendar-times" className="text-6xl text-muted mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No Events Found</h3>
                    <p className="text-secondary">There are no events in this category. Why not create one?</p>
                </div>
            )}
            
            {isCreateModalOpen && <CreateEventModal onClose={() => setIsCreateModalOpen(false)} onCreateEvent={onCreateEvent} />}
        </div>
    );
}