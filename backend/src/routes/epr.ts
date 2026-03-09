import { Router } from "express";
import type { Request, Response } from "express";
import { db } from "../db/index.js";
import { eprRecords, users } from "../db/schema.js";
import { eq, desc } from "drizzle-orm";

const router = Router();

// GET /api/epr?personId=...
router.get("/", async (req: Request, res: Response) => {
  try {
    const personId = req.query.personId;
    if (!personId || typeof personId !== "string") {
      res.status(400).json({ error: "personId query parameter is required" });
      return;
    }
    const personIdStr: string = personId;

    const records = await db
      .select({
        id: eprRecords.id,
        personId: eprRecords.personId,
        evaluatorId: eprRecords.evaluatorId,
        evaluatorName: users.name,
        roleType: eprRecords.roleType,
        periodStart: eprRecords.periodStart,
        periodEnd: eprRecords.periodEnd,
        overallRating: eprRecords.overallRating,
        technicalSkillsRating: eprRecords.technicalSkillsRating,
        nonTechnicalSkillsRating: eprRecords.nonTechnicalSkillsRating,
        remarks: eprRecords.remarks,
        status: eprRecords.status,
        createdAt: eprRecords.createdAt,
        updatedAt: eprRecords.updatedAt,
      })
      .from(eprRecords)
      .innerJoin(users, eq(eprRecords.evaluatorId, users.id))
      .where(eq(eprRecords.personId, personIdStr))
      .orderBy(desc(eprRecords.periodStart));

    res.json(records);
  } catch (error) {
    console.error("Error fetching EPR records:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/epr/summary/:personId  (Level 2 – Option A)
router.get("/summary/:personId", async (req: Request, res: Response) => {
  try {
    const personId = String(req.params.personId);

    // Check that person exists
    const person = await db
      .select({ id: users.id, role: users.role })
      .from(users)
      .where(eq(users.id, personId))
      .limit(1);

    if (person.length === 0) {
      res.status(404).json({ error: "Person not found" });
      return;
    }

    const records = await db
      .select({
        overallRating: eprRecords.overallRating,
        technicalSkillsRating: eprRecords.technicalSkillsRating,
        nonTechnicalSkillsRating: eprRecords.nonTechnicalSkillsRating,
        periodStart: eprRecords.periodStart,
        periodEnd: eprRecords.periodEnd,
        roleType: eprRecords.roleType,
      })
      .from(eprRecords)
      .where(eq(eprRecords.personId, personId))
      .orderBy(desc(eprRecords.periodStart));

    if (records.length === 0) {
      res.json({
        personId,
        roleType: person[0].role === "admin" ? "instructor" : person[0].role,
        averageOverallRating: null,
        averageTechnicalRating: null,
        averageNonTechnicalRating: null,
        eprCount: 0,
        lastThreePeriods: [],
      });
      return;
    }

    const eprCount = records.length;
    const avgOverall =
      records.reduce((sum, r) => sum + r.overallRating, 0) / eprCount;
    const avgTechnical =
      records.reduce((sum, r) => sum + r.technicalSkillsRating, 0) / eprCount;
    const avgNonTechnical =
      records.reduce((sum, r) => sum + r.nonTechnicalSkillsRating, 0) /
      eprCount;

    // Format last 3 periods
    const lastThree = records.slice(0, 3).map((r) => {
      const start = new Date(r.periodStart);
      const end = new Date(r.periodEnd);
      const quarter = Math.ceil((start.getMonth() + 1) / 3);
      const periodLabel = `Q${quarter} ${start.getFullYear()}`;
      return {
        periodLabel,
        overallRating: r.overallRating,
        periodStart: r.periodStart,
        periodEnd: r.periodEnd,
      };
    });

    res.json({
      personId,
      roleType: records[0].roleType,
      averageOverallRating: Math.round(avgOverall * 10) / 10,
      averageTechnicalRating: Math.round(avgTechnical * 10) / 10,
      averageNonTechnicalRating: Math.round(avgNonTechnical * 10) / 10,
      eprCount,
      lastThreePeriods: lastThree,
    });
  } catch (error) {
    console.error("Error fetching EPR summary:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/epr/:id
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    const record = await db
      .select({
        id: eprRecords.id,
        personId: eprRecords.personId,
        evaluatorId: eprRecords.evaluatorId,
        roleType: eprRecords.roleType,
        periodStart: eprRecords.periodStart,
        periodEnd: eprRecords.periodEnd,
        overallRating: eprRecords.overallRating,
        technicalSkillsRating: eprRecords.technicalSkillsRating,
        nonTechnicalSkillsRating: eprRecords.nonTechnicalSkillsRating,
        remarks: eprRecords.remarks,
        status: eprRecords.status,
        createdAt: eprRecords.createdAt,
        updatedAt: eprRecords.updatedAt,
      })
      .from(eprRecords)
      .where(eq(eprRecords.id, id))
      .limit(1);

    if (record.length === 0) {
      res.status(404).json({ error: "EPR record not found" });
      return;
    }

    // Get person and evaluator names
    const [personResult, evaluatorResult] = await Promise.all([
      db
        .select({ name: users.name })
        .from(users)
        .where(eq(users.id, record[0].personId))
        .limit(1),
      db
        .select({ name: users.name })
        .from(users)
        .where(eq(users.id, record[0].evaluatorId))
        .limit(1),
    ]);

    res.json({
      ...record[0],
      personName: personResult[0]?.name ?? null,
      evaluatorName: evaluatorResult[0]?.name ?? null,
    });
  } catch (error) {
    console.error("Error fetching EPR record:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/epr
router.post("/", async (req: Request, res: Response) => {
  try {
    const {
      personId,
      evaluatorId,
      roleType,
      periodStart,
      periodEnd,
      overallRating,
      technicalSkillsRating,
      nonTechnicalSkillsRating,
      remarks,
      status,
    } = req.body;

    // Validate required fields
    if (!personId || !evaluatorId || !roleType || !periodStart || !periodEnd) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    // Validate ratings
    const ratings = [overallRating, technicalSkillsRating, nonTechnicalSkillsRating];
    for (const rating of ratings) {
      if (typeof rating !== "number" || rating < 1 || rating > 5) {
        res.status(400).json({ error: "Ratings must be integers between 1 and 5" });
        return;
      }
    }

    // Validate dates
    if (new Date(periodEnd) < new Date(periodStart)) {
      res.status(400).json({ error: "periodEnd must be >= periodStart" });
      return;
    }

    // Validate roleType
    if (roleType !== "student" && roleType !== "instructor") {
      res.status(400).json({ error: "roleType must be 'student' or 'instructor'" });
      return;
    }

    // Validate personId and evaluatorId exist
    const [person, evaluator] = await Promise.all([
      db.select({ id: users.id }).from(users).where(eq(users.id, personId)).limit(1),
      db.select({ id: users.id }).from(users).where(eq(users.id, evaluatorId)).limit(1),
    ]);

    if (person.length === 0) {
      res.status(400).json({ error: "personId does not exist" });
      return;
    }
    if (evaluator.length === 0) {
      res.status(400).json({ error: "evaluatorId does not exist" });
      return;
    }

    const [newRecord] = await db
      .insert(eprRecords)
      .values({
        personId,
        evaluatorId,
        roleType,
        periodStart,
        periodEnd,
        overallRating,
        technicalSkillsRating,
        nonTechnicalSkillsRating,
        remarks: remarks ?? null,
        status: status ?? "draft",
      })
      .returning();

    res.status(201).json(newRecord);
  } catch (error) {
    console.error("Error creating EPR record:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/epr/:id
router.patch("/:id", async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const {
      overallRating,
      technicalSkillsRating,
      nonTechnicalSkillsRating,
      remarks,
      status,
    } = req.body;

    // Check record exists
    const existing = await db
      .select({ id: eprRecords.id })
      .from(eprRecords)
      .where(eq(eprRecords.id, id))
      .limit(1);

    if (existing.length === 0) {
      res.status(404).json({ error: "EPR record not found" });
      return;
    }

    // Build update object
    const updates: Record<string, unknown> = { updatedAt: new Date() };

    if (overallRating !== undefined) {
      if (typeof overallRating !== "number" || overallRating < 1 || overallRating > 5) {
        res.status(400).json({ error: "overallRating must be between 1 and 5" });
        return;
      }
      updates.overallRating = overallRating;
    }
    if (technicalSkillsRating !== undefined) {
      if (typeof technicalSkillsRating !== "number" || technicalSkillsRating < 1 || technicalSkillsRating > 5) {
        res.status(400).json({ error: "technicalSkillsRating must be between 1 and 5" });
        return;
      }
      updates.technicalSkillsRating = technicalSkillsRating;
    }
    if (nonTechnicalSkillsRating !== undefined) {
      if (typeof nonTechnicalSkillsRating !== "number" || nonTechnicalSkillsRating < 1 || nonTechnicalSkillsRating > 5) {
        res.status(400).json({ error: "nonTechnicalSkillsRating must be between 1 and 5" });
        return;
      }
      updates.nonTechnicalSkillsRating = nonTechnicalSkillsRating;
    }
    if (remarks !== undefined) {
      updates.remarks = remarks;
    }
    if (status !== undefined) {
      if (!["draft", "submitted", "archived"].includes(status)) {
        res.status(400).json({ error: "status must be draft, submitted, or archived" });
        return;
      }
      updates.status = status;
    }

    const [updated] = await db
      .update(eprRecords)
      .set(updates)
      .where(eq(eprRecords.id, id))
      .returning();

    res.json(updated);
  } catch (error) {
    console.error("Error updating EPR record:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
