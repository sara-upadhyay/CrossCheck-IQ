import { useState } from "react";
import axios from "axios";
import { ShieldCheck, AlertTriangle, ScanSearch } from "lucide-react";

function App() {
  const [statementA, setStatementA] = useState("");
  const [statementB, setStatementB] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API = import.meta.env.VITE_API_URL;

  const analyze = async () => {
    if (!statementA.trim() || !statementB.trim()) {
      setError("Please enter both statements.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await axios.post(`${API}/api/analyze`, {
        statementA,
        statementB,
      });
      setResult(response.data);
    } catch (err) {
      setError("Analysis failed. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleFile = async (file, setter) => {
    if (!file) return;

    const form = new FormData();
    form.append("file", file);

    try {
      const response = await axios.post(`${API}/api/extract-pdf`, form);
      setter(response.data.text);
    } catch (err) {
      setError("Could not read the PDF.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
      <header className="flex items-center gap-3 border-b border-slate-800 pb-5">
        <ShieldCheck size={36} className="text-blue-400" />
        <h1 className="text-3xl font-bold">CrossCheck IQ</h1>
      </header>

      <main className="max-w-6xl mx-auto mt-10">
        <h2 className="text-4xl font-bold text-center">
          Cross-Statement Analysis
        </h2>

        <p className="text-slate-400 text-center mt-3">
          Every statement. Every detail. Cross-checked.
        </p>

        <div className="grid md:grid-cols-2 gap-6 mt-10">
          <div className="bg-slate-900 p-6 rounded-xl">
            <h3 className="text-xl font-semibold mb-4">Statement A</h3>

            <textarea
              value={statementA}
              onChange={(e) => setStatementA(e.target.value)}
              placeholder="Enter first statement or upload a PDF..."
              className="w-full h-52 bg-slate-800 rounded-lg p-4 outline-none"
            />

            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => handleFile(e.target.files[0], setStatementA)}
              className="mt-3 text-sm text-slate-400"
            />
          </div>

          <div className="bg-slate-900 p-6 rounded-xl">
            <h3 className="text-xl font-semibold mb-4">Statement B</h3>

            <textarea
              value={statementB}
              onChange={(e) => setStatementB(e.target.value)}
              placeholder="Enter second statement or upload a PDF..."
              className="w-full h-52 bg-slate-800 rounded-lg p-4 outline-none"
            />

            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => handleFile(e.target.files[0], setStatementB)}
              className="mt-3 text-sm text-slate-400"
            />
          </div>
        </div>

        <button
          onClick={analyze}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-8 py-3 rounded-lg flex items-center gap-2 mx-auto mt-6"
        >
          <ScanSearch size={20} />
          {loading ? "Analyzing..." : "Analyze Statements"}
        </button>

        {error && <p className="text-red-400 text-center mt-4">{error}</p>}

        {result && (
          <div className="mt-10">
            <h2 className="text-2xl font-bold mb-5">Analysis Results</h2>

            <div className="bg-slate-900 p-6 rounded-xl mb-6">
              <p className="text-slate-400">Potential Inconsistencies</p>
              <h3 className="text-4xl font-bold text-orange-400">
                {result.conflicts.length}
              </h3>
            </div>

            {result.conflicts.length === 0 && (
              <p className="text-green-400">
                No inconsistencies detected by the current rules.
              </p>
            )}

            {result.conflicts.map((conflict, index) => (
              <div
                key={index}
                className="bg-slate-900 border border-slate-700 p-6 rounded-xl mb-4"
              >
                <h3 className="flex items-center gap-2 text-orange-400 text-xl capitalize">
                  <AlertTriangle size={20} />
                  {conflict.category} mismatch
                </h3>

                <div className="grid md:grid-cols-2 gap-4 mt-4">
                  <div className="bg-slate-800 p-4 rounded-lg">
                    <p className="text-slate-400">Statement A</p>
                    <p>{conflict.statementA}</p>
                  </div>
                  <div className="bg-slate-800 p-4 rounded-lg">
                    <p className="text-slate-400">Statement B</p>
                    <p>{conflict.statementB}</p>
                  </div>
                </div>
              </div>
            ))}

            {result.ai && (
              <div className="bg-slate-900 border border-blue-500/30 p-6 rounded-xl mb-6">
                <h3 className="text-xl font-bold text-blue-400 mb-5">
                  Strongest Pair Analysis
                </h3>

                {Object.entries(result.ai).map(([label, score]) => (
                  <div key={label} className="mb-4">
                    <div className="flex justify-between mb-2">
                      <span className="capitalize">{label}</span>
                      <span>{(score * 100).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full ${
                          label === "contradiction"
                            ? "bg-red-500"
                            : label === "entailment"
                            ? "bg-green-500"
                            : "bg-yellow-500"
                        }`}
                        style={{ width: `${score * 100}%` }}
                      />
                    </div>
                  </div>
                ))}

                <p className="text-sm text-slate-400 mt-4">
                  Model estimates require human verification.
                </p>
              </div>
            )}

            {result.contradictions?.length > 0 && (
              <div className="mt-6">
                <h3 className="text-xl font-bold text-red-400 mb-4">
                  Sentence-Level Contradictions
                </h3>
                {result.contradictions.map((c, i) => (
                  <div
                    key={i}
                    className="bg-slate-900 border border-red-500/40 p-4 rounded-xl mb-3"
                  >
                    <p className="text-slate-400 text-sm">A: {c.statementA}</p>
                    <p className="text-slate-400 text-sm">B: {c.statementB}</p>
                    <p className="text-red-400 mt-2">
                      Contradiction: {(c.ai.contradiction * 100).toFixed(1)}%
                    </p>
                  </div>
                ))}
              </div>
            )}

            <p className="text-slate-400 text-sm mt-5">
              Potential inconsistencies require human review.
              They are not proof of wrongdoing.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;