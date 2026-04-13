import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ limit: "10mb", extended: true }));

  // In-memory store for demo purposes
  const store = {
    analyses: [],
    comments: [],
    users: {
      "demo-user": {
        uid: "demo-user",
        email: "trader@example.com",
        displayName: "Trader Pro",
        photoURL: "https://picsum.photos/seed/trader1/200",
        role: "admin",
        themeColor: "#3b82f6",
        isDarkMode: false,
        confluences: [
          "Ruptura de Estructura (BOS)",
          "Retroceso de Fibonacci (61.8% - 78.6%)",
          "Order Block (OB)",
          "Fair Value Gap (FVG)",
          "Liquidez (SSL/BSL)"
        ]
      }
    }
  };

  // API Routes
  app.get("/api/analyses", (req, res) => {
    res.json(store.analyses);
  });

  app.post("/api/analyses", (req, res) => {
    const newAnalysis = {
      ...req.body,
      id: Math.random().toString(36).substring(7),
      likes: [],
      status: 'pending',
      createdAt: Date.now(),
    };
    store.analyses.unshift(newAnalysis);
    res.status(201).json(newAnalysis);
  });

  app.patch("/api/analyses/:id", (req, res) => {
    const { id } = req.params;
    const index = store.analyses.findIndex(a => a.id === id);
    if (index !== -1) {
      store.analyses[index] = { ...store.analyses[index], ...req.body };
      res.json(store.analyses[index]);
    } else {
      res.status(404).send("Not found");
    }
  });

  app.delete("/api/analyses/:id", (req, res) => {
    const { id } = req.params;
    store.analyses = store.analyses.filter(a => a.id !== id);
    store.comments = store.comments.filter(c => c.analysisId !== id);
    res.status(204).send();
  });

  app.post("/api/analyses/:id/like", (req, res) => {
    const { id } = req.params;
    const { userId } = req.body;
    const analysis = store.analyses.find(a => a.id === id);
    if (analysis) {
      const index = analysis.likes.indexOf(userId);
      if (index === -1) {
        analysis.likes.push(userId);
      } else {
        analysis.likes.splice(index, 1);
      }
      res.json(analysis);
    } else {
      res.status(404).send("Not found");
    }
  });

  app.get("/api/analyses/:id/comments", (req, res) => {
    const { id } = req.params;
    res.json(store.comments.filter(c => c.analysisId === id));
  });

  app.post("/api/comments", (req, res) => {
    const newComment = {
      ...req.body,
      id: Math.random().toString(36).substring(7),
      createdAt: Date.now(),
    };
    store.comments.push(newComment);
    res.status(201).json(newComment);
  });

  app.get("/api/users/:uid", (req, res) => {
    const { uid } = req.params;
    res.json(store.users[uid as keyof typeof store.users] || null);
  });

  app.patch("/api/users/:uid", (req, res) => {
    const { uid } = req.params;
    if (store.users[uid as keyof typeof store.users]) {
      store.users[uid as keyof typeof store.users] = {
        ...store.users[uid as keyof typeof store.users],
        ...req.body
      };
      res.json(store.users[uid as keyof typeof store.users]);
    } else {
      res.status(404).send("Not found");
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
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
