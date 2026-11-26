import StudentCard from './components/StudentCard.jsx';
import Counter from './components/Counter.jsx';
import StudentProfile from './components/StudentProfile.jsx';
import studentCardSource from './components/StudentCard.jsx?raw';
import counterSource from './components/Counter.jsx?raw';
import studentProfileSource from './components/StudentProfile.jsx?raw';
import appSource from './App.jsx?raw';

export default function App() {
  return (
    <main>
      <header className="header">
        <p className="eyebrow">Module 4 - React (JSX + Props)</p>
        <h1>Student Components Lab</h1>
        <p className="muted">
          Backend Programming (23CSEDE11) - Soumajit Roy (24BTLCN008) - Guide: Dr. Sowmya M.S
        </p>
      </header>

      <section className="answer" id="q1">
        <h2>
          <span className="badge">Q1</span> Write a React function component named StudentCard that
          receives name and course as props and displays them. Show how App passes values.
        </h2>

        <div className="split">
          <div className="panel">
            <h3 className="panel-title">Live output</h3>
            <div className="row">
              <StudentCard name="Soumajit Roy" course="B.Tech CSE (23CSEDE11)" />
              <StudentCard name="Ananya Sharma" course="B.Tech CSE (23CSEDE11)" />
            </div>
            <p className="muted small">App passes values as JSX attributes: name="..." course="..."</p>
          </div>

          <div className="panel">
            <h3 className="panel-title">StudentCard.jsx</h3>
            <pre className="code">{studentCardSource}</pre>
          </div>
        </div>

        <div className="panel standalone">
          <h3 className="panel-title">App.jsx - how App passes the values</h3>
          <pre className="code">{appSource}</pre>
        </div>
      </section>

      <section className="answer" id="q2">
        <h2>
          <span className="badge">Q2</span> Write a React component using useState to create a
          counter that increases by 1 whenever a button is clicked.
        </h2>

        <div className="split">
          <div className="panel">
            <h3 className="panel-title">Live output</h3>
            <Counter />
            <p className="muted small">Click "Increment" - the value rises by exactly 1 each time.</p>
          </div>

          <div className="panel">
            <h3 className="panel-title">Counter.jsx</h3>
            <pre className="code">{counterSource}</pre>
          </div>
        </div>
      </section>

      <section className="answer" id="q3">
        <h2>
          <span className="badge">Q3</span> Question: Develop a React Student Profile application using
          JSX and props. StudentProfile must receive name, course and year and display all three.
          Show two students using the same reusable component.
        </h2>

        <div className="split">
          <div className="panel">
            <h3 className="panel-title">Live output - same component, two students</h3>
            <div className="row">
              <StudentProfile name="Soumajit Roy" course="B.Tech CSE" year={3} />
              <StudentProfile name="Ananya Sharma" course="B.Tech IT" year={4} />
            </div>
          </div>

          <div className="panel">
            <h3 className="panel-title">StudentProfile.jsx</h3>
            <pre className="code">{studentProfileSource}</pre>
          </div>
        </div>
      </section>

      <footer className="footer">
        JAIN (Deemed to-be University) - JAIN Global Campus - Module 4 - Vite dev server on port 3102
      </footer>
    </main>
  );
}
