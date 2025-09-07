import mongoose from "mongoose";

const matchSchema = new mongoose.Schema({
  matchId: String,
  team1: String,
  team2: String,
  score: String,
  wickets: Number,
  overs: Number,
  status: String,
  lastUpdated: { type: Date, default: Date.now },
});

export default mongoose.model("Match", matchSchema);
