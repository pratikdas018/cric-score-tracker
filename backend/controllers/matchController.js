import axios from "axios";
import Match from "../models/matchModel.js";

export const getLiveMatches = async (req, res) => {
  try {
    // Fetching live cricket data from CricAPI or other sources
    const { data } = await axios.get(`https://api.cricapi.com/v1/currentMatches?apikey=${process.env.CRICKET_API_KEY}`);
    
    // Filter live matches
    const liveMatches = data.data.filter(match => match.matchType === "t20" || match.matchType === "odi");

    // Save/update in DB
    for (const match of liveMatches) {
      await Match.findOneAndUpdate(
        { matchId: match.id },
        {
          team1: match.teams[0],
          team2: match.teams[1],
          score: match.score[0]?.r + "/" + match.score[0]?.w,
          wickets: match.score[0]?.w,
          overs: match.score[0]?.o,
          status: match.status,
        },
        { upsert: true, new: true }
      );
    }

    res.json(liveMatches);
  } catch (error) {
    res.status(500).json({ message: "Error fetching live matches", error });
  }
};
