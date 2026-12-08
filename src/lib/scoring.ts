export interface AssessmentInput {
  stage?: string;
  marketValidation?: string;
  teamExpertise?: string;
  revenue?: string;
  differentiation?: string;
  financials?: string;
  [key: string]: string | undefined;
}

export const ASSESSMENT_WEIGHTS: Record<string, Record<string, number>> = {
  stage: { 'Idea Stage': 10, 'MVP Stage': 20, 'Early Revenue': 30, 'Growth Stage': 40 },
  marketValidation: {
    'No validation yet': 0,
    'Surveys & interviews done': 8,
    'Pilot with paying customers': 15,
    'Established customer base': 20
  },
  teamExpertise: { 'Beginner': 2, 'Intermediate': 5, 'Expert': 8, 'Industry Leader': 10 },
  revenue: {
    'Pre-revenue': 0,
    'Under ₹1 Lakh/month': 5,
    '₹1–5 Lakhs/month': 10,
    '₹5–20 Lakhs/month': 13,
    '₹20L+ /month': 15
  },
  differentiation: {
    'No clear differentiation': 0,
    'Minor improvements on existing': 3,
    'Unique approach / niche focus': 6,
    'Deep tech / patent / IP': 10
  },
  financials: {
    'No projections': 0,
    'Basic P&L estimates': 1,
    '3-year projection': 3,
    'Full investor-grade deck': 5
  }
};

/** Calculate a startup readiness score (0–100) from assessment answers. */
export function calculateAssessmentScore(input: AssessmentInput): number {
  let score = 0;
  Object.entries(ASSESSMENT_WEIGHTS).forEach(([key, vals]) => {
    const val = input[key];
    if (val && vals[val] !== undefined) {
      score += vals[val];
    }
  });
  return Math.min(score, 100);
}

/** Map a readiness score to its maturity category label. */
export function getAssessmentCategory(score: number): string {
  if (score >= 75) return 'Investment Ready';
  if (score >= 55) return 'Growth Ready';
  if (score >= 30) return 'Emerging Startup';
  return 'Early Stage';
}

/** Determine the recommended next platform route based on readiness score. */
export function getNextStepRoute(score: number): string {
  if (score < 50) return '/schemes';
  if (score < 75) return '/incubators';
  return '/funding';
}
