import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

export default function SecurityLogs() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    api.get('/admin/logs').then(res => setLogs(res.data));
  }, []);

  return (
    <Card>
      <CardHeader><CardTitle>Audit &amp; Security Logs</CardTitle></CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
              <tr>
                <th className="p-4 font-medium">Timestamp</th>
                <th className="p-4 font-medium">Action</th>
                <th className="p-4 font-medium">User ID</th>
                <th className="p-4 font-medium">IP Address</th>
                <th className="p-4 font-medium w-1/3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="p-4 whitespace-nowrap text-gray-500">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="p-4 font-mono text-xs font-bold text-brand-600">{log.action}</td>
                  <td className="p-4 text-gray-500 text-xs">{log.userId || 'System'}</td>
                  <td className="p-4 text-gray-500 font-mono text-xs">{log.ipAddress || 'Unknown'}</td>
                  <td className="p-4">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
