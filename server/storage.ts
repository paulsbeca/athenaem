import { 
  User, InsertUser, 
  Course, InsertCourse,
  UserCourseProgress, InsertUserCourseProgress,
  UserBadge, InsertUserBadge,
  Certificate, InsertCertificate,
  getLevelFromXp
} from '../shared/schema.js';

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | null>;
  updateUserXp(id: string, xpToAdd: number): Promise<User | null>;
  
  // Courses
  getCourse(id: string): Promise<Course | null>;
  getCourseByCode(code: string): Promise<Course | null>;
  getAllCourses(): Promise<Course[]>;
  getCoursesByWing(wing: string): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  
  // User Progress
  getUserProgress(userId: string, courseId: string): Promise<UserCourseProgress | null>;
  getUserAllProgress(userId: string): Promise<UserCourseProgress[]>;
  createOrUpdateProgress(progress: InsertUserCourseProgress): Promise<UserCourseProgress>;
  markLessonComplete(userId: string, courseId: string, lessonId: string): Promise<UserCourseProgress | null>;
  markRitualComplete(userId: string, courseId: string, ritualId: string): Promise<UserCourseProgress | null>;
  addJournalEntry(userId: string, courseId: string, content: string): Promise<UserCourseProgress | null>;
  
  // Badges
  getUserBadges(userId: string): Promise<UserBadge[]>;
  awardBadge(badge: InsertUserBadge): Promise<UserBadge>;
  
  // Certificates
  getUserCertificates(userId: string): Promise<Certificate[]>;
  issueCertificate(certificate: InsertCertificate): Promise<Certificate>;
  verifyCertificate(verificationCode: string): Promise<Certificate | null>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private courses: Map<string, Course> = new Map();
  private userProgress: Map<string, UserCourseProgress> = new Map();
  private userBadges: Map<string, UserBadge> = new Map();
  private certificates: Map<string, Certificate> = new Map();
  private idCounter = 1;

  private generateId(): string {
    return (this.idCounter++).toString();
  }

  private generateVerificationCode(): string {
    return Math.random().toString(36).substr(2, 9).toUpperCase();
  }

  // Users
  async getUser(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.email === email) return user;
    }
    return null;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const user: User = {
      id: this.generateId(),
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(user.id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | null> {
    const user = this.users.get(id);
    if (!user) return null;
    
    const updatedUser: User = {
      ...user,
      ...updates,
      updatedAt: new Date()
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async updateUserXp(id: string, xpToAdd: number): Promise<User | null> {
    const user = this.users.get(id);
    if (!user) return null;
    
    const newXp = user.xp + xpToAdd;
    const newLevel = getLevelFromXp(newXp);
    
    const updatedUser: User = {
      ...user,
      xp: newXp,
      level: newLevel,
      updatedAt: new Date()
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Courses
  async getCourse(id: string): Promise<Course | null> {
    return this.courses.get(id) || null;
  }

  async getCourseByCode(code: string): Promise<Course | null> {
    for (const course of this.courses.values()) {
      if (course.code === code) return course;
    }
    return null;
  }

  async getAllCourses(): Promise<Course[]> {
    return Array.from(this.courses.values());
  }

  async getCoursesByWing(wing: string): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(course => course.wing === wing);
  }

  async createCourse(courseData: InsertCourse): Promise<Course> {
    const course: Course = {
      id: this.generateId(),
      ...courseData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.courses.set(course.id, course);
    return course;
  }

  // User Progress
  async getUserProgress(userId: string, courseId: string): Promise<UserCourseProgress | null> {
    const key = `${userId}-${courseId}`;
    return this.userProgress.get(key) || null;
  }

  async getUserAllProgress(userId: string): Promise<UserCourseProgress[]> {
    return Array.from(this.userProgress.values()).filter(progress => progress.userId === userId);
  }

  async createOrUpdateProgress(progressData: InsertUserCourseProgress): Promise<UserCourseProgress> {
    const key = `${progressData.userId}-${progressData.courseId}`;
    const existing = this.userProgress.get(key);
    
    const progress: UserCourseProgress = existing ? {
      ...existing,
      ...progressData
    } : {
      id: this.generateId(),
      ...progressData,
      startedAt: new Date(),
      completedAt: null
    };
    
    this.userProgress.set(key, progress);
    return progress;
  }

  async markLessonComplete(userId: string, courseId: string, lessonId: string): Promise<UserCourseProgress | null> {
    const key = `${userId}-${courseId}`;
    const progress = this.userProgress.get(key);
    if (!progress) return null;
    
    const completedLessons = [...(progress.completedLessons || []), lessonId];
    const updatedProgress = { ...progress, completedLessons };
    this.userProgress.set(key, updatedProgress);
    return updatedProgress;
  }

  async markRitualComplete(userId: string, courseId: string, ritualId: string): Promise<UserCourseProgress | null> {
    const key = `${userId}-${courseId}`;
    const progress = this.userProgress.get(key);
    if (!progress) return null;
    
    const completedRituals = [...(progress.completedRituals || []), ritualId];
    const updatedProgress = { ...progress, completedRituals };
    this.userProgress.set(key, updatedProgress);
    return updatedProgress;
  }

  async addJournalEntry(userId: string, courseId: string, content: string): Promise<UserCourseProgress | null> {
    const key = `${userId}-${courseId}`;
    const progress = this.userProgress.get(key);
    if (!progress) return null;
    
    const journalEntries = [...(progress.journalEntries || []), {
      date: new Date().toISOString(),
      content,
      xpAwarded: 10
    }];
    const updatedProgress = { ...progress, journalEntries };
    this.userProgress.set(key, updatedProgress);
    return updatedProgress;
  }

  // Badges
  async getUserBadges(userId: string): Promise<UserBadge[]> {
    return Array.from(this.userBadges.values()).filter(badge => badge.userId === userId);
  }

  async awardBadge(badgeData: InsertUserBadge): Promise<UserBadge> {
    const badge: UserBadge = {
      id: this.generateId(),
      ...badgeData,
      earnedAt: new Date()
    };
    this.userBadges.set(badge.id, badge);
    return badge;
  }

  // Certificates
  async getUserCertificates(userId: string): Promise<Certificate[]> {
    return Array.from(this.certificates.values()).filter(cert => cert.userId === userId);
  }

  async issueCertificate(certData: InsertCertificate): Promise<Certificate> {
    const certificate: Certificate = {
      id: this.generateId(),
      ...certData,
      verificationCode: this.generateVerificationCode(),
      issuedAt: new Date()
    };
    this.certificates.set(certificate.id, certificate);
    return certificate;
  }

  async verifyCertificate(verificationCode: string): Promise<Certificate | null> {
    for (const cert of this.certificates.values()) {
      if (cert.verificationCode === verificationCode) return cert;
    }
    return null;
  }
}