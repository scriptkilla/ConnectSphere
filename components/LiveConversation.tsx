import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getAiClientForLive } from '../services/geminiService';
import { LiveSession, LiveServerMessage, Modality, Blob } from "@google/genai";

// --- Audio Helper Functions ---

function encode(bytes: Uint8Array): string {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function decode(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
        const channelData = buffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
            channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
    }
    return buffer;
}

function createBlob(data: Float32Array): Blob {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = data[i] * 32768;
    }
    return {
        data: encode(new Uint8Array(int16.buffer)),
        mimeType: 'audio/pcm;rate=16000',
    };
}

const blobToBase64 = (blob: globalThis.Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = (reader.result as string).split(',')[1];
            resolve(base64String);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};


// --- HAPTIC FEEDBACK UTILITY ---
const triggerHapticFeedback = (pattern: number | number[] = 50) => {
  if (window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(pattern);
  }
};

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;


// --- Component ---

const FRAME_RATE = 5; // Send 5 frames per second to Gemini
const JPEG_QUALITY = 0.7;

interface LiveConversationProps {
    onStartStream: () => void;
}

export default function LiveConversation({ onStartStream }: LiveConversationProps) {
    const [isConnecting, setIsConnecting] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoEnabled, setIsVideoEnabled] = useState(true);
    const [transcription, setTranscription] = useState<{ user: string, model: string }[]>([]);
    const [currentTurn, setCurrentTurn] = useState({ user: '', model: '' });

    const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
    const localStreamRef = useRef<MediaStream | null>(null);
    const audioContextRefs = useRef<{ input: AudioContext | null, output: AudioContext | null, scriptProcessor: ScriptProcessorNode | null, analyser: AnalyserNode | null }>({ input: null, output: null, scriptProcessor: null, analyser: null });
    const nextStartTimeRef = useRef(0);
    const sourcesRef = useRef(new Set<AudioBufferSourceNode>());
    const frameIntervalRef = useRef<number | null>(null);
    
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const geminiCanvasRef = useRef<HTMLCanvasElement>(null);
    const animationFrameRef = useRef<number | null>(null);
    const [hasVideoCapability, setHasVideoCapability] = useState(false);

    const cleanup = useCallback(() => {
        console.log("Cleaning up resources...");
        if (sessionPromiseRef.current) {
            sessionPromiseRef.current.then(session => session.close()).catch(e => console.error("Error closing session:", e));
            sessionPromiseRef.current = null;
        }
        localStreamRef.current?.getTracks().forEach(track => track.stop());
        localStreamRef.current = null;
        
        if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
        frameIntervalRef.current = null;

        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
        
        audioContextRefs.current.scriptProcessor?.disconnect();
        audioContextRefs.current.input?.close();
        audioContextRefs.current.output?.close();
        audioContextRefs.current = { input: null, output: null, scriptProcessor: null, analyser: null };
        
        sourcesRef.current.forEach(source => source.stop());
        sourcesRef.current.clear();
        nextStartTimeRef.current = 0;

        setIsActive(false);
        setIsConnecting(false);
    }, []);

    const stopConversation = () => {
        triggerHapticFeedback();
        cleanup();
    };

    const drawVisualizer = useCallback(() => {
        if (!isActive || !audioContextRefs.current.analyser || !geminiCanvasRef.current) return;

        const analyser = audioContextRefs.current.analyser;
        const canvas = geminiCanvasRef.current;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        
        analyser.getByteFrequencyData(dataArray);

        ctx.fillStyle = 'var(--bg-elevated)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const barWidth = (canvas.width / bufferLength) * 2.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
            barHeight = dataArray[i];
            
            const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
            const r = parseInt(primaryColor.slice(1, 3), 16);
            const g = parseInt(primaryColor.slice(3, 5), 16);
            const b = parseInt(primaryColor.slice(5, 7), 16);

            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${barHeight / 255})`;
            ctx.fillRect(x, canvas.height - barHeight / 2, barWidth, barHeight / 2);
            x += barWidth + 1;
        }

        animationFrameRef.current = requestAnimationFrame(drawVisualizer);
    }, [isActive]);

    const startConversation = async () => {
        triggerHapticFeedback();
        if (isActive || isConnecting) return;
    
        setIsConnecting(true);
        setTranscription([]);
        setCurrentTurn({ user: '', model: '' });
    
        let stream: MediaStream;
        let hasVideo = false;
    
        try {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
                hasVideo = true;
            } catch (err) {
                console.warn("Could not get audio and video stream, falling back to audio-only.", err);
                if (err instanceof DOMException && (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError' || err.name === 'NotReadableError')) {
                    stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
                    hasVideo = false;
                } else {
                    throw err;
                }
            }
    
            localStreamRef.current = stream;
            setHasVideoCapability(hasVideo);
            if (localVideoRef.current && hasVideo) {
                localVideoRef.current.srcObject = stream;
            }
            
            setIsVideoEnabled(hasVideo);
            setIsMuted(false);

            const inputAudioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
            const outputAudioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
            const analyser = outputAudioContext.createAnalyser();
            analyser.fftSize = 256;
            analyser.connect(outputAudioContext.destination);

            audioContextRefs.current = { input: inputAudioContext, output: outputAudioContext, scriptProcessor: null, analyser };

            const ai = getAiClientForLive();
            
            const sessionPromise = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: () => {
                        console.log("Session opened.");
                        setIsConnecting(false);
                        setIsActive(true);
                        
                        if(geminiCanvasRef.current) {
                            geminiCanvasRef.current.width = geminiCanvasRef.current.offsetWidth;
                            geminiCanvasRef.current.height = geminiCanvasRef.current.offsetHeight;
                        }
                        animationFrameRef.current = requestAnimationFrame(drawVisualizer);
                        
                        const source = inputAudioContext.createMediaStreamSource(stream);
                        const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                        audioContextRefs.current.scriptProcessor = scriptProcessor;

                        scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            sessionPromise.then((session) => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };
                        source.connect(scriptProcessor);
                        scriptProcessor.connect(inputAudioContext.destination);

                        if (hasVideo) {
                            const captureCanvas = document.createElement('canvas');
                            const ctx = captureCanvas.getContext('2d');
                            frameIntervalRef.current = window.setInterval(() => {
                                 if (!isVideoEnabled || !localVideoRef.current || !ctx) return;

                                 captureCanvas.width = localVideoRef.current.videoWidth;
                                 captureCanvas.height = localVideoRef.current.videoHeight;
                                 ctx.drawImage(localVideoRef.current, 0, 0, captureCanvas.width, captureCanvas.height);
                                 
                                 captureCanvas.toBlob(async (blob) => {
                                     if (blob) {
                                         const base64Data = await blobToBase64(blob);
                                         sessionPromise.then((session) => {
                                             session.sendRealtimeInput({
                                                 media: { data: base64Data, mimeType: 'image/jpeg'}
                                             });
                                         });
                                     }
                                 }, 'image/jpeg', JPEG_QUALITY);
                            }, 1000 / FRAME_RATE);
                        }
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                        if (audioData && audioContextRefs.current.output && audioContextRefs.current.analyser) {
                            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioContextRefs.current.output.currentTime);
                            const audioBuffer = await decodeAudioData(decode(audioData), audioContextRefs.current.output, 24000, 1);
                            const source = audioContextRefs.current.output.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(audioContextRefs.current.analyser);
                            source.addEventListener('ended', () => sourcesRef.current.delete(source));
                            source.start(nextStartTimeRef.current);
                            nextStartTimeRef.current += audioBuffer.duration;
                            sourcesRef.current.add(source);
                        }

                        if (message.serverContent?.inputTranscription) {
                            setCurrentTurn(prev => ({...prev, user: prev.user + message.serverContent.inputTranscription.text}));
                        }
                        if (message.serverContent?.outputTranscription) {
                            setCurrentTurn(prev => ({...prev, model: prev.model + message.serverContent.outputTranscription.text}));
                        }
                        if (message.serverContent?.turnComplete) {
                            const finalTurn = { ...currentTurn };
                             if (message.serverContent.inputTranscription) {
                                finalTurn.user += message.serverContent.inputTranscription.text;
                            }
                            if (message.serverContent.outputTranscription) {
                                finalTurn.model += message.serverContent.outputTranscription.text;
                            }
                            setTranscription(prev => [...prev, finalTurn]);
                            setCurrentTurn({ user: '', model: '' });
                        }
                    },
                    onerror: (e: ErrorEvent) => { console.error("Session error:", e); cleanup(); },
                    onclose: () => { console.log("Session closed."); cleanup(); },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                }
            });
            sessionPromiseRef.current = sessionPromise;
        } catch (error) {
            console.error("Failed to start conversation:", error);
            let errorMessage = "Could not access camera/microphone. Please check permissions.";
            if (error instanceof DOMException) {
                if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
                    errorMessage = "No camera or microphone found. Please connect a device and try again.";
                } else if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
                    errorMessage = "Permission to use camera/microphone was denied. Please allow access in your browser settings.";
                } else if (error.name === 'NotReadableError') {
                    errorMessage = "Your camera or microphone is already in use by another application.";
                }
            }
            alert(errorMessage);
            cleanup();
        }
    };
    
    useEffect(() => {
        return () => cleanup();
    }, [cleanup]);

    const toggleMute = () => {
        if (!localStreamRef.current) return;
        localStreamRef.current.getAudioTracks().forEach(track => track.enabled = !track.enabled);
        setIsMuted(prev => !prev);
    };

    const toggleVideo = () => {
        if (!localStreamRef.current || !hasVideoCapability) return;
        localStreamRef.current.getVideoTracks().forEach(track => track.enabled = !track.enabled);
        setIsVideoEnabled(prev => !prev);
    };

    return (
        <div className="p-4 md:p-6 h-[calc(100vh-4rem)] flex flex-col">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                <div>
                    <h2 className="text-3xl font-bold">Live AI Conversation</h2>
                    <p className="text-secondary">Speak directly with Gemini and get real-time audio responses.</p>
                </div>
                <button onClick={onStartStream} className="px-5 py-2.5 bg-danger text-white font-semibold rounded-lg hover:opacity-90 transition flex items-center gap-2 shadow-md flex-shrink-0">
                    <Icon icon="fa-broadcast-tower" /> Go Live to Public
                </button>
            </div>
            
            <div className="flex-1 bg-elevated rounded-xl shadow-md p-4 flex flex-col justify-center items-center gap-4 relative overflow-hidden">
                {!isActive && !isConnecting && (
                    <div className="text-center">
                        <Icon icon="fa-video" className="text-6xl text-muted mb-4"/>
                        <h3 className="text-xl font-semibold mb-2">Ready to start?</h3>
                        <p className="text-secondary mb-6">Click the button below to start a live video call with Gemini.</p>
                         <button onClick={startConversation} className="px-6 py-3 bg-success text-white font-semibold rounded-lg hover:opacity-90 flex items-center gap-2 mx-auto">
                             <Icon icon='fa-video' />
                            Start Video Call
                        </button>
                    </div>
                )}
                 {isConnecting && (
                     <div className="text-center">
                         <Icon icon="fa-spinner fa-spin" className="text-6xl text-muted mb-4"/>
                         <h3 className="text-xl font-semibold mb-2">Connecting...</h3>
                         <p className="text-secondary">Getting your camera and microphone ready.</p>
                     </div>
                )}

                {isActive && (
                    <>
                        <canvas ref={geminiCanvasRef} className="absolute top-0 left-0 w-full h-full bg-dark object-cover z-0"></canvas>
                        {hasVideoCapability && (
                           <video ref={localVideoRef} autoPlay playsInline muted className={`absolute top-4 right-4 w-32 h-44 md:w-48 md:h-64 bg-black rounded-lg shadow-lg object-cover z-20 transition-opacity ${isVideoEnabled ? 'opacity-100' : 'opacity-0'}`}></video>
                        )}
                        
                        <div className="absolute top-4 left-4 right-40 md:right-52 bottom-24 overflow-y-auto z-10 p-4 text-white font-medium text-shadow space-y-2 bg-black/30 rounded-lg backdrop-blur-sm">
                             {transcription.map((turn, i) => (
                                <div key={i}>
                                    <p><strong className="opacity-80">You:</strong> {turn.user}</p>
                                    <p><strong className="opacity-80">Gemini:</strong> {turn.model}</p>
                                </div>
                            ))}
                             {(currentTurn.user || currentTurn.model) &&
                                <div>
                                    <p className="opacity-70"><strong className="opacity-80">You:</strong> {currentTurn.user}</p>
                                    <p className="opacity-70"><strong className="opacity-80">Gemini:</strong> {currentTurn.model}</p>
                                </div>
                             }
                        </div>

                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-black/50 p-3 rounded-full z-30 backdrop-blur-sm">
                            <button onClick={toggleMute} className={`w-12 h-12 rounded-full flex items-center justify-center text-white transition ${isMuted ? 'bg-danger' : 'bg-white/30'}`}>
                                <Icon icon={isMuted ? 'fa-microphone-slash' : 'fa-microphone'} />
                            </button>
                             <button onClick={toggleVideo} disabled={!hasVideoCapability} className={`w-12 h-12 rounded-full flex items-center justify-center text-white transition ${!isVideoEnabled ? 'bg-danger' : 'bg-white/30'} disabled:opacity-50 disabled:cursor-not-allowed`}>
                                <Icon icon={isVideoEnabled ? 'fa-video' : 'fa-video-slash'} />
                            </button>
                             <button onClick={stopConversation} className="w-16 h-12 rounded-full flex items-center justify-center text-white bg-danger hover:opacity-90">
                                <Icon icon="fa-phone-slash" />
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}