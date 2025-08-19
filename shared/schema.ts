import { pgTable, text, integer, timestamp, boolean, jsonb } from 'drizzle-orm/pg-core';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// User levels in Jakintza Ruha
export const USER_LEVELS = {
  NEOPHYTE: 'neophyte',
  PROPHYTE: 'prophyte', 
  ACOLYTE: 'acolyte',
  ARCHON: 'archon'
} as const;

// The Two Wings of The Athenaeum
export const WINGS = {
  SANCTUM: 'sanctum', // Sanctum of Hidden Echoes (West Wing)
  ORRERY: 'orrery'    // Orrery of Obscured Realms (East Wing)
} as const;

// Elemental pathways
export const ELEMENTS = {
  EARTH: 'earth',
  WATER: 'water',
  AIR: 'air',
  FIRE: 'fire',
  AETHER: 'aether',
  MIXED: 'mixed'
} as const;

// Users table
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  level: text('level').notNull().default(USER_LEVELS.NEOPHYTE),
  xp: integer('xp').notNull().default(0),
  elementalPath: text('elemental_path').notNull().default(ELEMENTS.MIXED),
  preferredWing: text('preferred_wing'),
  avatar: text('avatar'),
  bio: text('bio'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Courses table
export const courses = pgTable('courses', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(), // e.g., 'SE-101', 'OR-301'
  title: text('title').notNull(),
  description: text('description').notNull(),
  wing: text('wing').notNull(), // 'sanctum' or 'orrery'
  level: integer('level').notNull(), // 100, 200, 300, 400 level courses
  xpReward: integer('xp_reward').notNull().default(25),
  isCore: boolean('is_core').notNull().default(true),
  prerequisites: jsonb('prerequisites').$type<string[]>().default([]),
  content: jsonb('content').$type<{
    lessons: Array<{
      id: string;
      title: string;
      content: string;
      xpReward: number;
    }>;
    rituals: Array<{
      id: string;
      title: string;
      description: string;
      instructions: string;
      xpReward: number;
    }>;
  }>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// User progress through courses
export const userCourseProgress = pgTable('user_course_progress', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  courseId: text('course_id').notNull(),
  isCompleted: boolean('is_completed').notNull().default(false),
  completedLessons: jsonb('completed_lessons').$type<string[]>().default([]),
  completedRituals: jsonb('completed_rituals').$type<string[]>().default([]),
  journalEntries: jsonb('journal_entries').$type<Array<{
    date: string;
    content: string;
    xpAwarded: number;
  }>>().default([]),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at')
});

// Badges earned by users
export const userBadges = pgTable('user_badges', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  badgeType: text('badge_type').notNull(), // 'Archivist I', 'Starwalker II', etc.
  wing: text('wing').notNull(),
  earnedAt: timestamp('earned_at').defaultNow().notNull()
});

// Certificates issued
export const certificates = pgTable('certificates', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  type: text('type').notNull(), // 'wing_completion', 'level_advancement', 'capstone'
  title: text('title').notNull(),
  description: text('description').notNull(),
  wing: text('wing'), // null for level advancement certificates
  level: text('level'), // for level advancement certificates
  issuedAt: timestamp('issued_at').defaultNow().notNull(),
  verificationCode: text('verification_code').notNull().unique()
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertUserCourseProgressSchema = createInsertSchema(userCourseProgress).omit({
  id: true,
  startedAt: true,
  completedAt: true
});

export const insertUserBadgeSchema = createInsertSchema(userBadges).omit({
  id: true,
  earnedAt: true
});

export const insertCertificateSchema = createInsertSchema(certificates).omit({
  id: true,
  issuedAt: true,
  verificationCode: true
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type UserCourseProgress = typeof userCourseProgress.$inferSelect;
export type InsertUserCourseProgress = z.infer<typeof insertUserCourseProgressSchema>;
export type UserBadge = typeof userBadges.$inferSelect;
export type InsertUserBadge = z.infer<typeof insertUserBadgeSchema>;
export type Certificate = typeof certificates.$inferSelect;
export type InsertCertificate = z.infer<typeof insertCertificateSchema>;

// Helper functions
export function getXpForLevel(level: string): number {
  switch (level) {
    case USER_LEVELS.NEOPHYTE: return 0;
    case USER_LEVELS.PROPHYTE: return 250;
    case USER_LEVELS.ACOLYTE: return 750;
    case USER_LEVELS.ARCHON: return 1500;
    default: return 0;
  }
}

export function getLevelFromXp(xp: number): string {
  if (xp >= 1500) return USER_LEVELS.ARCHON;
  if (xp >= 750) return USER_LEVELS.ACOLYTE;
  if (xp >= 250) return USER_LEVELS.PROPHYTE;
  return USER_LEVELS.NEOPHYTE;
}