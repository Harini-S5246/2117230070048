import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [notifications, setNotifications] = useState([]);
  const [type, setType] = useState("Placement");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const res = await fetch(
        "http://20.207.122.201/evaluation-service/notifications?limit=10&page=1"
      );
      const data = await res.json();

      const fallback = [
        { Type: "Placement", Message: "Company hiring", Timestamp: "2026-04-22 17:51:18" },
        { Type: "Result", Message: "Mid sem results", Timestamp: "2026-04-22 17:51:30" },
        { Type: "Event", Message: "Tech fest", Timestamp: "2026-04-22 17:50:06" }
      ];

      setNotifications(data.notifications || fallback);
    } catch {
      setStatus("⚠ Failed to load notifications");
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Create notification (simulated)
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!message) {
      setStatus("❌ Message cannot be empty");
      return;
    }

    const newNotification = {
      Type: type,
      Message: message,
      Timestamp: new Date().toLocaleString()
    };

    setNotifications([newNotification, ...notifications]);
    setMessage("");
    setStatus("✅ Notification created successfully");
  };

  return (
    <div className="container">
      <h1 className="title">📢 Notification Dashboard</h1>

      {/* Status Message */}
      {status && <div className="status">{status}</div>}

      {/* Create Notification */}
      <div className="form-card">
        <h2>Create Notification</h2>

        <form onSubmit={handleSubmit}>
          <label>Type</label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="Placement">Placement</option>
            <option value="Result">Result</option>
            <option value="Event">Event</option>
          </select>

          <label>Message</label>
          <input
            type="text"
            placeholder="Enter message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <button type="submit">Send Notification</button>
        </form>
      </div>

      {/* Notification List */}
      <div className="list">
        <h2>Latest Notifications</h2>

        {notifications.map((n, i) => (
          <div key={i} className={`card ${n.Type.toLowerCase()}`}>
            <div className="card-header">
              <span>{n.Type}</span>
              <span>{n.Timestamp}</span>
            </div>
            <p>{n.Message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;