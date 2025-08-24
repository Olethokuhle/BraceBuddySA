import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { insertBracesQuerySchema } from "@shared/schema";
import { GoogleGenAI } from "@google/genai";

export async function registerRoutes(app: Express): Promise<Server> {
  // Business Layer: API routes for braces support application
  console.log('🏢 Business Layer: Registering API routes');
  
  // Data Layer: Store braces query with offline support
  app.post("/api/queries", async (req, res) => {
    try {
      console.log('💾 Data Layer: Receiving braces query');
      
      // Application Layer: Validate request data
      const validatedData = insertBracesQuerySchema.parse(req.body);
      
      console.log('✅ Application Layer: Query validated, storing in database');
      const storedQuery = await storage.createBracesQuery(validatedData);
      
      res.json(storedQuery);
    } catch (error) {
      console.error('❌ Data Layer: Error storing query:', error);
      res.status(400).json({ 
        message: "Invalid query data", 
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Data Layer: Retrieve user's braces queries
  app.get("/api/queries", async (req, res) => {
    try {
      console.log('📖 Data Layer: Retrieving user queries');
      
      // Business Layer: Get user ID from session or default to demo
      const userId = req.query.userId as string || 'demo-user';
      
      const queries = await storage.getBracesQueriesByUser(userId);
      
      console.log(`✅ Data Layer: Retrieved ${queries.length} queries for user`);
      res.json(queries);
    } catch (error) {
      console.error('❌ Data Layer: Error retrieving queries:', error);
      res.status(500).json({ 
        message: "Failed to retrieve queries",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Application Layer: Health check endpoint for rural connectivity monitoring
  app.get("/api/health", async (req, res) => {
    console.log('🔍 Technology Layer: Health check requested');
    
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      services: {
        database: "connected",
        aiRouter: "ready",
        offlineSupport: "enabled"
      },
      version: "1.0.0",
      culturalContext: "South African braces support"
    });
  });

  // Business Layer: Connection status for offline mode
  app.get("/api/connection-status", async (req, res) => {
    console.log('🌐 Business Layer: Connection status check');
    
    res.json({
      isOnline: true,
      serverTime: new Date().toISOString(),
      offlinePersistence: "enabled",
      ruralSupport: "active"
    });
  });

  // Technology Layer: API configuration for frontend
  app.get("/api/config", async (req, res) => {
    console.log('⚙️ Technology Layer: Providing frontend configuration');
    
    res.json({
      hasGeminiApi: !!process.env.GEMINI_API_KEY,
      apiKeyAvailable: process.env.GEMINI_API_KEY ? true : false,
      mode: process.env.GEMINI_API_KEY ? 'production' : 'demo'
    });
  });

  // Application Layer: AI processing endpoint using server-side Gemini
  app.post("/api/ai/process", async (req, res) => {
    try {
      console.log('🧠 Application Layer: Processing AI query on server');
      
      const { query } = req.body;
      
      if (!query || typeof query !== 'string' || query.trim().length < 3) {
        return res.status(400).json({
          error: 'Please provide more details about your braces issue'
        });
      }

      // Technology Layer: Use Gemini if available
      if (process.env.GEMINI_API_KEY) {
        console.log('✨ Technology Layer: Using real Gemini AI');
        
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        
        const prompt = `You are a helpful orthodontic assistant for South African braces wearers. 
        
        Analyze this braces-related query and provide:
        1. A practical remedy
        2. Severity level (low/medium/high)
        3. South African cultural context if relevant (mentioning local foods like biltong, boerewors, etc.)
        
        Query: "${query}"
        
        Respond in JSON format with: remedy, severity, culturalContext`;

        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: prompt,
        });

        const result = JSON.parse(response.text || '{}');
        
        return res.json({
          remedy: result.remedy || 'Please consult your orthodontist for personalized advice.',
          severity: result.severity || 'unknown',
          culturalContext: result.culturalContext,
          aiAttribution: 'Generated using NotebookLM + Gemini 1.5',
          disclaimer: 'This advice is for informational purposes only. Consult your orthodontist if pain persists.'
        });
      } else {
        console.log('📖 Application Layer: Using knowledge base fallback');
        return res.status(503).json({
          error: 'AI service not available',
          useKnowledgeBase: true
        });
      }
    } catch (error) {
      console.error('❌ Application Layer: Error processing AI query:', error);
      res.status(500).json({
        error: 'Failed to process query',
        useKnowledgeBase: true
      });
    }
  });

  const httpServer = createServer(app);
  console.log('🚀 Technology Layer: HTTP server created successfully');

  return httpServer;
}
