import { getAIClient } from "../client";

export class CoderAgent {
  private model = 'gemini-3-pro-preview';

  /**
   * Generates production-ready Python code.
   * Synthesizes the Architect's plan and Reviewer's feedback.
   */
  async generate(architecturePlan: string, dependencyReview: string): Promise<string> {
    const ai = getAIClient();

    const response = await ai.models.generateContent({
      model: this.model,
      contents: `
        Role: Senior Python Engineer (10x Developer).
        Task: Implement the research paper algorithm in Python in a SINGLE comprehensive file.
        
        Context:
        - Architecture Plan: ${architecturePlan}
        - Library Recommendations: ${dependencyReview}
        
        Mandatory Coding Standards:
        1. **File Name**: Start the very first line of your response with a comment indicating the filename. 
           Example: \`# filename: implementation.py\`
        2. **Citation Docstrings**: For every major class and function, you MUST include a docstring that cites the specific logic or sentence from the paper.
        3. **Ready-to-Use**: The code MUST be self-contained.
        4. **Synthetic Data**: Implement a \`generate_dummy_data()\` function if real data is not available.
        5. **Main Execution Block**: Include a \`if __name__ == '__main__':\` block that runs the full pipeline with dummy data and prints results.
        
        Output:
        Provide ONLY the Python code block.
      `
    });

    return response.text || "# filename: error.py\n# Failed to generate code.";
  }
}