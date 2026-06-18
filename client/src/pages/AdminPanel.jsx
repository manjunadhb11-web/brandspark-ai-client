import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.role !== 'ADMIN') {
      navigate('/dashboard');
      return;
    }
    
    api.get('/admin/analytics')
      .then(res => setStats(res.data))
      .catch(err => console.error(err));
  }, [navigate]);

  if (!stats) return <div className="p-8 text-center">Loading analytics...</div>;

  const chartData = stats.topIndustries.map((i) => ({
    name: i.industry,
    count: i._count.industry,
  }));

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-gray-500">Total Users</CardTitle></CardHeader>
          <CardContent><div className="text-4xl font-bold">{stats.totalUsers}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-gray-500">Total Diagnoses Generated</CardTitle></CardHeader>
          <CardContent><div className="text-4xl font-bold">{stats.totalDiagnoses}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-gray-500">Average Rating</CardTitle></CardHeader>
          <CardContent><div className="text-4xl font-bold">{stats.averageRating.toFixed(1)} / 5</div></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Top Industries</CardTitle></CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
              <Bar dataKey="count" fill="#14b8a6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
