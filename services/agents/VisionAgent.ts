import { getAIClient } from "../client";

export class VisionAgent {
  private model = 'gemini-2.5-flash';

  /**
   * Analyzes the visual content of a research paper.
   * Extracts mathematical formulas, algorithms, and data structures.
   */
  async analyze(base64Data: string, mimeType: string): Promise<string> {
    const ai = getAIClient();
    
    const response = await ai.models.generateContent({
      model: this.model,
      contents: {
        parts: [
          { inlineData: { mimeType, data: base64Data } },
          { text: `
            Role: Expert Computer Science Researcher.
            Task: Analyze this research paper image/PDF.
            
            Please output a structured technical summary containing:
            1. Core Problem Statement
            2. Key Mathematical Formulas (in LaTeX or plain text representation)
            3. Algorithmic Steps (Step-by-step logic)
            4. Required Data Structures
            5. **Key Excerpts/Sentences**: Extract the specific sentences from the paper that describe the core logic or novel contributions. These will be used to document the code.
            
            Keep it technical and concise, ready for a software architect to review.
          ` }
        ]
      }
    });
    
    return response.text || "Failed to analyze visuals.";
  }
}