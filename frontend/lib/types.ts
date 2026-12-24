export type ExtractedResume = {
  email: string | null;
  phone: string | null;
  linkedin: string | null;
  github: string | null;
  skills: string[];
  education: string[];
  experience: string[];
  projects: string[];
  certifications: string[];
  sections_found: string[];
  word_count: number;
  raw_text_len: number;
};

export type RoleScore = {
  role: string;
  score: number;
  rating?: string;
  matched_skills: string[];
  missing_skills: string[];
  reasons: string[];
};

export type QualityIssue = {
  id: string;
  category: string;
  severity: "critical" | "warning" | "info" | string;
  message: string;
  suggestion: string;
};

export type QualityReport = {
  score: number;
  issues: QualityIssue[];
  passed: string[];
};

export type AnalysisResponse = {
  resume_id: number;
  extracted: ExtractedResume;
  quality: QualityReport;
  top_roles: RoleScore[];
  all_roles: RoleScore[];
  ai_summary?: string | null;
};

export type JDMatchResult = {
  match_score: number;
  jd_skills: string[];
  matched_skills: string[];
  missing_skills: string[];
  extra_skills: string[];
  reasons: string[];
};

export type JDAnalyzeResponse = {
  match_id: number;
  analysis: AnalysisResponse;
  jd_match: JDMatchResult;
};

export type HistoryItem = {
  id: number;
  filename: string;
  overall_fit_score: number;
  quality_score: number;
  top_role: string;
  created_at: string;
};

export type HistoryDetail = {
  id: number;
  filename: string;
  created_at: string;
  extracted: ExtractedResume;
  quality: QualityReport;
  top_roles: RoleScore[];
  all_roles: RoleScore[];
};
