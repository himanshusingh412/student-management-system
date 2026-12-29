import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

const formatDate = (value) => new Date(value).toLocaleDateString('en-IN', { dateStyle: 'medium' });

export default function Notices() {
  const [notices, setNotices] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api('/notices').then(setNotices).catch((err) => setError(err.message));
  }, []);
  useEffect(load, [load]);

  return (
    <>
      <h2>Notices</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {notices?.length === 0 && <p>No notices yet.</p>}
      {notices?.map((notice) => (
        <article key={notice._id} className="notice-item">
          <h3>{notice.title}</h3>
          <p className="muted">{formatDate(notice.createdAt)}</p>
          <p className="text">{notice.body}</p>
        </article>
      ))}
    </>
  );
}
