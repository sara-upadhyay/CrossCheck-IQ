const express = require("express");
const cors = require("cors");
const analyzeStatements = require("./services/analyzer");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("CrossCheck IQ Backend is Running");
});

app.post("/api/analyze", (req, res) => {
    const { statementA, statementB } = req.body;

    if (!statementA || !statementB) {
        return res.status(400).json({
            error: "Both statements are required"
        });
    }

    const result = analyzeStatements(statementA, statementB);

    res.json(result);
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});