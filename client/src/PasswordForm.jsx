import { useState } from 'react';

// onSubmit receives the form values and should throw when saving fails
export default function PasswordForm({ title, askCurrent = false, onSubmit }) {
  const [message, setMessage] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.target;
    setMessage(null);
    try {
      await onSubmit(Object.fromEntries(new FormData(form)));
      form.reset();
      setMessage({ text: 'Password saved' });
    } catch (err) {
      setMessage({ text: err.message, isError: true });
    }
  }

  return (
    <section className="panel">
      <h3>{title}</h3>
      <form onSubmit={handleSubmit}>
        <div className="row">
          {askCurrent && (
            <label>
              Current password
              <input name="currentPassword" type="password" autoComplete="current-password" required />
            </label>
          )}
          <label>
            New password (at least 8 characters)
            <input name="newPassword" type="password" autoComplete="new-password" minLength="8" maxLength="128" required />
          </label>
        </div>
        {message && <p className={message.isError ? 'error' : 'notice'} role="status">{message.text}</p>}
        <button className="fit">Save password</button>
      </form>
    </section>
  );
}
