import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ArrowLeft, Calendar, Mail, Phone, Video } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Consultation() {
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      navigate('/dashboard');
    }, 3000);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-8">
      <div className="flex items-center justify-between">
        <Link to="/dashboard">
          <Button variant="ghost" className="gap-2"><ArrowLeft className="h-4 w-4" /> Back to Dashboard</Button>
        </Link>
      </div>

      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Let's Accelerate Your Growth</h1>
        <p className="text-lg text-gray-500 dark:text-gray-400">
          You've seen the diagnosis. Now let's implement the roadmap. Book a free 30-minute strategy session with our senior digital transformation consultants.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
        {/* Contact Options */}
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">How would you like to connect?</h2>
          
          <Card className="hover:border-brand-500 cursor-pointer transition-colors bg-white dark:bg-gray-900">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full">
                <Video className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold">Video Conference</h3>
                <p className="text-sm text-gray-500">Google Meet or Zoom</p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:border-brand-500 cursor-pointer transition-colors bg-white dark:bg-gray-900">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full">
                <Phone className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold">Phone Call</h3>
                <p className="text-sm text-gray-500">We'll call your preferred number</p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:border-brand-500 cursor-pointer transition-colors bg-white dark:bg-gray-900">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-full">
                <Mail className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold">Email Follow-up</h3>
                <p className="text-sm text-gray-500">Async communication</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Form */}
        <div>
          <Card className="shadow-lg border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle>Schedule your session</CardTitle>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="py-12 text-center space-y-4 animate-in fade-in zoom-in duration-500">
                  <div className="mx-auto w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                    <Calendar className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-green-600">Request Sent!</h3>
                  <p className="text-gray-500">A consultant will review your diagnosis and reach out within 24 hours.</p>
                  <p className="text-sm text-gray-400">Redirecting to dashboard...</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Preferred Date &amp; Time</label>
                    <Input type="datetime-local" required className="w-full" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Any specific topics you want to prioritize?</label>
                    <textarea 
                      className="w-full h-32 p-3 rounded-md border border-gray-300 focus:ring-brand-500 focus:border-brand-500 dark:bg-transparent dark:border-gray-700 outline-none"
                      placeholder="e.g. I really need help deciding which CRM to implement first..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>
                  <Button type="submit" className="w-full py-6 text-lg">
                    Confirm Consultation
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
