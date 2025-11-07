


import { GoogleGenAI, GenerateContentResponse, Chat, Modality, Part, Type } from "@google/genai";

// FIX: Directly use process.env.API_KEY to ensure the latest key is used, especially after user selection.
const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// Utility function to convert File to a Gemini-compatible Part
const fileToGenerativePart = async (file: File): Promise<Part> => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const generateText = async (prompt: string): Promise<string> => {
  // FIX: Check for API_KEY at the time of the call.
  if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Gemini features will not work.");
    return "API Key not configured.";
  }
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini text generation error:", error);
    return "Error generating text. Please check the console.";
  }
};

export const translateText = async (text: string, targetLanguage: string): Promise<string> => {
    if (!process.env.API_KEY) {
        return "API Key not configured.";
    }
    if (!text || !targetLanguage) {
        return text;
    }
    try {
        const ai = getAiClient();
        const prompt = `Translate the following text to ${targetLanguage}: "${text}"`;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Gemini translation error:", error);
        return `Error translating text.`;
    }
};

export const createChat = (): Chat => {
    const ai = getAiClient();
    return ai.chats.create({
        model: 'gemini-2.5-flash'
    });
};

export const analyzeImage = async (prompt: string, imageFile: File): Promise<string> => {
    // FIX: Check for API_KEY at the time of the call.
    if (!process.env.API_KEY) {
      console.warn("API_KEY environment variable not set. Gemini features will not work.");
      return "API Key not configured.";
    }
    try {
        const ai = getAiClient();
        const imagePart = await fileToGenerativePart(imageFile);
        const textPart = { text: prompt };
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] }
        });
        return response.text;
    } catch (error) {
        console.error("Gemini image analysis error:", error);
        return "Error analyzing image. Please check the console.";
    }
};

export const generateImage = async (prompt: string, aspectRatio: string): Promise<string | null> => {
    // FIX: Check for API_KEY at the time of the call.
    if (!process.env.API_KEY) {
      console.warn("API_KEY environment variable not set. Gemini features will not work.");
      return null;
    }
    try {
        const ai = getAiClient();
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio,
            },
        });
        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        }
        return null;
    } catch (error) {
        console.error("Gemini image generation error:", error);
        return null;
    }
};

export const generateVideo = async (prompt: string, imageFile?: File, aspectRatio: '16:9' | '9:16' = '16:9') => {
    // FIX: Check for API_KEY at the time of the call.
    if (!process.env.API_KEY) throw new Error("API Key not configured.");
    const ai = getAiClient();
    let imagePayload;
    if (imageFile) {
        const imagePart = await fileToGenerativePart(imageFile);
        imagePayload = {
            imageBytes: imagePart.inlineData.data,
            mimeType: imagePart.inlineData.mimeType,
        }
    }

    return await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt,
        image: imagePayload,
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio,
        }
    });
};

export const checkVideoOperation = async (operation: any) => {
    // FIX: Check for API_KEY at the time of the call.
    if (!process.env.API_KEY) throw new Error("API Key not configured.");
    const ai = getAiClient();
    return await ai.operations.getVideosOperation({ operation });
};

export const editImage = async (prompt: string, imageFile: File): Promise<string | null> => {
    // FIX: Check for API_KEY at the time of the call.
    if (!process.env.API_KEY) {
      console.warn("API_KEY environment variable not set. Gemini features will not work.");
      return null;
    }
    try {
        const ai = getAiClient();
        const imagePart = await fileToGenerativePart(imageFile);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [imagePart, { text: prompt }]
            },
            config: {
                responseModalities: [Modality.IMAGE]
            }
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
            }
        }
        return null;
    } catch (error) {
        console.error("Gemini image editing error:", error);
        return null;
    }
};

export const getAiClientForLive = () => {
    // FIX: Check for API_KEY at the time of the call.
    if (!process.env.API_KEY) throw new Error("API Key is not configured");
    return getAiClient();
}

export const moderateComment = async (comment: string): Promise<{ flagged: boolean; reason: string }> => {
    if (!process.env.API_KEY) {
        return { flagged: false, reason: "API Key not configured." };
    }
    try {
        const ai = getAiClient();
        const prompt = `You are a live stream chat moderator. Analyze the following comment for any violations of community standards, such as hate speech, harassment, spam, or inappropriate content. Respond with a JSON object with two keys: "flagged" (boolean) and "reason" (a brief explanation if flagged, or "OK" if not). Comment: "${comment}"`;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        flagged: { type: Type.BOOLEAN },
                        reason: { type: Type.STRING }
                    },
                    required: ["flagged", "reason"]
                },
            },
        });

        let jsonStr = response.text.trim();
        const parsed = JSON.parse(jsonStr);
        return parsed;

    } catch (error) {
        console.error("Gemini moderation error:", error);
        return { flagged: false, reason: "Error during moderation." };
    }
};

export const generateEventDescription = async (title: string, keywords: string): Promise<string> => {
    if (!process.env.API_KEY) {
        return "API Key not configured.";
    }
    try {
        const ai = getAiClient();
        const prompt = `Write an exciting and engaging event description for a social media platform.
        Event Title: "${title}"
        Keywords to include: "${keywords}"
        The description should be 2-3 paragraphs long and encourage people to RSVP.`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Gemini event description generation error:", error);
        return "Error generating description. Please try again.";
    }
};
// And other functions for TTS, Maps Grounding, Search Grounding, etc. would go here.