import { useEffect, useState } from 'react';
import { api } from './api.js';
import Record from './Record.jsx';

export default function MyRecord() {
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/me').then(setRecord).catch((err) => setError(err.message));
  }, []);

  return (
    <>
      {error && <p className="error" role="alert">{error}</p>}
      {record && <Record record={record} />}
    </>
  );
}
