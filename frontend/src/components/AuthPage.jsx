import React, {useState} from 'react';

export default function AuthPage({onSubmit, user, onLogout}) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState('user');
  const [brand, setBrand] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <section className="account"><h1>Your account</h1><p>Signed in as {user.name} ({user.email}).</p><button onClick={onLogout}>Sign out</button></section>;

  async function submit(event) {
    event.preventDefault();
    setMessage('');
    if (mode === 'signup' && name.trim().length < 2) return setMessage('Enter your name.');
    if (password.length < 8) return setMessage('Password must be at least 8 characters.');
    setBusy(true);
    try { await onSubmit(mode, {name: name.trim(), email: email.trim(), password, accountType, brand: brand.trim()}); setPassword(''); }
    catch (error) { setMessage(error.message || 'Account request failed.'); }
    finally { setBusy(false); }
  }

  return <section className="account"><h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
    <p>Keep your wardrobe close, wherever you go.</p>
    <form onSubmit={submit}>
      {mode === 'signup' && <label>Name<input required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></label>}
      {mode === 'signup' && <label>Account type<select value={accountType} onChange={e => setAccountType(e.target.value)}><option value="user">Personal wardrobe</option><option value="partner">Brand partner</option></select></label>}
      {mode === 'signup' && accountType === 'partner' && <label>Brand name<input required maxLength={100} value={brand} onChange={e => setBrand(e.target.value)}/></label>}
      <label>Email<input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>Password<input required type="password" minLength={8} maxLength={128} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} /></label>
      <button disabled={busy} type="submit">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
    </form>
    {message && <p role="alert">{message}</p>}
    <button className="link-button" onClick={() => {setMode(mode === 'login' ? 'signup' : 'login'); setMessage('');}}>{mode === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in'}</button>
  </section>;
}
