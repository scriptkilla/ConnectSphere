import React, { useMemo } from 'react';
import type { User } from '../types';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;
const triggerHapticFeedback = (pattern: number | number[] = 50) => {
    if (window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(pattern);
    }
};

interface PageCardProps {
    page: User;
    onViewPage: (page: User) => void;
}

const PageCard: React.FC<PageCardProps> = ({ page, onViewPage }) => (
    <div 
        className="bg-elevated rounded-xl shadow-md p-4 flex items-center gap-4 cursor-pointer transition transform hover:-translate-y-1 hover:shadow-lg"
        onClick={() => onViewPage(page)}
    >
        <img src={page.avatar} alt={page.name} className="w-16 h-16 rounded-lg object-cover" />
        <div className="flex-1">
            <h4 className="font-bold text-primary hover:underline">{page.name}</h4>
            <p className="text-sm text-secondary">{page.title}</p>
            <p className="text-xs text-muted mt-1">{page.stats?.followers} Likes</p>
        </div>
    </div>
);

interface PagesHubPageProps {
    allUsers: User[];
    currentUser: User;
    likedPageHandles: string[];
    onViewPage: (page: User) => void;
    onCreatePage: () => void;
}

export default function PagesHubPage({ allUsers, currentUser, likedPageHandles, onViewPage, onCreatePage }: PagesHubPageProps) {

    const { allPages, managedPages, likedPages, discoverPages } = useMemo(() => {
        const pages = allUsers.filter(u => u.isPageAccount);
        const managed = pages.filter(p => p.admins?.includes(currentUser.handle));
        const liked = pages.filter(p => likedPageHandles.includes(p.handle));
        const discover = pages.filter(p => !p.admins?.includes(currentUser.handle) && !likedPageHandles.includes(p.handle));
        return { allPages: pages, managedPages: managed, likedPages: liked, discoverPages: discover };
    }, [allUsers, currentUser, likedPageHandles]);

    return (
        <div className="p-4 md:p-8 text-primary">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h2 className="text-3xl font-bold">Pages</h2>
                    <p className="text-secondary">Create and manage pages for your brand, business, or community.</p>
                </div>
                 <button onClick={() => { triggerHapticFeedback(); onCreatePage(); }} className="px-5 py-2.5 bg-primary text-white font-semibold rounded-lg hover:bg-secondary transition flex items-center gap-2 shadow-md flex-shrink-0">
                    <Icon icon="fa-plus" /> Create a Page
                </button>
            </div>

            <div className="space-y-8">
                {managedPages.length > 0 && (
                    <section>
                        <h3 className="text-xl font-semibold mb-4 pb-2 border-b">Pages You Manage</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {managedPages.map(page => <PageCard key={page.handle} page={page} onViewPage={onViewPage} />)}
                        </div>
                    </section>
                )}

                {likedPages.length > 0 && (
                    <section>
                        <h3 className="text-xl font-semibold mb-4 pb-2 border-b">Pages You Like</h3>
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {likedPages.map(page => <PageCard key={page.handle} page={page} onViewPage={onViewPage} />)}
                        </div>
                    </section>
                )}
                
                 {discoverPages.length > 0 && (
                    <section>
                        <h3 className="text-xl font-semibold mb-4 pb-2 border-b">Discover Pages</h3>
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {discoverPages.map(page => <PageCard key={page.handle} page={page} onViewPage={onViewPage} />)}
                        </div>
                    </section>
                )}

                {allPages.length === 0 && (
                     <div className="bg-elevated rounded-xl shadow-md p-16 text-center mt-8">
                        <Icon icon="fa-flag" className="text-6xl text-muted mb-4" />
                        <h3 className="text-xl font-semibold mb-2">No Pages Yet</h3>
                        <p className="text-secondary">Be the first to create a page on ConnectSphere!</p>
                    </div>
                )}
            </div>
        </div>
    );
}