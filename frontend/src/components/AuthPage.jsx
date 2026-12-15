import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import React, { useState } from 'react';
export default function AuthPage({ mode, setMode, onAuth, onBack }) {
  const [form, setForm] = useState({
      name: '',
      email: '',
      password: '',
      accountType: 'user',
      brand: '',
      gender: 'male',
      plan: 'free',
    }),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const { name, email, password, accountType, brand, gender, plan } = form;
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const choose = (field, value) => setForm({ ...form, [field]: value });
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = await onAuth({ mode, ...form });
      if (result !== true) setError(result || 'Please check your details.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="auth-page">
      <div className="auth-aside">
        <p className="eyebrow">VELORA / MEMBERSHIP</p>
        <h1>
          Your style.
          <br />
          <i>Your space.</i>
        </h1>
        <p>
          A wardrobe that knows what you own, and a platform where independent labels can introduce what comes
          next.
        </p>
        <button className="text-link" onClick={onBack}>
          ← BACK TO DISCOVER
        </button>
      </div>
      <Form className="auth-card" onSubmit={handleSubmit}>
        <p className="eyebrow">{mode === 'signup' ? 'CREATE YOUR ACCOUNT' : 'WELCOME BACK'}</p>
        <h2>{mode === 'signup' ? 'Join the edit.' : 'Sign in.'}</h2>
        <p className="muted">
          {mode === 'signup'
            ? 'Choose how you want to use VELORA.'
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
                  onClick={() => choose('accountType', 'user')}
                >
                  <b>PERSONAL</b>
                  <span>Build my wardrobe</span>
                </button>
                <button
                  type="button"
                  className={accountType === 'partner' ? 'type-choice type-active' : 'type-choice'}
                  onClick={() => choose('accountType', 'partner')}
                >
                  <b>BRAND PARTNER</b>
                  <span>Submit collections</span>
                </button>
              </div>
            </label>
            <label className="auth-label">
              {accountType === 'partner' ? 'CONTACT NAME' : 'YOUR NAME'}
              <Form.Control
                bsPrefix="app-control"
                required
                name="name"
                value={name}
                onChange={handleChange}
                placeholder="Your name"
              />
            </label>
            {accountType === 'user' && (
              <label className="auth-label">
                WARDROBE
                <Form.Select bsPrefix="app-select" name="gender" value={gender} onChange={handleChange}>
                  <option value="male">Menswear</option>
                  <option value="female">Womenswear</option>
                </Form.Select>
              </label>
            )}
            {accountType === 'user' && (
              <label className="auth-label">
                MEMBERSHIP PLAN
                <div className="account-type">
                  <button
                    type="button"
                    className={plan === 'free' ? 'type-choice type-active' : 'type-choice'}
                    onClick={() => choose('plan', 'free')}
                  >
                    <b>FREE</b>
                    <span>3 Fit Checks each day</span>
                  </button>
                  <button
                    type="button"
                    className={plan === 'premium' ? 'type-choice type-active' : 'type-choice'}
                    onClick={() => choose('plan', 'premium')}
                  >
                    <b>PREMIUM</b>
                    <span>Unlimited Fit Checks and AI styling (19 TND / month)</span>
                  </button>
                </div>
                <small className="demo-note">
                  Premium asks for payment details right after sign-up (demo checkout, no real charge).
                </small>
              </label>
            )}
            {accountType === 'partner' && (
              <label className="auth-label">
                BRAND / LABEL NAME
                <Form.Control
                  bsPrefix="app-control"
                  required
                  name="brand"
                  value={brand}
                  onChange={handleChange}
                  placeholder="Your brand name"
                />
              </label>
            )}
          </>
        )}
        <label className="auth-label">
          EMAIL ADDRESS
          <Form.Control
            bsPrefix="app-control"
            required
            type="email"
            name="email"
            value={email}
            onChange={handleChange}
            placeholder="you@example.com"
          />
        </label>
        <label className="auth-label">
          PASSWORD
          <Form.Control
            bsPrefix="app-control"
            required
            minLength={8}
            type="password"
            name="password"
            value={password}
            onChange={handleChange}
            placeholder="At least 8 characters"
          />
        </label>
        {error && <p className="auth-error">{error}</p>}
        <Button bsPrefix="dark-button auth-submit" type="submit" disabled={busy}>
          {busy ? 'PLEASE WAIT…' : mode === 'signup' ? 'CREATE ACCOUNT' : 'SIGN IN'} <span>↗</span>
        </Button>
        <p className="auth-switch">
          {mode === 'signup' ? 'Already have an account?' : 'New to VELORA?'}{' '}
          <button type="button" onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
            {mode === 'signup' ? 'Sign in' : 'Create an account'}
          </button>
        </p>
        <small className="demo-note">
          Secure account authentication and cloud data are handled by the VELORA backend.
        </small>
      </Form>
    </section>
  );
}
