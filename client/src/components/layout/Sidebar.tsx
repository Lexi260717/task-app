import { useState } from 'react';
import { Plus, Hash, Trash2, GripVertical } from 'lucide-react';
import { useListStore } from '../../stores/listStore';

export default function Sidebar() {
  const { lists, selectedListId, setSelectedListId, createList, deleteList } =
    useListStore();
  const [newListName, setNewListName] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = async () => {
    if (!newListName.trim()) return;
    await createList(newListName.trim());
    setNewListName('');
    setIsAdding(false);
  };

  return (
    <aside className="w-56 bg-white border-r border-gray-200 flex flex-col h-full">
      <div className="p-3 space-y-0.5">
        {/* All tasks */}
        <button
          onClick={() => setSelectedListId('all')}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
            selectedListId === 'all'
              ? 'bg-blue-50 text-blue-600 font-medium'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          <Hash size={16} />
          全部任务
        </button>

        {/* Inbox */}
        <button
          onClick={() => setSelectedListId('inbox')}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
            selectedListId === 'inbox'
              ? 'bg-blue-50 text-blue-600 font-medium'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          <Hash size={16} />
          收集箱
        </button>

        <hr className="my-2" />

        {/* User lists */}
        {lists
          .filter((l) => l.name !== '收集箱')
          .map((list) => (
            <button
              key={list.id}
              onClick={() => setSelectedListId(list.id)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors group ${
                selectedListId === list.id
                  ? 'bg-blue-50 text-blue-600 font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: list.color }}
              />
              <span className="flex-1 truncate text-left">{list.name}</span>
              {list.task_count !== undefined && list.task_count > 0 && (
                <span className="text-xs text-gray-400">{list.task_count}</span>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`确定删除清单「${list.name}」？`)) {
                    deleteList(list.id);
                  }
                }}
                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-0.5"
              >
                <Trash2 size={12} />
              </button>
            </button>
          ))}
      </div>

      {/* Add list */}
      <div className="mt-auto p-3 border-t border-gray-100">
        {isAdding ? (
          <div className="flex flex-col gap-2">
            <input
              type="text"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAdd();
                if (e.key === 'Escape') {
                  setIsAdding(false);
                  setNewListName('');
                }
              }}
              placeholder="清单名称"
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
            />
            <div className="flex gap-1">
              <button
                onClick={handleAdd}
                className="flex-1 px-2 py-1 bg-blue-500 text-white text-xs rounded-md hover:bg-blue-600 transition-colors"
              >
                确定
              </button>
              <button
                onClick={() => {
                  setIsAdding(false);
                  setNewListName('');
                }}
                className="px-2 py-1 text-gray-500 text-xs rounded-md hover:bg-gray-100 transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Plus size={16} />
            新建清单
          </button>
        )}
      </div>
    </aside>
  );
}
