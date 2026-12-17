import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true },
    name: { type: String, required: true },
    date: { type: String, required: true },
    status: { type: String, default: "Present" }, // Present, Absent, Leave
  },
  { timestamps: true }
);

export default mongoose.model("Attendance", attendanceSchema);
