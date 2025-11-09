import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { extractParametersRequestSchema } from "@shared/schema";
import { extractAircraftParameters } from "./ai/gemini";

export async function registerRoutes(app: Express): Promise<Server> {
  // AI parameter extraction endpoint
  app.post("/api/extract-parameters", async (req, res) => {
    try {
      const { prompt } = extractParametersRequestSchema.parse(req.body);
      
      const result = await extractAircraftParameters(prompt);
      
      console.log("AI extracted parameters:", result.parameters);
      res.json(result);
    } catch (error) {
      console.error("Error in extract-parameters:", error);
      const statusCode = error instanceof Error && 
        (error.message.includes("invalid") || error.message.includes("did not")) 
        ? 400 
        : 500;
      
      res.status(statusCode).json({ 
        error: error instanceof Error ? error.message : "Failed to extract parameters" 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
