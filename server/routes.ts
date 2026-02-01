import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";

// Helper to run python script
async function runPythonAnalysis(text: string): Promise<{ sentiment: "Positive" | "Negative"; confidence: number }> {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(process.cwd(), "server", "nlp", "sentiment.py");
    // Execute directly to use nix-shell shebang
    const pythonProcess = spawn(scriptPath, ["--predict", text]);

    let dataString = "";
    let errorString = "";

    pythonProcess.stdout.on("data", (data) => {
      dataString += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      errorString += data.toString();
      console.error(`Python Error: ${data}`);
    });

    pythonProcess.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Python script exited with code ${code}: ${errorString}`));
        return;
      }

      try {
        // Find the JSON in the output (in case there are other prints)
        const lines = dataString.trim().split("\n");
        const jsonLine = lines[lines.length - 1]; // Assume last line is JSON
        const result = JSON.parse(jsonLine);
        resolve(result);
      } catch (e) {
        reject(new Error(`Failed to parse Python output: ${dataString}`));
      }
    });
  });
}

// Helper to check/train model
async function ensureModelTrained() {
  const modelPath = path.join(process.cwd(), "server", "nlp", "model.json");
  if (fs.existsSync(modelPath)) {
    console.log("NLP Model already exists.");
    return;
  }

  console.log("Training NLP Model (this may take a moment)...");
  const scriptPath = path.join(process.cwd(), "server", "nlp", "sentiment.py");
  
  return new Promise<void>((resolve, reject) => {
    // Execute directly to use nix-shell shebang
    const pythonProcess = spawn(scriptPath, ["--train"]);
    
    pythonProcess.stderr.on("data", (data) => console.error(`Training: ${data}`));
    
    pythonProcess.on("close", (code) => {
      if (code === 0) {
        console.log("Model training complete.");
        resolve();
      } else {
        console.error("Model training failed.");
        reject(new Error("Training failed"));
      }
    });
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Ensure model is trained on startup
  ensureModelTrained().catch(console.error);

  app.post(api.predict.path, async (req, res) => {
    try {
      const input = api.predict.input.parse(req.body);
      
      const result = await runPythonAnalysis(input.text);
      
      // Log it
      await storage.createSentimentLog({
        text: input.text,
        sentiment: result.sentiment,
        confidence: result.confidence
      });

      res.json(result);
    } catch (err) {
      console.error(err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input" });
      }
      res.status(500).json({ message: "Analysis failed" });
    }
  });

  return httpServer;
}
