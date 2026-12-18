import { useEffect, useState } from "react";
import axios from "axios";

const EMP_API_URL = "http://localhost:4000/api/employees";
const ATT_API_URL = "http://localhost:4000/api/attendance";

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f4f6f9",
    color: "#1e293b",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    padding: "28px 20px",
  },
  container: {
    maxWidth: "1080px",
    margin: "0 auto",
  },
  header: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "20px",
  },
  title: {
    margin: 0,
    fontSize: "1.75rem",
    fontWeight: 700,
    letterSpacing: "-0.02em",
  },
  subtitle: {
    margin: "4px 0 0",
    fontSize: "0.9rem",
    color: "#64748b",
  },
  statsRow: {
    display: "flex",
    gap: "10px",
  },
  statPill: {
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "999px",
    padding: "6px 14px",
    fontSize: "0.85rem",
    fontWeight: 600,
    color: "#334155",
  },
  errorBanner: {
    backgroundColor: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#b91c1c",
    padding: "12px 16px",
    borderRadius: "10px",
    marginBottom: "20px",
    fontWeight: 600,
    fontSize: "0.92rem",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
    gap: "20px",
    alignItems: "start",
  },
  card: {
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "20px",
    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    paddingBottom: "12px",
    borderBottom: "1px solid #f1f5f9",
  },
  cardTitle: {
    margin: 0,
    fontSize: "1.15rem",
    fontWeight: 650,
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "10px",
    marginBottom: "18px",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "9px 11px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    fontSize: "0.9rem",
    backgroundColor: "#fff",
    color: "#0f172a",
  },
  btnPrimary: {
    padding: "9px 14px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontWeight: 600,
    fontSize: "0.88rem",
    cursor: "pointer",
  },
  btnSecondary: {
    padding: "9px 12px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    backgroundColor: "#ffffff",
    color: "#334155",
    fontWeight: 500,
    fontSize: "0.88rem",
    cursor: "pointer",
  },
  btnSmall: {
    padding: "5px 10px",
    borderRadius: "6px",
    border: "1px solid #cbd5e1",
    backgroundColor: "#f8fafc",
    color: "#1e293b",
    fontSize: "0.8rem",
    fontWeight: 500,
    cursor: "pointer",
  },
  btnDangerSmall: {
    padding: "5px 10px",
    borderRadius: "6px",
    border: "1px solid #fecaca",
    backgroundColor: "#fef2f2",
    color: "#b91c1c",
    fontSize: "0.8rem",
    fontWeight: 500,
    cursor: "pointer",
  },
  empList: {
    listStyle: "none",
    padding: 0,
    margin: 0,
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  empItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    padding: "12px",
    borderRadius: "10px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
  },
  empMeta: {
    fontSize: "0.83rem",
    color: "#64748b",
    marginTop: "2px",
  },
  tableWrap: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "0.88rem",
  },
  th: {
    textAlign: "left",
    padding: "8px 10px",
    borderBottom: "1px solid #e2e8f0",
    color: "#64748b",
    fontWeight: 600,
    fontSize: "0.8rem",
    textTransform: "uppercase",
    letterSpacing: "0.03em",
  },
  td: {
    padding: "10px",
    borderBottom: "1px solid #f1f5f9",
  },
  emptyText: {
    color: "#64748b",
    fontSize: "0.9rem",
    margin: "8px 0",
  },
};

function getStatusBadgeStyle(status) {
  if (status === "Present") {
    return {
      backgroundColor: "#dcfce7",
      color: "#166534",
      padding: "3px 9px",
      borderRadius: "999px",
      fontSize: "0.78rem",
      fontWeight: 600,
    };
  }
  if (status === "Absent") {
    return {
      backgroundColor: "#fee2e2",
      color: "#991b1b",
      padding: "3px 9px",
      borderRadius: "999px",
      fontSize: "0.78rem",
      fontWeight: 600,
    };
  }
  return {
    backgroundColor: "#fef3c7",
    color: "#92400e",
    padding: "3px 9px",
    borderRadius: "999px",
    fontSize: "0.78rem",
    fontWeight: 600,
  };
}

function App() {
  // Employees state
  const [employees, setEmployees] = useState([]);
  const [employeeId, setEmployeeId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [editingId, setEditingId] = useState(null);

  // Attendance state
  const [attendanceList, setAttendanceList] = useState([]);
  const [attEmpId, setAttEmpId] = useState("");
  const [attDate, setAttDate] = useState("");
  const [attStatus, setAttStatus] = useState("Present");

  const [errorMsg, setErrorMsg] = useState("");

  const fetchEmployees = async () => {
    try {
      const res = await axios.get(EMP_API_URL);
      setEmployees(res.data);
    } catch (err) {
      console.error("Employee fetch error:", err);
      setErrorMsg("Could not load employees. Is backend running on port 4000?");
    }
  };

  const fetchAttendance = async () => {
    try {
      const res = await axios.get(ATT_API_URL);
      setAttendanceList(res.data);
    } catch (err) {
      console.error("Attendance fetch error:", err);
      setErrorMsg("Could not load attendance records.");
    }
  };

  useEffect(() => {
    let active = true;

    Promise.all([axios.get(EMP_API_URL), axios.get(ATT_API_URL)])
      .then(([empRes, attRes]) => {
        if (!active) return;
        setEmployees(empRes.data);
        setAttendanceList(attRes.data);
        setErrorMsg("");
      })
      .catch((err) => {
        console.error("Initial fetch error:", err);
        if (active) {
          setErrorMsg("Could not load data. Is backend running on port 4000?");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const resetEmployeeForm = () => {
    setEmployeeId("");
    setName("");
    setEmail("");
    setDepartment("");
    setEditingId(null);
  };

  const handleEmployeeSubmit = async (e) => {
    e.preventDefault();
    if (!employeeId || !name || !email) {
      alert("Please fill Employee ID, Name, and Email");
      return;
    }

    const payload = {
      employeeId: employeeId.trim(),
      name,
      email,
      department: department || "General",
    };

    try {
      setErrorMsg("");
      if (editingId) {
        await axios.put(`${EMP_API_URL}/${editingId}`, payload);
      } else {
        await axios.post(EMP_API_URL, payload);
      }
      resetEmployeeForm();
      fetchEmployees();
    } catch (err) {
      console.error("Employee save error:", err);
      const msg = err.response?.data?.message || "Failed to save employee.";
      setErrorMsg(msg);
    }
  };

  const handleEdit = (emp) => {
    setEditingId(emp._id);
    setEmployeeId(emp.employeeId || "");
    setName(emp.name || "");
    setEmail(emp.email || "");
    setDepartment(emp.department || "");
  };

  const handleDelete = async (id) => {
    try {
      setErrorMsg("");
      await axios.delete(`${EMP_API_URL}/${id}`);
      if (editingId === id) resetEmployeeForm();
      fetchEmployees();
    } catch (err) {
      console.error("Employee delete error:", err);
      setErrorMsg("Failed to delete employee.");
    }
  };

  const handleAttendanceSubmit = async (e) => {
    e.preventDefault();
    if (!attEmpId.trim() || !attDate) {
      alert("Please fill Employee ID and Date");
      return;
    }

    try {
      setErrorMsg("");
      await axios.post(ATT_API_URL, {
        employeeId: attEmpId.trim(),
        date: attDate,
        status: attStatus,
      });
      setAttEmpId("");
      setAttDate("");
      setAttStatus("Present");
      fetchAttendance();
    } catch (err) {
      console.error("Attendance save error:", err);
      const msg = err.response?.data?.message || "Failed to mark attendance.";
      setErrorMsg(msg);
    }
  };

  const handleClearAttendance = async () => {
    if (!window.confirm("Clear all attendance records?")) return;
    try {
      setErrorMsg("");
      await axios.delete(ATT_API_URL);
      setAttendanceList([]);
    } catch (err) {
      console.error("Clear attendance error:", err);
      setErrorMsg("Failed to clear attendance log.");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>HRMS Portal</h1>
            <p style={styles.subtitle}>
              Employee directory &amp; daily attendance tracker
            </p>
          </div>
          <div style={styles.statsRow}>
            <span style={styles.statPill}>Employees: {employees.length}</span>
            <span style={styles.statPill}>Logs: {attendanceList.length}</span>
          </div>
        </header>

        {errorMsg && <div style={styles.errorBanner}>{errorMsg}</div>}

        <main style={styles.grid}>
          {/* EMPLOYEES CARD */}
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <h2 style={styles.cardTitle}>Employees</h2>
            </div>

            <form onSubmit={handleEmployeeSubmit} style={styles.formGrid}>
              <input
                style={styles.input}
                placeholder="Employee ID (e.g. EMP01)"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
              />
              <input
                style={styles.input}
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                style={styles.input}
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                style={styles.input}
                placeholder="Department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
              <div
                style={{
                  gridColumn: "1 / -1",
                  display: "flex",
                  gap: "8px",
                }}
              >
                <button type="submit" style={styles.btnPrimary}>
                  {editingId ? "Update Employee" : "Add Employee"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetEmployeeForm}
                    style={styles.btnSecondary}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            {employees.length === 0 ? (
              <p style={styles.emptyText}>No employees found yet.</p>
            ) : (
              <ul style={styles.empList}>
                {employees.map((emp) => (
                  <li key={emp._id} style={styles.empItem}>
                    <div>
                      <div>
                        <strong>{emp.name}</strong>{" "}
                        <span style={{ color: "#2563eb", fontWeight: 600 }}>
                          ({emp.employeeId})
                        </span>
                      </div>
                      <div style={styles.empMeta}>
                        {emp.email} · {emp.department}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => handleEdit(emp)}
                        style={styles.btnSmall}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(emp._id)}
                        style={styles.btnDangerSmall}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* ATTENDANCE CARD */}
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <h2 style={styles.cardTitle}>Attendance</h2>
              <button
                type="button"
                onClick={handleClearAttendance}
                style={styles.btnSecondary}
              >
                Clear Log
              </button>
            </div>

            <form onSubmit={handleAttendanceSubmit} style={styles.formGrid}>
              <input
                style={styles.input}
                placeholder="Employee ID (e.g. EMP01)"
                value={attEmpId}
                onChange={(e) => setAttEmpId(e.target.value)}
              />
              <input
                style={styles.input}
                type="date"
                value={attDate}
                onChange={(e) => setAttDate(e.target.value)}
              />
              <select
                style={styles.input}
                value={attStatus}
                onChange={(e) => setAttStatus(e.target.value)}
              >
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Leave">Leave</option>
              </select>
              <div style={{ display: "flex", alignItems: "center" }}>
                <button type="submit" style={styles.btnPrimary}>
                  Mark Attendance
                </button>
              </div>
            </form>

            {attendanceList.length === 0 ? (
              <p style={styles.emptyText}>No attendance records yet.</p>
            ) : (
              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Employee ID</th>
                      <th style={styles.th}>Date</th>
                      <th style={styles.th}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceList.map((rec) => (
                      <tr key={rec._id}>
                        <td style={styles.td}>
                          <strong>{rec.employeeId}</strong>
                        </td>
                        <td style={styles.td}>{rec.date}</td>
                        <td style={styles.td}>
                          <span style={getStatusBadgeStyle(rec.status)}>
                            {rec.status}
                          </span>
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
    </div>
  );
}

export default App;
