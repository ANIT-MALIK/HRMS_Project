import express from "express";
import Leave from "../models/leave.js";
import Employee from "../models/Employee.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== "ALL") {
      filter.status = req.query.status;
    }
    const leaves = await Leave.find(filter).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const cleanId = req.body.employeeId?.trim();
    const { fromDate, toDate, leaveType, reason } = req.body;

    if (!cleanId || !fromDate || !toDate) {
      return res
        .status(400)
        .json({ message: "Employee ID, From Date, and To Date are required" });
    }

    if (toDate < fromDate) {
      return res
        .status(400)
        .json({ message: "To Date cannot be earlier than From Date" });
    }

    const employee = await Employee.findOne({ employeeId: cleanId });
    if (!employee) {
      return res.status(404).json({ message: "Employee does not exist" });
    }

    const leave = new Leave({
      employeeId: employee.employeeId,
      name: employee.name,
      fromDate,
      toDate,
      leaveType: leaveType || "Casual",
      reason: reason?.trim() || "",
      status: "Pending",
    });

    const saved = await leave.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Pending", "Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid leave status" });
    }

    const updated = await Leave.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: "after", runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Leave.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Leave request not found" });
    }
    res.json({ message: "Leave request deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
