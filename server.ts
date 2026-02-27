import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Supabase Client Initialization
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn("⚠️ Supabase credentials missing. Please set SUPABASE_URL and SUPABASE_ANON_KEY in Secrets.");
}

const supabase = createClient(supabaseUrl || "https://placeholder.supabase.co", supabaseKey || "placeholder");

async function startServer() {
  const app = express();
  app.use(express.json());

  const PORT = 3000;

  // API Routes
  
  // Submit a confession
  app.post("/api/confessions", async (req, res) => {
    const { text } = req.body;
    if (!text || text.length > 1000) {
      return res.status(400).json({ error: "Invalid confession text" });
    }

    if (!supabaseUrl || !supabaseKey) {
      return res.status(503).json({ error: "Database not configured. Please add Supabase secrets." });
    }

    try {
      const { data, error } = await supabase
        .from('lovewhisper')
        .insert([{ 
          confession: text
        }])
        .select();

      if (error) {
        console.error("Supabase Insert Error:", error.message, error.details, error.hint);
        return res.status(500).json({ error: error.message || "Failed to save confession" });
      }
      res.json({ id: data[0].id, message: "Confession delivered 💖" });
    } catch (err: any) {
      console.error("Server Error:", err);
      res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  // Get all confessions (Public)
  app.get("/api/confessions", async (req, res) => {
    if (!supabaseUrl || !supabaseKey) {
      return res.status(503).json({ error: "Database not configured. Please add Supabase secrets." });
    }

    try {
      const { data, error } = await supabase
        .from('lovewhisper')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Supabase Fetch Error:", error.message, error.details, error.hint);
        return res.status(500).json({ error: error.message || "Failed to fetch confessions" });
      }
      
      // Map Supabase fields to the frontend expected format
      const mappedData = data.map((item: any) => ({
        id: item.id,
        text: item.confession,
        timestamp: item.created_at,
        likes: item.likes || 0,
        comments: item.comments || 0
      }));

      res.json(mappedData);
    } catch (err: any) {
      console.error("Server Error:", err);
      res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
