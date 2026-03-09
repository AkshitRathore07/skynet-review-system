import { db, client } from "./index.js";
import { users, courses, enrollments, eprRecords } from "./schema.js";

async function seed() {
  console.log("Seeding database...");

  // Clean existing data (in reverse FK order)
  await db.delete(eprRecords);
  await db.delete(enrollments);
  await db.delete(courses);
  await db.delete(users);

  // Create admin
  const [admin] = await db
    .insert(users)
    .values({
      name: "Captain Admin",
      email: "admin@skynet.aero",
      role: "admin",
    })
    .returning();

  // Create instructors
  const instructors = await db
    .insert(users)
    .values([
      {
        name: "Capt. Sarah Mitchell",
        email: "sarah.mitchell@skynet.aero",
        role: "instructor",
      },
      {
        name: "Capt. James Harding",
        email: "james.harding@skynet.aero",
        role: "instructor",
      },
      {
        name: "Capt. Maria Torres",
        email: "maria.torres@skynet.aero",
        role: "instructor",
      },
    ])
    .returning();

  // Create students
  const students = await db
    .insert(users)
    .values([
      { name: "Alex Johnson", email: "alex.johnson@student.skynet.aero", role: "student" },
      { name: "Emma Williams", email: "emma.williams@student.skynet.aero", role: "student" },
      { name: "Ryan Chen", email: "ryan.chen@student.skynet.aero", role: "student" },
      { name: "Priya Sharma", email: "priya.sharma@student.skynet.aero", role: "student" },
      { name: "Lucas Brown", email: "lucas.brown@student.skynet.aero", role: "student" },
      { name: "Sophie Martin", email: "sophie.martin@student.skynet.aero", role: "student" },
      { name: "David Kim", email: "david.kim@student.skynet.aero", role: "student" },
      { name: "Olivia Davis", email: "olivia.davis@student.skynet.aero", role: "student" },
    ])
    .returning();

  // Create courses
  const [cplCourse, pplCourse] = await db
    .insert(courses)
    .values([
      { name: "CPL Integrated", licenseType: "CPL", totalRequiredHours: 200 },
      { name: "PPL Course", licenseType: "PPL", totalRequiredHours: 45 },
    ])
    .returning();

  // Create enrollments
  await db.insert(enrollments).values([
    { studentId: students[0].id, courseId: cplCourse.id, startDate: "2024-09-01", status: "active" },
    { studentId: students[1].id, courseId: cplCourse.id, startDate: "2024-09-01", status: "active" },
    { studentId: students[2].id, courseId: pplCourse.id, startDate: "2024-06-01", status: "completed" },
    { studentId: students[3].id, courseId: cplCourse.id, startDate: "2024-09-01", status: "active" },
    { studentId: students[4].id, courseId: pplCourse.id, startDate: "2025-01-15", status: "active" },
    { studentId: students[5].id, courseId: pplCourse.id, startDate: "2024-03-01", status: "completed" },
    { studentId: students[6].id, courseId: cplCourse.id, startDate: "2024-09-01", status: "dropped" },
    { studentId: students[7].id, courseId: pplCourse.id, startDate: "2025-01-15", status: "active" },
  ]);

  // Create EPR records for students
  await db.insert(eprRecords).values([
    // EPRs for Alex Johnson (student)
    {
      personId: students[0].id,
      evaluatorId: instructors[0].id,
      roleType: "student",
      periodStart: "2024-09-01",
      periodEnd: "2024-12-31",
      overallRating: 4,
      technicalSkillsRating: 4,
      nonTechnicalSkillsRating: 3,
      remarks: "Strong progress in basic flight manoeuvres. Needs improvement in radio communication discipline.",
      status: "submitted",
    },
    {
      personId: students[0].id,
      evaluatorId: instructors[0].id,
      roleType: "student",
      periodStart: "2025-01-01",
      periodEnd: "2025-03-31",
      overallRating: 5,
      technicalSkillsRating: 5,
      nonTechnicalSkillsRating: 4,
      remarks: "Excellent improvement across all areas. Ready for solo flight clearance.",
      status: "submitted",
    },
    // EPRs for Emma Williams (student)
    {
      personId: students[1].id,
      evaluatorId: instructors[1].id,
      roleType: "student",
      periodStart: "2024-09-01",
      periodEnd: "2024-12-31",
      overallRating: 3,
      technicalSkillsRating: 3,
      nonTechnicalSkillsRating: 4,
      remarks: "Good CRM skills and checklist discipline. Technical handling needs more practice.",
      status: "submitted",
    },
    {
      personId: students[1].id,
      evaluatorId: instructors[1].id,
      roleType: "student",
      periodStart: "2025-01-01",
      periodEnd: "2025-03-31",
      overallRating: 4,
      technicalSkillsRating: 4,
      nonTechnicalSkillsRating: 4,
      remarks: "Significant improvement in handling. Consistent performance.",
      status: "draft",
    },
    // EPRs for Ryan Chen (student, completed PPL)
    {
      personId: students[2].id,
      evaluatorId: instructors[2].id,
      roleType: "student",
      periodStart: "2024-06-01",
      periodEnd: "2024-09-30",
      overallRating: 5,
      technicalSkillsRating: 5,
      nonTechnicalSkillsRating: 5,
      remarks: "Outstanding student. Completed PPL with exemplary performance across all areas.",
      status: "archived",
    },
    // EPR for Priya Sharma (student)
    {
      personId: students[3].id,
      evaluatorId: instructors[0].id,
      roleType: "student",
      periodStart: "2024-09-01",
      periodEnd: "2024-12-31",
      overallRating: 4,
      technicalSkillsRating: 3,
      nonTechnicalSkillsRating: 5,
      remarks: "Exceptional situational awareness and communication. Building technical confidence steadily.",
      status: "submitted",
    },
  ]);

  // Create EPR records for instructors
  await db.insert(eprRecords).values([
    {
      personId: instructors[0].id,
      evaluatorId: admin.id,
      roleType: "instructor",
      periodStart: "2024-07-01",
      periodEnd: "2024-12-31",
      overallRating: 5,
      technicalSkillsRating: 5,
      nonTechnicalSkillsRating: 5,
      remarks: "Capt. Mitchell continues to demonstrate outstanding teaching methodology and student outcomes.",
      status: "submitted",
    },
    {
      personId: instructors[1].id,
      evaluatorId: admin.id,
      roleType: "instructor",
      periodStart: "2024-07-01",
      periodEnd: "2024-12-31",
      overallRating: 4,
      technicalSkillsRating: 4,
      nonTechnicalSkillsRating: 4,
      remarks: "Solid instructional skills. Could benefit from more structured debriefing sessions.",
      status: "submitted",
    },
  ]);

  console.log("Seed complete!");
  console.log(`  Admin: 1`);
  console.log(`  Instructors: ${instructors.length}`);
  console.log(`  Students: ${students.length}`);
  console.log(`  Courses: 2`);

  await client.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
