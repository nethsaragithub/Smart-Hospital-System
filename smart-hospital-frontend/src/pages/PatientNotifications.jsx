import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function PatientNotifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [message, setMessage] = useState("");

  const loadNotifications = async () => {
    try {
      const response = await api.get("/PatientNotifications/my");
      setNotifications(response.data);
    } catch {
      setMessage("Unable to load notifications.");
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markAsRead = async (notificationId) => {
    try {
      await api.patch(`/PatientNotifications/${notificationId}/read`);
      loadNotifications();
    } catch {
      setMessage("Unable to update notification.");
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1>My Notifications</h1>
          <p>View appointment and pharmacy notifications.</p>
        </div>

        <div className="header-buttons">
          <button onClick={() => navigate("/patient-dashboard")}>Back</button>
          <button className="logout-btn-small" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {message && <p className="message">{message}</p>}

      <div className="notification-list">
        {notifications.length === 0 ? (
          <p>No notifications found.</p>
        ) : (
          notifications.map((item) => (
            <div
              className={`notification-card ${item.isRead ? "read" : "unread"}`}
              key={item.notificationId}
            >
              <h3>{item.title}</h3>
              <p>{item.message}</p>
              <small>
                {item.createdAt ? item.createdAt.substring(0, 19) : "-"}
              </small>

              {!item.isRead && (
                <button onClick={() => markAsRead(item.notificationId)}>
                  Mark as Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default PatientNotifications;
