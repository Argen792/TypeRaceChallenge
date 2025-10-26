import { users, typingTests, type User, type InsertUser, type TypingTest, type InsertTypingTest } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  saveTypingTest(typingTest: InsertTypingTest): Promise<TypingTest>;
  getUserTests(userId: number): Promise<TypingTest[]>;
  getBestScore(userId: number): Promise<TypingTest | undefined>;
}

export class DatabaseStorage implements IStorage {
  /**
   * Retrieves a user by their ID.
   * @param id The ID of the user to retrieve.
   * @returns A promise that resolves to the user object, or undefined if not found.
   */
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  /**
   * Retrieves a user by their username.
   * @param username The username of the user to retrieve.
   * @returns A promise that resolves to the user object, or undefined if not found.
   */
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  /**
   * Creates a new user in the database.
   * @param insertUser The user object to create.
   * @returns A promise that resolves to the newly created user object.
   */
  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  /**
   * Saves a typing test result to the database.
   * @param typingTest The typing test object to save.
   * @returns A promise that resolves to the newly created typing test object.
   */
  async saveTypingTest(typingTest: InsertTypingTest): Promise<TypingTest> {
    const [test] = await db
      .insert(typingTests)
      .values(typingTest)
      .returning();
    return test;
  }

  /**
   * Retrieves all typing tests for a given user.
   * @param userId The ID of the user whose tests to retrieve.
   * @returns A promise that resolves to an array of typing test objects.
   */
  async getUserTests(userId: number): Promise<TypingTest[]> {
    return await db
      .select()
      .from(typingTests)
      .where(eq(typingTests.userId, userId))
      .orderBy(desc(typingTests.createdAt));
  }

  /**
   * Retrieves the best typing test score for a given user.
   * @param userId The ID of the user whose best score to retrieve.
   * @returns A promise that resolves to the user's best typing test object, or undefined if they have no tests.
   */
  async getBestScore(userId: number): Promise<TypingTest | undefined> {
    const [bestTest] = await db
      .select()
      .from(typingTests)
      .where(eq(typingTests.userId, userId))
      .orderBy(desc(typingTests.wpm))
      .limit(1);
    return bestTest || undefined;
  }
}

export const storage = new DatabaseStorage();
