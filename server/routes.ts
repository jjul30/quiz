import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupSimpleAuth, isSimpleAuthenticated, isTeacher } from "./simpleAuth";
import { insertQuizAttemptSchema } from "@shared/schema";
import { z } from "zod";

// HTML Quiz Questions (25 items)
const HTML_QUESTIONS = [
  {
    question: "Which HTML element is used to define the most important heading?",
    optionA: "<h6>",
    optionB: "<h1>",
    optionC: "<header>",
    optionD: "<head>",
    correctAnswer: "b",
    difficulty: "beginner"
  },
  {
    question: "What does HTML stand for?",
    optionA: "Hypertext Markup Language",
    optionB: "High Tech Modern Language",
    optionC: "Home Tool Markup Language",
    optionD: "Hyperlink and Text Markup Language",
    correctAnswer: "a",
    difficulty: "beginner"
  },
  {
    question: "Which HTML element is used to create a hyperlink?",
    optionA: "<link>",
    optionB: "<a>",
    optionC: "<href>",
    optionD: "<url>",
    correctAnswer: "b",
    difficulty: "beginner"
  },
  {
    question: "What is the correct HTML element for inserting a line break?",
    optionA: "<break>",
    optionB: "<lb>",
    optionC: "<br>",
    optionD: "<newline>",
    correctAnswer: "c",
    difficulty: "beginner"
  },
  {
    question: "Which attribute is used to specify the URL of the page the link goes to?",
    optionA: "src",
    optionB: "href",
    optionC: "link",
    optionD: "url",
    correctAnswer: "b",
    difficulty: "beginner"
  },
  {
    question: "What is the correct HTML for creating a checkbox?",
    optionA: '<input type="check">',
    optionB: '<input type="checkbox">',
    optionC: '<checkbox>',
    optionD: '<check>',
    correctAnswer: "b",
    difficulty: "intermediate"
  },
  {
    question: "Which HTML element defines the title of a document?",
    optionA: "<meta>",
    optionB: "<title>",
    optionC: "<head>",
    optionD: "<header>",
    correctAnswer: "b",
    difficulty: "beginner"
  },
  {
    question: "What is the correct HTML for making a text area?",
    optionA: '<input type="textarea">',
    optionB: '<input type="textbox">',
    optionC: '<textarea>',
    optionD: '<textinput>',
    correctAnswer: "c",
    difficulty: "intermediate"
  },
  {
    question: "Which HTML attribute specifies an alternate text for an image?",
    optionA: "title",
    optionB: "alt",
    optionC: "src",
    optionD: "longdesc",
    correctAnswer: "b",
    difficulty: "beginner"
  },
  {
    question: "What is the correct HTML for inserting an image?",
    optionA: '<img href="image.gif" alt="MyImage">',
    optionB: '<img>image.gif</img>',
    optionC: '<image src="image.gif" alt="MyImage">',
    optionD: '<img src="image.gif" alt="MyImage">',
    correctAnswer: "d",
    difficulty: "beginner"
  },
  {
    question: "Which HTML element is used to specify a footer for a document or section?",
    optionA: "<bottom>",
    optionB: "<section>",
    optionC: "<footer>",
    optionD: "<foot>",
    correctAnswer: "c",
    difficulty: "intermediate"
  },
  {
    question: "What is the correct HTML element for playing video files?",
    optionA: "<movie>",
    optionB: "<video>",
    optionC: "<media>",
    optionD: "<film>",
    correctAnswer: "b",
    difficulty: "intermediate"
  },
  {
    question: "Which HTML element is used to define navigation links?",
    optionA: "<navigate>",
    optionB: "<navigation>",
    optionC: "<nav>",
    optionD: "<navbar>",
    correctAnswer: "c",
    difficulty: "intermediate"
  },
  {
    question: "What is the correct HTML for creating a dropdown list?",
    optionA: "<input type=\"dropdown\">",
    optionB: "<select>",
    optionC: "<list>",
    optionD: "<dropdown>",
    correctAnswer: "b",
    difficulty: "intermediate"
  },
  {
    question: "Which HTML element defines a table header?",
    optionA: "<thead>",
    optionB: "<th>",
    optionC: "<header>",
    optionD: "<head>",
    correctAnswer: "b",
    difficulty: "intermediate"
  },
  {
    question: "What does the <canvas> element do?",
    optionA: "Creates a container for graphics",
    optionB: "Displays images",
    optionC: "Creates animations",
    optionD: "Draws text",
    correctAnswer: "a",
    difficulty: "advanced"
  },
  {
    question: "Which HTML attribute is used to define inline styles?",
    optionA: "styles",
    optionB: "style",
    optionC: "class",
    optionD: "font",
    correctAnswer: "b",
    difficulty: "beginner"
  },
  {
    question: "What is the correct HTML element to define emphasized text?",
    optionA: "<italic>",
    optionB: "<i>",
    optionC: "<em>",
    optionD: "<emphasis>",
    correctAnswer: "c",
    difficulty: "intermediate"
  },
  {
    question: "Which HTML element is used to define important text?",
    optionA: "<important>",
    optionB: "<b>",
    optionC: "<strong>",
    optionD: "<i>",
    correctAnswer: "c",
    difficulty: "intermediate"
  },
  {
    question: "What is the correct HTML for creating a numbered list?",
    optionA: "<ul>",
    optionB: "<ol>",
    optionC: "<list>",
    optionD: "<nl>",
    correctAnswer: "b",
    difficulty: "beginner"
  },
  {
    question: "Which HTML element defines a description list?",
    optionA: "<dl>",
    optionB: "<desc>",
    optionC: "<description>",
    optionD: "<definition>",
    correctAnswer: "a",
    difficulty: "advanced"
  },
  {
    question: "What is the correct HTML for inserting a background image?",
    optionA: '<background img=\"background.gif\">',
    optionB: '<body style=\"background-image:url(background.gif)\">',
    optionC: '<img background=\"background.gif\">',
    optionD: '<body bg=\"background.gif\">',
    correctAnswer: "b",
    difficulty: "intermediate"
  },
  {
    question: "Which HTML element is used to group body content in a table?",
    optionA: "<tbody>",
    optionB: "<body>",
    optionC: "<tablebody>",
    optionD: "<tgroup>",
    correctAnswer: "a",
    difficulty: "advanced"
  },
  {
    question: "What is the correct HTML for making a text input field?",
    optionA: '<input type=\"textfield\">',
    optionB: '<input type=\"text\">',
    optionC: '<textinput type=\"text\">',
    optionD: '<text>',
    correctAnswer: "b",
    difficulty: "beginner"
  },
  {
    question: "Which HTML element is used to define metadata about an HTML document?",
    optionA: "<metadata>",
    optionB: "<meta>",
    optionC: "<head>",
    optionD: "<info>",
    correctAnswer: "b",
    difficulty: "intermediate"
  }
];

export async function registerRoutes(app: Express): Promise<Server> {
  // Simple auth middleware
  await setupSimpleAuth(app);

  // Initialize questions if not present
  app.get('/api/init-questions', async (req, res) => {
    try {
      const existingQuestions = await storage.getAllQuestions();
      if (existingQuestions.length === 0) {
        for (const question of HTML_QUESTIONS) {
          await storage.createQuestion(question);
        }
        res.json({ message: "Questions initialized successfully", count: HTML_QUESTIONS.length });
      } else {
        res.json({ message: "Questions already exist", count: existingQuestions.length });
      }
    } catch (error) {
      console.error("Error initializing questions:", error);
      res.status(500).json({ message: "Failed to initialize questions" });
    }
  });

  // Questions routes
  app.get('/api/questions', isSimpleAuthenticated, async (req, res) => {
    try {
      const questions = await storage.getAllQuestions();
      res.json(questions);
    } catch (error) {
      console.error("Error fetching questions:", error);
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  // Quiz attempt routes
  app.post('/api/quiz-attempts', isSimpleAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const attemptData = insertQuizAttemptSchema.parse({
        ...req.body,
        userId
      });
      
      const attempt = await storage.createQuizAttempt(attemptData);
      res.json(attempt);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid quiz attempt data", errors: error.errors });
      } else {
        console.error("Error creating quiz attempt:", error);
        res.status(500).json({ message: "Failed to create quiz attempt" });
      }
    }
  });

  app.patch('/api/quiz-attempts/:id', isSimpleAuthenticated, async (req: any, res) => {
    try {
      const attemptId = parseInt(req.params.id);
      const updates = req.body;
      
      if (updates.isCompleted) {
        updates.completedAt = new Date();
      }
      
      const updatedAttempt = await storage.updateQuizAttempt(attemptId, updates);
      res.json(updatedAttempt);
    } catch (error) {
      console.error("Error updating quiz attempt:", error);
      res.status(500).json({ message: "Failed to update quiz attempt" });
    }
  });

  app.get('/api/quiz-attempts/user', isSimpleAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const attempts = await storage.getQuizAttemptsByUser(userId);
      res.json(attempts);
    } catch (error) {
      console.error("Error fetching user quiz attempts:", error);
      res.status(500).json({ message: "Failed to fetch quiz attempts" });
    }
  });

  app.get('/api/quiz-attempts', isTeacher, async (req: any, res) => {
    try {
      
      const attempts = await storage.getAllQuizAttempts();
      res.json(attempts);
    } catch (error) {
      console.error("Error fetching all quiz attempts:", error);
      res.status(500).json({ message: "Failed to fetch quiz attempts" });
    }
  });

  app.get('/api/quiz-attempts/:id', isSimpleAuthenticated, async (req, res) => {
    try {
      const attemptId = parseInt(req.params.id);
      const attempt = await storage.getQuizAttempt(attemptId);
      
      if (!attempt) {
        return res.status(404).json({ message: "Quiz attempt not found" });
      }
      
      res.json(attempt);
    } catch (error) {
      console.error("Error fetching quiz attempt:", error);
      res.status(500).json({ message: "Failed to fetch quiz attempt" });
    }
  });

  // Update user role
  app.patch('/api/auth/user/role', isSimpleAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { role } = req.body;
      
      if (!role || !['student', 'teacher'].includes(role)) {
        return res.status(400).json({ message: "Invalid role. Must be 'student' or 'teacher'" });
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const updatedUser = await storage.upsertUser({
        ...user,
        role
      });
      
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
