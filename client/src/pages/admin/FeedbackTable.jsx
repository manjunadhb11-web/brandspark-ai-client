import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Star } from 'lucide-react';

export default function FeedbackTable() {
  const [feedback, setFeedback] = useState([]);

  useEffect(() => {
    api.get('/admin/feedback').then(res => setFeedback(res.data));
  }, []);

  return (
    <Card>
      <CardHeader><CardTitle>Feedback &amp; Ratings</CardTitle></CardHeader>
      <CardContent>
        <div className="space-y-4">
          {feedback.map((f) => (
            <div key={f.id} className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex justify-between items-start">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => <Star key={i} className={`h-4 w-4 ${i < f.rating ? 'fill-current' : 'text-gray-300'}`} />)}
                  </div>
                  <span className="font-bold">{f.diagnosis.companyName}</span>
                  <span className="text-gray-500 text-sm">({f.diagnosis.user.email})</span>
                </div>
                <p className="text-gray-700 dark:text-gray-300">{f.comment || 'No comment provided'}</p>
                <div className="text-xs text-gray-500">{new Date(f.createdAt).toLocaleString()}</div>
              </div>
              <Button variant="ghost" size="sm" className="text-red-600">Delete</Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
