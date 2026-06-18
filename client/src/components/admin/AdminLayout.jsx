import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, Users, FileText, Star, BarChart3, 
  TerminalSquare, LayoutTemplate, Settings, ShieldAlert, LogOut 
} from 'lucide-react';

const MENU_ITEMS = [
  { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { name: 'Diagnoses', path: '/admin/diagnoses', icon: FileText },
  { name: 'Users', path: '/admin/users', icon: Users },
  { name: 'Feedback & Ratings', path: '/admin/feedback', icon: Star },
  { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  { name: 'AI Prompts', path: '/admin/prompts', icon: TerminalSquare },
  { name: 'Templates', path: '/admin/templates', icon: LayoutTemplate },
  { name: 'System Settings', path: '/admin/settings', icon: Settings },
  { name: 'Security Logs', path: '/admin/security', icon: ShieldAlert },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col hidden md:flex shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-800 shrink-0">
          <Link to="/" className="text-xl font-bold tracking-tight text-brand-600 dark:text-brand-400">
            brandsparkx <span className="text-gray-400 font-normal text-sm ml-1">Admin</span>
          </Link>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-sm font-medium ${
                  isActive 
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400' 
                    : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-brand-600 dark:text-brand-400' : 'text-gray-400 dark:text-gray-500'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800 shrink-0">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-md transition-colors text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar (Mobile mainly) */}
        <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 md:hidden shrink-0">
          <Link to="/" className="text-lg font-bold text-brand-600">brandsparkx</Link>
          <button onClick={handleLogout} className="text-sm font-medium text-gray-500">Logout</button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
