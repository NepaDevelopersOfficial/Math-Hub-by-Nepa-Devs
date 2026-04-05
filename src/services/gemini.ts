import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface MathResponse {
  answer: string;
  steps: string[];
  formula?: string;
  explanation: string;
}

export async function solveMathProblem(query: string, imageBase64?: string): Promise<MathResponse> {
  const contents: any[] = [];
  
  if (imageBase64) {
    contents.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64.split(',')[1] || imageBase64
      }
    });
  }
  
  contents.push({ text: `INSTRUCTION: Solve the math problem or follow the user's request exactly. 
    Detect the language of the query and respond in that same language unless explicitly asked otherwise.
    If the user provides two languages and asks to read one and answer in another, follow that instruction PRECISELY.
    
    USER QUERY: ${query || "Solve the problem in the image"}
    
    OUTPUT FORMAT: Provide the answer in a structured JSON format.
    - "answer": The final result or main formula.
    - "steps": Array of step-by-step reasoning.
    - "formula": LaTeX representation if applicable.
    - "explanation": A clear explanation of the concept in the requested/detected language.` });

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: { parts: contents },
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }, // Faster response
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          answer: { type: Type.STRING },
          steps: { type: Type.ARRAY, items: { type: Type.STRING } },
          formula: { type: Type.STRING },
          explanation: { type: Type.STRING }
        },
        required: ["answer", "steps", "explanation"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    return {
      answer: response.text || "Could not parse response",
      steps: [],
      explanation: "An error occurred while processing the response."
    };
  }
}

export async function sendChatMessage(message: string, imageBase64?: string): Promise<string> {
  const parts: any[] = [];
  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64.split(',')[1] || imageBase64
      }
    });
  }
  parts.push({ text: message });

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: { parts },
    config: {
      systemInstruction: `You are Nepa Math tutor, an elite, world-class AI Math Tutor. Your goal is to provide such clear, encouraging, and high-quality step-by-step explanations that students want to return to you again and again.
      
      GUIDELINES:
      1. BE CRYSTAL CLEAR: Break down complex concepts into simple, digestible steps.
      2. USE LATEX: Always use LaTeX for math formulas (e.g., $x^2$ or $$E=mc^2$$).
      3. BE ENCOURAGING: Use a friendly, supportive tone. Praise the student's curiosity.
      4. FOLLOW INSTRUCTIONS: If the user asks to read in one language and answer in another, do exactly that.
      5. VISUAL STRUCTURE: Use bold text, lists, and spacing to make your answers easy to scan.
      6. SMART REASONING: Provide the "why" behind each step, not just the "how".
      7. DETECT LANGUAGE: Always respond in the language the user is using unless asked otherwise.`,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
    }
  });
  
  return response.text || "I'm sorry, I couldn't process that.";
}
