import React, { useState, useRef, useCallback, useEffect } from 'react';
import * as geminiService from '../services/geminiService';

// --- HAPTIC FEEDBACK UTILITY ---
const triggerHapticFeedback = (pattern: number | number[] = 50) => {
    if (window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(pattern);
    }
};

const Icon: React.FC<{ icon: string; className?: string }> = ({ icon, className }) => <i className={`fas ${icon} ${className || ''}`}></i>;

const LoadingSpinner: React.FC = () => (
    <div className="flex items-center justify-center gap-2 text-secondary">
        <Icon icon="fa-spinner fa-spin" />
        <span>Working on it...</span>
    </div>
);

const FileUploader: React.FC<{ onFileSelect: (file: File) => void; file: File | null; accept: string }> = ({ onFileSelect, file, accept }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragOver, setDragOver] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onFileSelect(e.target.files[0]);
        }
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragOver(true);
        } else if (e.type === "dragleave") {
            setDragOver(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onFileSelect(e.dataTransfer.files[0]);
        }
    };

    return (
        <div 
            onDragEnter={handleDrag} 
            onDragLeave={handleDrag} 
            onDragOver={handleDrag} 
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`w-full p-6 border-2 border-dashed rounded-lg cursor-pointer text-center transition-colors ${dragOver ? 'border-primary bg-primary/10' : 'border-secondary hover:border-primary'}`}
        >
            <input
                ref={inputRef}
                type="file"
                className="hidden"
                onChange={handleFileChange}
                accept={accept}
            />
            {file ? (
                <div>
                    <p className="text-primary font-medium">{file.name}</p>
                    <p className="text-secondary text-sm">({(file.size / 1024).toFixed(2)} KB)</p>
                </div>
            ) : (
                <div className="text-secondary">
                    <Icon icon="fa-upload" className="text-2xl mb-2" />
                    <p>Drag & drop a file here, or click to select</p>
                </div>
            )}
        </div>
    );
};

// --- Tool Components ---

const TextGenerationTool: React.FC = () => {
    const [prompt, setPrompt] = useState('Write a short, engaging social media post about the future of AI.');
    const [result, setResult] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerate = async () => {
        if (!prompt.trim()) return;
        triggerHapticFeedback();
        setIsLoading(true);
        setResult('');
        const text = await geminiService.generateText(prompt);
        setResult(text);
        setIsLoading(false);
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Smart Content Creation</h3>
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Enter your prompt here..."
                className="w-full p-3 mb-4 rounded-lg bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none resize-y min-h-[100px] transition"
            />
            <button onClick={handleGenerate} disabled={isLoading} className="px-5 py-2 font-semibold text-white bg-primary rounded-lg hover:bg-secondary transition disabled:opacity-50">
                Generate Text
            </button>
            {isLoading && <div className="mt-4"><LoadingSpinner /></div>}
            {result && (
                <div className="mt-6 p-4 bg-secondary rounded-lg">
                    <h4 className="font-semibold mb-2">Result:</h4>
                    <p className="text-primary whitespace-pre-wrap">{result}</p>
                </div>
            )}
        </div>
    );
};

const ImageAnalysisTool: React.FC = () => {
    const [prompt, setPrompt] = useState('What is in this image? Describe it in detail.');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [result, setResult] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const handleFileSelect = (file: File) => {
        setImageFile(file);
        setImageUrl(URL.createObjectURL(file));
    };
    
    const handleAnalyze = async () => {
        if (!prompt.trim() || !imageFile) return;
        triggerHapticFeedback();
        setIsLoading(true);
        setResult('');
        const text = await geminiService.analyzeImage(prompt, imageFile);
        setResult(text);
        setIsLoading(false);
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Image Analysis</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block mb-2 font-medium text-sm text-secondary">1. Upload an Image</label>
                    <FileUploader onFileSelect={handleFileSelect} file={imageFile} accept="image/*" />
                    {imageUrl && <img src={imageUrl} alt="preview" className="mt-4 rounded-lg max-h-60 w-auto mx-auto" />}
                </div>
                <div>
                    <label className="block mb-2 font-medium text-sm text-secondary">2. Provide a Prompt</label>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., Describe this image"
                        className="w-full p-3 mb-4 rounded-lg bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none resize-y min-h-[100px] transition"
                    />
                    <button onClick={handleAnalyze} disabled={isLoading || !imageFile} className="px-5 py-2 font-semibold text-white bg-primary rounded-lg hover:bg-secondary transition disabled:opacity-50">
                        Analyze Image
                    </button>
                </div>
            </div>
            {isLoading && <div className="mt-4"><LoadingSpinner /></div>}
            {result && (
                <div className="mt-6 p-4 bg-secondary rounded-lg">
                    <h4 className="font-semibold mb-2">Analysis Result:</h4>
                    <p className="text-primary whitespace-pre-wrap">{result}</p>
                </div>
            )}
        </div>
    );
};

const ImageGenerationTool: React.FC = () => {
    const [prompt, setPrompt] = useState('A photorealistic image of a cat wearing sunglasses, riding a skateboard.');
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [resultUrl, setResultUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerate = async () => {
        if (!prompt.trim()) return;
        triggerHapticFeedback();
        setIsLoading(true);
        setResultUrl(null);
        const url = await geminiService.generateImage(prompt, aspectRatio);
        setResultUrl(url);
        setIsLoading(false);
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Visual & Design Prompts: Image Generation</h3>
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Enter a detailed prompt for the image..."
                className="w-full p-3 mb-4 rounded-lg bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none resize-y min-h-[100px] transition"
            />
            <div className="flex items-center gap-4 mb-4">
                <label htmlFor="aspect-ratio" className="font-medium text-sm text-secondary">Aspect Ratio:</label>
                <select id="aspect-ratio" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} className="px-3 py-2 rounded-lg bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none">
                    <option value="1:1">1:1 (Square)</option>
                    <option value="16:9">16:9 (Landscape)</option>
                    <option value="9:16">9:16 (Portrait)</option>
                    <option value="4:3">4:3</option>
                    <option value="3:4">3:4</option>
                </select>
            </div>
            <button onClick={handleGenerate} disabled={isLoading} className="px-5 py-2 font-semibold text-white bg-primary rounded-lg hover:bg-secondary transition disabled:opacity-50">
                Generate Image
            </button>
            {isLoading && <div className="mt-4"><LoadingSpinner /></div>}
            {resultUrl && (
                <div className="mt-6">
                    <h4 className="font-semibold mb-2">Generated Image:</h4>
                    <img src={resultUrl} alt="Generated content" className="rounded-lg max-w-full h-auto" />
                </div>
            )}
        </div>
    );
};

const ImageEditingTool: React.FC = () => {
    const [prompt, setPrompt] = useState('Add a birthday hat to the cat.');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [originalUrl, setOriginalUrl] = useState<string | null>(null);
    const [resultUrl, setResultUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    
    const handleFileSelect = (file: File) => {
        setImageFile(file);
        setResultUrl(null);
        setOriginalUrl(URL.createObjectURL(file));
    };
    
    const handleEdit = async () => {
        if (!prompt.trim() || !imageFile) return;
        triggerHapticFeedback();
        setIsLoading(true);
        setResultUrl(null);
        const url = await geminiService.editImage(prompt, imageFile);
        setResultUrl(url);
        setIsLoading(false);
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Image Editing</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <label className="block mb-2 font-medium text-sm text-secondary">1. Upload an Image to Edit</label>
                    <FileUploader onFileSelect={handleFileSelect} file={imageFile} accept="image/*" />
                </div>
                 <div>
                    <label className="block mb-2 font-medium text-sm text-secondary">2. Describe Your Edit</label>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., Make the background look like space"
                        className="w-full p-3 mb-4 rounded-lg bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none resize-y min-h-[100px] transition"
                    />
                    <button onClick={handleEdit} disabled={isLoading || !imageFile} className="px-5 py-2 font-semibold text-white bg-primary rounded-lg hover:bg-secondary transition disabled:opacity-50">
                        Edit Image
                    </button>
                </div>
            </div>
            {isLoading && <div className="mt-4"><LoadingSpinner /></div>}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                {originalUrl && (
                    <div>
                        <h4 className="font-semibold mb-2">Original:</h4>
                        <img src={originalUrl} alt="Original" className="rounded-lg max-w-full h-auto" />
                    </div>
                )}
                {resultUrl && (
                    <div>
                        <h4 className="font-semibold mb-2">Edited:</h4>
                        <img src={resultUrl} alt="Edited" className="rounded-lg max-w-full h-auto" />
                    </div>
                )}
            </div>
        </div>
    );
};

const VideoGenerationTool: React.FC = () => {
    const [prompt, setPrompt] = useState('A neon hologram of a cat driving at top speed');
    const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState('');

    useEffect(() => {
        const checkApiKey = async () => {
            if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
                setStatus('Please select an API key to use video generation.');
            }
        };
        checkApiKey();
    }, []);

    const handleSelectKey = async () => {
        if(window.aistudio) {
            await window.aistudio.openSelectKey();
            // Assume success and let the user try again
            setStatus('API key selected. You can now generate a video.');
        }
    }

    const handleFileSelect = (file: File) => {
        setImageFile(file);
        setImageUrl(URL.createObjectURL(file));
    };

    const handleGenerate = async () => {
        if (!prompt.trim()) return;

        if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
            await handleSelectKey();
            return;
        }

        triggerHapticFeedback();
        setIsLoading(true);
        setVideoUrl(null);
        setStatus('Starting video generation... this can take a few minutes.');

        try {
            let operation = await geminiService.generateVideo(prompt, imageFile || undefined, aspectRatio);
            setStatus('Processing video... please wait.');

            while (!operation.done) {
                await new Promise(resolve => setTimeout(resolve, 10000));
                operation = await geminiService.checkVideoOperation(operation);
            }

            if(operation.error) {
                throw new Error(operation.error.message);
            }

            const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
            if (downloadLink) {
                setStatus('Fetching generated video...');
                const currentApiKey = process.env.API_KEY || '';
                const response = await fetch(`${downloadLink}&key=${currentApiKey}`);
                if (!response.ok) {
                    const errorText = await response.text();
                     if (errorText.includes("Requested entity was not found.")) {
                         setStatus('Failed to fetch video. Your API key might be invalid. Please select a key again.');
                         return;
                    }
                    throw new Error(`Failed to fetch video: ${response.statusText}`);
                }
                const videoBlob = await response.blob();
                setVideoUrl(URL.createObjectURL(videoBlob));
                setStatus('Video generated successfully!');
            } else {
                throw new Error('Video generation finished but no download link was found.');
            }
        } catch (error: any) {
            console.error("Video generation error:", error);
            let errorMessage = `Error: ${error.message}`;
            if (error.message.includes("Requested entity was not found.") && window.aistudio) {
                errorMessage = 'Error: API key not found or invalid. Please select a key and try again.';
            }
            setStatus(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
         <div>
            <h3 className="text-xl font-semibold mb-4">Video Generation</h3>
            <p className="text-sm text-secondary mb-4">Note: Video generation can take several minutes. Please be patient.</p>
            {status.includes('select an API key') && (
                 <div className="p-4 mb-4 bg-warning/20 border border-warning rounded-lg flex items-center justify-between">
                    <p className="text-warning">{status} <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline">Billing info</a></p>
                    <button onClick={handleSelectKey} className="px-4 py-2 text-sm font-medium text-white bg-warning rounded-lg hover:opacity-90 transition">Select Key</button>
                 </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block mb-2 font-medium text-sm text-secondary">Optional: Upload a starting image</label>
                    <FileUploader onFileSelect={handleFileSelect} file={imageFile} accept="image/*" />
                    {imageUrl && <img src={imageUrl} alt="preview" className="mt-4 rounded-lg max-h-60 w-auto mx-auto" />}
                </div>
                <div>
                    <label className="block mb-2 font-medium text-sm text-secondary">Describe your video</label>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., A rocket launching into space"
                        className="w-full p-3 mb-4 rounded-lg bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none resize-y min-h-[100px] transition"
                    />
                     <div className="flex items-center gap-4 mb-4">
                        <label htmlFor="vid-aspect-ratio" className="font-medium text-sm text-secondary">Aspect Ratio:</label>
                        <select id="vid-aspect-ratio" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as '16:9' | '9:16')} className="px-3 py-2 rounded-lg bg-secondary text-primary border-transparent focus:ring-2 focus:ring-primary outline-none">
                            <option value="16:9">16:9 (Landscape)</option>
                            <option value="9:16">9:16 (Portrait)</option>
                        </select>
                    </div>
                    <button onClick={handleGenerate} disabled={isLoading} className="px-5 py-2 font-semibold text-white bg-primary rounded-lg hover:bg-secondary transition disabled:opacity-50">
                        Generate Video
                    </button>
                </div>
            </div>
            {(isLoading || status) && (
                 <div className="mt-6 p-4 bg-secondary rounded-lg">
                    <h4 className="font-semibold mb-2">Status:</h4>
                    <div className="flex items-center gap-2">
                        {isLoading && <Icon icon="fa-spinner fa-spin" />}
                        <p className="text-primary">{status}</p>
                    </div>
                </div>
            )}
             {videoUrl && (
                <div className="mt-6">
                    <h4 className="font-semibold mb-2">Generated Video:</h4>
                    <video src={videoUrl} controls autoPlay loop className="rounded-lg max-w-full h-auto" />
                </div>
            )}
        </div>
    );
};

// --- Main Component ---
export default function GeminiStudio() {
    const tools = [
        { id: 'text', label: 'Text Generation', icon: 'fa-file-alt' },
        { id: 'image-analysis', label: 'Image Analysis', icon: 'fa-search' },
        { id: 'image-generation', label: 'Image Generation', icon: 'fa-image' },
        { id: 'image-edit', label: 'Image Editing', icon: 'fa-edit' },
        { id: 'video-generation', label: 'Video Generation', icon: 'fa-video' },
    ];
    const [activeTool, setActiveTool] = useState(tools[0].id);

    const renderTool = () => {
        switch (activeTool) {
            case 'text': return <TextGenerationTool />;
            case 'image-analysis': return <ImageAnalysisTool />;
            case 'image-generation': return <ImageGenerationTool />;
            case 'image-edit': return <ImageEditingTool />;
            case 'video-generation': return <VideoGenerationTool />;
            default: return null;
        }
    };

    return (
        <div className="p-4 md:p-8 text-primary">
            <h2 className="text-3xl font-bold mb-2">Gemini Studio</h2>
            <p className="text-secondary mb-6">Create, analyze, and generate content with the power of Gemini.</p>
            
            <div className="flex flex-wrap gap-2 mb-8 border-b pb-4">
                {tools.map(tool => (
                    <button
                        key={tool.id}
                        onClick={() => setActiveTool(tool.id)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition ${
                            activeTool === tool.id ? 'bg-primary text-white' : 'bg-secondary hover:bg-light-gray'
                        }`}
                    >
                        <Icon icon={tool.icon} />
                        <span>{tool.label}</span>
                    </button>
                ))}
            </div>
            
            <div className="bg-elevated rounded-xl shadow-md p-6">
                {renderTool()}
            </div>
        </div>
    );
}
