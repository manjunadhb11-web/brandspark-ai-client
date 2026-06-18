import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export default function TemplatesManager() {
  const [templates, setTemplates] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({ name: '', industry: '', description: '' });

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = () => {
    api.get('/admin/templates').then(res => setTemplates(res.data));
  };

  const handleCreate = async () => {
    if (!formData.name || !formData.industry) return alert('Name and Industry are required');
    try {
      await api.post('/admin/templates', formData);
      setFormData({ name: '', industry: '', description: '' });
      setIsCreating(false);
      fetchTemplates();
    } catch (error) {
      console.error(error);
      alert('Failed to create template');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this template?')) return;
    try {
      await api.delete(`/admin/templates/${id}`);
      fetchTemplates();
    } catch (error) {
      console.error(error);
      alert('Failed to delete template');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Industry Templates</h1>
        <Button onClick={() => setIsCreating(!isCreating)}>
          {isCreating ? 'Cancel' : '+ New Template'}
        </Button>
      </div>

      {isCreating && (
        <Card className="border-brand-500 shadow-md max-w-2xl">
          <CardHeader><CardTitle>Create New Template</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Template Name</label>
                <Input placeholder="e.g. Standard Retail" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Industry</label>
                <Input placeholder="e.g. Retail" value={formData.industry} onChange={e => setFormData({...formData, industry: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description / Rules</label>
              <textarea
                className="w-full h-24 p-2 border border-gray-300 rounded-md dark:border-gray-800 dark:bg-gray-900 focus:ring-2 focus:ring-brand-500 text-sm"
                placeholder="Specific rules for this template..."
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button onClick={handleCreate}>Save Template</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                <tr>
                  <th className="p-4 font-medium">Name</th>
                  <th className="p-4 font-medium">Industry</th>
                  <th className="p-4 font-medium w-1/3">Description</th>
                  <th className="p-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {templates.length === 0 && (
                  <tr><td colSpan={4} className="p-8 text-center text-gray-500">No templates found. Create one to get started.</td></tr>
                )}
                {templates.map((t) => (
                  <tr key={t.id}>
                    <td className="p-4 font-bold">{t.name}</td>
                    <td className="p-4"><span className="px-2 py-1 rounded bg-gray-100 text-gray-800 text-xs font-bold dark:bg-gray-800 dark:text-gray-200">{t.industry}</span></td>
                    <td className="p-4 text-gray-500 text-xs truncate max-w-xs">{t.description}</td>
                    <td className="p-4 text-right">
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(t.id)}>Delete</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
