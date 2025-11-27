import { GoogleGenAI } from "@google/genai";
import { Resources } from "../types";

const apiKey = process.env.API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const generateScenarioFeedback = async (
  choiceTitle: string,
  resources: Resources
): Promise<string | null> => {
  if (!ai) return null;

  try {
    const prompt = `
      You are the AI narrator for a game called "AI Eco-Quest". 
      The player is managing a futuristic city "Botopia".
      Current Stats - Power Usage: ${resources.power} (Lower is better), Water Usage: ${resources.water} (Lower is better), E-Waste: ${resources.waste} (Lower is better), Citizen Happiness: ${resources.happiness} (Higher is better).
      
      The player just chose to handle a forest fire crisis by: "${choiceTitle}".
      
      Write a 2-sentence consequence description. The first sentence describes the immediate physical result (fire put out, grid strained, etc.). The second sentence comments on the citizens' reaction or the environmental toll based on the stats.
      Keep it dramatic but kid-friendly (ages 10-14).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return null;
  }
};

export const generateConclusion = async (resources: Resources): Promise<string | null> => {
    if (!ai) return null;

    try {
      const prompt = `
        You are the friendly robot guide "Circuit".
        The player has finished the game "AI Eco-Quest".
        
        Final Stats:
        - Power Consumption: ${resources.power}/100 (Goal: Low)
        - Water Usage: ${resources.water}/100 (Goal: Low)
        - E-Waste: ${resources.waste}/100 (Goal: Low)
        - Innovation Score: ${resources.innovation}
        - Happiness: ${resources.happiness}
        
        Write a short, encouraging 3-sentence summary of their leadership style. 
        Did they prioritize tech over nature? Or were they a balanced eco-warrior?
        End with "Remember: Think before you chat!"
      `;
  
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
  
      return response.text;
    } catch (error) {
      console.error("Gemini API Error:", error);
      return null;
    }
};