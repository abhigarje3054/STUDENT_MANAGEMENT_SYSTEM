
import React, { useState, useEffect } from "react";
import "./Setting.css";

import {
  UserRound,
  Building2,
  Bell,
  Palette,
  ShieldCheck,
  Save,
  Check
} from "lucide-react";

// Production Backend URL
const API_URL = "https://student-management-backend-b9yc.onrender.com/settings";

const themes = [
  { id: "light", name: "Light", description: "Clean and bright appearance", color: "#64748b", background: "#f8fafc" },
  { id: "dark", name: "Dark", description: "Dark and comfortable appearance", color: "#818cf8", background: "#1e293b" },
  { id: "blue", name: "Blue", description: "Professional blue appearance", color: "#2563eb", background: "#eff6ff" },
  { id: "red", name: "Red", description: "Bold red appearance", color: "#dc2626", background: "#fef2f2" },
  { id: "orange", name: "Orange", description: "Warm orange appearance", color: "#ea580c", background: "#fff7ed" },
  { id: "green", name: "Green", description: "Fresh green appearance", color: "#16a34a", background: "#f0fdf4" },
  { id: "purple", name: "Purple", description: "Elegant purple appearance", color: "#9333ea", background: "#faf5ff" },
  { id: "teal", name: "Teal", description: "Modern teal appearance", color: "#0d9488", background: "#f0fdfa" }
];

function Settings({ theme, onThemeChange }) {
  const [activeTab, setActiveTab] = useState("profile");

  const [profile, setProfile] = useState({
    name: "Admin",
    email: "",
    phone: "",
    role: "Administrator"
  });

  const [institute, setInstitute] = useState({
    name: "",
    email: "",
    phone: "",
    address: ""
  });

  const [notifications, setNotifications] = useState({
    newStudent: true,
    attendance: true,
    teacherUpdates: false
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // LOAD SETTINGS
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);

        const response = await fetch(API_URL);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load settings");
        }

        setProfile({
          name: data.profile_name || "Admin",
          email: data.profile_email || "",
          phone: data.profile_phone || "",
          role: data.profile_role || "Administrator"
        });

        setInstitute({
          name: data.institute_name || "",
          email: data.institute_email || "",
          phone: data.institute_phone || "",
          address: data.institute_address || ""
        });

        setNotifications({
          newStudent: Boolean(Number(data.notify_new_student)),
          attendance: Boolean(Number(data.notify_attendance)),
          teacherUpdates: Boolean(Number(data.notify_teacher_updates))
        });

        const savedTheme = themes.some(
          (item) => item.id === data.theme
        ) ? data.theme : "light";

        onThemeChange(savedTheme);

      } catch (err) {
        console.error("Settings fetch error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // APPLY THEME IMMEDIATELY
  const handleThemeChange = (selectedTheme) => {
    if (!themes.some((item) => item.id === selectedTheme)) return;

    onThemeChange(selectedTheme);

    document.documentElement.setAttribute("data-theme", selectedTheme);
    document.body.setAttribute("data-theme", selectedTheme);

    setMessage("");
    setError("");
  };

  // PROFILE INPUT CHANGE
  const handleProfileChange = (e) => {
    setProfile((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // INSTITUTE INPUT CHANGE
  const handleInstituteChange = (e) => {
    setInstitute((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // SAVE SETTINGS
  const handleSave = async (e) => {
    if (e) e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const settingsData = {
        profile_name: profile.name,
        profile_email: profile.email,
        profile_phone: profile.phone,
        profile_role: profile.role,

        institute_name: institute.name,
        institute_email: institute.email,
        institute_phone: institute.phone,
        institute_address: institute.address,

        notify_new_student: notifications.newStudent,
        notify_attendance: notifications.attendance,
        notify_teacher_updates: notifications.teacherUpdates,

        theme: themes.some((item) => item.id === theme)
          ? theme
          : "light"
      };

      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(settingsData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save settings");
      }

      setMessage("Settings saved successfully!");

    } catch (err) {
      console.error("Settings save error:", err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: "profile", label: "Profile Settings", icon: UserRound },
    { id: "institute", label: "Institute Details", icon: Building2 },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "security", label: "Security", icon: ShieldCheck }
  ];

  if (loading) {
    return (
      <div className="settings-page">
        <h2>Loading Settings...</h2>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="welcome-section">
        <div>
          <h2>Settings</h2>
          <p>Manage your account and institute preferences.</p>
        </div>
      </div>

      <div className="settings-layout">
        <div className="settings-sidebar">
          <h3>Settings Menu</h3>

          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                className={`settings-tab ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  setMessage("");
                  setError("");
                }}
              >
                <Icon size={19} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="settings-content">
          {message && (
            <p style={{ color: "green", marginBottom: 15 }}>
              {message}
            </p>
          )}

          {error && (
            <p style={{ color: "red", marginBottom: 15 }}>
              {error}
            </p>
          )}

          {/* PROFILE SETTINGS */}
          {activeTab === "profile" && (
            <form onSubmit={handleSave}>
              <div className="settings-heading">
                <div>
                  <h3>Profile Settings</h3>
                  <p>Update your administrator information.</p>
                </div>
                <UserRound size={24} />
              </div>

              <div className="settings-form-grid">
                <div className="settings-field">
                  <label>Full Name</label>
                  <input
                    name="name"
                    value={profile.name}
                    onChange={handleProfileChange}
                    placeholder="Enter your name"
                  />
                </div>

                <div className="settings-field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    placeholder="Enter email address"
                  />
                </div>

                <div className="settings-field">
                  <label>Phone Number</label>
                  <input
                    name="phone"
                    value={profile.phone}
                    onChange={handleProfileChange}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="settings-field">
                  <label>Role</label>
                  <input value={profile.role} readOnly />
                </div>
              </div>

              <button
                className="settings-save-btn"
                type="submit"
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          )}

          {/* INSTITUTE DETAILS */}
          {activeTab === "institute" && (
            <form onSubmit={handleSave}>
              <div className="settings-heading">
                <div>
                  <h3>Institute Details</h3>
                  <p>Manage your institute information.</p>
                </div>
                <Building2 size={24} />
              </div>

              <div className="settings-form-grid">
                <div className="settings-field full-width">
                  <label>Institute Name</label>
                  <input
                    name="name"
                    value={institute.name}
                    onChange={handleInstituteChange}
                    placeholder="Enter institute name"
                  />
                </div>

                <div className="settings-field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={institute.email}
                    onChange={handleInstituteChange}
                    placeholder="Institute email"
                  />
                </div>

                <div className="settings-field">
                  <label>Contact Number</label>
                  <input
                    name="phone"
                    value={institute.phone}
                    onChange={handleInstituteChange}
                    placeholder="Institute contact number"
                  />
                </div>

                <div className="settings-field full-width">
                  <label>Address</label>
                  <textarea
                    name="address"
                    value={institute.address}
                    onChange={handleInstituteChange}
                    placeholder="Enter institute address"
                    rows="4"
                  />
                </div>
              </div>

              <button
                className="settings-save-btn"
                type="submit"
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div>
              <div className="settings-heading">
                <div>
                  <h3>Notification Preferences</h3>
                  <p>Choose which notifications you want to receive.</p>
                </div>
                <Bell size={24} />
              </div>

              {[
                ["newStudent", "New Student Registration", "Get notified when a new student is added."],
                ["attendance", "Attendance Updates", "Receive attendance-related notifications."],
                ["teacherUpdates", "Teacher Updates", "Receive updates about teacher records."]
              ].map(([key, title, description]) => (
                <div className="notification-option" key={key}>
                  <div>
                    <h4>{title}</h4>
                    <p>{description}</p>
                  </div>

                  <input
                    type="checkbox"
                    checked={notifications[key]}
                    onChange={(e) =>
                      setNotifications((prev) => ({
                        ...prev,
                        [key]: e.target.checked
                      }))
                    }
                  />
                </div>
              ))}

              <button
                className="settings-save-btn"
                type="button"
                onClick={handleSave}
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}

          {/* APPEARANCE */}
          {activeTab === "appearance" && (
            <div>
              <div className="settings-heading">
                <div>
                  <h3>Appearance</h3>
                  <p>Choose your preferred dashboard appearance.</p>
                </div>
                <Palette size={24} />
              </div>

              <div className="theme-options">
                {themes.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`theme-card ${theme === item.id ? "selected" : ""}`}
                    onClick={() => handleThemeChange(item.id)}
                  >
                    <div
                      className="theme-preview"
                      style={{
                        background: item.background,
                        borderTop: `5px solid ${item.color}`
                      }}
                    >
                      <div
                        style={{
                          width: "55%",
                          height: 9,
                          background: item.color,
                          borderRadius: 5,
                          margin: "12px 0 8px 10px"
                        }}
                      />
                      <div
                        style={{
                          width: "75%",
                          height: 6,
                          background: item.color,
                          opacity: 0.35,
                          borderRadius: 5,
                          marginLeft: 10
                        }}
                      />
                    </div>

                    <div className="theme-card-info">
                      <h4>{item.name}</h4>
                      <p>{item.description}</p>
                    </div>

                    {theme === item.id && (
                      <span className="theme-selected-icon">
                        <Check size={16} />
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <p className="settings-note">
                Your selected theme is applied immediately.
                Click Save Changes to save your preference in MySQL.
              </p>

              <button
                className="settings-save-btn"
                type="button"
                onClick={handleSave}
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}

          {/* SECURITY */}
          {activeTab === "security" && (
            <div>
              <div className="settings-heading">
                <div>
                  <h3>Security</h3>
                  <p>Manage your account security.</p>
                </div>
                <ShieldCheck size={24} />
              </div>

              <div className="security-info">
                <ShieldCheck size={30} />
                <div>
                  <h4>Account Security</h4>
                  <p>
                    Password management and authentication settings
                    can be configured here.
                  </p>
                </div>
              </div>

              <p className="settings-note">
                Password update functionality will be connected to the backend
                in a later step.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Settings;
