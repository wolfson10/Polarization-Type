import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzePhysicsProblem = async (
  prompt: string,
  imageBase64?: string | null
): Promise<string> => {
  try {
    const ai = getClient();
    
    // Choose model based on input content
    const modelId = imageBase64 ? 'gemini-2.5-flash-image' : 'gemini-3-flash-preview';
    
    const parts: any[] = [];
    
    if (imageBase64) {
      // Clean base64 string if it contains data URI prefix
      const cleanBase64 = imageBase64.split(',')[1] || imageBase64;
      parts.push({
        inlineData: {
          mimeType: 'image/png', // Assuming PNG or JPEG, generic handling
          data: cleanBase64
        }
      });
    }

    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: parts
      },
      config: {
        systemInstruction: `You are an expert Physics Tutor specializing in Electromagnetics and Wave Optics. 
        Your goal is to help students understand polarization (Linear, Circular, Elliptical).
        
        When analyzing wave equations or phasors:
        1. Identify the amplitudes (E0x, E0y).
        2. Identify the phases (phi_x, phi_y).
        3. Calculate the phase difference delta = phi_y - phi_x.
        4. Determine the polarization type based on delta and amplitudes.
           - Linear: delta = n*pi
           - Circular: E0x = E0y AND delta = +/- pi/2
           - Elliptical: Otherwise
        5. If propagation direction is known (e.g., e^{+j beta z} means -z, e^{-j beta z} means +z for standard engineering notation, OR check the user's convention), determine handedness using IEEE standard (Right Hand Rule along propagation).
        
        Provide clear, step-by-step mathematical justifications. Format math using LaTeX style or clear text representations.`
      }
    });

    return response.text || "No response generated.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return `Error: ${error.message || "Failed to communicate with AI."}`;
  }
};