import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import {
  Database,
  Download,
  RefreshCw,
  Table2,
  Eye,
  EyeOff,
} from 'lucide-react';

const TABLE_LABELS: Record<string, string> = {
  tasks: '任务表',
  lists: '清单表',
};

const FIELD_LABELS: Record<string, string> = {
  id: 'ID',
  title: '标题',
  description: '备注',
  completed: '完成',
  priority: '优先级',
  due_date: '截止日期',
  due_time: '截止时间',
  list_id: '清单ID',
  parent_id: '父任务ID',
  sort_order: '排序',
  created_at: '创建时间',
  updated_at: '更新时间',
  name: '名称',
  color: '颜色',
  task_count: '任务数量',
};

const PRIORITY_LABELS: Record<number, string> = {
  0: '无',
  1: '低',
  2: '中',
  3: '高',
};

function formatValue(key: string, value: any): string {
  if (value === null) return '—';
  if (key === 'completed') return value === 1 ? '✅ 已完成' : '○ 未完成';
  if (key === 'priority') return PRIORITY_LABELS[value] ?? value;
  if (key === 'color' && typeof value === 'string') return value;
  return String(value);
}

export default function DataPage() {
  const [tables, setTables] = useState<string[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [rows, setRows] = useState<any[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSchema, setShowSchema] = useState(false);

  const fetchTables = useCallback(async () => {
    try {
      const res = await axios.get('/api/data/tables');
      setTables(res.data);
      if (res.data.length > 0 && !selectedTable) {
        setSelectedTable(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch tables:', err);
    }
  }, [selectedTable]);

  const fetchData = useCallback(async (table: string) => {
    if (!table) return;
    setLoading(true);
    try {
      const [dataRes, schemaRes] = await Promise.all([
        axios.get(`/api/data/${table}`),
        axios.get(`/api/data/${table}/schema`),
      ]);
      setRows(dataRes.data);
      setColumns(schemaRes.data.map((c: any) => c.name));
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTables();
  }, [fetchTables]);

  useEffect(() => {
    if (selectedTable) {
      fetchData(selectedTable);
    }
  }, [selectedTable, fetchData]);

  const handleExportExcel = () => {
    if (rows.length === 0) return;

    // Build export data with Chinese headers
    const exportData = rows.map((row) => {
      const obj: Record<string, any> = {};
      columns.forEach((col) => {
        const label = FIELD_LABELS[col] || col;
        obj[label] = formatValue(col, row[col]);
      });
      return obj;
    });

    const ws = XLSX.utils.json_to_sheet(exportData);

    // Auto column width
    const maxWidths: Record<string, number> = {};
    exportData.forEach((row) => {
      Object.keys(row).forEach((key) => {
        const len = String(row[key] ?? '').length;
        const headerLen = key.length * 2; // Chinese chars
        maxWidths[key] = Math.max(maxWidths[key] || headerLen, len);
      });
    });
    ws['!cols'] = Object.values(maxWidths).map((w) => ({ wch: Math.min(w + 2, 40) }));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, selectedTable);
    XLSX.writeFile(wb, `${TABLE_LABELS[selectedTable] || selectedTable}_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const handleRefresh = () => {
    if (selectedTable) fetchData(selectedTable);
  };

  return (
    <div className="h-full flex flex-col p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
            <Database size={22} className="text-indigo-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">数据管理</h2>
            <p className="text-xs text-gray-400">查看数据库表数据，支持 Excel 导出</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            刷新
          </button>
          <button
            onClick={handleExportExcel}
            disabled={rows.length === 0}
            className="flex items-center gap-1.5 px-4 py-2 text-sm text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Download size={14} />
            导出 Excel
          </button>
        </div>
      </div>

      {/* Table selector tabs */}
      <div className="flex gap-1 mb-4">
        {tables.map((table) => (
          <button
            key={table}
            onClick={() => setSelectedTable(table)}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm rounded-lg transition-colors ${
              selectedTable === table
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Table2 size={14} />
            {TABLE_LABELS[table] || table}
          </button>
        ))}

        {/* Schema toggle */}
        <button
          onClick={() => setShowSchema(!showSchema)}
          className={`ml-auto flex items-center gap-1 px-3 py-2 text-xs rounded-lg transition-colors ${
            showSchema
              ? 'bg-gray-800 text-white'
              : 'bg-white text-gray-500 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          {showSchema ? <EyeOff size={12} /> : <Eye size={12} />}
          {showSchema ? '隐藏表结构' : '表结构'}
        </button>
      </div>

      {/* Schema info */}
      {showSchema && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-xs text-gray-500 mb-2">
                表：<span className="font-mono text-gray-700">{selectedTable}</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {columns.map((col) => (
              <span
                key={col}
                className="px-2 py-0.5 text-xs bg-white border border-gray-300 rounded font-mono text-gray-700"
              >
                {FIELD_LABELS[col] || col}
                <span className="text-gray-400 ml-1">({col})</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Data table */}
      <div className="flex-1 overflow-auto bg-white rounded-xl border border-gray-200 shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
            <RefreshCw size={20} className="animate-spin mr-2" />
            加载中...
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-gray-400">
            <Database size={32} className="mb-2 opacity-30" />
            <p className="text-sm">暂无数据</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 sticky top-0">
                {columns.map((col) => (
                  <th
                    key={col}
                    className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                  >
                    {FIELD_LABELS[col] || col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((row, idx) => (
                <tr
                  key={row.id || idx}
                  className="hover:bg-indigo-50/50 transition-colors"
                >
                  {columns.map((col) => (
                    <td
                      key={col}
                      className="px-4 py-2.5 text-gray-700 whitespace-nowrap max-w-[300px] truncate"
                    >
                      {formatValue(col, row[col])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer stats */}
      <div className="mt-3 flex items-center gap-4 text-xs text-gray-400">
        <span>
          表：{TABLE_LABELS[selectedTable] || selectedTable}
        </span>
        <span>
          共 {rows.length} 条记录
        </span>
      </div>
    </div>
  );
}
