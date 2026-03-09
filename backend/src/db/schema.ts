import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  integer,
  text,
  date,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";

// Enums
export const userRoleEnum = pgEnum("user_role", [
  "student",
  "instructor",
  "admin",
]);

export const enrollmentStatusEnum = pgEnum("enrollment_status", [
  "active",
  "completed",
  "dropped",
]);

export const eprRoleTypeEnum = pgEnum("epr_role_type", [
  "student",
  "instructor",
]);

export const eprStatusEnum = pgEnum("epr_status", [
  "draft",
  "submitted",
  "archived",
]);

// Tables
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  role: userRoleEnum("role").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const courses = pgTable("courses", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  licenseType: varchar("license_type", { length: 50 }).notNull(),
  totalRequiredHours: integer("total_required_hours").notNull(),
});

export const enrollments = pgTable("enrollments", {
  id: uuid("id").primaryKey().defaultRandom(),
  studentId: uuid("student_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  courseId: uuid("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "restrict" }),
  startDate: date("start_date").notNull(),
  status: enrollmentStatusEnum("status").notNull().default("active"),
});

export const eprRecords = pgTable(
  "epr_records",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    personId: uuid("person_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    evaluatorId: uuid("evaluator_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    roleType: eprRoleTypeEnum("role_type").notNull(),
    periodStart: date("period_start").notNull(),
    periodEnd: date("period_end").notNull(),
    overallRating: integer("overall_rating").notNull(),
    technicalSkillsRating: integer("technical_skills_rating").notNull(),
    nonTechnicalSkillsRating: integer("non_technical_skills_rating").notNull(),
    remarks: text("remarks"),
    status: eprStatusEnum("status").notNull().default("draft"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_epr_person_id").on(table.personId),
    index("idx_epr_evaluator_id").on(table.evaluatorId),
    index("idx_epr_period").on(table.periodStart, table.periodEnd),
  ]
);
