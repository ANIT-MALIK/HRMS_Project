import { useEffect, useState } from "react";
import axios from "axios";

const EMP_API_URL = "http://localhost:4000/api/employees";
const ATT_API_URL = "http://localhost:4000/api/attendance";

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
    <div style={{ padding: "24px", fontFamily: "sans-serif", maxWidth: "850px" }}>
      <h1>HRMS Portal</h1>

      {errorMsg && (
        <p style={{ color: "crimson", fontWeight: "bold" }}>{errorMsg}</p>
      )}

      {/* EMPLOYEES SECTION */}
      <h2>Employees</h2>
      <form onSubmit={handleEmployeeSubmit} style={{ marginBottom: "20px" }}>
        <input
          placeholder="Employee ID (e.g. EMP01)"
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
          style={{ marginRight: "8px", marginBottom: "8px" }}
        />
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ marginRight: "8px", marginBottom: "8px" }}
        />
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ marginRight: "8px", marginBottom: "8px" }}
        />
        <input
          placeholder="Department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          style={{ marginRight: "8px", marginBottom: "8px" }}
        />
        <button type="submit">
          {editingId ? "Update Employee" : "Add Employee"}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={resetEmployeeForm}
            style={{ marginLeft: "8px" }}
          >
            Cancel
          </button>
        )}
      </form>

      {employees.length === 0 ? (
        <p>No employees found yet.</p>
      ) : (
        <ul style={{ paddingLeft: "18px", marginBottom: "32px" }}>
          {employees.map((emp) => (
            <li key={emp._id} style={{ marginBottom: "8px" }}>
              <strong>{emp.name}</strong> ({emp.employeeId}) — {emp.email} —{" "}
              {emp.department}
              <button
                type="button"
                onClick={() => handleEdit(emp)}
                style={{ marginLeft: "10px" }}
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(emp._id)}
                style={{ marginLeft: "6px" }}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <hr />

      {/* ATTENDANCE SECTION */}
      <h2>
        Attendance
        <button
          type="button"
          onClick={handleClearAttendance}
          style={{ marginLeft: "12px", fontSize: "14px" }}
        >
          Clear Log
        </button>
      </h2>

      <form onSubmit={handleAttendanceSubmit} style={{ marginBottom: "20px" }}>
        <input
          placeholder="Employee ID (e.g. EMP01)"
          value={attEmpId}
          onChange={(e) => setAttEmpId(e.target.value)}
          style={{ marginRight: "8px", marginBottom: "8px" }}
        />
        <input
          type="date"
          value={attDate}
          onChange={(e) => setAttDate(e.target.value)}
          style={{ marginRight: "8px", marginBottom: "8px" }}
        />
        <select
          value={attStatus}
          onChange={(e) => setAttStatus(e.target.value)}
          style={{ marginRight: "8px", marginBottom: "8px" }}
        >
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
          <option value="Leave">Leave</option>
        </select>
        <button type="submit">Mark Attendance</button>
      </form>

      {attendanceList.length === 0 ? (
        <p>No attendance records yet.</p>
      ) : (
        <ul style={{ paddingLeft: "18px" }}>
          {attendanceList.map((rec) => (
            <li key={rec._id} style={{ marginBottom: "8px" }}>
              <strong>{rec.employeeId}</strong> — {rec.date} —{" "}
              <strong>{rec.status}</strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
