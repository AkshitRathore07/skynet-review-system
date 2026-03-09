import { Router, Request, Response } from "express";
import { db } from "../db/index.js";
import { users, enrollments, courses, eprRecords } from "../db/schema.js";
import { eq, ilike, or, sql, count } from "drizzle-orm";

const router = Router();

// GET /api/people
router.get("/", async (req: Request, res: Response) => {
  try {
    const { role, search } = req.query;

    // Build base conditions
    const conditions = [];
    if (role === "student" || role === "instructor") {
      conditions.push(eq(users.role, role));
    } else {
      // Exclude admin from people list by default — show only students & instructors
      conditions.push(
        or(eq(users.role, "student"), eq(users.role, "instructor"))!
      );
    }

    if (search && typeof search === "string") {
      const searchPattern = `%${search}%`;
      conditions.push(
        or(
          ilike(users.name, searchPattern),
          ilike(users.email, searchPattern)
        )!
      );
    }

    // Query all matching users
    const whereClause =
      conditions.length > 1
        ? sql`${conditions.reduce((acc, cond) => sql`${acc} AND ${cond}`)}`
        : conditions[0];

    const people = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      })
      .from(users)
      .where(whereClause)
      .orderBy(users.name);

    // Enrich with role-specific data
    const enriched = await Promise.all(
      people.map(async (person) => {
        if (person.role === "student") {
          // Get enrollment info
          const enrollment = await db
            .select({
              courseName: courses.name,
              status: enrollments.status,
            })
            .from(enrollments)
            .innerJoin(courses, eq(enrollments.courseId, courses.id))
            .where(eq(enrollments.studentId, person.id))
            .limit(1);

          return {
            ...person,
            courseName: enrollment[0]?.courseName ?? null,
            enrollmentStatus: enrollment[0]?.status ?? null,
          };
        }

        if (person.role === "instructor") {
          // Count EPRs written by this instructor
          const result = await db
            .select({ total: count() })
            .from(eprRecords)
            .where(eq(eprRecords.evaluatorId, person.id));

          return {
            ...person,
            totalEprsWritten: result[0]?.total ?? 0,
          };
        }

        return person;
      })
    );

    res.json(enriched);
  } catch (error) {
    console.error("Error fetching people:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
