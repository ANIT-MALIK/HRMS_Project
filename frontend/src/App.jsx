import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const EMP_API_URL = "http://localhost:4000/api/employees";
const ATT_API_URL = "http://localhost:4000/api/attendance";

function getStatusBadgeClass(status) {
  if (status === "Present") return "badge badge-present";
  if (status === "Absent") return "badge badge-absent";
  return "badge badge-leave";
}

function App() {
  const [activeTab, setActiveTab] = useState("employees");

  // Employees state
  const [employees, setEmployees] = useState([]);
  const [employeeId, setEmployeeId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [editingId, setEditingId] = useState(null);

  // Filter state for viewing employees
  const [searchQuery, setSearchQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("ALL");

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

  const departments = useMemo(() => {
    const set = new Set(
      employees.map((e) => (e.department || "General").trim()).filter(Boolean)
    );
    return ["ALL", ...Array.from(set)];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchesDept =
        deptFilter === "ALL" ||
        (emp.department || "General").toLowerCase() === deptFilter.toLowerCase();
      const matchesQuery =
        !q ||
        (emp.name || "").toLowerCase().includes(q) ||
        (emp.employeeId || "").toLowerCase().includes(q) ||
        (emp.email || "").toLowerCase().includes(q) ||
        (emp.department || "").toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [employees, searchQuery, deptFilter]);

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
      name: name.trim(),
      email: email.trim(),
      department: department.trim() || "General",
    };

    try {
      setErrorMsg("");
      if (editingId) {
        await axios.put(`${EMP_API_URL}/${editingId}`, payload);
      } else {
        await axios.post(EMP_API_URL, payload);
      }
      resetEmployeeForm();
      await fetchEmployees();
      setActiveTab("employees");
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
    setErrorMsg("");
    setActiveTab("add-employee");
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

  const headerMeta = {
    "add-employee": {
      title: editingId ? "Edit Employee" : "Add Employee",
      desc: editingId
        ? "Update employee details and save changes"
        : "Create a new employee record in the directory",
    },
    employees: {
      title: "Employee Directory",
      desc: "Search, filter by department, edit, or remove employees",
    },
    attendance: {
      title: "Attendance Tracker",
      desc: "Record daily employee attendance and review logs",
    },
  }[activeTab];

  return (
    <div className="page">
      <aside className="sidebar">
        <div className="brand-box">
          <h1 className="brand-title">HRMS Portal</h1>
          <p className="brand-sub">Workspace &amp; Attendance</p>
        </div>

        <nav className="nav-list">
          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              setActiveTab("add-employee");
            }}
            className={
              activeTab === "add-employee" ? "nav-btn active" : "nav-btn"
            }
          >
            <span>+ Add Employee</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              setActiveTab("employees");
            }}
            className={activeTab === "employees" ? "nav-btn active" : "nav-btn"}
          >
            <span>All Employees</span>
            <span className="nav-count">{employees.length}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              setActiveTab("attendance");
            }}
            className={activeTab === "attendance" ? "nav-btn active" : "nav-btn"}
          >
            <span>Mark Attendance</span>
            <span className="nav-count">{attendanceList.length}</span>
          </button>
        </nav>

        <div className="sidebar-stats">
          <div className="stat-row">
            <span>Total Staff</span>
            <span className="stat-value">{employees.length}</span>
          </div>
          <div className="stat-row">
            <span>Attendance Logs</span>
            <span className="stat-value">{attendanceList.length}</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <div className="container">
          <header className="top-bar">
            <div>
              <h2 className="page-heading">{headerMeta.title}</h2>
              <p className="page-desc">{headerMeta.desc}</p>
            </div>
          </header>

          {errorMsg && <div className="error-banner">{errorMsg}</div>}

          {activeTab === "add-employee" && (
            <section className="card">
              <div className="card-header">
                <h3 className="card-title">
                  {editingId ? "Update Employee Details" : "New Employee Form"}
                </h3>
              </div>

              <form onSubmit={handleEmployeeSubmit} className="form-grid">
                <input
                  className="input"
                  placeholder="Employee ID (e.g. EMP01)"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
                <div className="form-actions">
                  <button type="submit" className="btn-primary">
                    {editingId ? "Update Employee" : "Save Employee"}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => {
                        resetEmployeeForm();
                        setActiveTab("employees");
                      }}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>
          )}

          {activeTab === "employees" && (
            <section className="card">
              <div className="card-header">
                <h3 className="card-title">
                  Employees ({filteredEmployees.length})
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    resetEmployeeForm();
                    setActiveTab("add-employee");
                  }}
                  className="btn-primary"
                >
                  + Add Employee
                </button>
              </div>

              <div className="filter-bar">
                <input
                  className="input"
                  placeholder="Search by name, ID, email, or dept..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select
                  className="input"
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                >
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept === "ALL" ? "All Departments" : dept}
                    </option>
                  ))}
                </select>
                {(searchQuery || deptFilter !== "ALL") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setDeptFilter("ALL");
                    }}
                    className="btn-secondary"
                  >
                    Reset Filters
                  </button>
                )}
              </div>

              {filteredEmployees.length === 0 ? (
                <p className="empty-text">
                  {employees.length === 0
                    ? "No employees found yet."
                    : "No employees match your current search or filter."}
                </p>
              ) : (
                <ul className="emp-list">
                  {filteredEmployees.map((emp) => (
                    <li key={emp._id} className="emp-item">
                      <div>
                        <div>
                          <strong className="emp-name">{emp.name}</strong>{" "}
                          <span className="emp-code">({emp.employeeId})</span>
                        </div>
                        <div className="emp-meta">
                          {emp.email} · {emp.department}
                        </div>
                      </div>
                      <div className="emp-actions">
                        <button
                          type="button"
                          onClick={() => handleEdit(emp)}
                          className="btn-small"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(emp._id)}
                          className="btn-danger-small"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {activeTab === "attendance" && (
            <section className="card">
              <div className="card-header">
                <h3 className="card-title">Mark &amp; View Attendance</h3>
                <button
                  type="button"
                  onClick={handleClearAttendance}
                  className="btn-secondary"
                >
                  Clear Log
                </button>
              </div>

              <form onSubmit={handleAttendanceSubmit} className="form-grid">
                <input
                  className="input"
                  placeholder="Employee ID (e.g. EMP01)"
                  value={attEmpId}
                  onChange={(e) => setAttEmpId(e.target.value)}
                />
                <input
                  className="input"
                  type="date"
                  value={attDate}
                  onChange={(e) => setAttDate(e.target.value)}
                />
                <select
                  className="input"
                  value={attStatus}
                  onChange={(e) => setAttStatus(e.target.value)}
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Leave">Leave</option>
                </select>
                <div className="att-submit-wrap">
                  <button type="submit" className="btn-primary">
                    Mark Attendance
                  </button>
                </div>
              </form>

              {attendanceList.length === 0 ? (
                <p className="empty-text">No attendance records yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th className="th">Employee ID</th>
                        <th className="th">Date</th>
                        <th className="th">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendanceList.map((rec) => (
                        <tr key={rec._id}>
                          <td className="td">
                            <strong className="att-emp-id">
                              {rec.employeeId}
                            </strong>
                          </td>
                          <td className="td">{rec.date}</td>
                          <td className="td">
                            <span className={getStatusBadgeClass(rec.status)}>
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
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
