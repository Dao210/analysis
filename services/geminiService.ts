import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to strip the data:image/...;base64, prefix
const cleanBase64 = (dataUrl: string): string => {
  return dataUrl.split(',')[1] || dataUrl;
};

const getMimeType = (dataUrl: string): string => {
  const match = dataUrl.match(/^data:(.+);base64,/);
  return match ? match[1] : 'image/png';
};

/**
 * Analyzes the image and generates funny captions using gemini-3-pro-preview
 */
export const generateMagicCaptions = async (imageBase64: string): Promise<string[]> => {
  try {
    const mimeType = getMimeType(imageBase64);
    const cleanData = cleanBase64(imageBase64);

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanData
            }
          },
          {
            text: "Analyze this image and generate 5 funny, viral-worthy, short meme captions that fit the context perfectly. Return ONLY a JSON array of strings."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    if (response.text) {
      const captions = JSON.parse(response.text);
      if (Array.isArray(captions)) {
        return captions;
      }
    }
    return [];
  } catch (error) {
    console.error("Error generating captions:", error);
    throw error;
  }
};

/**
 * Edits the image based on user prompt using gemini-2.5-flash-image
 */
export const editMemeImage = async (imageBase64: string, prompt: string): Promise<string | null> => {
  try {
    const mimeType = getMimeType(imageBase64);
    const cleanData = cleanBase64(imageBase64);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanData
            }
          },
          {
            text: `Edit this image: ${prompt}. Return the image.`
          }
        ]
      }
    });

    // Extract the image from the response
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    return null;
  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
};
