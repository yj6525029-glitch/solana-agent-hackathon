'use client';

import { useState } from 'react';

export default function Home() {
  const [spec, setSpec] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spec }),
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setResult({ error: 'Failed to generate' });
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
          Anchor Architect
        </h1>
        <p className="text-slate-400 mb-8">AI-Powered Solana Program Generator</p>

        <div className="bg-slate-800 rounded-xl p-6 mb-6 border border-slate-700">
          <label className="block text-sm font-medium mb-2 text-cyan-400">
            Describe your program:
          </label>
          <textarea
            value={spec}
            onChange={(e) => setSpec(e.target.value)}
            placeholder="A counter program that stores a number and lets users increment it..."
            className="w-full h-32 bg-slate-900 border border-slate-600 rounded-lg p-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
          />
          <button
            onClick={generate}
            disabled={loading || !spec}
            className="mt-4 px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-lg font-semibold disabled:opacity-50 hover:opacity-90 transition"
          >
            {loading ? 'Generating...' : 'Generate Program'}
          </button>
        </div>

        {result?.rust && (
          <div className="space-y-4">
            <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
              <h2 className="text-xl font-semibold mb-4 text-green-400">Generated Rust Code</h2>
              <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-sm font-mono text-cyan-300">
                {result.rust}
              </pre>
            </div>

            {result.explanation && (
              <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                <h2 className="text-xl font-semibold mb-2 text-yellow-400">Explanation</h2>
                <p className="text-slate-300">{result.explanation}</p>
              </div>
            )}

            {result.security && (
              <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                <h2 className="text-xl font-semibold mb-4 text-purple-400">Security Check</h2>
                <div className="space-y-2">
                  {result.security.passed?.map((p: string) => (
                    <div key={p} className="flex items-center gap-2 text-green-400">
                      <span>✓</span> <span>{p}</span>
                    </div>
                  ))}
                  {result.security.warnings?.map((w: string) => (
                    <div key={w} className="flex items-center gap-2 text-yellow-400">
                      <span>⚠</span> <span>{w}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
