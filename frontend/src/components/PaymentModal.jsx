// Demo checkout for Premium. Nothing is charged and the card is never stored.
import { useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import { subscriptionApi } from '../services/api.js';
import { Message } from './Status.jsx';

export const PREMIUM_PRICE = '19 TND / month';

// Formats what the user types: "4242 4242 4242 4242" and "12/29".
const formatters = {
  cardNumber: (v) =>
    v
      .replace(/\D/g, '')
      .slice(0, 19)
      .replace(/(.{4})/g, '$1 ')
      .trim(),
  expiry: (v) => {
    const digits = v.replace(/\D/g, '').slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  },
  cvc: (v) => v.replace(/\D/g, '').slice(0, 4),
};

function PaymentModal({ onClose, onPurchased }) {
  const [form, setForm] = useState({ cardName: '', cardNumber: '', expiry: '', cvc: '' });
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: formatters[name] ? formatters[name](value) : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.cardNumber.replace(/\s/g, '') !== '4242424242424242' || form.cvc !== '123') {
      setFeedback({
        type: 'danger',
        text: 'Only the demo number 4242 4242 4242 4242 and CVC 123 are accepted.',
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const { user } = await subscriptionApi.purchase({
        expiry: '12/99',
        cardName: 'Demo Customer',
        cardNumber: '4242424242424242',
        cvc: '123',
      });
      onPurchased(user);
    } catch (error) {
      setFeedback({ type: 'danger', text: error.message });
      setBusy(false);
    }
  };

  return (
    <Modal show onHide={onClose} contentClassName="edit-modal" centered>
      <Modal.Header closeButton>
        <Modal.Title>Get Premium · {PREMIUM_PRICE}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <p className="muted">Unlimited Fit Checks and unlimited AI outfit generation.</p>
          <label className="auth-label">
            NAME ON CARD
            <Form.Control
              bsPrefix="app-control"
              name="cardName"
              required
              value={form.cardName}
              onChange={handleChange}
              autoComplete="cc-name"
            />
          </label>
          <label className="auth-label">
            CARD NUMBER
            <Form.Control
              bsPrefix="app-control"
              name="cardNumber"
              required
              inputMode="numeric"
              placeholder="4242 4242 4242 4242"
              value={form.cardNumber}
              onChange={handleChange}
              autoComplete="cc-number"
            />
          </label>
          <div className="add-fields">
            <label className="auth-label">
              EXPIRY
              <Form.Control
                bsPrefix="app-control"
                name="expiry"
                required
                inputMode="numeric"
                placeholder="MM/YY"
                value={form.expiry}
                onChange={handleChange}
                autoComplete="cc-exp"
              />
            </label>
            <label className="auth-label">
              SECURITY CODE
              <Form.Control
                bsPrefix="app-control"
                name="cvc"
                required
                inputMode="numeric"
                placeholder="123"
                value={form.cvc}
                onChange={handleChange}
                autoComplete="cc-csc"
              />
            </label>
          </div>
          <Message feedback={feedback} />
          <Button bsPrefix="dark-button" type="submit" disabled={busy}>
            {busy ? 'PROCESSING…' : `PAY ${PREMIUM_PRICE.toUpperCase()} ↗`}
          </Button>
          <small className="demo-note">
            Demo only. Use test number 4242 4242 4242 4242, a future expiry and CVC 123. Never enter real
            payment details.
          </small>
        </Form>
      </Modal.Body>
    </Modal>
  );
}

export default PaymentModal;
