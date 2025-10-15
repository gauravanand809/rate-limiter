import mongoose from "mongoose";

const usageLogSchema = new mongoose.Schema({
  apiKey: String,
  timestamp: { type: Date, default: Date.now },
  route: String,
  status: { type: String, enum: ["allowed", "blocked"], default: "allowed" },
  responseTime: { type: Number, default: 0 },
  method: { type: String, default: 'GET' },
  ip: String,
  userAgent: String,
});

export default mongoose.model("UsageLog", usageLogSchema);
