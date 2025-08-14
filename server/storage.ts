import {
  users,
  questions,
  quizAttempts,
  type User,
  type UpsertUser,
  type Question,
  type InsertQuestion,
  type QuizAttempt,
  type InsertQuizAttempt,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Simple auth operations
  createSimpleUser(userData: { name: string; role: string }): Promise<User>;
  
  // Question operations
  getAllQuestions(): Promise<Question[]>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  
  // Quiz attempt operations
  createQuizAttempt(attempt: InsertQuizAttempt): Promise<QuizAttempt>;
  updateQuizAttempt(id: number, updates: Partial<QuizAttempt>): Promise<QuizAttempt>;
  getQuizAttemptsByUser(userId: string): Promise<QuizAttempt[]>;
  getAllQuizAttempts(): Promise<(QuizAttempt & { user: User })[]>;
  getQuizAttempt(id: number): Promise<QuizAttempt | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Simple auth operations
  async createSimpleUser(userData: { name: string; role: string }): Promise<User> {
    // Check if user already exists with this name and role
    const existingUsers = await db.select().from(users);
    const existing = existingUsers.find(u => u.firstName === userData.name && u.role === userData.role);
    
    if (existing) {
      return existing;
    }
    
    // Create new user
    const [user] = await db
      .insert(users)
      .values({
        firstName: userData.name,
        role: userData.role,
        email: null,
        lastName: null,
        profileImageUrl: null,
      })
      .returning();
    return user;
  }

  // Question operations
  async getAllQuestions(): Promise<Question[]> {
    return await db.select().from(questions).orderBy(questions.id);
  }

  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [newQuestion] = await db.insert(questions).values(question).returning();
    return newQuestion;
  }

  // Quiz attempt operations
  async createQuizAttempt(attempt: InsertQuizAttempt): Promise<QuizAttempt> {
    const [newAttempt] = await db.insert(quizAttempts).values(attempt).returning();
    return newAttempt;
  }

  async updateQuizAttempt(id: number, updates: Partial<QuizAttempt>): Promise<QuizAttempt> {
    const [updatedAttempt] = await db
      .update(quizAttempts)
      .set(updates)
      .where(eq(quizAttempts.id, id))
      .returning();
    return updatedAttempt;
  }

  async getQuizAttemptsByUser(userId: string): Promise<QuizAttempt[]> {
    return await db
      .select()
      .from(quizAttempts)
      .where(eq(quizAttempts.userId, userId))
      .orderBy(desc(quizAttempts.startedAt));
  }

  async getAllQuizAttempts(): Promise<(QuizAttempt & { user: User })[]> {
    return await db
      .select()
      .from(quizAttempts)
      .innerJoin(users, eq(quizAttempts.userId, users.id))
      .orderBy(desc(quizAttempts.completedAt));
  }

  async getQuizAttempt(id: number): Promise<QuizAttempt | undefined> {
    const [attempt] = await db.select().from(quizAttempts).where(eq(quizAttempts.id, id));
    return attempt;
  }
}

export const storage = new DatabaseStorage();
