export default function StudentProfile({ name, course, year }) {
  return (
    <div className="card profile">
      <div className="avatar">{name.charAt(0)}</div>
      <div>
        <h3>{name}</h3>
        <p>
          <strong>Course:</strong> {course}
        </p>
        <p>
          <strong>Year:</strong> {year}
        </p>
      </div>
    </div>
  );
}
