

import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import * as geminiService from '../services/geminiService';
import { Chat } from '@google/genai';

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

// --- HAPTIC FEEDBACK UTILITY ---
const triggerHapticFeedback = (pattern: number | number[] = 50) => {
  if (window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(pattern);
  }
};

interface GeminiChatWidgetProps {
    onClose: () => void;
}

export default function GeminiChatWidget({ onClose }: GeminiChatWidgetProps) {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { sender: 'gemini', text: "Hello! I'm your Gemini assistant. How can I help you today?" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [targetLanguage, setTargetLanguage] = useState('none');
    const chatRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    
    const languages = [
        { code: 'none', name: 'No Translation' },
        { code: 'es', name: 'Spanish' },
        { code: 'fr', name: 'French' },
        { code: 'de', name: 'German' },
        { code: 'ja', name: 'Japanese' },
        { code: 'zh', name: 'Chinese' },
        { code: 'it', name: 'Italian' },
        { code: 'pt', name: 'Portuguese' },
        { code: 'ru', name: 'Russian' },
    ];

    useEffect(() => {
        chatRef.current = geminiService.createChat();
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;
        triggerHapticFeedback();
        
        const userMessage: ChatMessage = { sender: 'user', text: input };
        let messageToSend = input;

        setIsLoading(true);

        if (targetLanguage !== 'none') {
            const translatedInput = await geminiService.translateText(input, targetLanguage);
            userMessage.translation = translatedInput;
            messageToSend = translatedInput;
        }

        setMessages(prev => [...prev, userMessage]);
        setInput('');

        try {
            if (chatRef.current) {
                const response = await chatRef.current.sendMessage({ message: messageToSend });
                const geminiMessage: ChatMessage = { sender: 'gemini', text: response.text };
                
                if (targetLanguage !== 'none') {
                    const translatedResponse = await geminiService.translateText(response.text, "English");
                    geminiMessage.translation = translatedResponse;
                }

                setMessages(prev => [...prev, geminiMessage]);
            }
        } catch (error) {
            console.error("Gemini chat error:", error);
            const errorMessage: ChatMessage = { sender: 'gemini', text: "Sorry, I encountered an error. Please try again." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed bottom-5 right-5 w-80 md:w-96 h-[28rem] md:h-[32rem] bg-elevated rounded-2xl shadow-2xl flex flex-col z-40 animate-fade-in-up">
            <div className="p-4 bg-gradient-to-r from-primary to-secondary text-white flex justify-between items-center rounded-t-2xl">
                <h3 className="font-bold text-lg">Gemini Assistant</h3>
                <button onClick={() => { triggerHapticFeedback(); onClose(); }} className="text-white hover:text-gray-200">
                    <Icon icon="fa-times" />
                </button>
            </div>
             <div className="p-2 border-b flex items-center gap-2 text-primary">
                <Icon icon="fa-language" className="ml-2"/>
                <select 
                    value={targetLanguage} 
                    onChange={e => setTargetLanguage(e.target.value)}
                    className="w-full p-1 text-sm rounded bg-secondary border-transparent focus:ring-1 focus:ring-primary outline-none"
                >
                    {languages.map(lang => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
                </select>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-2xl text-primary ${msg.sender === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-light-gray rounded-bl-none'}`}>
                           <p>{msg.text}</p>
                           {msg.translation && (
                                <p className="text-xs italic mt-2 pt-2 border-t border-white/30">
                                    {msg.sender === 'user' ? `(Translated: ${msg.translation})` : `(Translated to English: ${msg.translation})`}
                                </p>
                            )}
                        </div>
                    </div>
                ))}
                {isLoading && (
                     <div className="flex gap-2 justify-start">
                         <div className="p-3 rounded-2xl bg-light-gray rounded-bl-none">
                            <div className="flex items-center justify-center gap-1">
                                <span className="h-2 w-2 bg-gray rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="h-2 w-2 bg-gray rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="h-2 w-2 bg-gray rounded-full animate-bounce"></span>
                            </div>
                         </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-3 border-t flex items-center gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask Gemini..."
                    className="flex-1 px-4 py-2 bg-secondary rounded-full outline-none focus:ring-2 focus:ring-primary transition text-primary"
                />
                <button onClick={handleSend} disabled={isLoading} className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center hover:bg-secondary disabled:opacity-50 transition">
                    <Icon icon="fa-paper-plane" />
                </button>
            </div>
        </div>
    );
}