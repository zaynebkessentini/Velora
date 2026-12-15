// Popup for the admin to create or edit an account.
import { useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';

function UserFormModal({ user, onSave, onClose }) {
  const editing = Boolean(user);
  const [form, setForm] = useState({
    accountType: user?.accountType || 'user',
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    gender: user?.gender || 'male',
    plan: user?.plan || 'free',
    brand: user?.brand || '',
    sponsorTier: user?.sponsorTier || 0,
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isPartner = form.accountType === 'partner';

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    // Send only the fields that belong to this type of account. An empty password keeps the old one.
    const body = { name: form.name, email: form.email, gender: form.gender };
    if (form.password || !editing) body.password = form.password;
    if (isPartner) Object.assign(body, { brand: form.brand, sponsorTier: Number(form.sponsorTier) });
    else body.plan = form.plan;
    if (!editing) body.accountType = form.accountType;
    const result = await onSave(body);
    if (result === true) onClose();
    else {
      setError(result);
      setBusy(false);
    }
  };

  return (
    <Modal show onHide={onClose} contentClassName="edit-modal" centered scrollable>
      <Modal.Header closeButton>
        <Modal.Title>{editing ? 'Edit account' : 'Add account'}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          {!editing && (
            <label className="auth-label">
              ACCOUNT TYPE
              <Form.Select
                bsPrefix="app-select"
                name="accountType"
                value={form.accountType}
                onChange={handleChange}
              >
                <option value="user">Personal user</option>
                <option value="partner">Shop (brand partner)</option>
              </Form.Select>
            </label>
          )}
          <label className="auth-label">
            NAME
            <Form.Control
              bsPrefix="app-control"
              name="name"
              required
              value={form.name}
              onChange={handleChange}
            />
          </label>
          <label className="auth-label">
            EMAIL
            <Form.Control
              bsPrefix="app-control"
              type="email"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
            />
          </label>
          <label className="auth-label">
            {editing ? 'NEW PASSWORD (LEAVE EMPTY TO KEEP)' : 'PASSWORD'}
            <Form.Control
              bsPrefix="app-control"
              type="password"
              name="password"
              required={!editing}
              minLength={8}
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
            />
          </label>
          {isPartner ? (
            <>
              <label className="auth-label">
                BRAND NAME
                <Form.Control
                  bsPrefix="app-control"
                  name="brand"
                  required
                  value={form.brand}
                  onChange={handleChange}
                />
              </label>
              <label className="auth-label">
                SPONSOR PACKAGE
                <Form.Select
                  bsPrefix="app-select"
                  name="sponsorTier"
                  value={form.sponsorTier}
                  onChange={handleChange}
                >
                  <option value={0}>None</option>
                  <option value={1}>Package 1</option>
                  <option value={2}>Package 2</option>
                  <option value={3}>Package 3 (top)</option>
                </Form.Select>
              </label>
            </>
          ) : (
            <label className="auth-label">
              PLAN
              <Form.Select bsPrefix="app-select" name="plan" value={form.plan} onChange={handleChange}>
                <option value="free">Free</option>
                <option value="premium">Premium</option>
              </Form.Select>
            </label>
          )}
          {error && <p className="auth-error">{error}</p>}
          <Button bsPrefix="dark-button" type="submit" disabled={busy}>
            {busy ? 'SAVING…' : editing ? 'SAVE CHANGES' : 'CREATE ACCOUNT'}
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
}

export default UserFormModal;
