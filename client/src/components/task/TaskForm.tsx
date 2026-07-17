import { useState } from 'react';
import { Plus, Calendar, Flag } from 'lucide-react';
import { useTaskStore } from '../../stores/taskStore';
import { useListStore } from '../../stores/listStore';
import { format, addDays } from 'date-fns';

export default function TaskForm() {
  const { createTask, fetchTasks } = useTaskStore();
  const { selectedListId } = useListStore();
  const [title, setTitle] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState(0);

  const handleSubmit = async () => {
    if (!title.trim()) return;
    const listId =
      selectedListId === 'all' || selectedListId === 'inbox'
        ? null
        : selectedListId;

    await createTask({
      title: title.trim(),
      due_date: dueDate || null,
      priority,
      list_id: listId,
    });

    setTitle('');
    setDueDate('');
    setPriority(0);
    setIsExpanded(false);
  };

  const quickDates = [
    { label: '今天', value: format(new Date(), 'yyyy-MM-dd') },
    { label: '明天', value: format(addDays(new Date(), 1), 'yyyy-MM-dd') },
    { label: '下周', value: format(addDays(new Date(), 7), 'yyyy-MM-dd') },
  ];

  return (
    <div className="px-4 py-3 border-b border-gray-100">
      <div className="flex items-center gap-2">
        <Plus size={18} className="text-gray-400 flex-shrink-0" />
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setIsExpanded(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSubmit();
            if (e.key === 'Escape') {
              setIsExpanded(false);
              setTitle('');
            }
          }}
          placeholder="添加任务，按回车创建"
          className="flex-1 text-sm bg-transparent outline-none placeholder:text-gray-300 text-gray-700"
        />
      </div>

      {isExpanded && (
        <div className="mt-2 flex items-center gap-1.5 flex-wrap">
          {/* Quick date buttons */}
          {quickDates.map((qd) => (
            <button
              key={qd.label}
              onClick={() => setDueDate(dueDate === qd.value ? '' : qd.value)}
              className={`flex items-center gap-1 px-2 py-1 text-xs rounded-md transition-colors ${
                dueDate === qd.value
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              <Calendar size={10} />
              {qd.label}
            </button>
          ))}

          {/* Priority quick set */}
          {[1, 2, 3].map((p) => (
            <button
              key={p}
              onClick={() => setPriority(priority === p ? 0 : p)}
              className={`flex items-center gap-1 px-2 py-1 text-xs rounded-md transition-colors ${
                priority === p
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              <Flag size={10} />
              {p === 3 ? '高' : p === 2 ? '中' : '低'}
            </button>
          ))}

          {/* Add button */}
          <button
            onClick={handleSubmit}
            disabled={!title.trim()}
            className="ml-auto px-3 py-1 bg-blue-500 text-white text-xs rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            添加
          </button>
        </div>
      )}
    </div>
  );
}
