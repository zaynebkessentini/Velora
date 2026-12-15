import React, { useState } from 'react';
export default function AuthPage({ mode, setMode, onAuth, onBack }) {
  const [name, setName] = useState(''),
    [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [accountType, setAccountType] = useState('user'),
    [brand, setBrand] = useState(''),
    [gender, setGender] = useState('male'),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setError('');
    if (mode === 'signup' && new TextEncoder().encode(password).length > 72) {
      setError('Password exceeds 72 bytes. Please shorten it.');
      return;
    }
    setBusy(true);
    try {
      const result = await onAuth({ mode, name, email, password, accountType, brand, gender });
      if (result !== true) setError(result || 'Please check your details.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="auth-page">
      <div className="auth-aside">
        <p className="eyebrow">Velora / MEMBERSHIP</p>
        <h1>
          Your style.
          <br />
          <i>Your space.</i>
        </h1>
        <p>
          A wardrobe that knows what you own, and a platform where independent labels can introduce
          what comes next.
        </p>
        <button className="text-link" onClick={onBack}>
          ← BACK TO DISCOVER
        </button>
      </div>
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">{mode === 'signup' ? 'CREATE YOUR ACCOUNT' : 'WELCOME BACK'}</p>
        <h2>{mode === 'signup' ? 'Join the edit.' : 'Sign in.'}</h2>
        <p className="muted">
          {mode === 'signup'
            ? 'Choose how you want to use Velora.'
            : 'Access your wardrobe or partner studio.'}
        </p>
        {mode === 'signup' && (
          <>
            <label className="auth-label">
              ACCOUNT TYPE
              <div className="account-type">
                <button
                  type="button"
                  className={accountType === 'user' ? 'type-choice type-active' : 'type-choice'}
                  onClick={() => setAccountType('user')}
                >
                  <b>PERSONAL</b>
                  <span>Build my wardrobe</span>
                </button>
                <button
                  type="button"
                  className={accountType === 'partner' ? 'type-choice type-active' : 'type-choice'}
                  onClick={() => setAccountType('partner')}
                >
                  <b>BRAND PARTNER</b>
                  <span>Submit collections</span>
                </button>
              </div>
            </label>
            <label className="auth-label">
              {accountType === 'partner' ? 'CONTACT NAME' : 'YOUR NAME'}
              <input
                required
                minLength={2}
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </label>
            {accountType === 'user' && (
              <label className="auth-label">
                WARDROBE
                <select value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option value="male">Menswear</option>
                  <option value="female">Womenswear</option>
                </select>
              </label>
            )}
            {accountType === 'partner' && (
              <label className="auth-label">
                BRAND / LABEL NAME
                <input
                  required
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Your brand name"
                />
              </label>
            )}
          </>
        )}
        <label className="auth-label">
          EMAIL ADDRESS
          <input
            required
            maxLength={254}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label className="auth-label">
          PASSWORD
          <input
            required
            minLength={8}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
          />
        </label>
        {error && (
          <p role="alert" className="auth-error">
            {error}
          </p>
        )}
        <button className="dark-button auth-submit" type="submit" disabled={busy}>
          {busy ? 'PLEASE WAIT…' : mode === 'signup' ? 'CREATE ACCOUNT' : 'SIGN IN'} <span>↗</span>
        </button>
        <p className="auth-switch">
          {mode === 'signup' ? 'Already have an account?' : 'New to Velora?'}{' '}
          <button type="button" onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
            {mode === 'signup' ? 'Sign in' : 'Create an account'}
          </button>
        </p>
        <small className="demo-note">
          Secure account authentication and cloud data are handled by the Velora backend.
        </small>
      </form>
    </section>
  );
}
