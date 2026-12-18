import mongoose from "mongoose";

const leaveSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    fromDate: { type: String, required: true },
    toDate: { type: String, required: true },
    leaveType: { type: String, default: "Casual" }, // Casual, Sick, Paid
    reason: { type: String, default: "" },
    status: { type: String, default: "Pending" }, // Pending, Approved, Rejected
  },
  { timestamps: true }
);

export default mongoose.model("Leave", leaveSchema);
