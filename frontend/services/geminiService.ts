import { GoogleGenAI, Type } from "@google/genai";
import { DestinationInsight } from "../types";

// Safe API Key retrieval (supporting both Vite standard and custom defines)
const getApiKey = () => {
  try {
    // Priority 1: Vite standard prefix (safest for deployment)
    const viteKey = (import.meta as any).env?.VITE_GEMINI_API_KEY;
    if (viteKey && viteKey !== 'PLACEHOLDER_API_KEY') return viteKey;

    // Priority 2: Custom define from vite.config.ts (the user's current setup)
    // We use a try-catch/typeof check to prevent "process is not defined" crashes
    if (typeof process !== 'undefined' && process.env?.API_KEY) {
      return process.env.API_KEY;
    }
  } catch (e) {
    console.warn("Environment variable access failed:", e);
  }
  return null;
};

// Initialize AI lazily to prevent top-level crashes if API key is missing
let aiInstance: GoogleGenAI | null = null;
const getAI = () => {
  if (aiInstance) return aiInstance;
  
  const apiKey = getApiKey();
  if (!apiKey) {
    console.warn("Gemini API Key is missing. Using fallback data for insights.");
    return null;
  }
  
  try {
    aiInstance = new GoogleGenAI({ apiKey });
    return aiInstance;
  } catch (error) {
    console.error("Failed to initialize Gemini AI:", error);
    return null;
  }
};

export const getDestinationInsights = async (destination: string): Promise<DestinationInsight> => {
  const fallbackData: DestinationInsight = {
    summary: `Enjoy your trip to ${destination}!`,
    topAttractions: ["City Center", "Local Museum", "Famous Park"],
    activities: ["Sightseeing", "Photography", "Culinary Tour"],
    facilities: ["Hotel AC", "Transportasi", "Makan", "Dokumentasi", "Guide"],
    weatherTip: "Pack accordingly."
  };

  if (!destination) return { ...fallbackData, summary: '' };

  const ai = getAI();
  if (!ai) return fallbackData;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash', // Updated to a more standard stable model
      contents: `Provide a travel summary for a tour package to ${destination}. Include top attractions, activities, and standard tour facilities/benefits. Return JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "A brief 2-sentence overview." },
            topAttractions: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "List of 3-4 specific landmarks/places included."
            },
            activities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3-4 popular activities."
            },
            facilities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 4-5 standard package benefits (e.g. Hotel, Transport, Documentation)."
            },
            weatherTip: { type: Type.STRING, description: "One sentence advice." }
          },
          required: ["summary", "topAttractions", "activities", "facilities", "weatherTip"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as DestinationInsight;
    }
    throw new Error("No data returned");
  } catch (error) {
    console.error("Failed to fetch insights from Gemini:", error);
    return fallbackData;
  }
};