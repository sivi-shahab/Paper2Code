import { GoogleGenAI, Type } from "@google/genai";

// Helper to init AI. API Key is injected by environment.
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// 1. VISION AGENT: Fast analysis of the paper using Flash
export const analyzePaperVisuals = async (base64Data: string, mimeType: string) => {
  const ai = getAI();
  
  // Use Flash for fast visual extraction
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        { inlineData: { mimeType, data: base64Data } },
        { text: "Analyze this research paper. Extract the core mathematical formulas, algorithm steps, and required data structures. Provide a concise technical summary suitable for a software engineer." }
      ]
    }
  });
  
  return response.text;
};

// 2. ARCHITECT AGENT: Uses Thinking Mode to plan complex logic
export const planArchitecture = async (technicalSummary: string) => {
  const ai = getAI();

  // Use Gemini 3 Pro with Thinking for deep reasoning
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `You are a Senior Software Architect. Based on this technical summary of a research paper, design a clean, modular Python class structure.
    
    Technical Summary:
    ${technicalSummary}
    
    Output a text-based architectural plan. Do not write the full code yet, just the classes, methods, and responsibilities.`,
    config: {
      thinkingConfig: { thinkingBudget: 16000 }, // High budget for planning
    }
  });

  return response.text;
};

// 3. REVIEWER AGENT: Uses Search Grounding to check libraries
export const reviewDependencies = async (architecturePlan: string) => {
  const ai = getAI();

  // Use Flash with Google Search to find up-to-date libraries
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Based on this architecture plan, search for the best modern Python libraries to implement it (e.g., PyTorch, NumPy, Scikit-learn, Transformers). Check for any recent deprecations or better alternatives.
    
    Architecture Plan:
    ${architecturePlan}`,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });

  // Extract grounding metadata if available
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const links = chunks
    .map((chunk: any) => chunk.web?.uri ? { title: chunk.web.title, url: chunk.web.uri } : null)
    .filter((link: any) => link !== null);

  return {
    review: response.text,
    links
  };
};

// 4. CODER AGENT: Writes the final code
export const generatePythonCode = async (architecturePlan: string, dependencyReview: string) => {
  const ai = getAI();

  // Gemini 3 Pro for high quality code generation
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `You are an expert Python Engineer. Write the complete, working Python code based on the Architect's plan and the Reviewer's suggestions.
    
    Architect Plan:
    ${architecturePlan}
    
    Reviewer Suggestions:
    ${dependencyReview}
    
    Rules:
    - Use strict PEP 8 formatting.
    - Include docstrings.
    - Use type hinting.
    - Output ONLY the python code inside a markdown code block.
    `
  });

  return response.text;
};

// CHATBOT: General assistant
export const createChatSession = () => {
  const ai = getAI();
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: "You are a helpful research assistant helping a user understand a paper and the generated code.",
    }
  });
};

// FAST UTILITY: Flash Lite for quick interactions
export const quickSummarize = async (text: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-lite',
    contents: `Summarize this in one sentence: ${text}`
  });
  return response.text;
};
