let modelPromise;

async function loadModel() {
    const {
        AutoTokenizer,
        AutoModelForSequenceClassification
    } = await import("@huggingface/transformers");

    const name = "Xenova/mobilebert-uncased-mnli";

    const tokenizer = await AutoTokenizer.from_pretrained(name);

    const model = await AutoModelForSequenceClassification
        .from_pretrained(name);

    return { tokenizer, model };
}

async function analyzeAI(a, b) {
    modelPromise ??= loadModel();

    const { tokenizer, model } = await modelPromise;

    const inputs = tokenizer(a, {
        text_pair: b,
        truncation: true,
        max_length: 512
    });

    const { logits } = await model(inputs);

    const values = Array.from(logits.data);
    const max = Math.max(...values);
    const exp = values.map(v => Math.exp(v - max));
    const sum = exp.reduce((a, b) => a + b, 0);

    return {
        contradiction: exp[0] / sum,
        neutral: exp[1] / sum,
        entailment: exp[2] / sum
    };
}

module.exports = analyzeAI;