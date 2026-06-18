import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import {
  ArrowLeft, Download, Star, MessageCircle, TrendingUp, AlertTriangle,
  Target, ShieldAlert, Lightbulb, BarChart3, CheckCircle2
} from 'lucide-react';
import api from '../services/api';
import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';

// Health score color
const scoreColor = (s) => {
  if (s >= 75) return 'text-green-600 dark:text-green-400';
  if (s >= 50) return 'text-yellow-600 dark:text-yellow-400';
  return 'text-red-600 dark:text-red-400';
};

const scoreBg = (s) => {
  if (s >= 75) return 'bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-900';
  if (s >= 50) return 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20 dark:border-yellow-900';
  return 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900';
};

// Health bar segment
const ScoreDim = ({ label, value, max = 20 }) => (
  <div>
    <div className="flex justify-between text-xs mb-1">
      <span className="text-gray-600 dark:text-gray-400">{label}</span>
      <span className="font-bold">{value}/{max}</span>
    </div>
    <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full">
      <div
        className="h-full rounded-full bg-brand-500 transition-all duration-700"
        style={{ width: `${(value / max) * 100}%` }}
      />
    </div>
  </div>
);

export default function DiagnosisResults() {
  const { id } = useParams();
  const [diagnosis, setDiagnosis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ rating: 0, comment: '' });
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  useEffect(() => { fetchDiagnosis(); }, [id]);

  const fetchDiagnosis = async () => {
    try {
      const res = await api.get(`/diagnosis/${id}`);
      setDiagnosis(res.data);
      if (res.data.feedback) setFeedbackSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const submitFeedback = async () => {
    if (feedback.rating === 0) return alert('Please select a star rating.');
    try {
      await api.post('/feedback', { diagnosisId: id, ...feedback });
      setFeedbackSubmitted(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleExport = async (format) => {
    if (!diagnosis || !diagnosis.aiReport) return;
    const { companyName, industry } = diagnosis;
    const r = diagnosis.aiReport;
    const title = `${companyName} — AI Business Diagnosis`;
    const safe = companyName.replace(/\s+/g, '_');

    if (format === 'txt') {
      let c = `${title}\nIndustry: ${industry}\nHealth Score: ${r.healthScore}/100\n\n`;
      c += `EXECUTIVE SUMMARY\n${r.executiveSummary}\n\n`;
      c += `KEY FINDINGS\n${(r.keyFindings || []).map(x => `• ${x}`).join('\n')}\n\n`;
      c += `PAIN POINTS\n${(r.painPoints || []).map(x => `• ${x}`).join('\n')}\n\n`;
      c += `OPPORTUNITIES\n${(r.opportunities || []).map(x => `• ${x}`).join('\n')}\n\n`;
      c += `GROWTH SUGGESTIONS\n${(r.growthSuggestions || []).map(x => `• ${x}`).join('\n')}\n\n`;
      c += `ROADMAP\n${(r.roadmap || []).map(x => `• ${x}`).join('\n')}\n\n`;
      c += `COMPETITIVE ADVANTAGES\n${(r.competitiveAdvantages || []).map(x => `• ${x}`).join('\n')}\n\n`;
      c += `CRITICAL RISKS\n${(r.criticalRisks || []).map(x => `• ${x}`).join('\n')}\n\n`;
      c += `MISSING INFORMATION\n${(r.missingInformation || []).map(x => `• ${x}`).join('\n')}\n`;
      saveAs(new Blob([c], { type: 'text/plain;charset=utf-8' }), `${safe}_Diagnosis.txt`);
    } else if (format === 'pdf') {
      const doc = new jsPDF();
      let y = 20;
      const m = 20;
      const w = doc.internal.pageSize.getWidth() - 2 * m;
      const add = (header, body) => {
        if (y > 265) { doc.addPage(); y = 20; }
        doc.setFontSize(14); doc.setFont('helvetica', 'bold');
        doc.text(header, m, y); y += 8;
        doc.setFontSize(11); doc.setFont('helvetica', 'normal');
        const items = Array.isArray(body) ? body : [body];
        items.forEach(item => {
          const lines = doc.splitTextToSize(Array.isArray(body) ? `• ${item}` : item, w);
          if (y + lines.length * 6 > 280) { doc.addPage(); y = 20; }
          doc.text(lines, m, y); y += lines.length * 6 + 2;
        });
        y += 6;
      };
      doc.setFontSize(20); doc.setFont('helvetica', 'bold');
      doc.text(title, m, y); y += 10;
      doc.setFontSize(11); doc.setFont('helvetica', 'normal');
      doc.text(`Industry: ${industry}  |  Health Score: ${r.healthScore}/100`, m, y); y += 18;
      add('Executive Summary', r.executiveSummary);
      add('Key Findings', r.keyFindings || []);
      add('Pain Points', r.painPoints || []);
      add('Digital Opportunities', r.opportunities || []);
      add('Growth Suggestions', r.growthSuggestions || []);
      add('Implementation Roadmap', r.roadmap || []);
      add('Competitive Advantages', r.competitiveAdvantages || []);
      add('Critical Risks', r.criticalRisks || []);
      add('Missing Information Needed', r.missingInformation || []);
      doc.save(`${safe}_Diagnosis.pdf`);
    } else if (format === 'docx') {
      const mkList = (arr) => (arr || []).map(t => new Paragraph({ text: t, bullet: { level: 0 } }));
      const doc = new Document({
        sections: [{
          children: [
            new Paragraph({ text: title, heading: HeadingLevel.HEADING_1 }),
            new Paragraph({ text: `Industry: ${industry} | Health Score: ${r.healthScore}/100` }),
            new Paragraph({ text: '' }),
            new Paragraph({ text: 'Executive Summary', heading: HeadingLevel.HEADING_2 }),
            new Paragraph({ text: r.executiveSummary }),
            new Paragraph({ text: '' }),
            new Paragraph({ text: 'Key Findings', heading: HeadingLevel.HEADING_2 }),
            ...mkList(r.keyFindings),
            new Paragraph({ text: '' }),
            new Paragraph({ text: 'Pain Points', heading: HeadingLevel.HEADING_2 }),
            ...mkList(r.painPoints),
            new Paragraph({ text: '' }),
            new Paragraph({ text: 'Digital Opportunities', heading: HeadingLevel.HEADING_2 }),
            ...mkList(r.opportunities),
            new Paragraph({ text: '' }),
            new Paragraph({ text: 'Growth Suggestions', heading: HeadingLevel.HEADING_2 }),
            ...mkList(r.growthSuggestions),
            new Paragraph({ text: '' }),
            new Paragraph({ text: 'Implementation Roadmap', heading: HeadingLevel.HEADING_2 }),
            ...mkList(r.roadmap),
            new Paragraph({ text: '' }),
            new Paragraph({ text: 'Competitive Advantages', heading: HeadingLevel.HEADING_2 }),
            ...mkList(r.competitiveAdvantages),
            new Paragraph({ text: '' }),
            new Paragraph({ text: 'Critical Risks', heading: HeadingLevel.HEADING_2 }),
            ...mkList(r.criticalRisks),
            new Paragraph({ text: '' }),
            new Paragraph({ text: 'Missing Information Needed', heading: HeadingLevel.HEADING_2 }),
            ...mkList(r.missingInformation),
          ]
        }]
      });
      saveAs(await Packer.toBlob(doc), `${safe}_Diagnosis.docx`);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center space-y-4">
        <div className="h-10 w-10 rounded-full border-4 border-brand-500 border-t-transparent animate-spin mx-auto" />
        <p className="text-gray-500">Loading your report...</p>
      </div>
    </div>
  );
  if (!diagnosis) return <div className="py-20 text-center text-red-500">Diagnosis not found.</div>;

  const r = diagnosis.aiReport || {
    executiveSummary: 'Placeholder report — AI generation endpoint not yet connected.',
    healthScore: 65,
    healthScoreBreakdown: { digitalMaturity: 10, operationalEfficiency: 12, marketPositioning: 14, growthTrajectory: 16, leadershipExecution: 13 },
    keyFindings: ['No CRM in place', 'Heavy reliance on manual processes', 'Strong referral network not being leveraged'],
    painPoints: ['Manual order entry causing 3+ hours/day of lost productivity'],
    opportunities: ['Implement CRM to automate lead tracking', 'Launch referral program to scale word-of-mouth'],
    growthSuggestions: ['Automate proposal generation', 'Standardize onboarding process'],
    roadmap: ['30 Days: Evaluate and select CRM', '60 Days: Migrate contacts, train team', '90 Days: Launch referral program'],
    competitiveAdvantages: ['15 years of deep domain expertise', 'Strong existing client relationships'],
    criticalRisks: ['Continued manual operations will cap growth at current revenue level'],
    missingInformation: ['Current customer acquisition cost', 'Monthly churn rate'],
  };

  const bd = r.healthScoreBreakdown || {};

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-6 px-4">
      {/* Top bar */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <Link to="/dashboard">
          <Button variant="ghost" className="gap-2"><ArrowLeft className="h-4 w-4" /> Dashboard</Button>
        </Link>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => handleExport('txt')} className="gap-1.5"><Download className="h-3.5 w-3.5" /> TXT</Button>
          <Button variant="outline" size="sm" onClick={() => handleExport('docx')} className="gap-1.5"><Download className="h-3.5 w-3.5" /> DOCX</Button>
          <Button variant="outline" size="sm" onClick={() => handleExport('pdf')} className="gap-1.5"><Download className="h-3.5 w-3.5" /> PDF</Button>
        </div>
      </div>

      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{diagnosis.companyName}</h1>
        <p className="text-gray-500 mt-1">{diagnosis.industry} · Generated {new Date(diagnosis.createdAt).toLocaleDateString()}</p>
      </div>

      {/* Score + Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className={`md:col-span-2 border-none shadow-sm`}>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart3 className="h-5 w-5 text-brand-500" /> Executive Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{r.executiveSummary}</p>
          </CardContent>
        </Card>

        <Card className={`${scoreBg(r.healthScore)} border`}>
          <CardContent className="pt-6 pb-4 space-y-4">
            <div className="text-center">
              <div className={`text-6xl font-black ${scoreColor(r.healthScore)} leading-none`}>
                {r.healthScore}
                <span className="text-2xl font-normal text-gray-400">/100</span>
              </div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mt-1">Business Health Score</p>
            </div>
            {Object.keys(bd).length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-gray-200 dark:border-gray-700">
                <ScoreDim label="Digital Maturity" value={bd.digitalMaturity || 0} />
                <ScoreDim label="Operational Efficiency" value={bd.operationalEfficiency || 0} />
                <ScoreDim label="Market Positioning" value={bd.marketPositioning || 0} />
                <ScoreDim label="Growth Trajectory" value={bd.growthTrajectory || 0} />
                <ScoreDim label="Leadership & Execution" value={bd.leadershipExecution || 0} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Key Findings */}
      {r.keyFindings?.length > 0 && (
        <Card className="border-brand-200 dark:border-brand-900 bg-brand-50/50 dark:bg-brand-950/10">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Target className="h-5 w-5 text-brand-600" /> Key Findings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {r.keyFindings.map((f, i) => (
                <div key={i} className="flex gap-3 p-3 bg-white dark:bg-gray-900 rounded-lg border border-brand-100 dark:border-brand-900">
                  <CheckCircle2 className="h-4 w-4 text-brand-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">{f}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pain Points + Opportunities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertTriangle className="h-5 w-5 text-orange-500" /> Root Cause Pain Points
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {(r.painPoints || []).map((p, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="w-5 h-5 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">{i + 1}</span>
                  <span className="text-gray-700 dark:text-gray-300">{p}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Lightbulb className="h-5 w-5 text-brand-500" /> Digital Opportunities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {(r.opportunities || []).map((o, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="w-5 h-5 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">{i + 1}</span>
                  <span className="text-gray-700 dark:text-gray-300">{o}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Growth Suggestions */}
      {r.growthSuggestions?.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-green-500" /> Prioritized Growth Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {r.growthSuggestions.map((g, i) => (
                <div key={i} className="flex gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-100 dark:border-green-900 text-sm">
                  <span className="font-bold text-green-700 dark:text-green-400 shrink-0">#{i + 1}</span>
                  <span className="text-gray-700 dark:text-gray-300">{g}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Roadmap */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">📅 Implementation Roadmap</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {(r.roadmap || []).map((step, i) => {
              const [phase, ...rest] = step.split(':');
              const action = rest.join(':').trim();
              const color = phase.includes('30') ? 'blue' : phase.includes('60') ? 'purple' : 'brand';
              return (
                <div key={i} className={`flex gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800`}>
                  <div className={`font-black text-sm text-brand-600 dark:text-brand-400 shrink-0 w-16`}>{phase.trim()}</div>
                  <div className="text-sm text-gray-700 dark:text-gray-300">{action || step}</div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Competitive Advantages + Critical Risks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {r.competitiveAdvantages?.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Target className="h-5 w-5 text-blue-500" /> Your Competitive Advantages
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {r.competitiveAdvantages.map((a, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                    <span className="text-gray-700 dark:text-gray-300">{a}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {r.criticalRisks?.length > 0 && (
          <Card className="border-red-200 dark:border-red-900">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg text-red-600 dark:text-red-400">
                <ShieldAlert className="h-5 w-5" /> Critical Risks (If You Don't Act)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {r.criticalRisks.map((risk, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                    <span className="text-gray-700 dark:text-gray-300">{risk}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Missing Info */}
      {r.missingInformation?.length > 0 && (
        <Card className="border-orange-200 dark:border-orange-900 bg-orange-50/50 dark:bg-orange-950/10">
          <CardHeader className="pb-3">
            <CardTitle className="text-orange-700 dark:text-orange-400 text-lg">
              🔍 To Sharpen This Analysis...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-500 mb-3">Our consultant would need this additional information to refine the diagnosis:</p>
            <ul className="space-y-2">
              {r.missingInformation.map((m, i) => (
                <li key={i} className="text-sm text-gray-700 dark:text-gray-300 flex gap-2">
                  <span className="text-orange-500">→</span> {m}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* CTA */}
      <div className="flex justify-center">
        <Link to="/consultation">
          <Button size="lg" className="gap-2 px-8 h-12">
            <MessageCircle className="h-5 w-5" /> Book a Strategy Session
          </Button>
        </Link>
      </div>

      {/* Feedback */}
      <Card className="bg-gray-50 dark:bg-gray-900 border-none mt-8">
        <CardContent className="py-8 text-center space-y-4">
          <h3 className="text-xl font-bold">Was this report useful?</h3>
          {feedbackSubmitted ? (
            <p className="text-green-600 dark:text-green-400 font-medium">✅ Thank you for your feedback!</p>
          ) : (
            <div className="max-w-md mx-auto space-y-4">
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => setFeedback({ ...feedback, rating: star })}>
                    <Star className={`h-8 w-8 transition-colors ${feedback.rating >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`} />
                  </button>
                ))}
              </div>
              <textarea
                className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                placeholder="What was most valuable? What would you improve? (optional)"
                rows={3}
                value={feedback.comment}
                onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
              />
              <Button onClick={submitFeedback} className="w-full">Submit Feedback</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
