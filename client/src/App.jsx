import { useEffect, useState } from 'react';
import { clearSession, getSession, saveSession } from './api.js';
import Attendance from './Attendance.jsx';
import Layout from './Layout.jsx';
import Login from './Login.jsx';
import MyRecord from './MyRecord.jsx';
import Notices from './Notices.jsx';
import StudentPage from './StudentPage.jsx';
import Students from './Students.jsx';
import { useHash } from './useHash.js';

const LINKS = {
  admin: [['students', 'Students'], ['attendance', 'Attendance'], ['notices', 'Notices']],
  student: [['record', 'My record'], ['notices', 'Notices']],
};

function getPage(role, page, id) {
  if (page === 'notices') return <Notices role={role} />;
  if (role === 'student') return <MyRecord />;
  if (page === 'attendance') return <Attendance />;
  if (page === 'students' && id) return <StudentPage key={id} id={id} />;
  return <Students />;
}

export default function App() {
  const [session, setSession] = useState(getSession);
  const hash = useHash();

  function handleLogin(newSession) {
    saveSession(newSession);
    setSession(newSession);
  }

  function handleLogout() {
    clearSession();
    setSession(null);
    window.location.hash = '';
  }

  useEffect(() => {
    window.addEventListener('session-expired', handleLogout);
    return () => window.removeEventListener('session-expired', handleLogout);
  }, []);

  if (!session) return <Login onLogin={handleLogin} />;

  const links = LINKS[session.role];
  const path = hash || links[0][0];
  const [page, id] = path.split('/');
  return (
    <Layout links={links} path={path} onLogout={handleLogout}>
      {getPage(session.role, page, id)}
    </Layout>
  );
}
