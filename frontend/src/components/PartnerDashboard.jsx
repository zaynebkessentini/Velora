import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import React, { useMemo, useState } from 'react';
import { partnerApi } from '../services/api.js';
const plans = [
  {
    id: 'spotlight',
    name: 'Collection Spotlight',
    price: 79,
    period: 'per collection',
    desc: 'Feature up to 10 products in Shop the gaps for 30 days.',
  },
  {
    id: 'season',
    name: 'Season Edit',
    price: 199,
    period: 'per month',
    desc: 'Feature up to 30 products, with a dedicated brand edit.',
  },
  {
    id: 'premium',
    name: 'VELORA Select',
    price: 399,
    period: 'per month',
    desc: 'Premium placement, up to 60 products and campaign analytics.',
  },
];
export default function PartnerDashboard({ account, products, setProducts }) {
  const [name, setName] = useState(''),
    [description, setDescription] = useState(''),
    [price, setPrice] = useState(''),
    [url, setUrl] = useState(''),
    [file, setFile] = useState(''),
    [message, setMessage] = useState('');
  const [plan, setPlan] = useState('spotlight'),
    [billing, setBilling] = useState(account.billing || null);
  const brand = account.brand || account.name;
  const mine = products.filter((p) => String(p.ownerId) === String(account.id));
  const previouslyFeatured = mine.filter((p) => p.status === 'approved' || p.status === 'featured');
  async function submit(e) {
    e.preventDefault();
    if (!file) {
      setMessage('Please add a product photo first.');
      return;
    }
    try {
      const result = await partnerApi.submit({
        brand,
        name,
        description,
        price: price ? `${price}` : '',
        url,
        image: file,
        tag: 'PARTNER SUBMISSION',
      });
      setProducts((v) => [result.product, ...v]);
      setName('');
      setDescription('');
      setPrice('');
      setUrl('');
      setFile('');
      setMessage('Product submitted and saved in MongoDB Atlas for admin review.');
    } catch (err) {
      setMessage(err.message);
    }
  }
  function requestPayment() {
    const selected = plans.find((p) => p.id === plan);
    const req = {
      plan: selected.id,
      planName: selected.name,
      amount: selected.price,
      currency: 'TND',
      status: 'payment_setup_required',
      requestedAt: new Date().toISOString(),
    };
    setBilling(req);
    setMessage(
      `Your ${selected.name} request is saved. Online payment is not connected yet; no money has been charged.`,
    );
  }
  return (
    <section className="partner-page">
      <p className="eyebrow">PARTNER STUDIO / {brand.toUpperCase()}</p>
      <h1 className="page-title">
        Your next <i>collection.</i>
      </h1>
      <p className="muted">
        Manage your brand's submissions, see products previously featured by VELORA, and request paid
        placement for new collections.
      </p>
      <div className="partner-stats">
        <div>
          <b>{mine.length}</b>
          <span>SUBMITTED</span>
        </div>
        <div>
          <b>{mine.filter((p) => p.status === 'pending').length}</b>
          <span>IN REVIEW</span>
        </div>
        <div>
          <b>{previouslyFeatured.length}</b>
          <span>PREVIOUSLY FEATURED</span>
        </div>
      </div>
      <div className="partner-stats partner-analytics">
        <div>
          <b>{previouslyFeatured.length * 1240}</b>
          <span>DEMO IMPRESSIONS</span>
        </div>
        <div>
          <b>{previouslyFeatured.length * 37}</b>
          <span>DEMO CLICKS</span>
        </div>
        <div>
          <b>{previouslyFeatured.length ? '2.98%' : '—'}</b>
          <span>DEMO CLICK RATE</span>
        </div>
      </div>
      <p className="payment-footnote">
        Illustrative demo analytics only; these are not real campaign results.
      </p>
      <div className="partner-layout">
        <Form className="partner-form" onSubmit={submit}>
          <p className="eyebrow">NEW COLLECTION</p>
          <h2>Add a product</h2>
          <label className="auth-label">
            PRODUCT NAME
            <Form.Control
              bsPrefix="app-control"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Relaxed linen shirt"
            />
          </label>
          <label className="auth-label">
            DESCRIPTION
            <Form.Control
              as="textarea"
              bsPrefix="app-control"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Fabric, colour, fit and styling notes"
              rows="3"
            />
          </label>
          <label className="auth-label">
            PRICE & CURRENCY
            <Form.Control
              bsPrefix="app-control"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 89 TND"
            />
          </label>
          <label className="auth-label">
            PRODUCT PAGE URL
            <Form.Control
              bsPrefix="app-control"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://yourbrand.com/product"
            />
          </label>
          <label className="auth-label">
            PRODUCT PHOTO
            <Form.Control
              bsPrefix="app-control"
              required
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  if (!f.type.startsWith('image/')) {
                    setMessage('Please choose an image file.');
                    return;
                  }
                  if (f.size > 8 * 1024 * 1024) {
                    setMessage('Product photo must be smaller than 8 MB.');
                    return;
                  }
                  const reader = new FileReader();
                  reader.onload = () => {
                    const img = new Image();
                    img.onload = () => {
                      const canvas = document.createElement('canvas');
                      const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
                      canvas.width = Math.round(img.width * scale);
                      canvas.height = Math.round(img.height * scale);
                      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                      setFile(canvas.toDataURL('image/jpeg', 0.82));
                    };
                    img.src = reader.result;
                  };
                  reader.readAsDataURL(f);
                }
              }}
            />
          </label>
          {file && <img className="upload-preview" src={file} alt="Product preview" />}
          <Button bsPrefix="dark-button" type="submit">
            SUBMIT PRODUCT FOR REVIEW ↗
          </Button>
          {message && <p className="muted">{message}</p>}
        </Form>
        <div className="partner-submissions">
          <p className="eyebrow">YOUR BRAND ON VELORA</p>
          <h2>Previously featured</h2>
          <p className="muted">Products approved by VELORA and previously shown to our community.</p>
          {previouslyFeatured.length === 0 ? (
            <p className="empty-partner">
              No products have been featured yet. Once a submission is approved, it will appear here.
            </p>
          ) : (
            previouslyFeatured.map((p) => (
              <article className="submission" key={p.id}>
                <img src={p.image} alt={p.name} />
                <div>
                  <b>{p.name}</b>
                  <small>PREVIOUSLY FEATURED · {p.status.toUpperCase()}</small>
                </div>
              </article>
            ))
          )}
          <h2 className="submission-heading">Submission history</h2>
          {mine.length === 0 ? (
            <p className="muted">Your product submissions will appear here.</p>
          ) : (
            mine.map((p) => (
              <article className="submission" key={p.id}>
                <img src={p.image} alt={p.name} />
                <div>
                  <b>{p.name}</b>
                  <small>{p.status === 'pending' ? 'PENDING REVIEW' : p.status.toUpperCase()}</small>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
      <section className="partner-billing">
        <p className="eyebrow">PAID BRAND PLACEMENT</p>
        <h2>
          Be part of the <i>edit.</i>
        </h2>
        <p className="muted">
          Brands pay for curated product representation on VELORA. Choose a package to request a campaign;
          products still go through editorial review.
        </p>
        <div className="plan-grid">
          {plans.map((p) => (
            <button
              type="button"
              key={p.id}
              className={`plan-card ${plan === p.id ? 'plan-selected' : ''}`}
              onClick={() => setPlan(p.id)}
            >
              <span>{p.name}</span>
              <b>{p.price} TND</b>
              <small>{p.period}</small>
              <p>{p.desc}</p>
              <em>{plan === p.id ? 'SELECTED' : 'SELECT PACKAGE'}</em>
            </button>
          ))}
        </div>
        <Button bsPrefix="dark-button payment-request" onClick={requestPayment}>
          REQUEST THIS PLACEMENT ↗
        </Button>
        {billing && (
          <div className="billing-status">
            <b>{billing.planName}</b>
            <span>
              {billing.amount} {billing.currency} ·{' '}
              {billing.status === 'paid' ? 'PAID' : 'AWAITING PAYMENT INTEGRATION'}
            </span>
            <p>
              No charge has been made. A secure checkout provider must be connected before accepting real
              payments.
            </p>
          </div>
        )}
        <p className="payment-footnote">
          Prototype pricing for demonstration only. Final packages, tax, invoices and payment processing must
          be configured before launch.
        </p>
      </section>
    </section>
  );
}
