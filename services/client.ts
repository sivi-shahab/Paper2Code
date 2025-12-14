import { GoogleGenAI } from "@google/genai";

// Singleton-like access to the AI client
// The API Key is injected by the environment.
export const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};
