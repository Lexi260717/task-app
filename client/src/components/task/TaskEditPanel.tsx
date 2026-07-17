import { useState, useEffect } from 'react';
import { X, Calendar, Clock, Flag, List, Trash2 } from 'lucide-react';
import { format, addDays, parseISO } from 'date-fns';
import { useTaskStore } from '../../stores/taskStore';
import { useListStore } from '../../stores/listStore';
import { PRIORITY_MAP } from '../../types';
import type { Task } from '../../types';

interface TaskEditPanelProps {
  task: Task;
  onClose: () => void;
}

export default function TaskEditPanel({ task, onClose }: TaskEditPanelProps) {
  const { updateTask, deleteTask } = useTaskStore();
  const { lists } = useListStore();
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState(task.due_date || '');
  const [dueTime, setDueTime] = useState(task.due_time || '');
  const [listId, setListId] = useState<number | null>(task.list_id);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleSave = async () => {
    if (!title.trim()) return;
    await updateTask(task.id, {
      title: title.trim(),
      description: description.trim(),
      priority,
      due_date: dueDate || null,
      due_time: dueTime || null,
      list_id: listId,
    });
    onClose();
  };

  const quickDates = [
    { label: '今天', value: format(new Date(), 'yyyy-MM-dd') },
    { label: '明天', value: format(addDays(new Date(), 1), 'yyyy-MM-dd') },
    { label: '下周', value: format(addDays(new Date(), 7), 'yyyy-MM-dd') },
    { label: '清除', value: '' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleSave();
      }}
    >
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div className="relative w-80 bg-white shadow-xl h-full overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <h3 className="text-sm font-medium text-gray-700">编辑任务</h3>
          <button
            onClick={handleSave}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 space-y-5">
          {/* Title */}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleSave}
            placeholder="任务标题"
            className="w-full text-lg font-medium text-gray-800 border-none outline-none placeholder:text-gray-300"
          />

          {/* Description */}
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="添加备注..."
            rows={3}
            className="w-full text-sm text-gray-600 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 resize-none placeholder:text-gray-300"
          />

          {/* Due Date */}
          <div>
            <label className="flex items-center gap-2 text-xs text-gray-500 font-medium mb-2">
              <Calendar size={14} /> 截止日期
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {quickDates.map((qd) => (
                <button
                  key={qd.label}
                  onClick={() => setDueDate(qd.value)}
                  className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                    dueDate === qd.value
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {qd.label}
                </button>
              ))}
            </div>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
            {dueDate && (
              <div className="mt-2 flex items-center gap-2">
                <Clock size={14} className="text-gray-400" />
                <input
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-blue-500"
                />
                {dueTime && (
                  <button
                    onClick={() => setDueTime('')}
                    className="text-xs text-gray-400 hover:text-gray-600"
                  >
                    清除
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Priority */}
          <div>
            <label className="flex items-center gap-2 text-xs text-gray-500 font-medium mb-2">
              <Flag size={14} /> 优先级
            </label>
            <div className="flex gap-1.5">
              {[0, 1, 2, 3].map((p) => (
                <button
                  key={p}
                  onClick={() => setPriority(p)}
                  className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                    priority === p
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {PRIORITY_MAP[p]?.label}
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          <div>
            <label className="flex items-center gap-2 text-xs text-gray-500 font-medium mb-2">
              <List size={14} /> 所属清单
            </label>
            <select
              value={listId ?? ''}
              onChange={(e) => setListId(e.target.value ? Number(e.target.value) : null)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">收集箱</option>
              {lists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          {/* Delete */}
          <div className="pt-3 border-t border-gray-100">
            <button
              onClick={() => {
                if (confirm('确定删除这个任务？')) {
                  deleteTask(task.id);
                  onClose();
                }
              }}
              className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 transition-colors"
            >
              <Trash2 size={14} />
              删除任务
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
