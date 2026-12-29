import { useCallback, useEffect, useState } from 'react';
import { api, download } from './api.js';
import StudentForm, { BRANCHES } from './StudentForm.jsx';

export default function Students() {
  const [search, setSearch] = useState('');
  const [branch, setBranch] = useState('');
  const [semester, setSemester] = useState('');
  const [sort, setSort] = useState('rollNo');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [stats, setStats] = useState([]);
  const [editing, setEditing] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async (isCurrent = () => true) => {
    try {
      const query = new URLSearchParams({ search, branch, semester, sort, page });
      const [list, branchStats] = await Promise.all([
        api(`/students?${query}`),
        api('/students/stats'),
      ]);
      if (!isCurrent()) return;
      setResult(list);
      setStats(branchStats);
      setError('');
      // Deleting the last row of a page leaves it empty, so step back
      if (page > list.pages) setPage(list.pages);
    } catch (err) {
      if (isCurrent()) setError(err.message);
    }
  }, [search, branch, semester, sort, page]);

  // Wait for a pause in typing, and ignore replies to older searches
  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => load(() => current), 250);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [load]);

  function handleSaved(message) {
    setEditing(null);
    setNotice(message);
    load();
  }

  async function handleDelete(student) {
    try {
      await api(`/students/${student._id}`, { method: 'DELETE' });
      setDeletingId(null);
      setNotice(`${student.name} was deleted`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleExport() {
    try {
      await download(`/students/export?${new URLSearchParams({ search, branch, semester })}`, 'students.csv');
    } catch (err) {
      setError(err.message);
    }
  }

  const filtering = search.trim() || branch || semester;

  return (
    <>
        {stats.length > 0 && (
          <section aria-labelledby="stats-title">
            <h2 id="stats-title">Students by branch</h2>
            <dl className="stats">
              {stats.map((item) => (
                <div key={item.branch}>
                  <dt>{item.branch}</dt>
                  <dd>{item.count}</dd>
                  <dd className="muted">
                    {item.averageCgpa === null ? 'No CGPA yet' : `Average CGPA ${item.averageCgpa}`}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <div className="toolbar">
          <label>
            Search
            <input
              type="search"
              placeholder="Name, roll number or email"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </label>
          <label>
            Branch
            <select value={branch} onChange={(e) => { setBranch(e.target.value); setPage(1); }}>
              <option value="">All</option>
              {BRANCHES.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label>
            Semester
            <select value={semester} onChange={(e) => { setSemester(e.target.value); setPage(1); }}>
              <option value="">All</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((number) => <option key={number}>{number}</option>)}
            </select>
          </label>
          <label>
            Sort by
            <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
              <option value="rollNo">Roll number</option>
              <option value="name">Name</option>
              <option value="cgpa">Highest CGPA</option>
            </select>
          </label>
          <button disabled={!result?.total} onClick={handleExport}>Export CSV</button>
          <button className="primary" onClick={() => setEditing({})}>Add student</button>
        </div>

        <p className="notice" role="status">{notice}</p>
        {error && <p className="error" role="alert">{error}</p>}
        {!result && !error && <p>Loading students...</p>}
        {result?.total === 0 && (
          <p>{filtering ? 'No students match your search.' : 'No students yet. Add the first one.'}</p>
        )}

        {result?.total > 0 && (
          <>
            <div className="table-wrap" tabIndex="0" role="region" aria-label="Students table">
              <table>
                <thead>
                  <tr>
                    <th>Roll no.</th><th>Name</th><th>Email</th><th>Branch</th>
                    <th className="number">Semester</th><th className="number">CGPA</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {result.students.map((student) => (
                    <tr key={student._id}>
                      <td>{student.rollNo}</td>
                      <td><a href={`#/students/${student._id}`}>{student.name}</a></td>
                      <td>{student.email}</td>
                      <td>{student.branch}</td>
                      <td className="number">{student.semester}</td>
                      <td className="number">{student.cgpa ?? '-'}</td>
                      <td className="row-actions">
                        {deletingId === student._id ? (
                          <>
                            <button className="danger" onClick={() => handleDelete(student)}>Confirm delete</button>
                            <button onClick={() => setDeletingId(null)}>Cancel</button>
                          </>
                        ) : (
                          <>
                            <button aria-label={`Edit ${student.name}`} onClick={() => setEditing(student)}>Edit</button>
                            <button aria-label={`Delete ${student.name}`} onClick={() => setDeletingId(student._id)}>Delete</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <nav className="pager" aria-label="Pages">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {result.page} of {result.pages} ({result.total} students)</span>
              <button disabled={page >= result.pages} onClick={() => setPage(page + 1)}>Next</button>
            </nav>
          </>
        )}
      {editing && (
        <StudentForm student={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />
      )}
    </>
  );
}
