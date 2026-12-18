import mongoose from "mongoose";

const salarySchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    month: { type: String, required: true }, // e.g. "2026-12"
    baseSalary: { type: Number, required: true, min: 0 },
    allowances: { type: Number, default: 0, min: 0 },
    deductions: { type: Number, default: 0, min: 0 },
    netPay: { type: Number, required: true },
    status: { type: String, default: "Pending" }, // Pending, Paid
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

salarySchema.index({ employeeId: 1, month: 1 }, { unique: true });

export default mongoose.model("Salary", salarySchema);
