import { getAIClient } from "./client";
import { VisionAgent } from "./agents/VisionAgent";
import { ArchitectAgent } from "./agents/ArchitectAgent";
import { ReviewerAgent } from "./agents/ReviewerAgent";
import { CoderAgent } from "./agents/CoderAgent";

// --- Agent Instantiation ---
const visionAgent = new VisionAgent();
const architectAgent = new ArchitectAgent();
const reviewerAgent = new ReviewerAgent();
const coderAgent = new CoderAgent();

// --- Public API for App.tsx ---

export const analyzePaperVisuals = async (base64Data: string, mimeType: string) => {
  return await visionAgent.analyze(base64Data, mimeType);
};

export const planArchitecture = async (technicalSummary: string) => {
  return await architectAgent.plan(technicalSummary);
};

export const reviewDependencies = async (architecturePlan: string) => {
  return await reviewerAgent.review(architecturePlan);
};

export const generatePythonCode = async (architecturePlan: string, dependencyReview: string) => {
  return await coderAgent.generate(architecturePlan, dependencyReview);
};

// --- Chat Capability ---

export const createChatSession = (context?: string) => {
  const ai = getAIClient();
  
  const baseInstruction = "You are a helpful research assistant helping a user understand a paper and the generated code.";
  
  // Inject the generated content into the system instruction so the model knows what we are talking about.
  const systemInstruction = context 
    ? `${baseInstruction}\n\nHere is the CURRENT CONTEXT (Visual Analysis, Architecture, and Code) generated from the user's paper:\n\n${context}\n\nAnswer the user's questions specifically about this code and design. You can explain the logic, suggest improvements, or help debug it.`
    : baseInstruction;

  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: systemInstruction,
    }
  });
};

// --- Utility ---

export const quickSummarize = async (text: string) => {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-lite',
    contents: `Summarize this in one sentence: ${text}`
  });
  return response.text;
};