import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertCourseSchema, insertLessonSchema, insertEnrollmentSchema, insertJournalEntrySchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Course routes
  app.get('/api/courses', async (req, res) => {
    try {
      const { wing } = req.query;
      const courses = await storage.getCourses(wing as string);
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.get('/api/courses/:id', async (req, res) => {
    try {
      const course = await storage.getCourse(req.params.id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      const lessons = await storage.getLessonsByCourse(course.id);
      res.json({ course, lessons });
    } catch (error) {
      console.error("Error fetching course:", error);
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  app.post('/api/courses', isAuthenticated, async (req, res) => {
    try {
      const courseData = insertCourseSchema.parse(req.body);
      const course = await storage.createCourse(courseData);
      res.json(course);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  // Lesson routes
  app.post('/api/courses/:courseId/lessons', isAuthenticated, async (req, res) => {
    try {
      const lessonData = insertLessonSchema.parse({
        ...req.body,
        courseId: req.params.courseId,
      });
      const lesson = await storage.createLesson(lessonData);
      res.json(lesson);
    } catch (error) {
      console.error("Error creating lesson:", error);
      res.status(500).json({ message: "Failed to create lesson" });
    }
  });

  // Enrollment routes
  app.get('/api/enrollments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const enrollments = await storage.getUserEnrollments(userId);
      res.json(enrollments);
    } catch (error) {
      console.error("Error fetching enrollments:", error);
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  app.post('/api/enrollments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const enrollmentData = insertEnrollmentSchema.parse({
        ...req.body,
        userId,
      });
      const enrollment = await storage.enrollUser(enrollmentData);
      res.json(enrollment);
    } catch (error) {
      console.error("Error creating enrollment:", error);
      res.status(500).json({ message: "Failed to enroll in course" });
    }
  });

  app.patch('/api/enrollments/:courseId/progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { progress } = req.body;
      await storage.updateEnrollmentProgress(userId, req.params.courseId, progress);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating progress:", error);
      res.status(500).json({ message: "Failed to update progress" });
    }
  });

  app.post('/api/enrollments/:courseId/complete', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.completeEnrollment(userId, req.params.courseId);
      
      // Issue certificate
      await storage.issueCertificate(userId, "course", req.params.courseId);
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error completing course:", error);
      res.status(500).json({ message: "Failed to complete course" });
    }
  });

  // Badge routes
  app.get('/api/badges', async (req, res) => {
    try {
      const badges = await storage.getBadges();
      res.json(badges);
    } catch (error) {
      console.error("Error fetching badges:", error);
      res.status(500).json({ message: "Failed to fetch badges" });
    }
  });

  app.get('/api/users/badges', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userBadges = await storage.getUserBadges(userId);
      res.json(userBadges);
    } catch (error) {
      console.error("Error fetching user badges:", error);
      res.status(500).json({ message: "Failed to fetch user badges" });
    }
  });

  // Certificate routes
  app.get('/api/certificates', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const certificates = await storage.getUserCertificates(userId);
      res.json(certificates);
    } catch (error) {
      console.error("Error fetching certificates:", error);
      res.status(500).json({ message: "Failed to fetch certificates" });
    }
  });

  // Journal routes
  app.post('/api/journal', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entryData = insertJournalEntrySchema.parse({
        ...req.body,
        userId,
      });
      const entry = await storage.createJournalEntry(entryData);
      res.json(entry);
    } catch (error) {
      console.error("Error creating journal entry:", error);
      res.status(500).json({ message: "Failed to create journal entry" });
    }
  });

  app.get('/api/journal', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entries = await storage.getUserJournalEntries(userId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching journal entries:", error);
      res.status(500).json({ message: "Failed to fetch journal entries" });
    }
  });

  // XP routes
  app.post('/api/xp', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { xp } = req.body;
      const user = await storage.addXP(userId, xp);
      res.json(user);
    } catch (error) {
      console.error("Error adding XP:", error);
      res.status(500).json({ message: "Failed to add XP" });
    }
  });

  // User update routes
  app.patch('/api/users/elemental-path', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { elementalPath } = req.body;
      const user = await storage.upsertUser({
        id: userId,
        elementalPath,
        updatedAt: new Date(),
      });
      res.json(user);
    } catch (error) {
      console.error("Error updating elemental path:", error);
      res.status(500).json({ message: "Failed to update elemental path" });
    }
  });

  // Analytics routes (admin only)
  app.get('/api/analytics', isAuthenticated, async (req, res) => {
    try {
      const analytics = await storage.getStudentAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Admin Routes
  app.get('/api/admin/users', isAuthenticated, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching all users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post('/api/admin/users', isAuthenticated, async (req, res) => {
    try {
      const userData = req.body;
      // Create basic user structure for admin creation
      const user = await storage.upsertUser({
        id: userData.email, // Use email as temp ID for manual creation
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        elementalPath: userData.elementalPath,
      });
      res.json(user);
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  app.get('/api/admin/enrollments', isAuthenticated, async (req, res) => {
    try {
      const enrollments = await storage.getAllEnrollments();
      res.json(enrollments);
    } catch (error) {
      console.error("Error fetching all enrollments:", error);
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  app.post('/api/admin/bulk-enroll', isAuthenticated, async (req, res) => {
    try {
      const { userIds, courseId } = req.body;
      const results = [];
      for (const userId of userIds) {
        try {
          const enrollment = await storage.enrollUser({
            userId,
            courseId,
            status: "enrolled",
            progress: 0,
          });
          results.push(enrollment);
        } catch (error) {
          console.error(`Failed to enroll user ${userId}:`, error);
        }
      }
      res.json(results);
    } catch (error) {
      console.error("Error bulk enrolling users:", error);
      res.status(500).json({ message: "Failed to bulk enroll users" });
    }
  });

  app.post('/api/admin/courses/:id/clone', isAuthenticated, async (req, res) => {
    try {
      const courseId = req.params.id;
      const originalCourse = await storage.getCourse(courseId);
      if (!originalCourse) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      // Create cloned course with modified code and title
      const clonedCourse = await storage.createCourse({
        code: `${originalCourse.code}-COPY`,
        title: `${originalCourse.title} (Copy)`,
        description: originalCourse.description,
        wing: originalCourse.wing,
        level: originalCourse.level,
        xpReward: originalCourse.xpReward,
        isElective: originalCourse.isElective,
      });
      
      // Clone lessons
      const lessons = await storage.getLessonsByCourse(courseId);
      for (const lesson of lessons) {
        await storage.createLesson({
          courseId: clonedCourse.id,
          title: lesson.title,
          content: lesson.content,
          order: lesson.order,
          xpReward: lesson.xpReward,
        });
      }
      
      res.json(clonedCourse);
    } catch (error) {
      console.error("Error cloning course:", error);
      res.status(500).json({ message: "Failed to clone course" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
