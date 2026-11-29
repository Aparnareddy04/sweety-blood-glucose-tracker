
import { useState } from "react";
import "./App.css";

const API = "http://localhost:5000";

function App() {
  const [page, setPage] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [readings, setReadings] = useState([]);
  const [date, setDate] = useState(
  new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
);
  const [type, setType] = useState("Morning");
  const [level, setLevel] = useState("");
  const [message, setMessage] = useState("");
  const [report, setReport] = useState(null);
  const [editingId, setEditingId] = useState(null);

  async function handleAuth(e) {
    e.preventDefault();
    setMessage("");

    try {
      const endpoint = page === "register" ? "/api/auth/register" : "/api/auth/login";

      const body = page === "register"
        ? { name, email, password }
        : { email, password };

      const response = await fetch(API + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Authentication failed");
        return;
      }

      if (page === "register") {
        setMessage("Registration successful. Please log in.");
        setPage("login");
        return;
      }

      if (!data.token) {
        setMessage("Login succeeded, but the server did not return a token.");
        return;
      }

      setToken(data.token);
      setPage("dashboard");
      loadReadings(data.token);
    } catch {
      setMessage("Cannot connect to server. Please check the backend.");
    }
  }

  async function loadReadings(authToken = token) {
    try {
      const response = await fetch(API + "/api/readings", {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      const data = await response.json();

      if (response.ok) {
        setReadings(data.readings || []);
      } else {
        setMessage(data.message || "Could not load readings");
      }
    } catch {
      setMessage("Could not load readings");
    }
  }
  
async function addReading(e) {
    e.preventDefault();
    setMessage("");

    try {
        const isEditing = editingId !== null;

        const response = await fetch(
            isEditing
                ? `${API}/api/readings/${editingId}`
                : `${API}/api/readings`,
            {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    reading_date: date,
                    reading_type: type,
                    glucose_level: Number(level)
                })
            }
        );

        const data = await response.json();

        if (response.status === 409) {
            setMessage(
                `You already have a ${type} reading for ${date}. Please edit the existing reading.`
            );
            return;
        }

        if (!response.ok) {
            setMessage(
                data.message === "Maximum four readings allowed per day"
                    ? "You can add a maximum of four readings per day."
                    : data.message || "Could not save reading. Please try again."
            );
            return;
        }

        setMessage(
            isEditing
                ? "Reading updated successfully!"
                : "Reading added successfully!"
        );

        setLevel("");
        setEditingId(null);
        loadReadings();

    } catch {
        setMessage("Cannot connect to the server. Please try again.");
    }
}

  async function deleteReading(id) {
    if (!window.confirm("Delete this reading?")) return;

    try {
      const response = await fetch(`${API}/api/readings/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();
      setMessage(data.message);

      if (response.ok) loadReadings();
    } catch {
      setMessage("Could not delete reading");
    }
  }
  function editReading(reading) {
  setEditingId(reading.id);
  setDate(String(reading.reading_date).slice(0, 10));
  setType(reading.reading_type);
  setLevel(String(reading.glucose_level));
  setMessage("Editing reading. Update the details above.");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

  async function loadReport(endpoint) {
    try {
      const response = await fetch(API + endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (response.ok) {
        setReport(data.report);
      } else {
        setMessage(data.message || "Could not load report");
      }
    } catch {
      setMessage("Could not load report");
    }
  }

  function logout() {
    setToken("");
    setReadings([]);
    setReport(null);
    setPage("login");
    setMessage("You have logged out.");
  }

  if (page === "login" || page === "register") {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>🩸 Sweety</h1>
          <p className="subtitle">Blood Glucose Tracker</p>
          <h2>{page === "login" ? "Welcome Back" : "Create Account"}</h2>

          <form onSubmit={handleAuth}>
            {page === "register" && (
              <input
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}

            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password (minimum 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength="6"
              required
            />

            <button type="submit">
              {page === "login" ? "Login" : "Sign Up"}
            </button>
          </form>

          <p className="message">{message}</p>

          <p>
            {page === "login" ? "New user?" : "Already registered?"}
            <button
              className="link-button"
              onClick={() => {
                setMessage("");
                setPage(page === "login" ? "register" : "login");
              }}
            >
              {page === "login" ? " Sign Up" : " Login"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header>
        <div>
          <h1>🩸 Sweety</h1>
          <p>Blood Glucose Tracker</p>
        </div>
        <button className="logout" onClick={logout}>Logout</button>
      </header>

      <main>
        <h2>Your Dashboard</h2>
        <p className="message">{message}</p>

        <section className="panel">
          <h3>Add Glucose Reading</h3>
          <form className="reading-form" onSubmit={addReading}>
            <label>
              Date
              <input
                type="date"
                value={date}
                max={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>

            <label>
              Reading Type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option>Morning</option>
                <option>After Breakfast</option>
                <option>After Lunch</option>
                <option>After Dinner</option>
              </select>
            </label>

            <label>
              Glucose Level (mg/dL)
              <input
                type="number"
                min="40"
                max="600"
                step="1"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                required
              />
            </label>

            <button type="submit">
  {editingId !== null ? "Update Reading" : "Add Reading"}
</button>
          </form>
        </section>

        <section className="panel">
          <h3>Glucose Reports</h3>
          <div className="report-buttons">
            <button onClick={() => {
              if (!date) {
                setMessage("Select a date in the Add Glucose Reading section first.");
                return;
              }
              loadReport(`/api/reports/daily?date=${date}`);
            }}>Daily Report</button>
            <button onClick={() => loadReport("/api/reports/month-to-date")}>
              This Month
            </button>
            <button onClick={() => loadReport("/api/reports/previous-month")}>
              Previous Month
            </button>
          </div>

          {report && (
            <div className="report-result">
              <p>Total Readings: {report.total_readings}</p>
              <p>Average: {report.average ?? "N/A"} mg/dL</p>
              <p>Lowest: {report.lowest ?? "N/A"} mg/dL</p>
              <p>Highest: {report.highest ?? "N/A"} mg/dL</p>
            </div>
          )}
        </section>

        <section className="panel">
          <h3>Your Readings</h3>
          <button onClick={() => loadReadings()}>Refresh Readings</button>

          {readings.length === 0 ? (
            <p>No readings yet. Add your first reading above.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Glucose (mg/dL)</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {readings.map((reading) => (
                    <tr key={reading.id}>
                      <td>
  {typeof reading.reading_date === "string"
    ? reading.reading_date.slice(0, 10)
    : new Date(reading.reading_date).toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata"
      })}
</td>
                      <td>{reading.reading_type}</td>
                      <td>{reading.glucose_level}</td>
                      
<td>
  <button
    onClick={() => editReading(reading)}
  >
    Edit
  </button>

  <button
    className="delete-button"
    onClick={() => deleteReading(reading.id)}
  >
    Delete
  </button>
</td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
