import type { Express, RequestHandler } from "express";
import session from "express-session";
import { storage } from "./storage";

const TEACHER_PASSWORD = "teacher123";

export function getSimpleSession() {
  return session({
    secret: process.env.SESSION_SECRET || "simple-quiz-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  });
}

export async function setupSimpleAuth(app: Express) {
  app.use(getSimpleSession());

  // Student login endpoint
  app.post('/api/simple-auth/student', async (req, res) => {
    try {
      const { name } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ message: "Name is required" });
      }

      // Create or get student user
      const user = await storage.createSimpleUser({
        name: name.trim(),
        role: "student",
      });

      // Set session
      (req.session as any).user = user;
      
      res.json({ success: true, user });
    } catch (error) {
      console.error("Student login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Teacher login endpoint
  app.post('/api/simple-auth/teacher', async (req, res) => {
    try {
      const { password } = req.body;
      
      if (password !== TEACHER_PASSWORD) {
        return res.status(401).json({ message: "Invalid password" });
      }

      // Create teacher user
      const user = await storage.createSimpleUser({
        name: "Teacher",
        role: "teacher",
      });

      // Set session
      (req.session as any).user = user;
      
      res.json({ success: true, user });
    } catch (error) {
      console.error("Teacher login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Logout endpoint
  app.post('/api/simple-auth/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ success: true });
    });
  });

  // Get current user endpoint
  app.get('/api/auth/user', (req, res) => {
    const user = (req.session as any)?.user;
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ message: "Unauthorized" });
    }
  });
}

export const isSimpleAuthenticated: RequestHandler = (req, res, next) => {
  const user = (req.session as any)?.user;
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  (req as any).user = user;
  next();
};

export const isTeacher: RequestHandler = (req, res, next) => {
  const user = (req.session as any)?.user;
  if (!user || user.role !== "teacher") {
    return res.status(403).json({ message: "Teacher access required" });
  }
  (req as any).user = user;
  next();
};