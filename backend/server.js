import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import dns from "node:dns/promises";
import employeeRoutes from "./routes/employeeRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import leaveRoutes from "./routes/leaveRoutes.js";
import salaryRoutes from "./routes/salaryRoutes.js";
import cors from "cors";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

dotenv.config();
const app = express();
const port = 4000;

app.use(cors());
app.use(express.json());

app.use("/api/employees", employeeRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/salaries", salaryRoutes);

app.get("/employee", (req, res) => {
  res.send("Employee management system");
});

app.post("/employee", (req, res) => {
  console.log(req.body);
  res.send("Employee added successfully!");
});

connectDB();

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
