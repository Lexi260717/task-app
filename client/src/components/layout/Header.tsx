import { NavLink } from 'react-router-dom';
import { ListTodo, CalendarDays, Database } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
          <ListTodo size={18} className="text-white" />
        </div>
        <h1 className="text-xl font-bold text-gray-800">简易清单</h1>
      </div>

      <nav className="flex gap-1">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-50 text-blue-600'
                : 'text-gray-600 hover:bg-gray-100'
            }`
          }
        >
          <ListTodo size={16} />
          任务
        </NavLink>
        <NavLink
          to="/calendar"
          className={({ isActive }) =>
            `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-50 text-blue-600'
                : 'text-gray-600 hover:bg-gray-100'
            }`
          }
        >
          <CalendarDays size={16} />
          日历
        </NavLink>
        <NavLink
          to="/data"
          className={({ isActive }) =>
            `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-50 text-blue-600'
                : 'text-gray-600 hover:bg-gray-100'
            }`
          }
        >
          <Database size={16} />
          数据
        </NavLink>
      </nav>
    </header>
  );
}
