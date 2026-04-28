import { GoogleGenAI, Type } from "@google/genai";
import { Question, Host } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const QUESTION_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      text: { type: Type.STRING, description: "The trivia question text." },
      options: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING },
        description: "Four multiple choice options." 
      },
      correctAnswer: { type: Type.STRING, description: "The exact string from the options that is correct." },
      explanation: { type: Type.STRING, description: "A brief, interesting fact about the answer." },
      category: { type: Type.STRING },
      difficulty: { type: Type.STRING }
    },
    required: ["text", "options", "correctAnswer", "explanation", "category", "difficulty"]
  }
};

export async function generateQuestions(category: string, difficulty: string, count: number = 5): Promise<Question[]> {
  const prompt = `Generate ${count} unique trivia questions for the category "${category}" at a "${difficulty}" difficulty level. 
  Ensure options are distinct and the explanation is engaging.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: QUESTION_SCHEMA,
    }
  });

  try {
    const rawQuestions = JSON.parse(response.text || '[]');
    return rawQuestions.map((q: any, index: number) => ({
      ...q,
      id: `q-${Date.now()}-${index}`
    }));
  } catch (e) {
    console.error("Failed to parse questions", e);
    return [];
  }
}

export async function getHostReaction(
  host: Host, 
  context: 'correct' | 'wrong' | 'intro' | 'outro', 
  details?: { question?: Question, userScore?: number, totalQuestions?: number, userAnswer?: string }
): Promise<string> {
  let prompt = `You are playing the role of ${host.name} for a trivia game. 
  Your personality is: ${host.personality}. 
  Description: ${host.description}
  Accent/Style: ${host.accent}

  Context: `;

  if (context === 'intro') {
    prompt += `Welcome the player to the game. Keep it under 30 words.`;
  } else if (context === 'correct') {
    prompt += `The player got the answer right! Their answer was "${details?.userAnswer}". The question was "${details?.question?.text}". 
    Give a reaction and maybe mention the fact: "${details?.question?.explanation}". Keep it under 40 words.`;
  } else if (context === 'wrong') {
    prompt += `The player got the answer WRONG. Their answer was "${details?.userAnswer}", but the correct one was "${details?.question?.correctAnswer}". 
    Give a reaction and explain the correct answer. Keep it under 40 words.`;
  } else if (context === 'outro') {
    prompt += `The game is over. The player scored ${details?.userScore} out of ${details?.totalQuestions}. 
    Give a final wrap-up commentary on their performance. Keep it under 50 words.`;
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      temperature: 0.8,
    }
  });

  return response.text?.trim() || "...";
}
