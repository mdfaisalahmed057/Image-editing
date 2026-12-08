/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const getApiKey = () => {
    const customKey = localStorage.getItem('user_gemini_api_key');
    const key = customKey || import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_API_KEY;
    if (!key) {
        throw new Error('Gemini API key not configured. Please enter your API key.');
    }
    return key;
};

/**
 * Utility to convert File to Gemini inline data part
 */
const fileToPart = async (file: File): Promise<{ inlineData: { mimeType: string; data: string; } }> => {
    const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
    const arr = dataUrl.split(',');
    const data = arr[1];
    const mimeMatch = arr[0].match(/:(.*?);/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/png';
    return { inlineData: { mimeType, data } };
};

/**
 * Utility to convert URL to Gemini inline data part
 */
const urlToPart = async (url: string): Promise<{ inlineData: { mimeType: string; data: string; } }> => {
    const response = await fetch(url);
    const blob = await response.blob();
    const reader = new FileReader();
    const dataUrl = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
    const arr = dataUrl.split(',');
    const data = arr[1];
    const mimeMatch = arr[0].match(/:(.*?);/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/png';
    return { inlineData: { mimeType, data } };
}

/**
 * Helper to extract image data from Gemini response parts
 */
const handleApiResponse = (response: GenerateContentResponse, context: string): string => {
    const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
    if (imagePart?.inlineData) {
        return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
    }
    // Correct usage of response.text as a property
    const textContent = typeof response.text === 'function' ? response.text() : response.text;
    throw new Error((typeof textContent === 'string' && textContent) ? textContent : `Failed to generate image for ${context}.`);
};

/**
 * Reimagines or generates a new image based on a prompt
 */
export const generateNewImage = async (userPrompt: string, originalImage?: File): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });

    if (originalImage) {
        const imagePart = await fileToPart(originalImage);
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-image-preview',
            contents: {
                parts: [
                    imagePart,
                    { text: `Reimagine this scene globally based on this instruction: ${userPrompt}. Maintain the core subject and layout, but transform the environment, lighting, and mood creatively. Style: Cinema 4D, ultra-detailed, 8k resolution.` }
                ]
            }
        });
        return handleApiResponse(response, 'reimagine');
    } else {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-image-preview',
            contents: { parts: [{ text: `Generate a high-quality, professional, artistic image based on this description: ${userPrompt}. Style: Cinema 4D, ultra-detailed, 8k resolution.` }] },
            config: { imageConfig: { aspectRatio: '1:1' } }
        });
        return handleApiResponse(response, 'imagine');
    }
};

/**
 * Extracts a subject from the background
 */
export const extractSubject = async (originalImage: File): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const imagePart = await fileToPart(originalImage);
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
            parts: [
                imagePart,
                { text: "CRITICAL TASK: Extract ONLY the main foreground subject (person/object) from this image. Place the isolated subject on a PURE solid black (#000000) background. Do not alter the subject's details, proportions, or colors. The output must be the subject only." }
            ]
        },
    });
    return handleApiResponse(response, 'segmentation');
};

/**
 * Localized retouching using a hotspot
 */
export const generateEditedImage = async (
    originalImage: File,
    userPrompt: string,
    hotspot: { x: number, y: number }
): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const imagePart = await fileToPart(originalImage);
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: { parts: [imagePart, { text: `Perform a localized edit at pixel (x:${hotspot.x}, y:${hotspot.y}). Instruction: ${userPrompt}. Keep the rest of the image exactly the same.` }] },
    });
    return handleApiResponse(response, 'edit');
};

/**
 * Fitting multiple apparel items onto a subject
 */
export const generateApparelEdit = async (
    originalImage: File,
    garments: (File | string)[],
    categories: string[],
    prompt: string,
    hotspot: { x: number, y: number }
): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const basePart = await fileToPart(originalImage);

    const garmentParts = await Promise.all(
        garments.map(g => typeof g === 'string' ? urlToPart(g) : fileToPart(g))
    );

    const categoryLabels = categories.map((cat, i) => `${cat} (Image ${i + 2})`).join(', ');
    const instruction = `The first image is a person. The subsequent ${garments.length} images are pieces of apparel to be fitted: ${categoryLabels}. 
    Task: Replace the person's existing clothes at location (x:${hotspot.x}, y:${hotspot.y}) with ALL the items shown in the subsequent images simultaneously. 
    Ensure perfect composite fitting where items layer correctly. 
    Additional context: ${prompt}. Match lighting and shadows perfectly.`;

    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
            parts: [
                basePart,
                ...garmentParts,
                { text: instruction }
            ]
        },
    });
    return handleApiResponse(response, 'apparel');
};

/**
 * Apply cinematic style filters
 */
export const generateFilteredImage = async (originalImage: File, filterPrompt: string): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const imagePart = await fileToPart(originalImage);
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: { parts: [imagePart, { text: `Apply style: ${filterPrompt}. No composition changes.` }] },
    });
    return handleApiResponse(response, 'filter');
};

/**
 * Apply fine-tuned visual adjustments
 */
export const generateAdjustedImage = async (originalImage: File, adjustmentPrompt: string): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const imagePart = await fileToPart(originalImage);
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: { parts: [imagePart, { text: `Adjustment: ${adjustmentPrompt}. Realistic results only.` }] },
    });
    return handleApiResponse(response, 'adjustment');
};

/**
 * Enhance user prompts using Groq LLaMA
 */
export const enhancePromptWithGroq = async (prompt: string): Promise<string> => {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey) throw new Error("VITE_GROQ_API_KEY is not set.");
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are an expert prompt engineer. Turn the user's short image editing prompt into a highly detailed, descriptive, and vivid prompt for an AI image generator. Output ONLY the detailed prompt, with no conversational fluff."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1024
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Groq API error: ${response.status} ${err}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
};