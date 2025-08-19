import {
  users,
  courses,
  lessons,
  enrollments,
  badges,
  userBadges,
  certificates,
  journalEntries,
  type User,
  type UpsertUser,
  type Course,
  type InsertCourse,
  type Lesson,
  type InsertLesson,
  type Enrollment,
  type InsertEnrollment,
  type Badge,
  type InsertBadge,
  type UserBadge,
  type Certificate,
  type JournalEntry,
  type InsertJournalEntry,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, sql, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Course operations
  getCourses(wing?: string): Promise<Course[]>;
  getCourse(id: string): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, updates: Partial<InsertCourse>): Promise<Course | undefined>;
  
  // Lesson operations
  getLessonsByCourse(courseId: string): Promise<Lesson[]>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  
  // Enrollment operations
  getUserEnrollments(userId: string): Promise<(Enrollment & { course: Course })[]>;
  enrollUser(enrollment: InsertEnrollment): Promise<Enrollment>;
  updateEnrollmentProgress(userId: string, courseId: string, progress: number): Promise<void>;
  completeEnrollment(userId: string, courseId: string): Promise<void>;
  
  // Badge operations
  getBadges(): Promise<Badge[]>;
  getUserBadges(userId: string): Promise<(UserBadge & { badge: Badge })[]>;
  awardBadge(userId: string, badgeId: string): Promise<UserBadge>;
  
  // Certificate operations
  getUserCertificates(userId: string): Promise<Certificate[]>;
  issueCertificate(userId: string, type: string, courseId?: string, badgeId?: string): Promise<Certificate>;
  
  // Journal operations
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  getUserJournalEntries(userId: string): Promise<JournalEntry[]>;
  
  // XP and Level operations
  addXP(userId: string, xp: number): Promise<User>;
  updateUserLevel(userId: string): Promise<User>;
  
  // Analytics
  getStudentAnalytics(): Promise<{
    totalStudents: number;
    activeStudents: number;
    levelDistribution: { level: string; count: number }[];
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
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

  // Course operations
  async getCourses(wing?: string): Promise<Course[]> {
    const query = db.select().from(courses);
    if (wing) {
      return await query.where(eq(courses.wing, wing));
    }
    return await query;
  }

  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await db.insert(courses).values(course).returning();
    return newCourse;
  }

  async updateCourse(id: string, updates: Partial<InsertCourse>): Promise<Course | undefined> {
    const [updated] = await db
      .update(courses)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(courses.id, id))
      .returning();
    return updated;
  }

  // Lesson operations
  async getLessonsByCourse(courseId: string): Promise<Lesson[]> {
    return await db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, courseId))
      .orderBy(lessons.order);
  }

  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    const [newLesson] = await db.insert(lessons).values(lesson).returning();
    return newLesson;
  }

  // Enrollment operations
  async getUserEnrollments(userId: string): Promise<(Enrollment & { course: Course })[]> {
    const results = await db
      .select({
        enrollment: enrollments,
        course: courses
      })
      .from(enrollments)
      .innerJoin(courses, eq(enrollments.courseId, courses.id))
      .where(eq(enrollments.userId, userId));
    
    return results.map(result => ({
      ...result.enrollment,
      course: result.course
    }));
  }

  async getAllEnrollments(): Promise<(Enrollment & { course: Course; user: User })[]> {
    const results = await db
      .select({
        enrollment: enrollments,
        course: courses,
        user: users
      })
      .from(enrollments)
      .innerJoin(courses, eq(enrollments.courseId, courses.id))
      .innerJoin(users, eq(enrollments.userId, users.id));
    
    return results.map(result => ({
      ...result.enrollment,
      course: result.course,
      user: result.user
    }));
  }

  async enrollUser(enrollment: InsertEnrollment): Promise<Enrollment> {
    const [newEnrollment] = await db.insert(enrollments).values(enrollment).returning();
    return newEnrollment;
  }

  async updateEnrollmentProgress(userId: string, courseId: string, progress: number): Promise<void> {
    await db
      .update(enrollments)
      .set({ progress })
      .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)));
  }

  async completeEnrollment(userId: string, courseId: string): Promise<void> {
    await db
      .update(enrollments)
      .set({ status: "completed", progress: 100, completedAt: new Date() })
      .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)));
  }

  // Badge operations
  async getBadges(): Promise<Badge[]> {
    return await db.select().from(badges);
  }

  async getUserBadges(userId: string): Promise<(UserBadge & { badge: Badge })[]> {
    const results = await db
      .select({
        userBadge: userBadges,
        badge: badges
      })
      .from(userBadges)
      .innerJoin(badges, eq(userBadges.badgeId, badges.id))
      .where(eq(userBadges.userId, userId));
    
    return results.map(result => ({
      ...result.userBadge,
      badge: result.badge
    }));
  }

  async awardBadge(userId: string, badgeId: string): Promise<UserBadge> {
    const [newUserBadge] = await db
      .insert(userBadges)
      .values({ userId, badgeId })
      .returning();
    return newUserBadge;
  }

  // Certificate operations
  async getUserCertificates(userId: string): Promise<Certificate[]> {
    return await db
      .select()
      .from(certificates)
      .where(eq(certificates.userId, userId))
      .orderBy(desc(certificates.issuedAt));
  }

  async issueCertificate(userId: string, type: string, courseId?: string, badgeId?: string): Promise<Certificate> {
    const [certificate] = await db
      .insert(certificates)
      .values({ userId, type, courseId, badgeId })
      .returning();
    return certificate;
  }

  // Journal operations
  async createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry> {
    const [newEntry] = await db.insert(journalEntries).values(entry).returning();
    
    // Award XP for journal entry
    if (entry.xpAwarded && entry.userId) {
      await this.addXP(entry.userId, entry.xpAwarded);
    }
    
    return newEntry;
  }

  async getUserJournalEntries(userId: string): Promise<JournalEntry[]> {
    return await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.createdAt));
  }

  // XP and Level operations
  async addXP(userId: string, xp: number): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        xp: sql`${users.xp} + ${xp}`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    // Check for level up
    return await this.updateUserLevel(userId);
  }

  async updateUserLevel(userId: string): Promise<User> {
    const user = await this.getUser(userId);
    if (!user) throw new Error("User not found");

    const userXp = user.xp || 0;
    let newLevel = user.level;
    if (userXp >= 1500) newLevel = "Archon";
    else if (userXp >= 750) newLevel = "Acolyte";
    else if (userXp >= 250) newLevel = "Prophyte";
    else newLevel = "Neophyte";

    if (newLevel !== user.level) {
      const [updatedUser] = await db
        .update(users)
        .set({ level: newLevel, updatedAt: new Date() })
        .where(eq(users.id, userId))
        .returning();
      return updatedUser;
    }

    return user;
  }

  // Analytics
  async getStudentAnalytics(): Promise<{
    totalStudents: number;
    activeStudents: number;
    levelDistribution: { level: string; count: number }[];
  }> {
    const totalStudents = await db
      .select({ count: sql<number>`count(*)` })
      .from(users);

    const activeStudents = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(sql`${users.updatedAt} >= NOW() - INTERVAL '30 days'`);

    const levelDistribution = await db
      .select({ 
        level: users.level,
        count: sql<number>`count(*)` 
      })
      .from(users)
      .groupBy(users.level)
      .where(sql`${users.level} IS NOT NULL`);

    return {
      totalStudents: totalStudents[0]?.count || 0,
      activeStudents: activeStudents[0]?.count || 0,
      levelDistribution,
    };
  }
}

export const storage = new DatabaseStorage();
