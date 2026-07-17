import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import TasksPage from './pages/TasksPage';
import CalendarPage from './pages/CalendarPage';
import DataPage from './pages/DataPage';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<TasksPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/data" element={<DataPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
