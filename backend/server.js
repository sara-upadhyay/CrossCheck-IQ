const express = require("express");
const cors = require("cors");
const analyzeStatements = require("./services/analyzer");
const analyzeAI = require("./services/aiAnalyzer");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("CrossCheck IQ Backend is Running");
});

app.post("/api/analyze", async (req, res) => {
    const { statementA, statementB } = req.body;

    if (
        typeof statementA !== "string" ||
        typeof statementB !== "string" ||
        !statementA.trim() ||
        !statementB.trim()
    ) {
        return res.status(400).json({
            error: "Both statements are required"
        });
    }

    const result = analyzeStatements(statementA, statementB);

    try {
        result.ai = await analyzeAI(statementA, statementB);
    } catch (error) {
        console.error(error.message);
        result.ai = null;
    }

    res.json(result);
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});