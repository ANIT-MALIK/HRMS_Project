import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const EMP_API_URL = "http://localhost:4000/api/employees";
const ATT_API_URL = "http://localhost:4000/api/attendance";
const LEAVE_API_URL = "http://localhost:4000/api/leaves";
const SALARY_API_URL = "http://localhost:4000/api/salaries";

function getStatusBadgeClass(status) {
  if (status === "Present" || status === "Approved" || status === "Paid") {
    return "badge badge-approved";
  }
  if (status === "Absent" || status === "Rejected") {
    return "badge badge-rejected";
  }
  if (status === "Pending") {
    return "badge badge-pending";
  }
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

  // Leave state
  const [leaveList, setLeaveList] = useState([]);
  const [leaveEmpId, setLeaveEmpId] = useState("");
  const [leaveFrom, setLeaveFrom] = useState("");
  const [leaveTo, setLeaveTo] = useState("");
  const [leaveType, setLeaveType] = useState("Casual");
  const [leaveReason, setLeaveReason] = useState("");
  const [leaveFilter, setLeaveFilter] = useState("ALL");

  // Salary state
  const [salaryList, setSalaryList] = useState([]);
  const [salEmpId, setSalEmpId] = useState("");
  const [salMonth, setSalMonth] = useState("2026-12");
  const [baseSalary, setBaseSalary] = useState("");
  const [allowances, setAllowances] = useState("");
  const [deductions, setDeductions] = useState("");
  const [monthFilter, setMonthFilter] = useState("");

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

  const fetchLeaves = async (status = leaveFilter) => {
    try {
      const url =
        status && status !== "ALL"
          ? `${LEAVE_API_URL}?status=${encodeURIComponent(status)}`
          : LEAVE_API_URL;
      const res = await axios.get(url);
      setLeaveList(res.data);
    } catch (err) {
      console.error("Leave fetch error:", err);
      setErrorMsg("Could not load leave requests.");
    }
  };

  const fetchSalaries = async (month = monthFilter) => {
    try {
      const url = month
        ? `${SALARY_API_URL}?month=${encodeURIComponent(month)}`
        : SALARY_API_URL;
      const res = await axios.get(url);
      setSalaryList(res.data);
    } catch (err) {
      console.error("Salary fetch error:", err);
      setErrorMsg("Could not load salary records.");
    }
  };

  useEffect(() => {
    let active = true;

    Promise.all([
      axios.get(EMP_API_URL),
      axios.get(ATT_API_URL),
      axios.get(LEAVE_API_URL),
      axios.get(SALARY_API_URL),
    ])
      .then(([empRes, attRes, leaveRes, salRes]) => {
        if (!active) return;
        setEmployees(empRes.data);
        setAttendanceList(attRes.data);
        setLeaveList(leaveRes.data);
        setSalaryList(salRes.data);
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

  const previewNetPay = useMemo(() => {
    const base = Number(baseSalary) || 0;
    const allow = Number(allowances) || 0;
    const ded = Number(deductions) || 0;
    return base + allow - ded;
  }, [baseSalary, allowances, deductions]);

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
    if (!window.confirm("Delete this employee?")) return;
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

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    if (!leaveEmpId.trim() || !leaveFrom || !leaveTo) {
      alert("Please fill Employee ID, From Date, and To Date");
      return;
    }

    try {
      setErrorMsg("");
      await axios.post(LEAVE_API_URL, {
        employeeId: leaveEmpId.trim(),
        fromDate: leaveFrom,
        toDate: leaveTo,
        leaveType,
        reason: leaveReason.trim(),
      });
      setLeaveEmpId("");
      setLeaveFrom("");
      setLeaveTo("");
      setLeaveType("Casual");
      setLeaveReason("");
      fetchLeaves(leaveFilter);
    } catch (err) {
      console.error("Leave submit error:", err);
      setErrorMsg(err.response?.data?.message || "Failed to submit leave.");
    }
  };

  const handleLeaveStatus = async (id, status) => {
    try {
      setErrorMsg("");
      await axios.patch(`${LEAVE_API_URL}/${id}/status`, { status });
      fetchLeaves(leaveFilter);
    } catch (err) {
      console.error("Leave status error:", err);
      setErrorMsg(err.response?.data?.message || "Failed to update leave.");
    }
  };

  const handleLeaveDelete = async (id) => {
    if (!window.confirm("Delete this leave request?")) return;
    try {
      setErrorMsg("");
      await axios.delete(`${LEAVE_API_URL}/${id}`);
      fetchLeaves(leaveFilter);
    } catch (err) {
      console.error("Leave delete error:", err);
      setErrorMsg("Failed to delete leave request.");
    }
  };

  const handleSalarySubmit = async (e) => {
    e.preventDefault();
    if (!salEmpId.trim() || !salMonth || baseSalary === "") {
      alert("Please fill Employee ID, Month, and Base Salary");
      return;
    }

    try {
      setErrorMsg("");
      await axios.post(SALARY_API_URL, {
        employeeId: salEmpId.trim(),
        month: salMonth.trim(),
        baseSalary: Number(baseSalary),
        allowances: Number(allowances) || 0,
        deductions: Number(deductions) || 0,
      });
      setSalEmpId("");
      setBaseSalary("");
      setAllowances("0");
      setDeductions("0");
      fetchSalaries(monthFilter);
    } catch (err) {
      console.error("Salary submit error:", err);
      setErrorMsg(err.response?.data?.message || "Failed to generate salary.");
    }
  };

  const handleSalaryPayToggle = async (slip) => {
    const nextStatus = slip.status === "Paid" ? "Pending" : "Paid";
    try {
      setErrorMsg("");
      await axios.patch(`${SALARY_API_URL}/${slip._id}/pay`, {
        status: nextStatus,
      });
      fetchSalaries(monthFilter);
    } catch (err) {
      console.error("Salary pay toggle error:", err);
      setErrorMsg(err.response?.data?.message || "Failed to update payment.");
    }
  };

  const handleSalaryDelete = async (id) => {
    if (!window.confirm("Delete this salary slip?")) return;
    try {
      setErrorMsg("");
      await axios.delete(`${SALARY_API_URL}/${id}`);
      fetchSalaries(monthFilter);
    } catch (err) {
      console.error("Salary delete error:", err);
      setErrorMsg("Failed to delete salary slip.");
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
    leaves: {
      title: "Leave Management",
      desc: "Submit leave requests, filter by status, and approve or reject",
    },
    salaries: {
      title: "Salary Management",
      desc: "Generate monthly payroll slips and track paid status",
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

          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              setActiveTab("leaves");
              fetchLeaves(leaveFilter);
            }}
            className={activeTab === "leaves" ? "nav-btn active" : "nav-btn"}
          >
            <span>Leave Requests</span>
            <span className="nav-count">{leaveList.length}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              setActiveTab("salaries");
              fetchSalaries(monthFilter);
            }}
            className={activeTab === "salaries" ? "nav-btn active" : "nav-btn"}
          >
            <span>Salaries</span>
            <span className="nav-count">{salaryList.length}</span>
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
          <div className="stat-row">
            <span>Leave Requests</span>
            <span className="stat-value">{leaveList.length}</span>
          </div>
          <div className="stat-row">
            <span>Salary Slips</span>
            <span className="stat-value">{salaryList.length}</span>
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

          {activeTab === "leaves" && (
            <section className="card">
              <div className="card-header">
                <h3 className="card-title">Leave Requests ({leaveList.length})</h3>
                <select
                  className="input"
                  style={{ width: "auto" }}
                  value={leaveFilter}
                  onChange={(e) => {
                    const nextFilter = e.target.value;
                    setLeaveFilter(nextFilter);
                    fetchLeaves(nextFilter);
                  }}
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <form onSubmit={handleLeaveSubmit} className="form-grid">
                <input
                  className="input"
                  placeholder="Employee ID (e.g. EMP01)"
                  value={leaveEmpId}
                  onChange={(e) => setLeaveEmpId(e.target.value)}
                />
                <select
                  className="input"
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                >
                  <option value="Casual">Casual</option>
                  <option value="Sick">Sick</option>
                  <option value="Paid">Paid</option>
                </select>
                <input
                  className="input"
                  type="date"
                  value={leaveFrom}
                  onChange={(e) => setLeaveFrom(e.target.value)}
                />
                <input
                  className="input"
                  type="date"
                  value={leaveTo}
                  onChange={(e) => setLeaveTo(e.target.value)}
                />
                <input
                  className="input"
                  style={{ gridColumn: "1 / -1" }}
                  placeholder="Reason (optional)"
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                />
                <div className="form-actions">
                  <button type="submit" className="btn-primary">
                    Submit Leave
                  </button>
                </div>
              </form>

              {leaveList.length === 0 ? (
                <p className="empty-text">No leave requests found.</p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th className="th">Employee</th>
                        <th className="th">Type</th>
                        <th className="th">Dates</th>
                        <th className="th">Reason</th>
                        <th className="th">Status</th>
                        <th className="th">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaveList.map((lv) => (
                        <tr key={lv._id}>
                          <td className="td">
                            <strong className="att-emp-id">{lv.name}</strong>{" "}
                            <span className="emp-code">({lv.employeeId})</span>
                          </td>
                          <td className="td">{lv.leaveType}</td>
                          <td className="td">
                            {lv.fromDate} → {lv.toDate}
                          </td>
                          <td className="td">{lv.reason || "—"}</td>
                          <td className="td">
                            <span className={getStatusBadgeClass(lv.status)}>
                              {lv.status}
                            </span>
                          </td>
                          <td className="td">
                            <div className="table-actions">
                              {lv.status !== "Approved" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleLeaveStatus(lv._id, "Approved")
                                  }
                                  className="btn-small"
                                >
                                  Approve
                                </button>
                              )}
                              {lv.status !== "Rejected" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleLeaveStatus(lv._id, "Rejected")
                                  }
                                  className="btn-danger-small"
                                >
                                  Reject
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleLeaveDelete(lv._id)}
                                className="btn-secondary"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeTab === "salaries" && (
            <section className="card">
              <div className="card-header">
                <h3 className="card-title">Salary Slips ({salaryList.length})</h3>
                <div className="table-actions">
                  <input
                    className="input"
                    style={{ width: "auto" }}
                    type="month"
                    value={monthFilter}
                    onChange={(e) => {
                      const nextMonth = e.target.value;
                      setMonthFilter(nextMonth);
                      fetchSalaries(nextMonth);
                    }}
                  />
                  {monthFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setMonthFilter("");
                        fetchSalaries("");
                      }}
                      className="btn-secondary"
                    >
                      All Months
                    </button>
                  )}
                </div>
              </div>

              <form onSubmit={handleSalarySubmit} className="form-grid">
                <input
                  className="input"
                  placeholder="Employee ID (e.g. EMP01)"
                  value={salEmpId}
                  onChange={(e) => setSalEmpId(e.target.value)}
                />
                <input
                  className="input"
                  type="month"
                  value={salMonth}
                  onChange={(e) => setSalMonth(e.target.value)}
                />
                <input
                  className="input"
                  type="number"
                  min="0"
                  placeholder="Base Salary (₹)"
                  value={baseSalary}
                  onChange={(e) => setBaseSalary(e.target.value)}
                />
                <input
                  className="input"
                  type="number"
                  min="0"
                  placeholder="Allowances (₹)"
                  value={allowances}
                  onChange={(e) => setAllowances(e.target.value)}
                />
                <input
                  className="input"
                  type="number"
                  min="0"
                  placeholder="Deductions (₹)"
                  value={deductions}
                  onChange={(e) => setDeductions(e.target.value)}
                />
                <div className="net-preview">
                  Estimated Net Pay: ₹{previewNetPay.toLocaleString("en-IN")}
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn-primary">
                    Generate Slip
                  </button>
                </div>
              </form>

              {salaryList.length === 0 ? (
                <p className="empty-text">No salary records found.</p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th className="th">Employee</th>
                        <th className="th">Month</th>
                        <th className="th">Base</th>
                        <th className="th">Allowances</th>
                        <th className="th">Deductions</th>
                        <th className="th">Net Pay</th>
                        <th className="th">Status</th>
                        <th className="th">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {salaryList.map((slip) => (
                        <tr key={slip._id}>
                          <td className="td">
                            <strong className="att-emp-id">{slip.name}</strong>{" "}
                            <span className="emp-code">
                              ({slip.employeeId})
                            </span>
                          </td>
                          <td className="td">{slip.month}</td>
                          <td className="td">
                            ₹{Number(slip.baseSalary).toLocaleString("en-IN")}
                          </td>
                          <td className="td">
                            ₹{Number(slip.allowances).toLocaleString("en-IN")}
                          </td>
                          <td className="td">
                            ₹{Number(slip.deductions).toLocaleString("en-IN")}
                          </td>
                          <td className="td">
                            <strong className="att-emp-id">
                              ₹{Number(slip.netPay).toLocaleString("en-IN")}
                            </strong>
                          </td>
                          <td className="td">
                            <span className={getStatusBadgeClass(slip.status)}>
                              {slip.status}
                            </span>
                          </td>
                          <td className="td">
                            <div className="table-actions">
                              <button
                                type="button"
                                onClick={() => handleSalaryPayToggle(slip)}
                                className="btn-small"
                              >
                                {slip.status === "Paid"
                                  ? "Mark Pending"
                                  : "Mark Paid"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSalaryDelete(slip._id)}
                                className="btn-danger-small"
                              >
                                Delete
                              </button>
                            </div>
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
