import { getAIClient } from "../client";

export class ArchitectAgent {
  private model = 'gemini-3-pro-preview';

  /**
   * Creates a software architecture plan based on a technical summary.
   * Uses "Thinking Mode" to ensure deep reasoning about modularity.
   */
  async plan(technicalSummary: string): Promise<string> {
    const ai = getAIClient();

    const response = await ai.models.generateContent({
      model: this.model,
      contents: `
        Role: Senior Principal Software Architect.
        Task: Design a Python Class Hierarchy and System Architecture based on the provided technical summary of a research paper.
        
        Input Summary:
        ${technicalSummary}
        
        Requirements:
        1. Create a "Class-Responsibility-Collaborator" (CRC) style plan.
        2. Define the main class(es) and their public methods.
        3. Define helper classes or data structures.
        4. **Runnable Strategy**: Design a strategy for a "Demo" or "Usage Example" that uses synthetic/dummy data, so the code is immediately runnable without external datasets.
        5. **Visual Flowchart**: Generate a Mermaid.js flowchart (graph TD) representing the core algorithm or data flow. Wrap it strictly in a \`\`\`mermaid ... \`\`\` block.
        6. Explain *why* you chose this structure.
        
        Output: A Markdown formatted plan containing the Mermaid block.
      `,
      config: {
        thinkingConfig: { thinkingBudget: 16000 }, // Allocate tokens for deep reasoning
      }
    });

    return response.text || "Failed to generate architecture plan.";
  }
}