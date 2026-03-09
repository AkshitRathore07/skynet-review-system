export interface Person {
  id: string;
  name: string;
  email: string;
  role: "student" | "instructor" | "admin";
  // Student-specific
  courseName?: string | null;
  enrollmentStatus?: string | null;
  // Instructor-specific
  totalEprsWritten?: number;
}

export interface EprRecord {
  id: string;
  personId: string;
  evaluatorId: string;
  evaluatorName?: string;
  personName?: string;
  roleType: "student" | "instructor";
  periodStart: string;
  periodEnd: string;
  overallRating: number;
  technicalSkillsRating: number;
  nonTechnicalSkillsRating: number;
  remarks: string | null;
  status: "draft" | "submitted" | "archived";
  createdAt: string;
  updatedAt: string;
}

export interface EprSummary {
  personId: string;
  roleType: string;
  averageOverallRating: number | null;
  averageTechnicalRating: number | null;
  averageNonTechnicalRating: number | null;
  eprCount: number;
  lastThreePeriods: {
    periodLabel: string;
    overallRating: number;
    periodStart: string;
    periodEnd: string;
  }[];
}

export interface CreateEprPayload {
  personId: string;
  evaluatorId: string;
  roleType: "student" | "instructor";
  periodStart: string;
  periodEnd: string;
  overallRating: number;
  technicalSkillsRating: number;
  nonTechnicalSkillsRating: number;
  remarks: string;
  status: "draft" | "submitted" | "archived";
}

export interface UpdateEprPayload {
  overallRating?: number;
  technicalSkillsRating?: number;
  nonTechnicalSkillsRating?: number;
  remarks?: string;
  status?: "draft" | "submitted" | "archived";
}
