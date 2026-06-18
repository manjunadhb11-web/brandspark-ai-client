import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { ArrowRight, BarChart3, BrainCircuit, FileText } from 'lucide-react';

export default function Landing() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-12">
      <div className="space-y-6 max-w-3xl">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Diagnose Your Business <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-brand-600">With AI</span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300">
          Answer a few questions and get a professional digital transformation report outlining your operational bottlenecks and growth opportunities.
        </p>
        <div className="flex items-center justify-center gap-4 pt-4">
          <Link to="/register">
            <Button size="lg" className="h-12 px-8 text-lg gap-2">
              Start Free Diagnosis <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
          <Link to="/login">
            <Button variant="outline" size="lg" className="h-12 px-8 text-lg">
              View Past Reports
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl pt-12 border-t border-gray-200 dark:border-gray-800">
        <div className="flex flex-col items-center space-y-4 p-6">
          <div className="p-4 bg-brand-100 dark:bg-brand-900/30 rounded-2xl text-brand-600 dark:text-brand-400">
            <BrainCircuit className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold">AI Analysis</h3>
          <p className="text-gray-500 dark:text-gray-400">Powered by GPT-4o, our engine acts as a senior consultant to analyze your specific pain points.</p>
        </div>
        <div className="flex flex-col items-center space-y-4 p-6">
          <div className="p-4 bg-brand-100 dark:bg-brand-900/30 rounded-2xl text-brand-600 dark:text-brand-400">
            <FileText className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold">Comprehensive Reports</h3>
          <p className="text-gray-500 dark:text-gray-400">Get a detailed PDF or DOCX report with prioritized solutions and a 90-day implementation roadmap.</p>
        </div>
        <div className="flex flex-col items-center space-y-4 p-6">
          <div className="p-4 bg-brand-100 dark:bg-brand-900/30 rounded-2xl text-brand-600 dark:text-brand-400">
            <BarChart3 className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold">Actionable Metrics</h3>
          <p className="text-gray-500 dark:text-gray-400">Track your Business Health Score and compare your challenges against industry benchmarks.</p>
        </div>
      </div>
    </div>
  );
}
