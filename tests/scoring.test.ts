import { describe, expect, it } from 'vitest'
import app from '../src/index'
import {
  calculateAssessmentScore,
  getAssessmentCategory,
  getNextStepRoute
} from '../src/lib/scoring'

describe('Assessment scoring engine', () => {
  it('returns 0 for empty or unrecognized inputs', () => {
    expect(calculateAssessmentScore({})).toBe(0)
    expect(calculateAssessmentScore({ stage: 'Unknown Stage' })).toBe(0)
  })

  it('calculates exact score for an MVP startup profile', () => {
    const score = calculateAssessmentScore({
      stage: 'MVP Stage',
      marketValidation: 'Pilot with paying customers',
      teamExpertise: 'Intermediate',
      revenue: 'Under ₹1 Lakh/month',
      differentiation: 'Unique approach / niche focus',
      financials: '3-year projection'
    })
    // 20 + 15 + 5 + 5 + 6 + 3 = 54
    expect(score).toBe(54)
  })

  it('caps maximum score at 100', () => {
    const score = calculateAssessmentScore({
      stage: 'Growth Stage',
      marketValidation: 'Established customer base',
      teamExpertise: 'Industry Leader',
      revenue: '₹20L+ /month',
      differentiation: 'Deep tech / patent / IP',
      financials: 'Full investor-grade deck'
    })
    // 40 + 20 + 10 + 15 + 10 + 5 = 100
    expect(score).toBe(100)
  })

  it('maps score boundaries to the right maturity categories', () => {
    expect(getAssessmentCategory(0)).toBe('Early Stage')
    expect(getAssessmentCategory(29)).toBe('Early Stage')
    expect(getAssessmentCategory(30)).toBe('Emerging Startup')
    expect(getAssessmentCategory(54)).toBe('Emerging Startup')
    expect(getAssessmentCategory(55)).toBe('Growth Ready')
    expect(getAssessmentCategory(74)).toBe('Growth Ready')
    expect(getAssessmentCategory(75)).toBe('Investment Ready')
    expect(getAssessmentCategory(100)).toBe('Investment Ready')
  })

  it('routes founders to the appropriate next module based on score', () => {
    expect(getNextStepRoute(25)).toBe('/schemes')
    expect(getNextStepRoute(49)).toBe('/schemes')
    expect(getNextStepRoute(50)).toBe('/incubators')
    expect(getNextStepRoute(74)).toBe('/incubators')
    expect(getNextStepRoute(75)).toBe('/funding')
  })
})

describe('SheLaunch AI API routes', () => {
  it('returns platform health metadata on GET /api/health', async () => {
    const res = await app.request('/api/health')
    expect(res.status).toBe(200)
    const json = (await res.json()) as { status: string; data: { schemes: number; incubators: number } }
    expect(json.status).toBe('ok')
    expect(json.data.schemes).toBeGreaterThanOrEqual(12)
    expect(json.data.incubators).toBeGreaterThanOrEqual(12)
  })

  it('filters incubators by women focus on GET /api/incubators', async () => {
    const res = await app.request('/api/incubators?women=true')
    expect(res.status).toBe(200)
    const json = (await res.json()) as { success: boolean; data: Array<{ focusOnWomen: boolean }> }
    expect(json.success).toBe(true)
    expect(json.data.length).toBeGreaterThan(0)
    expect(json.data.every((i) => i.focusOnWomen)).toBe(true)
  })

  it('scores assessment payload on POST /api/assessment', async () => {
    const res = await app.request('/api/assessment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stage: 'Growth Stage',
        marketValidation: 'Established customer base',
        teamExpertise: 'Expert',
        revenue: '₹5–20 Lakhs/month'
      })
    })
    expect(res.status).toBe(200)
    const json = (await res.json()) as {
      success: boolean
      data: { score: number; category: string; nextStep: string; recommendedSchemes: unknown[] }
    }
    expect(json.success).toBe(true)
    expect(json.data.score).toBe(81)
    expect(json.data.category).toBe('Investment Ready')
    expect(json.data.nextStep).toBe('/funding')
    expect(json.data.recommendedSchemes.length).toBeGreaterThan(0)
  })
})
