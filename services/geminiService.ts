
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { YelpBusiness, GenUISchema, GenUICard } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates the Dynamic UI Schema based on Yelp Data using Gemini 3 Flash.
 */
export const generateAdaptiveUI = async (business: YelpBusiness): Promise<GenUISchema> => {
  const modelId = "gemini-3-flash-preview";

  const prompt = `
    You are an expert Generative UI engine for "Yelp Adaptive".
    Target User: Sarah (Deaf). Accessibility is paramount.
    Location: "${business.name}"
    Categories: ${business.categories.map(c => c.title).join(', ')}.
    Attributes: ${JSON.stringify(business.amenities || {})}
    Reviews: ${JSON.stringify(business.review_highlights || [])}

    TASK: Generate a structured UI with 5 sections: "menu", "service", "logistics", "issues", "payment".
    
    Guidelines:
    - Cards must have 'tts_text' which is a clear, first-person sentence Sarah wants to communicate.
    - 'modifiers' are specific options for the item (e.g., "No Ice", "Extra Spicy").
    - 'style' can be "default", "danger" (for complaints/emergencies), or "accent".
    - IMPORTANT: Include a relevant emoji in the 'icon' field for EVERY card (e.g. 🍔, 🥤, 🚻, ❄️, 🆘).
    
    OUTPUT FORMAT: JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            theme: { type: Type.STRING },
            placeName: { type: Type.STRING },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  category: { type: Type.STRING, enum: ["menu", "service", "logistics", "issues", "payment"] },
                  cards: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        label: { type: Type.STRING },
                        icon: { type: Type.STRING },
                        style: { type: Type.STRING, enum: ["default", "danger", "accent"] }, 
                        image_source: { type: Type.STRING },
                        tts_text: { type: Type.STRING },
                        modifiers: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING }
                        }
                      },
                      required: ["id", "label", "icon", "tts_text", "modifiers"]
                    }
                  }
                },
                required: ["title", "category", "cards"]
              }
            }
          },
          required: ["theme", "placeName", "sections"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response from Gemini");
    
    return JSON.parse(jsonText) as GenUISchema;

  } catch (error) {
    console.error("Gemini GenUI Error:", error);
    return {
      theme: "high_contrast",
      placeName: business.name,
      sections: [
        {
          title: "Standard Options",
          category: "menu",
          cards: [{ id: "f1", label: "Table for One", icon: "🪑", tts_text: "I would like a table for one person, please.", modifiers: ["Window Seat", "Quiet Corner"], style: "default" }]
        }
      ]
    };
  }
};

/**
 * Generates specific extra cards based on a user's manual request.
 */
export const generateExtraCards = async (
  business: YelpBusiness, 
  category: string, 
  userRequest: string
): Promise<GenUICard[]> => {
  const modelId = "gemini-3-flash-preview";

  const prompt = `
    Context: Sarah (Deaf user) is at "${business.name}".
    She is in the "${category}" section and has a specific request: "${userRequest}".
    
    TASK: Generate 1 to 3 new communication cards that satisfy this request specifically for this business.
    Ensure 'tts_text' is polite and clear.
    IMPORTANT: Provide a relevant emoji in the 'icon' field for each new card.
    
    OUTPUT FORMAT: JSON array of cards.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              label: { type: Type.STRING },
              icon: { type: Type.STRING },
              style: { type: Type.STRING, enum: ["default", "danger", "accent"] }, 
              image_source: { type: Type.STRING },
              tts_text: { type: Type.STRING },
              modifiers: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["id", "label", "icon", "tts_text", "modifiers"]
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response");
    return JSON.parse(jsonText) as GenUICard[];
  } catch (error) {
    console.error("Gemini Extra Cards Error:", error);
    return [{
      id: "err-" + Date.now(),
      label: "Custom Request",
      icon: "✨",
      tts_text: userRequest,
      modifiers: [],
      style: "default"
    }];
  }
};

/**
 * Decodes Raw PCM Data (Int16) to AudioBuffer
 */
export const pcmToAudioBuffer = (
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): AudioBuffer => {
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
};

/**
 * Generates Speech audio using Gemini 2.5 Flash TTS.
 */
export const generateSpeech = async (text: string): Promise<Uint8Array> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, 
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) throw new Error("No audio data returned");

    const binaryString = window.atob(base64Audio);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;

  } catch (error) {
    console.error("Gemini TTS Error:", error);
    throw error;
  }
};
