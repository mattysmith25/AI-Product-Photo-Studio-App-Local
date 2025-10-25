import { GoogleGenAI, Modality, Part } from '@google/genai';
import { fileToBase64 } from '../utils/fileUtils';

// API Key is handled by the environment. Do not add any UI for it.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });
const imageGenerationModel = 'gemini-2.5-flash-image';
const textGenerationModel = 'gemini-2.5-flash';


async function fileToPart(file: File): Promise<Part> {
  const base64Data = await fileToBase64(file);
  return {
    inlineData: {
      data: base64Data,
      mimeType: file.type,
    },
  };
}

export const describeImageStyle = async (imageFile: File): Promise<string> => {
  try {
    const imagePart = await fileToPart(imageFile);
    const textPart = {
      text: "Describe this image in extreme detail for an image generation model. Focus on the visual style, lighting, color palette, composition, mood, and any specific artistic techniques used. Be descriptive and evocative to help the model recreate this aesthetic precisely.",
    };

    const response = await ai.models.generateContent({
      model: textGenerationModel,
      contents: { parts: [imagePart, textPart] },
    });

    return response.text;
  } catch (error) {
    console.error('Error describing image style with Gemini:', error);
    if (error instanceof Error) {
        throw new Error(`Failed to describe image style: ${error.message}`);
    }
    throw new Error('An unknown error occurred during style analysis.');
  }
};


export const generateImage = async (
  productImageFile: File,
  prompt: string
): Promise<string> => {
  try {
    const parts: Part[] = [];

    // Add the product image
    const productPart = await fileToPart(productImageFile);
    parts.push(productPart);
    
    // Add the text prompt
    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: imageGenerationModel,
      contents: { parts: parts },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    
    throw new Error('No image was generated. Please check your prompt and try again.');
  } catch (error) {
    console.error('Error generating image with Gemini:', error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate image: ${error.message}`);
    }
    throw new Error('An unknown error occurred during image generation.');
  }
};
