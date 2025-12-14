import { getAIClient } from "../client";

export interface ReviewResult {
  review: string;
  links: Array<{ title: string; url: string }>;
}

export class ReviewerAgent {
  // Using Flash for speed + tool capability
  private model = 'gemini-2.5-flash';

  /**
   * Reviews the architecture plan and suggests modern libraries.
   * Uses Google Search to verify latest versions and best practices.
   */
  async review(architecturePlan: string): Promise<ReviewResult> {
    const ai = getAIClient();

    const response = await ai.models.generateContent({
      model: this.model,
      contents: `
        Role: Tech Lead / Open Source Maintainer.
        Task: Review the proposed architecture and recommend the best Python ecosystem libraries.
        
        Architecture Plan:
        ${architecturePlan}
        
        Action:
        1. Search for the most up-to-date Python libraries for the specific math/ML tasks (e.g., PyTorch vs TensorFlow, NumPy, SciPy).
        2. Check for any recent deprecations.
        3. Suggest specific modules/imports.
        
        Output: A concise review with library recommendations.
      `,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    // Extract search grounding metadata
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const links = chunks
      .map((chunk: any) => chunk.web?.uri ? { title: chunk.web.title, url: chunk.web.uri } : null)
      .filter((link: any) => link !== null);

    return {
      review: response.text || "No review generated.",
      links
    };
  }
}
