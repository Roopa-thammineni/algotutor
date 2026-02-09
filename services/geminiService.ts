
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { DSAResponse } from "../types";

// Initialize the Gemini API client directly in the frontend
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeProblem = async (problemDescription: string): Promise<DSAResponse> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Analyze and break down the following DSA problem for a visual learning platform.
    Problem: ${problemDescription}
    
    Requirements:
    1. Explain the problem in plain English.
    2. Identify key observations and constraints.
    3. Compare Brute Force vs Optimized approach.
    4. Provide exactly 5-8 step-by-step visual states that represent the algorithm's execution on a small example input.
    5. Provide pseudocode with visual hints for each line.
    
    Make sure the visual states use standard array/stack representations.`,
    config: {
      thinkingConfig: { thinkingBudget: 4000 },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          analysis: {
            type: Type.OBJECT,
            properties: {
              restatement: { type: Type.STRING },
              keyObservations: { type: Type.ARRAY, items: { type: Type.STRING } },
              constraintsInterpretation: { type: Type.STRING },
              recommendedDataStructure: { type: Type.STRING }
            },
            required: ['restatement', 'keyObservations', 'constraintsInterpretation', 'recommendedDataStructure']
          },
          approaches: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                complexity: { type: Type.STRING },
                visualConcept: { type: Type.STRING },
                isOptimized: { type: Type.BOOLEAN }
              },
              required: ['name', 'complexity', 'visualConcept', 'isOptimized']
            }
          },
          steps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                data: { type: Type.ARRAY, items: { type: Type.STRING } },
                highlights: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                pointers: { 
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      index: { type: Type.NUMBER }
                    },
                    required: ['name', 'index']
                  }
                },
                explanation: { type: Type.STRING }
              },
              required: ['label', 'data', 'highlights', 'pointers', 'explanation']
            }
          },
          pseudocode: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                line: { type: Type.STRING },
                visualEffect: { type: Type.STRING },
                isHighlighted: { type: Type.BOOLEAN }
              },
              required: ['line', 'visualEffect', 'isHighlighted']
            }
          }
        },
        required: ['analysis', 'approaches', 'steps', 'pseudocode']
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Empty response from AI");
  return JSON.parse(text);
};

export const generateSpeech = async (text: string): Promise<string | undefined> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Explain this step clearly and concisely as an expert tutor: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};
