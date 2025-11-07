
import React, { useState, useRef, useEffect } from 'react';
import type { User } from '../types';

// --- HAPTIC FEEDBACK UTILITY ---
const triggerHapticFeedback = (pattern: number | number[] = 50) => {
  if (window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(pattern);
  }
};

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

type SettingsSectionId = 'profile' | 'privacy' | 'security' | 'notifications' | 'appearance' | 'account';
type FontSize = 'small' | 'medium' | 'large';

interface SettingsPageProps {
    theme: 'light' | 'dark';
    toggleTheme: () => void;
    fontSize: FontSize;
    onFontSizeChange: (size: FontSize) => void;
    currentUser: User;
    onSaveProfile: (updatedData: Partial<User> & { socials?: User['socials'] }) => void;
}

const SettingsSidebar: React.FC<{ activeSection: SettingsSectionId, onSelect: (section: SettingsSectionId) => void }> = ({ activeSection, onSelect }) => {
    const navItems: { key: SettingsSectionId, icon: string, label: string }[] = [
        { key: 'profile', icon: 'fa-user', label: 'Profile' },
        { key: 'privacy', icon: 'fa-lock', label: 'Privacy' },
        { key: 'security', icon: 'fa-shield-alt', label: 'Security' },
        { key: 'notifications', icon: 'fa-bell', label: 'Notifications' },
        { key: 'appearance', icon: 'fa-palette', label: 'Appearance' },
        { key: 'account', icon: 'fa-cog', label: 'Account' },
    ];
    return (
        <div className="bg-elevated rounded-xl p-5 shadow-md h-fit">
            <ul className="space-y-1">
                {navItems.map(item => (
                    <li
                        key={item.key}
                        className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${activeSection === item.key ? 'bg-light-gray text-primary' : 'hover:bg-secondary'}`}
                        onClick={() => { triggerHapticFeedback(); onSelect(item.key); }}
                    >
                        <Icon icon={item.icon} className="w-5 text-center mr-3" />
                        <span className="font-medium">{item.label}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

const FormInput: React.FC<{ label: string, id: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, type?: string, disabled?: boolean }> = ({ label, id, value, onChange, type = "text", disabled = false }) => (
    <div>
        <label htmlFor={id} className="block mb-2 font-medium text-sm text-secondary">{label}</label>
        <input type={type} id={id} value={value} onChange={onChange} disabled={disabled} className="w-full px-4 py-2 rounded-lg bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none transition disabled:opacity-50 disabled:cursor-not-allowed" />
    </div>
);

const FormTextarea: React.FC<{ label: string, id: string, value: string, onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void }> = ({ label, id, value, onChange }) => (
    <div>
        <label htmlFor={id} className="block mb-2 font-medium text-sm text-secondary">{label}</label>
        <textarea id={id} value={value} onChange={onChange} rows={4} className="w-full px-4 py-2 rounded-lg bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none transition resize-vertical"></textarea>
    </div>
);

const ToggleSwitch: React.FC<{ checked?: boolean, onChange?: () => void }> = ({ checked, onChange }) => (
    <label className="relative inline-flex items-center cursor-pointer">
        <input type="checkbox" className="sr-only peer" checked={checked} onChange={onChange} />
        <div className="w-11 h-6 bg-gray-200 dark:bg-gray-600 rounded-full peer peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-primary"></div>
    </label>
);

interface ProfileFormData {
    firstName: string;
    lastName: string;
    bio: string;
    website: string;
    xHandle: string;
    instagramUrl: string;
    linkedinUrl: string;
    avatar: string;
}

export default function SettingsPage({ theme, toggleTheme, fontSize, onFontSizeChange, currentUser, onSaveProfile }: SettingsPageProps) {
    const [activeSection, setActiveSection] = useState<SettingsSectionId>('profile');
    const [isSaved, setIsSaved] = useState(false);

    // Profile State
    const [formData, setFormData] = useState<ProfileFormData>({
        firstName: '', lastName: '', bio: '', website: '',
        xHandle: '', instagramUrl: '', linkedinUrl: '',
        avatar: currentUser.avatar || ''
    });

    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // Privacy State
    const [isPrivate, setIsPrivate] = useState(false);
    const [showActivity, setShowActivity] = useState(true);
    const [friendListVisibility, setFriendListVisibility] = useState('friends');
    
    // Notifications State
    const [pushNotifications, setPushNotifications] = useState(true);
    const [emailNotifications, setEmailNotifications] = useState(false);
    const [newFollowerNotifications, setNewFollowerNotifications] = useState(true);

    // Effect to sync state with props when currentUser changes
    useEffect(() => {
        if (currentUser) {
            setFormData({
                firstName: currentUser.name.split(' ')[0] || '',
                lastName: currentUser.name.split(' ').slice(1).join(' ') || '',
                bio: currentUser.bio || '',
                website: currentUser.website || '',
                xHandle: currentUser.socials?.x?.split('/').pop() || '',
                instagramUrl: currentUser.socials?.instagram || '',
                linkedinUrl: currentUser.socials?.linkedin || '',
                avatar: currentUser.avatar,
            });
        }
    }, [currentUser]);

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({...prev, avatar: reader.result as string}));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveAvatar = () => {
        triggerHapticFeedback();
        setFormData(prev => ({...prev, avatar: 'https://i.pravatar.cc/150?u=default-avatar'}));
    };

    const handleSaveChanges = () => {
        triggerHapticFeedback();
        onSaveProfile({
            name: `${formData.firstName} ${formData.lastName}`.trim(),
            bio: formData.bio,
            website: formData.website,
            avatar: formData.avatar,
            socials: {
                x: formData.xHandle ? `https://twitter.com/${formData.xHandle}` : undefined,
                instagram: formData.instagramUrl || undefined,
                linkedin: formData.linkedinUrl || undefined,
            }
        });
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2000);
    };

    const renderSection = () => {
        switch (activeSection) {
            case 'profile': return (
                <div>
                    <h2 className="text-xl font-semibold mb-6 pb-3 border-b text-primary">Profile Information</h2>
                    <div className="flex items-center flex-wrap gap-6 mb-8">
                        <img src={formData.avatar} alt="Profile Picture" className="w-20 h-20 rounded-full" />
                        <div>
                            <input type="file" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" accept="image/*" />
                            <div className="flex gap-2">
                                <button onClick={() => { triggerHapticFeedback(); fileInputRef.current?.click(); }} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-secondary transition">Change Photo</button>
                                <button onClick={handleRemoveAvatar} className="px-4 py-2 text-sm font-medium bg-light-gray text-primary rounded-lg hover:bg-gray transition">Remove</button>
                            </div>
                            <p className="text-xs text-secondary mt-2">Recommended: Square JPG, PNG, at least 500x500 pixels</p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormInput label="First Name" id="first-name" value={formData.firstName} onChange={e => setFormData(p => ({...p, firstName: e.target.value}))} />
                            <FormInput label="Last Name" id="last-name" value={formData.lastName} onChange={e => setFormData(p => ({...p, lastName: e.target.value}))} />
                        </div>
                        <FormInput label="Username" id="username" value={currentUser.handle} onChange={() => {}} disabled />
                        <FormTextarea label="Bio" id="bio" value={formData.bio} onChange={e => setFormData(p => ({...p, bio: e.target.value}))} />
                        
                        <div className="pt-4 border-t">
                            <h3 className="text-lg font-semibold mt-2 mb-4 text-primary">Links & Socials</h3>
                            <div className="space-y-4">
                                <FormInput label="Website URL" id="website" value={formData.website} onChange={e => setFormData(p => ({...p, website: e.target.value}))} />
                                <div>
                                    <label htmlFor="x_handle" className="block mb-2 font-medium text-sm text-secondary">X Handle</label>
                                    <div className="flex items-center rounded-lg bg-secondary focus-within:ring-2 focus-within:ring-primary transition">
                                        <span className="pl-4 text-secondary">@</span>
                                        <input 
                                            type="text" 
                                            id="x_handle" 
                                            value={formData.xHandle}
                                            onChange={e => setFormData(p => ({...p, xHandle: e.target.value}))}
                                            placeholder="your_handle"
                                            className="w-full pl-1 pr-4 py-2 bg-transparent text-primary outline-none"
                                        />
                                    </div>
                                </div>
                                <FormInput label="Instagram URL" id="instagram" value={formData.instagramUrl} onChange={e => setFormData(p => ({...p, instagramUrl: e.target.value}))} />
                                <FormInput label="LinkedIn URL" id="linkedin" value={formData.linkedinUrl} onChange={e => setFormData(p => ({...p, linkedinUrl: e.target.value}))} />
                            </div>
                        </div>
                        <div className="flex items-center gap-4 !mt-6">
                            <button onClick={handleSaveChanges} className="px-5 py-2 font-semibold text-white bg-primary rounded-lg hover:bg-secondary transition">Save Changes</button>
                            {isSaved && <div className="text-success font-semibold animate-fade-in-up">✓ Saved!</div>}
                        </div>
                    </div>
                </div>
            );
            case 'privacy': return (
                <div>
                    <h2 className="text-xl font-semibold mb-6 pb-3 border-b text-primary">Privacy Settings</h2>
                    <div className="space-y-4 divide-y">
                        <div className="flex justify-between items-center pt-4 first:pt-0">
                            <div>
                                <h3 className="font-medium text-primary">Private Account</h3>
                                <p className="text-sm text-secondary">Only approved followers can see your posts</p>
                            </div>
                            <ToggleSwitch checked={isPrivate} onChange={() => { triggerHapticFeedback(); setIsPrivate(p => !p); }} />
                        </div>
                        <div className="flex justify-between items-center pt-4">
                            <div>
                                <h3 className="font-medium text-primary">Show Activity Status</h3>
                                <p className="text-sm text-secondary">Allow friends to see when you're active</p>
                            </div>
                            <ToggleSwitch checked={showActivity} onChange={() => { triggerHapticFeedback(); setShowActivity(p => !p); }} />
                        </div>
                        <div className="flex justify-between items-center pt-4">
                            <div>
                                <h3 className="font-medium text-primary">Who can see your friends list?</h3>
                                <p className="text-sm text-secondary">Control who can see your connections</p>
                            </div>
                            <select value={friendListVisibility} onChange={(e) => { triggerHapticFeedback(); setFriendListVisibility(e.target.value); }} className="px-3 py-2 rounded-lg bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none">
                                <option value="everyone">Everyone</option>
                                <option value="friends">Friends Only</option>
                                <option value="me">Only Me</option>
                            </select>
                        </div>
                    </div>
                </div>
            );
            case 'security': return (
                 <div>
                    <h2 className="text-xl font-semibold mb-6 pb-3 border-b text-primary">Security Settings</h2>
                     <div className="space-y-4 divide-y">
                         <div className="flex justify-between items-center pt-4 first:pt-0">
                             <div>
                                 <h3 className="font-medium text-primary">Two-Factor Authentication</h3>
                                 <p className="text-sm text-secondary">Add an extra layer of security to your account.</p>
                             </div>
                             <button onClick={() => triggerHapticFeedback()} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-secondary transition">Set Up</button>
                         </div>
                         <div className="flex justify-between items-center pt-4">
                             <div>
                                 <h3 className="font-medium text-primary">Active Sessions</h3>
                                 <p className="text-sm text-secondary">Review and manage devices logged into your account.</p>
                             </div>
                             <button onClick={() => triggerHapticFeedback()} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-secondary transition">Manage</button>
                         </div>
                     </div>
                 </div>
            );
            case 'notifications': return (
                 <div>
                    <h2 className="text-xl font-semibold mb-6 pb-3 border-b text-primary">Notification Preferences</h2>
                     <div className="space-y-4 divide-y">
                         <div className="flex justify-between items-center pt-4 first:pt-0">
                             <div>
                                 <h3 className="font-medium text-primary">Push Notifications</h3>
                                 <p className="text-sm text-secondary">Receive notifications when you're not active</p>
                             </div>
                             <ToggleSwitch checked={pushNotifications} onChange={() => { triggerHapticFeedback(); setPushNotifications(p => !p); }} />
                         </div>
                         <div className="flex justify-between items-center pt-4">
                             <div>
                                 <h3 className="font-medium text-primary">Email Notifications</h3>
                                 <p className="text-sm text-secondary">Get important updates via email</p>
                             </div>
                             <ToggleSwitch checked={emailNotifications} onChange={() => { triggerHapticFeedback(); setEmailNotifications(p => !p); }} />
                         </div>
                         <div className="flex justify-between items-center pt-4">
                             <div>
                                 <h3 className="font-medium text-primary">New Follower Notifications</h3>
                                 <p className="text-sm text-secondary">When someone follows you</p>
                             </div>
                             <ToggleSwitch checked={newFollowerNotifications} onChange={() => { triggerHapticFeedback(); setNewFollowerNotifications(p => !p); }} />
                         </div>
                     </div>
                 </div>
            );
            case 'appearance': return (
                 <div>
                    <h2 className="text-xl font-semibold mb-6 pb-3 border-b text-primary">Appearance</h2>
                     <div className="space-y-4 divide-y">
                         <div className="flex justify-between items-center pt-4 first:pt-0">
                             <div>
                                 <h3 className="font-medium text-primary">Dark Mode</h3>
                                 <p className="text-sm text-secondary">Switch between light and dark themes</p>
                             </div>
                             <ToggleSwitch checked={theme === 'dark'} onChange={toggleTheme} />
                         </div>
                         <div className="flex justify-between items-center pt-4">
                             <div>
                                 <h3 className="font-medium text-primary">Font Size</h3>
                                 <p className="text-sm text-secondary">Adjust the text size across the application</p>
                             </div>
                             <select 
                                className="px-3 py-2 rounded-lg bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none" 
                                value={fontSize}
                                onChange={(e) => {
                                    triggerHapticFeedback();
                                    onFontSizeChange(e.target.value as FontSize);
                                }}
                             >
                                 <option value="small">Small</option>
                                 <option value="medium">Medium</option>
                                 <option value="large">Large</option>
                             </select>
                         </div>
                     </div>
                 </div>
            );
             case 'account': return (
                 <div>
                    <h2 className="text-xl font-semibold mb-6 pb-3 border-b text-primary">Account Management</h2>
                     <div className="space-y-4 divide-y">
                         <div className="flex justify-between items-center pt-4 first:pt-0">
                             <div>
                                 <h3 className="font-medium text-primary">Change Password</h3>
                                 <p className="text-sm text-secondary">Update your password regularly</p>
                             </div>
                             <button onClick={() => triggerHapticFeedback()} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-secondary transition">Change</button>
                         </div>
                          <div className="flex justify-between items-center pt-4">
                            <div>
                                <h3 className="font-medium text-primary">Change Email</h3>
                                <p className="text-sm text-secondary">Update the email address associated with your account</p>
                            </div>
                            <button onClick={() => triggerHapticFeedback()} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-secondary transition">Change</button>
                        </div>
                        <div className="flex justify-between items-center pt-4">
                            <div>
                                <h3 className="font-medium text-primary">Change Phone Number</h3>
                                <p className="text-sm text-secondary">Update the phone number for account recovery</p>
                            </div>
                            <button onClick={() => triggerHapticFeedback()} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-secondary transition">Change</button>
                        </div>
                         <div className="flex justify-between items-center pt-4">
                             <div>
                                 <h3 className="font-medium text-primary">Download Your Data</h3>
                                 <p className="text-sm text-secondary">Get a copy of your ConnectSphere data</p>
                             </div>
                             <button onClick={() => triggerHapticFeedback()} className="px-4 py-2 text-sm font-medium bg-light-gray text-primary rounded-lg hover:bg-gray transition">Request Data</button>
                         </div>
                     </div>
                     <div className="mt-8 p-4 border border-danger/50 bg-danger/10 rounded-lg">
                         <h3 className="font-semibold text-danger">Danger Zone</h3>
                         <p className="text-sm text-danger mt-1 mb-3">Once you delete your account, there is no going back. Please be certain.</p>
                         <button onClick={() => triggerHapticFeedback()} className="px-4 py-2 text-sm font-medium text-white bg-danger rounded-lg hover:opacity-90 transition">Deactivate Account</button>
                     </div>
                 </div>
            );
            default: return null;
        }
    };

    return (
        <div className="p-4 md:p-6 font-sans text-primary">
            <div className="max-w-5xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold">Account Settings</h1>
                    <p className="text-secondary">Manage your account settings and preferences</p>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-8">
                    <SettingsSidebar activeSection={activeSection} onSelect={setActiveSection} />
                    <div className="bg-elevated rounded-xl p-6 shadow-md">
                        {renderSection()}
                    </div>
                </div>
            </div>
        </div>
    );
}
