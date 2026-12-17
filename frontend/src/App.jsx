import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:4000/api/employees";

function App() {
  const [employees, setEmployees] = useState([]);
  const [employeeId, setEmployeeId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchEmployees = async () => {
    try {
      setErrorMsg("");
      const res = await axios.get(API_URL);
      setEmployees(res.data);
    } catch (err) {
      console.error("Fetch error:", err);
      setErrorMsg("Could not load employees. Is backend running on port 4000?");
    }
  };

  useEffect(() => {
    let active = true;
    axios
      .get(API_URL)
      .then((res) => {
        if (active) setEmployees(res.data);
      })
      .catch((err) => {
        console.error("Initial fetch error:", err);
        if (active) {
          setErrorMsg("Could not load employees. Is backend running on port 4000?");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const resetForm = () => {
    setEmployeeId("");
    setName("");
    setEmail("");
    setDepartment("");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!employeeId || !name || !email) {
      alert("Please fill Employee ID, Name, and Email");
      return;
    }

    const payload = {
      employeeId,
      name,
      email,
      department: department || "General",
    };

    try {
      setErrorMsg("");
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, payload);
      } else {
        await axios.post(API_URL, payload);
      }
      resetForm();
      fetchEmployees();
    } catch (err) {
      console.error("Save error:", err);
      setErrorMsg("Failed to save employee. Check console or backend logs.");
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
      await axios.delete(`${API_URL}/${id}`);
      if (editingId === id) resetForm();
      fetchEmployees();
    } catch (err) {
      console.error("Delete error:", err);
      setErrorMsg("Failed to delete employee.");
    }
  };

  return (
    <div style={{ padding: "24px", fontFamily: "sans-serif", maxWidth: "800px" }}>
      <h1>HRMS Employee Portal</h1>

      {errorMsg && (
        <p style={{ color: "crimson", fontWeight: "bold" }}>{errorMsg}</p>
      )}

      <form onSubmit={handleSubmit} style={{ marginBottom: "24px" }}>
        <input
          placeholder="Employee ID (e.g. EMP02)"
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
            onClick={resetForm}
            style={{ marginLeft: "8px" }}
          >
            Cancel
          </button>
        )}
      </form>

      {employees.length === 0 ? (
        <p>No employees found yet.</p>
      ) : (
        <ul style={{ paddingLeft: "18px" }}>
          {employees.map((emp) => (
            <li key={emp._id} style={{ marginBottom: "10px" }}>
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
    </div>
  );
}

export default App;
