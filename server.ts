import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Memory-based user behavior tracking (In-memory for demo)
  // In a real app, this would be a database (Firebase/SQL)
  const userStats = {
    completedCount: 0,
    skippedCount: 0,
    focusAreas: {} as Record<string, number>, // Track success rate per category
  };

  // Step 2 Core API: Personalization & Priority Adjustment
  app.post("/api/personalize", (req, res) => {
    const { tasks, action, taskName } = req.body;

    // Track state
    if (action === "complete") {
      userStats.completedCount++;
    } else if (action === "skip") {
      userStats.skippedCount++;
    }

    // Adaptive Logic: Rule-based adjustment
    // If the skip rate is high (>30% of total actions or 3+ skips), 
    // we increase priority on remaining difficult tasks.
    const skipThreshold = userStats.skippedCount > 3;
    
    const adjustedTasks = tasks.map((task: any) => {
      let priority = task.priority;
      
      // If user is skipping many tasks, force core tasks to "high"
      if (skipThreshold && priority === "medium") {
        priority = "high";
      }

      return { ...task, priority };
    });

    res.json({ 
      tasks: adjustedTasks,
      stats: userStats
    });
  });

  // Setup Vite Middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Secretary Backend active on http://localhost:${PORT}`);
  });
}

startServer();
