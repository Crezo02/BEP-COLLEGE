export default function StudentCard({ name, course }) {
  return (
    <div className="card">
      <h3>{name}</h3>
      <p className="muted">{course}</p>
    </div>
  );
}
