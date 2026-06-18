import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import api from '../services/api';
import { ChevronRight, ChevronLeft, BrainCircuit, Loader2 } from 'lucide-react';

// ─── Dropdown Options ─────────────────────────────────────────────────────────
const INDUSTRIES = [
  'Technology / SaaS', 'E-commerce / Retail', 'Healthcare / MedTech', 'Finance / FinTech',
  'Education / EdTech', 'Manufacturing', 'Real Estate / PropTech', 'Food & Beverage',
  'Logistics / Supply Chain', 'Consulting / Professional Services', 'Media / Entertainment',
  'Travel & Hospitality', 'Construction / Engineering', 'Agriculture / AgriTech',
  'Non-Profit / NGO', 'Legal Services', 'Marketing / Advertising Agency', 'Other',
];

const COMPANY_SIZES = [
  '1-5 (Solo / Micro)', '6-20 (Small)', '21-50 (Growing SME)', '51-100 (Mid-Market)',
  '101-250 (Scale-up)', '251-500 (Enterprise)', '500+ (Large Enterprise)',
];

const REVENUE_RANGES = [
  'Pre-revenue (Idea / MVP)', 'Under $50K / year', '$50K – $250K / year',
  '$250K – $1M / year', '$1M – $5M / year', '$5M – $20M / year',
  '$20M – $100M / year', '$100M+ / year',
];

const BUSINESS_MODELS = [
  'B2B (Business to Business)', 'B2C (Business to Consumer)', 'B2B2C',
  'Marketplace / Platform', 'SaaS / Subscription', 'E-commerce / Product Sales',
  'Agency / Services', 'Franchise', 'Hybrid (Multiple Models)',
];

const YEARS_IN_BUSINESS = [
  'Less than 1 year (Startup)', '1-2 years', '3-5 years',
  '6-10 years', '11-20 years', '20+ years',
];

const CHALLENGE_CATEGORIES = [
  '📈 Revenue & Growth', '🎯 Customer Acquisition / Marketing', '🔄 Operations & Processes',
  '💻 Technology & Digitization', '👥 Team & Talent', '💰 Cash Flow & Finance',
  '🏆 Competition & Market Position', '📦 Product / Service Quality',
];

// ─── Questions Definition ─────────────────────────────────────────────────────
const QUESTIONS = [
  {
    id: 'q1',
    number: '01',
    title: 'Tell us about your company',
    hint: 'This helps us benchmark you against the right industry peers and company stage.',
    fields: ['companyName', 'industry', 'companySize', 'annualRevenue'],
  },
  {
    id: 'q2',
    number: '02',
    title: 'Your business model & maturity',
    hint: 'Understanding how long you\'ve been operating and how you generate revenue helps us calibrate our recommendations.',
    fields: ['yearsInBusiness', 'businessModel'],
  },
  {
    id: 'q3',
    number: '03',
    title: 'Who is your ideal customer?',
    hint: 'Be specific. Describe their demographics, role, pain points, and what drives their purchasing decisions.',
    fields: ['targetCustomer'],
  },
  {
    id: 'q4',
    number: '04',
    title: 'What is your #1 challenge right now?',
    hint: 'Select the category that best describes your biggest bottleneck, then describe it in detail.',
    fields: ['challengeCategory', 'primaryChallenge'],
  },
  {
    id: 'q5',
    number: '05',
    title: 'How do you acquire new customers?',
    hint: 'Walk us through your current marketing and sales channels. What\'s working? What\'s failing? What have you tried and stopped?',
    fields: ['customerAcquisition'],
  },
  {
    id: 'q6',
    number: '06',
    title: 'Describe your sales process end-to-end',
    hint: 'From first contact to signed contract (or first purchase). Where do leads drop off? What objections do you hear most often?',
    fields: ['salesProcess'],
  },
  {
    id: 'q7',
    number: '07',
    title: 'Where are your biggest operational bottlenecks?',
    hint: 'Think about: staffing gaps, process inefficiencies, quality issues, delivery delays, or any recurring fire-fighting you do.',
    fields: ['operationsBottlenecks'],
  },
  {
    id: 'q8',
    number: '08',
    title: 'What technology and tools are you using?',
    hint: 'List your key software (CRM, ERP, marketing tools, communication, accounting). Which are underperforming or just gathering dust?',
    fields: ['techStack'],
  },
  {
    id: 'q9',
    number: '09',
    title: 'Who are your competitors?',
    hint: 'Name your top 2-3 competitors. What do they do better than you? What is YOUR unique advantage (be honest)?',
    fields: ['competitors'],
  },
  {
    id: 'q10',
    number: '10',
    title: 'What does success look like in 12 months?',
    hint: 'Define your #1 measurable goal. Use real numbers: revenue target, number of customers, market share, efficiency metric, etc.',
    fields: ['successVision'],
  },
];

// ─── Reusable textarea style ──────────────────────────────────────────────────
const TA = 'w-full p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none text-sm leading-relaxed resize-none transition-all';

export default function NewDiagnosis() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    companyName: '', industry: '', companySize: '', annualRevenue: '',
    yearsInBusiness: '', businessModel: '',
    targetCustomer: '',
    challengeCategory: '', primaryChallenge: '',
    customerAcquisition: '',
    salesProcess: '',
    operationsBottlenecks: '',
    techStack: '',
    competitors: '',
    successVision: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const q = QUESTIONS[currentStep];
  const progress = ((currentStep + 1) / QUESTIONS.length) * 100;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const validateCurrentStep = () => {
    switch (currentStep) {
      case 0: return formData.companyName.trim() && formData.industry && formData.companySize && formData.annualRevenue;
      case 1: return formData.yearsInBusiness && formData.businessModel;
      case 2: return formData.targetCustomer.trim().length > 20;
      case 3: return formData.challengeCategory && formData.primaryChallenge.trim().length > 20;
      case 4: return formData.customerAcquisition.trim().length > 20;
      case 5: return formData.salesProcess.trim().length > 20;
      case 6: return formData.operationsBottlenecks.trim().length > 20;
      case 7: return formData.techStack.trim().length > 10;
      case 8: return formData.competitors.trim().length > 10;
      case 9: return formData.successVision.trim().length > 20;
      default: return true;
    }
  };

  const handleNext = () => {
    if (!validateCurrentStep()) {
      // Shake the card briefly — handled via class, just alert for now
      alert('Please complete this question before proceeding.');
      return;
    }
    if (currentStep < QUESTIONS.length - 1) setCurrentStep(currentStep + 1);
  };

  const handlePrev = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    if (!validateCurrentStep()) {
      alert('Please complete this question before submitting.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/diagnosis/generate', formData);
      navigate(`/diagnosis/${res.data.id}`);
    } catch (error) {
      console.error('Failed to generate diagnosis', error);
      alert('Failed to generate diagnosis. Please check that the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // ── Select component ─────────────────────────────────────────────────────
  const Select = ({ name, options, placeholder }) => (
    <select
      name={name}
      value={formData[name]}
      onChange={handleChange}
      className="w-full p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none text-sm appearance-none cursor-pointer transition-all"
    >
      <option value="" disabled>{placeholder}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  return (
    <div className="min-h-[85vh] flex flex-col max-w-2xl mx-auto py-8 px-4">
      {/* ── Header ── */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-brand-100 dark:bg-brand-900/30 rounded-xl">
            <BrainCircuit className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Business Diagnosis</h1>
            <p className="text-sm text-gray-500">Question {currentStep + 1} of {QUESTIONS.length}</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-500 to-brand-400 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Step dots */}
        <div className="flex gap-1.5 mt-3">
          {QUESTIONS.map((_, idx) => (
            <div
              key={idx}
              onClick={() => idx < currentStep && setCurrentStep(idx)}
              className={`h-1 rounded-full transition-all duration-300 ${
                idx < currentStep ? 'bg-brand-500 cursor-pointer flex-1' :
                idx === currentStep ? 'bg-brand-400 flex-[2]' :
                'bg-gray-200 dark:bg-gray-700 flex-1'
              }`}
            />
          ))}
        </div>
      </div>

      {/* ── Question Card ── */}
      <div
        key={currentStep}
        className="flex-1 flex flex-col"
        style={{ animation: 'slideIn 0.3s ease-out' }}
      >
        <style>{`
          @keyframes slideIn {
            from { opacity: 0; transform: translateX(24px); }
            to { opacity: 1; transform: translateX(0); }
          }
        `}</style>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-8 flex-1 flex flex-col gap-6">
          {/* Question header */}
          <div>
            <span className="text-5xl font-black text-gray-100 dark:text-gray-800 select-none leading-none">
              {q.number}
            </span>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-1 leading-tight">
              {q.title}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
              {q.hint}
            </p>
          </div>

          {/* ── Fields by step ── */}
          <div className="flex flex-col gap-4 flex-1">

            {/* Q1: Company Identity */}
            {currentStep === 0 && (
              <>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Company Name <span className="text-red-400">*</span></label>
                  <Input name="companyName" placeholder="e.g. Acme Corp" value={formData.companyName} onChange={handleChange} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Industry <span className="text-red-400">*</span></label>
                  <Select name="industry" options={INDUSTRIES} placeholder="Select your industry..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Team Size <span className="text-red-400">*</span></label>
                    <Select name="companySize" options={COMPANY_SIZES} placeholder="Select size..." />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Annual Revenue <span className="text-red-400">*</span></label>
                    <Select name="annualRevenue" options={REVENUE_RANGES} placeholder="Select range..." />
                  </div>
                </div>
              </>
            )}

            {/* Q2: Business Model */}
            {currentStep === 1 && (
              <>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Years in Business <span className="text-red-400">*</span></label>
                  <Select name="yearsInBusiness" options={YEARS_IN_BUSINESS} placeholder="How long have you been operating?" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Primary Business Model <span className="text-red-400">*</span></label>
                  <Select name="businessModel" options={BUSINESS_MODELS} placeholder="How do you primarily generate revenue?" />
                </div>
              </>
            )}

            {/* Q3: Target Customer */}
            {currentStep === 2 && (
              <div className="space-y-1.5 flex-1 flex flex-col">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Ideal Customer Profile <span className="text-red-400">*</span></label>
                <textarea
                  name="targetCustomer"
                  className={`${TA} flex-1 min-h-[180px]`}
                  placeholder="Example: Our ideal customer is a mid-sized manufacturing company (50-200 employees) with an operations manager or COO who is struggling with manual inventory tracking. They're typically 40-55 years old, not very tech-savvy, but under pressure from leadership to reduce operational costs by 20%..."
                  value={formData.targetCustomer}
                  onChange={handleChange}
                />
                <p className="text-xs text-gray-400">Minimum 20 characters. The more detail, the better your report.</p>
              </div>
            )}

            {/* Q4: Primary Challenge */}
            {currentStep === 3 && (
              <>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Challenge Category <span className="text-red-400">*</span></label>
                  <Select name="challengeCategory" options={CHALLENGE_CATEGORIES} placeholder="What area does your biggest challenge fall under?" />
                </div>
                <div className="space-y-1.5 flex-1 flex flex-col">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Describe Your Challenge in Detail <span className="text-red-400">*</span></label>
                  <textarea
                    name="primaryChallenge"
                    className={`${TA} flex-1 min-h-[140px]`}
                    placeholder="Example: Our biggest challenge is that we're spending 3 hours per day manually entering customer orders from email into our system. We've lost 2 major clients because of delays. We have no CRM and our sales team uses spreadsheets..."
                    value={formData.primaryChallenge}
                    onChange={handleChange}
                  />
                </div>
              </>
            )}

            {/* Q5: Customer Acquisition */}
            {currentStep === 4 && (
              <div className="space-y-1.5 flex-1 flex flex-col">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Customer Acquisition Strategy <span className="text-red-400">*</span></label>
                <textarea
                  name="customerAcquisition"
                  className={`${TA} flex-1 min-h-[200px]`}
                  placeholder="Example: We get 70% of our clients from referrals (word of mouth). We tried Google Ads in 2023 — spent $5K and got 3 leads. We have a website but it hasn't been updated in 2 years. We attend 2 trade shows per year which bring in about 10 leads each. We recently tried LinkedIn but haven't been consistent..."
                  value={formData.customerAcquisition}
                  onChange={handleChange}
                />
                <p className="text-xs text-gray-400">Include: what channels you use, what works, what doesn't, approximate cost per lead if known.</p>
              </div>
            )}

            {/* Q6: Sales Process */}
            {currentStep === 5 && (
              <div className="space-y-1.5 flex-1 flex flex-col">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Sales Process <span className="text-red-400">*</span></label>
                <textarea
                  name="salesProcess"
                  className={`${TA} flex-1 min-h-[200px]`}
                  placeholder="Example: A lead comes in via referral → I personally take the discovery call → send a proposal (takes me 3-4 hours to write each one) → follow up twice → close or lose. Our close rate is about 30%. Deals stall when the prospect goes to committee for approval — we have no visibility at that stage. Average sales cycle is 45 days..."
                  value={formData.salesProcess}
                  onChange={handleChange}
                />
                <p className="text-xs text-gray-400">Include your close rate, average deal size, and biggest drop-off point if you know them.</p>
              </div>
            )}

            {/* Q7: Operations */}
            {currentStep === 6 && (
              <div className="space-y-1.5 flex-1 flex flex-col">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Operational Bottlenecks <span className="text-red-400">*</span></label>
                <textarea
                  name="operationsBottlenecks"
                  className={`${TA} flex-1 min-h-[200px]`}
                  placeholder="Example: Our biggest ops problem is onboarding new clients — it takes 2-3 weeks and involves lots of back-and-forth emails. We don't have a standard process documented. Our team of 8 is overwhelmed — 3 people are doing jobs that should be automated. We also struggle with project handoffs between our sales and delivery teams..."
                  value={formData.operationsBottlenecks}
                  onChange={handleChange}
                />
              </div>
            )}

            {/* Q8: Tech Stack */}
            {currentStep === 7 && (
              <div className="space-y-1.5 flex-1 flex flex-col">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Technology & Tools <span className="text-red-400">*</span></label>
                <textarea
                  name="techStack"
                  className={`${TA} flex-1 min-h-[180px]`}
                  placeholder="Example: We use QuickBooks for accounting, Outlook for email, Excel spreadsheets for everything else (project tracking, client list, inventory). We tried HubSpot CRM last year but nobody used it after 2 months. We have a WordPress website we can't easily update ourselves. No mobile app. No analytics beyond basic Google Analytics..."
                  value={formData.techStack}
                  onChange={handleChange}
                />
                <p className="text-xs text-gray-400">List all tools you're paying for and which ones your team actually uses.</p>
              </div>
            )}

            {/* Q9: Competitors */}
            {currentStep === 8 && (
              <div className="space-y-1.5 flex-1 flex flex-col">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Competitive Landscape <span className="text-red-400">*</span></label>
                <textarea
                  name="competitors"
                  className={`${TA} flex-1 min-h-[180px]`}
                  placeholder="Example: Our top 3 competitors are CompanyA (they have a slicker website and faster delivery), CompanyB (cheaper but lower quality), and CompanyC (enterprise-focused, out of our league right now). CompanyA is winning deals we should be closing — mainly because their proposal response time is under 24 hours. Our unique advantage is our 15 years of deep industry expertise and personal relationships..."
                  value={formData.competitors}
                  onChange={handleChange}
                />
              </div>
            )}

            {/* Q10: Success Vision */}
            {currentStep === 9 && (
              <div className="space-y-1.5 flex-1 flex flex-col">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">12-Month Success Vision <span className="text-red-400">*</span></label>
                <textarea
                  name="successVision"
                  className={`${TA} flex-1 min-h-[180px]`}
                  placeholder="Example: In 12 months, I want to grow revenue from $800K to $1.2M ARR. That means closing 5 new enterprise clients and reducing client churn from 25% to under 10%. I also want to reclaim 10 hours per week currently spent on admin so I can focus on sales. If I had to pick ONE KPI: close rate from 30% to 50%..."
                  value={formData.successVision}
                  onChange={handleChange}
                />
                <p className="text-xs text-gray-400">Be specific with numbers. Vague goals produce vague reports.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Navigation ── */}
      <div className="flex items-center justify-between mt-6 gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={handlePrev}
          disabled={currentStep === 0}
          className="gap-2 h-11 px-5"
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </Button>

        {/* Step counter */}
        <span className="text-sm text-gray-400 dark:text-gray-500 font-mono">
          {currentStep + 1} / {QUESTIONS.length}
        </span>

        {currentStep < QUESTIONS.length - 1 ? (
          <Button onClick={handleNext} className="gap-2 h-11 px-6">
            Next <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="gap-2 h-11 px-6 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-700 hover:to-brand-600"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                AI Analysing...
              </>
            ) : (
              <>
                <BrainCircuit className="h-4 w-4" />
                Generate Report
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
