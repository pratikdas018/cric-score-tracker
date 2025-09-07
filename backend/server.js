import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import http from "http";
import { Server } from "socket.io";
import matchRoutes from "./routes/matchRoutes.js";
import Match from "./models/matchModel.js"; // ✅ Make sure this model exists

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// ✅ Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("MongoDB Connection Error:", err.message));

// ✅ Create HTTP server and attach Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // React app
    methods: ["GET", "POST"],
  },
});

// ✅ REST API Routes (optional)
app.use("/api/matches", matchRoutes);

// ✅ Socket.IO for real-time updates
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  const interval = setInterval(async () => {
    try {
      const matches = await Match.find({});

      // ✅ Transform DB data to frontend-friendly format
      const formattedMatches = matches.map((m) => ({
        teamA: m.team1,
        teamB: m.team2,
        runs: m.score.split("/")[0], // Extract runs from "283/9"
        wickets: m.wickets,
        overs: m.overs,
        status: m.status,
      }));

      // ✅ Emit only the formatted array
      io.emit("matchUpdate", formattedMatches);
    } catch (err) {
      console.error("Error fetching matches:", err.message);
      io.emit("matchUpdate", []); // Send empty array on error
    }
  }, 1000); // Every 1 second

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    clearInterval(interval);
  });
});

// ✅ Start the server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
