function extractFacts(text) {
    return {
        dates: text.match(/\b\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December)\b/gi) || [],
        times: text.match(/\b\d{1,2}(:\d{2})?\s*(AM|PM)\b/gi) || [],
        quantities: text.match(/\b\d+\s+packages\b/gi) || []
    };
}

function analyzeStatements(a, b) {
    const factsA = extractFacts(a);
    const factsB = extractFacts(b);
    const conflicts = [];

    for (const category of Object.keys(factsA)) {
        if (
            factsA[category].length === 1 &&
            factsB[category].length === 1 &&
            factsA[category][0].toLowerCase() !==
            factsB[category][0].toLowerCase()
        ) {
            conflicts.push({
                category: category,
                statementA: factsA[category][0],
                statementB: factsB[category][0],
                status: "Potential inconsistency"
            });
        }
    }

    return { factsA, factsB, conflicts };
}

module.exports = analyzeStatements;