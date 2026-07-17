import { useEffect, useState, useMemo } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import { useTaskStore } from '../stores/taskStore';
import { useListStore } from '../stores/listStore';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = { 'zh-CN': zhCN };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { locale: zhCN }),
  getDay,
  locales,
});

export default function CalendarPage() {
  const { tasks, fetchTasks } = useTaskStore();
  const { fetchLists } = useListStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTasks();
    fetchLists();
  }, []);

  // Filter tasks with due dates
  const events = useMemo(() => {
    return tasks
      .filter((t) => t.due_date != null)
      .map((task) => {
        const date = parse(task.due_date!, 'yyyy-MM-dd', new Date());
        const endDate = new Date(date);
        if (task.due_time) {
          const [h, m] = task.due_time.split(':');
          endDate.setHours(Number(h), Number(m));
        }
        return {
          id: task.id,
          title: task.title,
          start: date,
          end: endDate,
          allDay: !task.due_time,
          resource: task,
        };
      });
  }, [tasks]);

  const handleSelectEvent = (event: any) => {
    // Navigate to tasks page could filter by date
    navigate('/');
  };

  const handleSelectSlot = (slotInfo: any) => {
    // Could pre-fill date for new task creation
    navigate('/');
  };

  const eventStyleGetter = (event: any) => {
    const task = event.resource;
    const isCompleted = task?.completed === 1;
    return {
      style: {
        backgroundColor: isCompleted ? '#9CA3AF' : '#3B82F6',
        borderRadius: '4px',
        opacity: isCompleted ? 0.6 : 1,
        border: 'none',
        fontSize: '11px',
        padding: '1px 4px',
      },
    };
  };

  return (
    <div className="h-full p-4 bg-white">
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height: '100%' }}
        defaultView="month"
        views={['month', 'week', 'day']}
        popup
        selectable
        onSelectEvent={handleSelectEvent}
        onSelectSlot={handleSelectSlot}
        eventPropGetter={eventStyleGetter}
        messages={{
          today: '今天',
          previous: '上个月',
          next: '下个月',
          month: '月',
          week: '周',
          day: '日',
          agenda: '列表',
          date: '日期',
          time: '时间',
          event: '任务',
          noEventsInRange: '这段时间没有任务',
          showMore: (total: number) => `+${total} 更多`,
        }}
      />
    </div>
  );
}
