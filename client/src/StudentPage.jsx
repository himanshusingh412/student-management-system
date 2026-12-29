import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import MarkForm from './MarkForm.jsx';
import Record from './Record.jsx';

export default function StudentPage({ id }) {
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api(`/students/${id}/record`).then(setRecord).catch((err) => setError(err.message));
  }, [id]);
  useEffect(load, [load]);

  return (
    <>
      <p><a href="#/students">Back to students</a></p>
      {error && <p className="error" role="alert">{error}</p>}
      {record && (
        <>
          <Record record={record} />
          <MarkForm studentId={id} onSaved={load} />
        </>
      )}
    </>
  );
}
