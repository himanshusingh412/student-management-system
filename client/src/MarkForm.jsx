import { useState } from 'react';
import { api } from './api.js';

export default function MarkForm({ studentId, onSaved }) {
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const values = Object.fromEntries(new FormData(form));
    setError('');
    try {
      await api('/marks', {
        method: 'POST',
        body: { ...values, student: studentId, score: Number(values.score), maxScore: Number(values.maxScore) },
      });
      form.reset();
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="panel">
      <h3>Add marks</h3>
      <form onSubmit={handleSubmit}>
        <div className="row">
          <label>Subject<input name="subject" maxLength="60" required /></label>
          <label>
            Exam
            <select name="exam"><option>PA1</option><option>PA2</option><option>End Term</option></select>
          </label>
          <label>Score<input name="score" type="number" min="0" step="0.5" required /></label>
          <label>Out of<input name="maxScore" type="number" min="1" max="1000" required /></label>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary fit">Add marks</button>
      </form>
    </section>
  );
}
