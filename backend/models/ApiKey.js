import mongoose from "mongoose";

const apiKeySchema = new mongoose.Schema({
  key: { type: String, unique: true, required: true },
  owner: String,
  perMinute: { type: Number, default: 100 },
  perDay: { type: Number, default: 1000 },
});

export default mongoose.model("ApiKey", apiKeySchema);
