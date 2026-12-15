import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import React, { useEffect, useRef, useState } from 'react';
import { aiApi } from '../services/api.js';

const categories = [
  ['colour', 'Colour harmony'],
  ['proportions', 'Fit & proportions'],
  ['coordination', 'Coordination'],
  ['occasion', 'Occasion'],
  ['weather', 'Weather suitability'],
];

export default function StyleCheck({ account }) {
  const inputRef = useRef(null);
  const [image, setImage] = useState('');
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [context, setContext] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [remaining, setRemaining] = useState(account?.plan === 'premium' ? null : 3);
  useEffect(() => {
    aiApi
      .styleCheckStatus()
      .then((data) => setRemaining(data.remaining))
      .catch(() => {});
  }, []);

  function choosePhoto(file) {
    setError('');
    setResult(null);
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError('Choose a photo smaller than 12 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const source = new Image();
      source.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 1400 / Math.max(source.width, source.height));
        canvas.width = Math.round(source.width * scale);
        canvas.height = Math.round(source.height * scale);
        canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
        setImage(canvas.toDataURL('image/jpeg', 0.82));
        setMimeType('image/jpeg');
      };
      source.onerror = () => setError('This image could not be opened. Try another photo.');
      source.src = reader.result;
    };
    reader.onerror = () => setError('The photo could not be read. Try again.');
    reader.readAsDataURL(file);
  }

  async function analyse() {
    if (!image || busy) return;
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const response = await aiApi.styleCheck({ imageBase64: image.split(',')[1], mimeType, context });
      setResult(response);
      if (response.remaining !== null && response.remaining !== undefined) setRemaining(response.remaining);
    } catch (e) {
      setError(e.message || 'Fit Check could not be completed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="style-check-page page-space">
      <p className="eyebrow">VELORA / AI FIT CHECK</p>
      <div className="style-check-heading">
        <div>
          <h1 className="page-title">The Fit Check.</h1>
          <p className="muted">
            One photograph. A thoughtful second opinion. Upload your look and receive a practical styling
            review.
          </p>
        </div>
        <div className="style-check-allowance">
          <strong>{account?.plan === 'premium' ? '∞' : (remaining ?? 3)}</strong>
          <span>{account?.plan === 'premium' ? 'UNLIMITED CHECKS' : 'FREE FIT CHECKS LEFT TODAY'}</span>
        </div>
      </div>
      <div className="style-check-layout">
        <div className="style-check-upload">
          <p className="eyebrow">01 / YOUR OUTFIT PHOTO</p>
          <button type="button" className="style-photo-frame" onClick={() => inputRef.current?.click()}>
            {image ? (
              <img src={image} alt="Your outfit preview" />
            ) : (
              <span>
                <b>＋</b>
                <strong>ADD YOUR OUTFIT PHOTO</strong>
                <small>Choose a clear, full-look photo · JPG, PNG or WebP</small>
              </span>
            )}
          </button>
          <Form.Control
            bsPrefix="app-control"
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            hidden
            onChange={(e) => choosePhoto(e.target.files?.[0])}
          />
          <Button bsPrefix="outline-button" type="button" onClick={() => inputRef.current?.click()}>
            {image ? 'CHANGE PHOTO' : 'CHOOSE PHOTO'}
          </Button>
          <label className="studio-label style-context">
            ANYTHING WE SHOULD KNOW?{' '}
            <Form.Control
              as="textarea"
              bsPrefix="app-control"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              maxLength={500}
              placeholder="e.g. Dinner outside in cool weather, smart-casual dress code…"
            />
          </label>
          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}
          <Button
            bsPrefix="dark-button style-analyse-button"
            disabled={!image || busy || (account?.plan !== 'premium' && remaining === 0)}
            onClick={analyse}
          >
            {busy ? 'REVIEWING YOUR LOOK…' : 'ANALYSE MY OUTFIT ↗'}
          </Button>
          <p className="style-privacy-note">
            Your photo is sent securely to the configured AI provider for analysis. It is not added to your
            public wardrobe.
          </p>
        </div>
        <div className="style-check-result">
          <p className="eyebrow">02 / YOUR FIT REPORT</p>
          {!result && !busy && (
            <div className="style-report-empty">
              <span>✳</span>
              <h2>Your report will appear here.</h2>
              <p>VELORA looks at colour, proportions, coordination, occasion and weather suitability.</p>
            </div>
          )}
          {busy && (
            <div className="style-report-empty">
              <span className="style-spinner">◌</span>
              <h2>Looking closely.</h2>
              <p>Your outfit is being reviewed. This usually takes a few moments.</p>
            </div>
          )}
          {result && (
            <div className="style-report">
              <div className="style-score-row">
                <div className="style-score-ring" style={{ '--score': `${result.score}%` }}>
                  <strong>{result.score}</strong>
                  <span>/ 100</span>
                </div>
                <div>
                  <span className="eyebrow">YOUR VELORA SCORE</span>
                  <h2>
                    {result.score >= 85
                      ? 'A very considered look.'
                      : result.score >= 70
                        ? 'A strong starting point.'
                        : result.score >= 50
                          ? 'Good pieces, room to refine.'
                          : 'Let’s bring the look together.'}
                  </h2>
                  <p>{result.summary}</p>
                </div>
              </div>
              <div className="style-category-scores">
                {categories.map(([key, label]) => (
                  <div key={key}>
                    <span>{label}</span>
                    <b>{result.categories?.[key] ?? 0}/100</b>
                    <i>
                      <em style={{ width: `${result.categories?.[key] ?? 0}%` }} />
                    </i>
                  </div>
                ))}
              </div>
              <div className="style-feedback-columns">
                <div>
                  <h3>What’s working</h3>
                  {(result.strengths || []).map((x, i) => (
                    <p key={i}>＋ {x}</p>
                  ))}
                </div>
                <div>
                  <h3>What to refine</h3>
                  {(result.improvements || []).map((x, i) => (
                    <p key={i}>↗ {x}</p>
                  ))}
                </div>
              </div>
              <div className="style-suggestions">
                <h3>VELORA suggests</h3>
                <ol>
                  {(result.suggestions || []).map((x, i) => (
                    <li key={i}>{x}</li>
                  ))}
                </ol>
              </div>
              <p className="style-provider-note">
                Analysed by {result.provider}. Fashion feedback is subjective; use the suggestions that feel
                right to you.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
