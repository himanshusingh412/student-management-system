// Shows one student's profile and attendance. Used by the admin and by students.
export default function Record({ record }) {
  const { student, attendance } = record;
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
      <dl className="details">
        {details.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </>
  );
}
