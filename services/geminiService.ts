import { GoogleGenAI } from "@google/genai";
import { AIActionType } from '../types';

const getAIClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const geminiService = {
  generateContent: async (prompt: string, action: AIActionType, context?: string): Promise<string> => {
    const ai = getAIClient();
    
    // Hacker persona system instruction
    let systemInstruction = "You are an elite cybersecurity specialist and CTF expert writing for a technical audience.";
    let finalPrompt = prompt;

    switch (action) {
      case AIActionType.FIX_GRAMMAR:
        systemInstruction = "You are a technical editor. Fix grammar and clarity. Maintain a precise, professional, hacker-centric tone (e.g., using terms like 'vector', 'exploit', 'payload' correctly).";
        finalPrompt = `Refine this technical writeup:\n\n${prompt}`;
        break;
      case AIActionType.SUMMARIZE:
        systemInstruction = "You are a security analyst. Generate a brief 'Mission Brief' or TL;DR for this report.";
        finalPrompt = `Summarize this writeup into a concise executive summary:\n\n${context || prompt}`;
        break;
      case AIActionType.GENERATE_TAGS:
        systemInstruction = "You are a threat intelligence classifier. Generate 3-5 relevant tags (e.g., 'Buffer Overflow', 'XSS', 'Linux').";
        finalPrompt = `Classify this content with technical tags:\n\n${context || prompt}`;
        break;
      case AIActionType.EXPAND:
        systemInstruction = "You are a red team operator. Expand these notes into a full technical explanation, including potential impact or mitigation if relevant.";
        finalPrompt = `Expand these technical notes into a detailed paragraph:\n\n${prompt}`;
        break;
      case AIActionType.GENERATE_IDEAS:
        systemInstruction = "You are a CTF organizer. Generate 5 creative titles for writeups or security blog posts.";
        break;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: finalPrompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });
      return response.text || '';
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }
};