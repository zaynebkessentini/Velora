import React, { useState } from 'react';

export default function WardrobeGaps({ onAnalyze }) {
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function analyze() {
    setBusy(true); setError('');
    try { setResult(await onAnalyze()); }
    catch (reason) { setError(reason.message || 'Could not analyze wardrobe.'); }
    finally { setBusy(false); }
  }
  return <section><h2>Wardrobe gaps</h2><p>Find categories that may limit outfit choices.</p><button type="button" onClick={analyze} disabled={busy}>{busy ? 'Checking…' : 'Analyze my wardrobe'}</button>{error && <p role="alert">{error}</p>}{result && <><p>{result.analysis}</p>{result.gaps.length ? <ul>{result.gaps.map(gap => <li key={gap}>{gap}</li>)}</ul> : <p>No essential gaps found.</p>}</>}</section>;
}
