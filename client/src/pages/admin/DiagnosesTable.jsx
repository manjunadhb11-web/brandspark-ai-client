import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export default function DiagnosesTable() {
  const [diagnoses, setDiagnoses] = useState([]);

  useEffect(() => {
    api.get('/admin/diagnoses').then(res => setDiagnoses(res.data));
  }, []);

  return (
    <Card>
      <CardHeader><CardTitle>Diagnosis Management</CardTitle></CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
              <tr>
                <th className="p-4 font-medium">Company</th>
                <th className="p-4 font-medium">Industry</th>
                <th className="p-4 font-medium">User Email</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Rating</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {diagnoses.map((d) => (
                <tr key={d.id}>
                  <td className="p-4 font-medium text-brand-600">{d.companyName}</td>
                  <td className="p-4">{d.industry}</td>
                  <td className="p-4">{d.user.email}</td>
                  <td className="p-4"><span className="px-2 py-1 rounded bg-blue-50 text-blue-700 text-xs font-bold dark:bg-blue-900/30 dark:text-blue-400">{d.status}</span></td>
                  <td className="p-4">{d.feedback ? `${d.feedback.rating}/5` : '-'}</td>
                  <td className="p-4">{new Date(d.createdAt).toLocaleDateString()}</td>
                  <td className="p-4 text-right">
                    <Button variant="ghost" size="sm" onClick={() => window.open(`/diagnosis/${d.id}`, '_blank')}>View</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
