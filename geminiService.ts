
import { GoogleGenAI, Type } from "@google/genai";
import { FileData, TailorResponse } from "./types";

export const tailorApplication = async (
  cvData: FileData | string,
  jobData: FileData | string,
  photoData?: FileData
): Promise<TailorResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  const cvPart = typeof cvData === 'string' 
    ? { text: `Original CV Content: ${cvData}` }
    : { inlineData: { data: cvData.base64, mimeType: cvData.mimeType } };

  const jobPart = typeof jobData === 'string'
    ? { text: `Job Description Content: ${jobData}` }
    : { inlineData: { data: jobData.base64, mimeType: jobData.mimeType } };

  const parts: any[] = [
    { text: `
      Task: Act as an expert Executive Career Coach. 
      Input: A user's CV, a Job Description, and optionally a profile photo.
      
      Output Requirements:
      1. Tailored CV: Optimize for the target role. DO NOT include markdown characters like # or ** in the final output text. Use clear headers and spacing.
      2. Professional Cover Letter: Compelling and persona-driven. 
      3. Strategic Analysis: Brief logic for why changes were made.

      Formatting Instruction:
      - Strictly NO Markdown symbols (#, ##, ***) in the final response fields.
      - Use standard plain text spacing for headers (e.g., all caps for sections).
      - Do NOT use HTML tags like <br>.
      - The CV will have a photo at the top right. Leave the top right section clear of text.

      Please format the response in a structured JSON object.
    `},
    cvPart,
    jobPart
  ];

  if (photoData) {
    parts.push({
      inlineData: {
        data: photoData.base64,
        mimeType: photoData.mimeType
      }
    });
    parts.push({ text: "Use this photo to match the professional brand of the user." });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          cv: { type: Type.STRING, description: "Professional CV text without markdown symbols." },
          coverLetter: { type: Type.STRING, description: "Professional cover letter text without markdown symbols." },
          analysis: { type: Type.STRING, description: "Analysis of changes." }
        },
        required: ["cv", "coverLetter", "analysis"]
      }
    }
  });

  try {
    const text = response.text;
    return JSON.parse(text) as TailorResponse;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("The AI response was not in the expected format.");
  }
};
