import express from "express";
import Attendance from "../models/attendance.js";
import Employee from "../models/Employee.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const records = await Attendance.find();
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const cleanId = req.body.employeeId?.trim();
    const { date, status } = req.body;

    if (!cleanId) {
      return res.status(400).json({ message: "Employee ID is required" });
    }

    const employee = await Employee.findOne({ employeeId: cleanId });
    if (!employee) {
      return res.status(404).json({ message: "Employee does not exist" });
    }

    const record = new Attendance({
      employeeId: employee.employeeId,
      name: employee.name,
      date,
      status,
    });

    const saved = await record.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/", async (req, res) => {
  try {
    await Attendance.deleteMany({});
    res.json({ message: "Attendance log cleared" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
