import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

const formatDate = (value) => new Date(value).toLocaleDateString('en-IN', { dateStyle: 'medium' });

export default function Notices({ role }) {
  const [notices, setNotices] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api('/notices').then(setNotices).catch((err) => setError(err.message));
  }, []);
  useEffect(load, [load]);

  async function handlePost(event) {
    event.preventDefault();
    const form = event.target;
    setError('');
    try {
      await api('/notices', { method: 'POST', body: Object.fromEntries(new FormData(form)) });
      form.reset();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await api(`/notices/${id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h2>Notices</h2>
      {role === 'admin' && (
        <form className="panel" onSubmit={handlePost}>
          <label>Title<input name="title" maxLength="120" required /></label>
          <label>Message<textarea name="body" rows="4" maxLength="2000" required /></label>
          <button className="primary fit">Post notice</button>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {notices?.length === 0 && <p>No notices yet.</p>}
      {notices?.map((notice) => (
        <article key={notice._id} className="notice-item">
          <h3>{notice.title}</h3>
          <p className="muted">{formatDate(notice.createdAt)}</p>
          <p className="text">{notice.body}</p>
          {role === 'admin' && (
            <button aria-label={`Delete notice ${notice.title}`} onClick={() => handleDelete(notice._id)}>Delete</button>
          )}
        </article>
      ))}
    </>
  );
}
