// Shows one student's profile, attendance and marks. Used by the admin and by students.
export default function Record({ record, onDeleteMark }) {
  const { student, attendance, marks } = record;
  const details = [
    ['Roll number', student.rollNo],
    ['Email', student.email],
    ['Branch', student.branch],
    ['Semester', student.semester],
    ['CGPA', student.cgpa ?? 'Not entered'],
    ['Attendance', attendance.total === 0
      ? 'Not marked yet'
      : `${attendance.percentage}% (${attendance.present} of ${attendance.total} days)`],
  ];

  return (
    <>
      <h2>{student.name}</h2>
      <button className="print" onClick={() => window.print()}>Print record</button>
      <dl className="details">
        {details.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <h3>Marks</h3>
      {marks.length === 0 ? <p>No marks yet.</p> : (
        <div className="table-wrap" tabIndex="0" role="region" aria-label="Marks">
          <table>
            <thead>
              <tr><th>Subject</th><th>Exam</th><th className="number">Score</th>{onDeleteMark && <th>Actions</th>}</tr>
            </thead>
            <tbody>
              {marks.map((mark) => (
                <tr key={mark._id}>
                  <td>{mark.subject}</td>
                  <td>{mark.exam}</td>
                  <td className="number">{mark.score} / {mark.maxScore}</td>
                  {onDeleteMark && (
                    <td>
                      <button aria-label={`Delete ${mark.subject} ${mark.exam} marks`} onClick={() => onDeleteMark(mark)}>
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
