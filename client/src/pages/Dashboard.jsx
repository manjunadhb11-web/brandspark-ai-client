import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Plus, FileText, Calendar, Trash2 } from 'lucide-react';
import api from '../services/api';

export default function Dashboard() {
  const [diagnoses, setDiagnoses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchHistory();
  }, [navigate]);

  const fetchHistory = async () => {
    try {
      const response = await api.get('/diagnosis/history');
      setDiagnoses(response.data);
    } catch (error) {
      console.error('Error fetching history', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this report?')) return;
    try {
      await api.delete(`/diagnosis/${id}`);
      setDiagnoses(diagnoses.filter((d) => d.id !== id));
    } catch (error) {
      console.error('Error deleting report', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome, {user.name}</h1>
          <p className="text-gray-500">Here is an overview of your business diagnoses.</p>
        </div>
        <Link to="/diagnosis/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> New Diagnosis
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : diagnoses.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent className="flex flex-col items-center space-y-4">
            <div className="p-4 bg-gray-100 rounded-full dark:bg-gray-800">
              <FileText className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-medium">No diagnoses yet</h3>
            <p className="text-gray-500">Start your first business diagnosis to get AI-powered insights.</p>
            <Link to="/diagnosis/new">
              <Button>Start Diagnosis</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {diagnoses.map((diagnosis) => (
            <Card key={diagnosis.id} className="flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg line-clamp-1">{diagnosis.companyName}</CardTitle>
                  <span className="text-xs bg-brand-100 text-brand-700 px-2 py-1 rounded-full dark:bg-brand-900/30 dark:text-brand-400">
                    {diagnosis.industry}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between">
                <div className="flex items-center text-sm text-gray-500 mb-4">
                  <Calendar className="h-4 w-4 mr-2" />
                  {new Date(diagnosis.createdAt).toLocaleDateString()}
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-gray-800">
                  <Link to={`/diagnosis/${diagnosis.id}`}>
                    <Button variant="outline" size="sm">View Report</Button>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(diagnosis.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
