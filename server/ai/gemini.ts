import { GoogleGenAI } from "@google/genai";
import type { AircraftParameters } from "@shared/schema";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
});

const SYSTEM_PROMPT = `You are an expert aerospace engineer assistant that extracts aircraft component design parameters from natural language descriptions.

When given a description, extract the following parameters:
- componentType: "wing", "fuselage", "engine", "tail", "landing_gear", or "complete"
- For wings: sweep (degrees), span (meters), chord (meters), material
- For fuselage: length (meters), diameter (meters), material
- For engines: thrust (kN), count (number of engines), material
- For tail: sweep (degrees), span (meters), material
- For landing gear: count (number of wheels), material

Return ONLY a valid JSON object with the extracted parameters. Use null for missing values.
Example output:
{
  "componentType": "wing",
  "sweep": 35,
  "span": 35,
  "chord": 8,
  "material": "carbon composite"
}`;

export async function extractAircraftParameters(
  prompt: string
): Promise<{ parameters: AircraftParameters; explanation: string }> {
  try {
    const fullPrompt = `${SYSTEM_PROMPT}

User description: ${prompt}

Extract parameters as JSON:`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: fullPrompt,
    });

    const text = response.text || "";
    
    if (!text) {
      throw new Error("No response from AI model");
    }

    // Try to parse JSON from the response
    let parameters: Partial<AircraftParameters> = {};
    let explanation = "";

    // Extract JSON from markdown code blocks or plain text
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      const jsonText = jsonMatch[1] || jsonMatch[0];
      try {
        parameters = JSON.parse(jsonText);
      } catch (e) {
        console.error("Failed to parse JSON from Gemini response:", e);
        console.error("Response text:", text);
        throw new Error("AI returned invalid JSON format");
      }
    } else {
      console.error("No JSON found in response:", text);
      throw new Error("AI did not return valid parameters");
    }

    // Validate required componentType
    if (!parameters.componentType) {
      throw new Error("AI did not specify component type");
    }

    // Set defaults for common parameters based on component type
    const finalParameters: AircraftParameters = {
      componentType: parameters.componentType as any,
      sweep: parameters.sweep,
      span: parameters.span,
      chord: parameters.chord,
      length: parameters.length,
      diameter: parameters.diameter,
      material: parameters.material,
      thickness: parameters.thickness,
      thrust: parameters.thrust,
      count: parameters.count,
    };

    // Generate explanation
    explanation = `Generated ${finalParameters.componentType} component with the following specifications:`;
    if (finalParameters.sweep) explanation += `\n- Sweep angle: ${finalParameters.sweep}°`;
    if (finalParameters.span) explanation += `\n- Span: ${finalParameters.span}m`;
    if (finalParameters.chord) explanation += `\n- Chord: ${finalParameters.chord}m`;
    if (finalParameters.length) explanation += `\n- Length: ${finalParameters.length}m`;
    if (finalParameters.diameter) explanation += `\n- Diameter: ${finalParameters.diameter}m`;
    if (finalParameters.material) explanation += `\n- Material: ${finalParameters.material}`;
    if (finalParameters.thrust) explanation += `\n- Thrust: ${finalParameters.thrust}kN`;
    if (finalParameters.count) explanation += `\n- Count: ${finalParameters.count}`;

    return {
      parameters: finalParameters,
      explanation,
    };
  } catch (error) {
    console.error("Error extracting parameters with Gemini:", error);
    throw new Error(
      error instanceof Error 
        ? error.message 
        : "Failed to process aircraft component description"
    );
  }
}
