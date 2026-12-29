import { useEffect, useState } from 'react';
import { clearToken, getToken, setToken } from './api.js';
import Attendance from './Attendance.jsx';
import Layout from './Layout.jsx';
import Login from './Login.jsx';
import StudentPage from './StudentPage.jsx';
import Students from './Students.jsx';
import { useHash } from './useHash.js';

const ADMIN_LINKS = [['students', 'Students'], ['attendance', 'Attendance']];

export default function App() {
  const path = useHash() || 'students';
  const [loggedIn, setLoggedIn] = useState(Boolean(getToken()));

  function handleLogin(token) {
    setToken(token);
    setLoggedIn(true);
  }

  function handleLogout() {
    clearToken();
    setLoggedIn(false);
  }

  useEffect(() => {
    window.addEventListener('session-expired', handleLogout);
    return () => window.removeEventListener('session-expired', handleLogout);
  }, []);

  if (!loggedIn) return <Login onLogin={handleLogin} />;

  const [page, id] = path.split('/');
  let content = <Students />;
  if (page === 'attendance') content = <Attendance />;
  if (page === 'students' && id) content = <StudentPage key={id} id={id} />;

  return (
    <Layout links={ADMIN_LINKS} path={path} onLogout={handleLogout}>
      {content}
    </Layout>
  );
}
