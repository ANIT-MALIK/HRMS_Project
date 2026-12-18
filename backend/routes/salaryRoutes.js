import express from "express";
import Salary from "../models/salary.js";
import Employee from "../models/Employee.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.month) {
      filter.month = req.query.month;
    }
    const salaries = await Salary.find(filter).sort({ createdAt: -1 });
    res.json(salaries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const cleanId = req.body.employeeId?.trim();
    const month = req.body.month?.trim();
    const baseSalary = Number(req.body.baseSalary);
    const allowances = Number(req.body.allowances ?? 0);
    const deductions = Number(req.body.deductions ?? 0);

    if (!cleanId || !month || Number.isNaN(baseSalary)) {
      return res
        .status(400)
        .json({ message: "Employee ID, Month, and Base Salary are required" });
    }

    if (baseSalary < 0 || allowances < 0 || deductions < 0) {
      return res
        .status(400)
        .json({ message: "Salary amounts cannot be negative" });
    }

    const employee = await Employee.findOne({ employeeId: cleanId });
    if (!employee) {
      return res.status(404).json({ message: "Employee does not exist" });
    }

    const netPay = baseSalary + allowances - deductions;

    const slip = new Salary({
      employeeId: employee.employeeId,
      name: employee.name,
      month,
      baseSalary,
      allowances,
      deductions,
      netPay,
      status: "Pending",
    });

    const saved = await slip.save();
    res.status(201).json(saved);
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(400)
        .json({ message: "Salary slip already exists for this employee and month" });
    }
    res.status(400).json({ message: err.message });
  }
});

router.patch("/:id/pay", async (req, res) => {
  try {
    const status = req.body.status === "Pending" ? "Pending" : "Paid";
    const updated = await Salary.findByIdAndUpdate(
      req.params.id,
      {
        status,
        paidAt: status === "Paid" ? new Date() : null,
      },
      { returnDocument: "after", runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Salary record not found" });
    }

    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Salary.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Salary record not found" });
    }
    res.json({ message: "Salary record deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
