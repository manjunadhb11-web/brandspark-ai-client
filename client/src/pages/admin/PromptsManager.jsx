import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export default function PromptsManager() {
  const [prompts, setPrompts] = useState([]);
  const [newPrompt, setNewPrompt] = useState('');

  useEffect(() => {
    fetchPrompts();
  }, []);

  const fetchPrompts = () => {
    api.get('/admin/prompts').then(res => setPrompts(res.data));
  };

  const handleCreate = async () => {
    if (!newPrompt.trim()) return;
    try {
      await api.post('/admin/prompts', { content: newPrompt, isLive: true });
      setNewPrompt('');
      fetchPrompts();
      alert('New prompt version created and set to LIVE!');
    } catch (error) {
      console.error(error);
      alert('Failed to create prompt.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">AI Prompt Management</h1>
      </div>

      <Card className="border-brand-500 shadow-md">
        <CardHeader><CardTitle>Update System Prompt</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <textarea
            className="w-full h-48 p-4 border border-gray-300 rounded-md dark:border-gray-800 dark:bg-gray-900 focus:ring-2 focus:ring-brand-500 font-mono text-sm"
            placeholder="Enter the master system prompt here. This will instruct the AI on how to diagnose the business."
            value={newPrompt}
            onChange={(e) => setNewPrompt(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button onClick={handleCreate}>Save &amp; Set Live</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                <tr>
                  <th className="p-4 font-medium">Version</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium w-1/2">Content Preview</th>
                  <th className="p-4 font-medium">Created At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {prompts.length === 0 && (
                  <tr><td colSpan={4} className="p-8 text-center text-gray-500">No prompt versions found. The AI is using the hardcoded default prompt.</td></tr>
                )}
                {prompts.map((p) => (
                  <tr key={p.id}>
                    <td className="p-4 font-bold">v{p.id}</td>
                    <td className="p-4">{p.isLive ? <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded">LIVE</span> : <span className="text-gray-500">Archived</span>}</td>
                    <td className="p-4 text-gray-500 font-mono text-xs truncate max-w-xs">{p.content.substring(0, 80)}...</td>
                    <td className="p-4">{new Date(p.createdAt).toLocaleString()}</td>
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
