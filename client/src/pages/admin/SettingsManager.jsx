import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export default function SettingsManager() {
  const [settings, setSettings] = useState({
    GEMINI_API_KEY: '',
    OPENAI_API_KEY: '',
    MODEL_SELECTION: 'gemini-2.5-flash',
  });

  useEffect(() => {
    api.get('/admin/settings').then(res => setSettings(prev => ({ ...prev, ...res.data })));
  }, []);

  const handleSave = async () => {
    try {
      await api.post('/admin/settings', settings);
      alert('Settings saved successfully!');
    } catch (e) {
      alert('Failed to save settings');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-3xl font-bold">System Settings</h1>
      
      <Card>
        <CardHeader><CardTitle>API Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Google Gemini API Key</label>
            <Input 
              type="password" 
              placeholder="AIzaSy..." 
              value={settings.GEMINI_API_KEY} 
              onChange={e => setSettings({...settings, GEMINI_API_KEY: e.target.value})} 
            />
            <p className="text-xs text-gray-500">Overrides the .env file. Leave blank to use .env.</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">OpenAI API Key</label>
            <Input 
              type="password" 
              placeholder="sk-..." 
              value={settings.OPENAI_API_KEY} 
              onChange={e => setSettings({...settings, OPENAI_API_KEY: e.target.value})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Active AI Model</label>
            <select 
              className="w-full p-2 border border-gray-300 rounded-md dark:border-gray-800 dark:bg-gray-900"
              value={settings.MODEL_SELECTION}
              onChange={e => setSettings({...settings, MODEL_SELECTION: e.target.value})}
            >
              <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
              <option value="gpt-4o">GPT-4o</option>
              <option value="gpt-4o-mini">GPT-4o Mini</option>
            </select>
          </div>
          <div className="pt-4">
            <Button onClick={handleSave}>Save Settings</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
