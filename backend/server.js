const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { PDFParse } = require("pdf-parse");
const analyzeStatements = require("./services/analyzer");
const analyzeAI = require("./services/aiAnalyzer");

const app = express();

const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("CrossCheck IQ Backend is Running");
});

app.post("/api/extract-pdf", upload.single("file"), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "No PDF uploaded" });
    }

    try {
        const parser = new PDFParse({ data: req.file.buffer });
        const data = await parser.getText();
        await parser.destroy();

        res.json({ text: data.text });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ error: "Could not read this PDF" });
    }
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

    const splitSentences = t =>
        t.split(/(?<=[.!?])\s+/).filter(s => s.trim());

    const pairs = [];
    try {
        for (const a of splitSentences(statementA)) {
            for (const b of splitSentences(statementB)) {
                const ai = await analyzeAI(a, b);
                pairs.push({ statementA: a, statementB: b, ai });
            }
        }
    } catch (error) {
        console.error(error.message);
    }

    result.contradictions = pairs
        .filter(p => p.ai.contradiction > 0.5)
        .sort((x, y) => y.ai.contradiction - x.ai.contradiction);

    result.ai = pairs.length
        ? pairs.reduce(
            (best, p) => (p.ai.contradiction > best.contradiction ? p.ai : best),
            { contradiction: -1 }
        )
        : null;

    res.json(result);
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});