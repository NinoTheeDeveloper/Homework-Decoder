import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface DecodedAssignment {
  originalInstructions?: string;
  actualGoal: string;
  steps: string[];
  estimatedTime: string;
  rubricItems: string[];
}

export async function decodeAssignment(instructions: string): Promise<DecodedAssignment> {
  if (!instructions.trim()) {
    throw new Error("Instructions cannot be empty.");
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Decode these assignment instructions for a student: "${instructions}"`,
    config: {
      systemInstruction: `You are a helpful study tool that decodes complex school assignments.
      Your goal is to break down confusing assignments into clear, simple, and precise instructions that are extremely easy for a student to read and understand.
      Use plain, simple language avoiding academic jargon. Keep it concise.
      
      You must return:
      1. What the teacher actually wants (a very simple 1-2 sentence translation of the objective).
      2. Clear, simple, actionable step-by-step tasks to complete the assignment.
      3. An estimated completion time (be realistic).
      4. A simple checklist of key requirements to get a good grade.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          actualGoal: {
            type: Type.STRING,
            description: "A summary of what the teacher actually wants in plain English.",
          },
          steps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Step-by-step tasks to complete the assignment.",
          },
          estimatedTime: {
            type: Type.STRING,
            description: "Estimated completion time (e.g., '2-3 hours').",
          },
          rubricItems: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A checklist of rubrics or key requirements to meet.",
          },
        },
        required: ["actualGoal", "steps", "estimatedTime", "rubricItems"],
      },
    },
  });

  try {
    const data = JSON.parse(response.text || "{}");
    return { ...data, originalInstructions: instructions } as DecodedAssignment;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Failed to decode the assignment. Please try again.");
  }
}

export async function askTutor(
  assignmentContext: string,
  chatHistory: { role: "user" | "model"; parts: { text: string }[] }[],
  question: string
): Promise<string> {
  const systemInstruction = `You are an expert, encouraging academic assistant helping a student with the following assignment:
"${assignmentContext}"

Your goal is to guide the student to the answer using clear, simple, and precise language.
DO NOT give them the direct answer.
Ask guiding questions, provide hints, and encourage critical thinking. Use very simple, easy to understand terms. Keep your responses concise and highly readable.`;

  const contents = [
    ...chatHistory,
    { role: "user", parts: [{ text: question }] }
  ] as any[];

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents,
      config: {
        systemInstruction,
      },
    });

    return response.text || "";
  } catch (error) {
    console.error("Failed to get tutor response:", error);
    throw new Error("Failed to get a response from the tutor.");
  }
}
