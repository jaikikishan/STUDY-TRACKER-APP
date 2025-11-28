import { GoogleGenAI, Type } from "@google/genai";
import { StudyPlanItem } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize the client only if the key exists to avoid errors in dev environments without keys
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateStudyPlan = async (subjects: string[], hoursAvailable: number): Promise<StudyPlanItem[]> => {
  if (!ai) {
    console.warn("Gemini API Key missing");
    return [
      { time: "09:00 AM", subject: "Math", topic: "Calculus Review", duration: "1h" },
      { time: "10:15 AM", subject: "Physics", topic: "Thermodynamics", duration: "45m" },
      { time: "11:15 AM", subject: "Break", topic: "Relax", duration: "15m" },
    ];
  }

  try {
    const prompt = `Create a study schedule for a student who needs to study these subjects: ${subjects.join(', ')}. 
    They have ${hoursAvailable} hours available today. 
    Break it down into realistic slots including short breaks.
    Return a list of study slots.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              time: { type: Type.STRING, description: "Start time e.g., 09:00 AM" },
              subject: { type: Type.STRING, description: "Subject name" },
              topic: { type: Type.STRING, description: "Specific topic to cover" },
              duration: { type: Type.STRING, description: "Duration e.g., 45m" }
            },
            required: ["time", "subject", "topic", "duration"]
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) return [];
    
    return JSON.parse(jsonText) as StudyPlanItem[];
  } catch (error) {
    console.error("Failed to generate study plan", error);
    return [];
  }
};