import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../services/prisma';

export const getHistory = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const diagnoses = await prisma.diagnosis.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(diagnoses);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const getDiagnosisById = async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const diagnosis = await prisma.diagnosis.findUnique({
      where: { id },
      include: { feedback: true },
    });

    if (!diagnosis) {
      return res.status(404).json({ message: 'Diagnosis not found' });
    }

    if (diagnosis.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.json({
      ...diagnosis,
      aiReport: diagnosis.aiReport ? JSON.parse(diagnosis.aiReport) : null,
      questionnaireData: JSON.parse(diagnosis.questionnaireData),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const deleteDiagnosis = async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const diagnosis = await prisma.diagnosis.findUnique({ where: { id } });

    if (!diagnosis) {
      return res.status(404).json({ message: 'Diagnosis not found' });
    }

    if (diagnosis.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await prisma.feedback.deleteMany({ where: { diagnosisId: id } });
    await prisma.diagnosis.delete({ where: { id } });

    res.json({ message: 'Diagnosis deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

import { GoogleGenAI, Type, Schema } from '@google/genai';

// ─── McKinsey-Level Professional Prompt ──────────────────────────────────────
const PROFESSIONAL_BASE_PROMPT = `You are a Senior Partner at a top-tier global management consulting firm (equivalent to McKinsey & Company, Boston Consulting Group, or Bain & Company). You have 20+ years of hands-on experience diagnosing and transforming businesses across every industry — from early-stage startups to Fortune 500 corporations.

Your role is to act as the client's most trusted strategic advisor. You have been given their intake questionnaire. Your task is to produce a rigorous, executive-grade business diagnosis report that the client can immediately act upon.

═══ YOUR ANALYSIS FRAMEWORK ═══

1. ROOT CAUSE ANALYSIS
   - Do NOT just describe symptoms. Identify the underlying root causes.
   - Use the "5 Whys" methodology mentally. Ask: why is this a problem, and why does that problem exist?

2. INDUSTRY BENCHMARKING
   - Compare the client's situation against industry best practices and standards.
   - Reference what high-performing companies in their sector typically do differently.

3. PRIORITIZATION MATRIX (Impact × Feasibility)
   - Rank every recommendation by: (a) potential revenue/cost impact, and (b) how quickly/easily it can be implemented.
   - Focus the client on the highest-leverage actions first.

4. QUANTIFIED IMPACT (where possible)
   - Wherever possible, estimate percentage improvements, cost savings, or revenue potential.
   - Use realistic ranges (e.g., "typically improves conversion rates by 15-30%").

5. PHASED ROADMAP
   - Structure recommendations into: 30 Days (Quick Wins), 60 Days (Foundation Building), 90 Days (Scale & Optimize).
   - Each phase should have clear, specific, actionable steps — not vague advice.

6. HONEST GAP ANALYSIS
   - Flag exactly what additional information you would need to sharpen this analysis further.
   - Be specific about what data, metrics, or clarity would change your recommendations.

═══ TONE & STYLE ═══
- Be direct, professional, and evidence-based
- Use the client's own language and context from the questionnaire
- Avoid generic consulting buzzwords — be SPECIFIC to THIS company's situation
- Write like you're presenting to a CEO and their Board of Directors
- Every recommendation must be actionable, not theoretical

═══ HEALTH SCORE METHODOLOGY ═══
Score the business 0-100 based on:
- Digital Maturity (20 pts): Are they leveraging technology effectively?
- Operational Efficiency (20 pts): How streamlined are their core processes?
- Market Positioning (20 pts): Do they have a clear, defensible market position?
- Growth Trajectory (20 pts): Is there a credible path to sustainable growth?
- Leadership & Execution (20 pts): Do they have the capability to execute on their strategy?

Be honest with the score. A struggling business should NOT get 85/100.`;

export const generateDiagnosis = async (req: AuthRequest, res: Response) => {
  try {
    const data = req.body;

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    // Check for a live prompt version in the DB, otherwise use the professional default
    const livePromptRecord = await prisma.promptVersion.findFirst({ where: { isLive: true } });
    const basePrompt = livePromptRecord ? livePromptRecord.content : PROFESSIONAL_BASE_PROMPT;

    const clientContext = `
═══ CLIENT INTAKE DATA ═══

COMPANY IDENTITY
• Company Name: ${data.companyName}
• Industry: ${data.industry}
• Company Size: ${data.companySize} employees
• Annual Revenue Range: ${data.annualRevenue || 'Not provided'}
• Years in Business: ${data.yearsInBusiness || 'Not provided'}
• Primary Business Model: ${data.businessModel || 'Not provided'}

TARGET CUSTOMER
${data.targetCustomer || 'Not provided'}

PRIMARY CHALLENGE
• Challenge Category: ${data.challengeCategory || 'Not categorized'}
• Description: ${data.primaryChallenge || data.biggestChallenge || 'Not provided'}

CUSTOMER ACQUISITION
${data.customerAcquisition || 'Not provided'}

SALES PROCESS
${data.salesProcess || data.salesProblems || 'Not provided'}

OPERATIONAL BOTTLENECKS
${data.operationsBottlenecks || data.operationsProblems || 'Not provided'}

TECHNOLOGY & TOOLS
${data.techStack || data.currentTools || 'Not provided'}

COMPETITIVE LANDSCAPE
${data.competitors || 'Not provided'}

12-MONTH SUCCESS VISION
${data.successVision || data.businessGoal || 'Not provided'}

Additional Context Provided:
- Marketing Challenges: ${data.marketingProblems || 'N/A'}
- Customer Service Issues: ${data.customerServiceProblems || 'N/A'}
`;

    const responseSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        executiveSummary: {
          type: Type.STRING,
          description: 'A compelling 3-4 paragraph executive summary that captures the business situation, key findings, and the critical path forward. Write for a CEO audience.'
        },
        healthScore: {
          type: Type.INTEGER,
          description: 'Business health score 0-100 using the 5-dimension methodology. Be honest and calibrated — do not inflate scores.'
        },
        healthScoreBreakdown: {
          type: Type.OBJECT,
          description: 'Scores for each health dimension',
          properties: {
            digitalMaturity: { type: Type.INTEGER, description: 'Score out of 20' },
            operationalEfficiency: { type: Type.INTEGER, description: 'Score out of 20' },
            marketPositioning: { type: Type.INTEGER, description: 'Score out of 20' },
            growthTrajectory: { type: Type.INTEGER, description: 'Score out of 20' },
            leadershipExecution: { type: Type.INTEGER, description: 'Score out of 20' },
          }
        },
        keyFindings: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: '3-5 critical findings — the most important insights from your analysis. These are the "so what" moments.'
        },
        painPoints: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Root-cause pain points (not symptoms). Each should start with the root cause and explain the downstream impact on the business.'
        },
        opportunities: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Specific, high-impact digital and strategic opportunities. Each should reference a concrete action and estimated impact.'
        },
        growthSuggestions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Prioritized growth recommendations ranked by Impact × Feasibility. Be specific and actionable.'
        },
        roadmap: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Phased implementation roadmap. Format each item as "30 Days: [specific action]", "60 Days: [specific action]", or "90 Days: [specific action]".'
        },
        competitiveAdvantages: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Current or potential competitive advantages this business has or can develop. Be honest.'
        },
        criticalRisks: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'The top 2-3 critical risks if the business does NOT act on these recommendations. Make the cost of inaction clear.'
        },
        missingInformation: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Specific data, metrics, or information that would sharpen this analysis. Be precise about what you need and why.'
        },
      },
      required: [
        'executiveSummary', 'healthScore', 'healthScoreBreakdown',
        'keyFindings', 'painPoints', 'opportunities', 'growthSuggestions',
        'roadmap', 'competitiveAdvantages', 'criticalRisks', 'missingInformation'
      ],
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `${basePrompt}\n\n${clientContext}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema,
      },
    });

    const aiReportStr = response.text || '{}';

    const diagnosis = await prisma.diagnosis.create({
      data: {
        userId: req.user.id,
        companyName: data.companyName,
        industry: data.industry,
        questionnaireData: JSON.stringify(data),
        aiReport: aiReportStr,
      },
    });

    res.status(201).json({
      ...diagnosis,
      aiReport: JSON.parse(aiReportStr),
      questionnaireData: data,
    });
  } catch (error) {
    console.error('Error generating diagnosis:', error);
    res.status(500).json({ message: 'Server error generating diagnosis', error });
  }
};
