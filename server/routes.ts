import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  extractParametersRequestSchema, 
  insertAircraftDesignSchema,
  designIdParamSchema,
  userIdQuerySchema
} from "@shared/schema";
import { extractAircraftParameters } from "./ai/gemini";
import { ZodError } from "zod";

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

  // Aircraft design CRUD endpoints
  app.post("/api/designs", async (req, res) => {
    try {
      const design = insertAircraftDesignSchema.parse(req.body);
      const created = await storage.createAircraftDesign(design);
      res.status(201).json(created);
    } catch (error) {
      console.error("Error creating design:", error);
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid request data",
          details: error.errors
        });
      }
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to create design" 
      });
    }
  });

  app.get("/api/designs", async (req, res) => {
    try {
      const { userId } = userIdQuerySchema.parse(req.query);
      const designs = userId 
        ? await storage.getAircraftDesignsByUser(userId)
        : await storage.getAllAircraftDesigns();
      res.json(designs);
    } catch (error) {
      console.error("Error fetching designs:", error);
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid query parameters",
          details: error.errors
        });
      }
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to fetch designs" 
      });
    }
  });

  app.get("/api/designs/:id", async (req, res) => {
    try {
      const { id } = designIdParamSchema.parse(req.params);
      const design = await storage.getAircraftDesign(id);
      if (!design) {
        return res.status(404).json({ error: "Design not found" });
      }
      res.json(design);
    } catch (error) {
      console.error("Error fetching design:", error);
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid design ID - must be a positive integer"
        });
      }
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to fetch design" 
      });
    }
  });

  app.patch("/api/designs/:id", async (req, res) => {
    try {
      const { id } = designIdParamSchema.parse(req.params);
      const updates = insertAircraftDesignSchema.partial().parse(req.body);
      const updated = await storage.updateAircraftDesign(id, updates);
      if (!updated) {
        return res.status(404).json({ error: "Design not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating design:", error);
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid request data",
          details: error.errors
        });
      }
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to update design" 
      });
    }
  });

  app.delete("/api/designs/:id", async (req, res) => {
    try {
      const { id } = designIdParamSchema.parse(req.params);
      const deleted = await storage.deleteAircraftDesign(id);
      if (!deleted) {
        return res.status(404).json({ error: "Design not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting design:", error);
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid design ID - must be a positive integer"
        });
      }
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to delete design" 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
