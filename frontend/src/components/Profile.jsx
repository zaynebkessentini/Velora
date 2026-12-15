// Profile page for personal accounts: plan, today's AI usage and the Premium purchase.
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Button from 'react-bootstrap/Button';
import { subscriptionApi } from '../services/api.js';
import PaymentModal, { PREMIUM_PRICE } from './PaymentModal.jsx';
import { Loading, Message } from './Status.jsx';

const usageText = ({ used, limit }) => (limit === null ? `${used} / ∞` : `${used} / ${limit}`);

function Profile({ account, onAccountUpdate }) {
  const { state } = useLocation();
  const [subscription, setSubscription] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [paying, setPaying] = useState(Boolean(state?.upgrade));

  const load = () =>
    subscriptionApi
      .get()
      .then(setSubscription)
      .catch((error) => setFeedback({ type: 'danger', text: error.message }));
  useEffect(() => {
    load();
  }, []);

  const handlePurchased = (user) => {
    onAccountUpdate(user);
    setPaying(false);
    setFeedback({ type: 'success', text: 'Payment accepted. Welcome to Premium!' });
    load();
  };

  const premium = account.plan === 'premium';
  return (
    <section className="page-space">
      <p className="eyebrow">MY ACCOUNT / {account.email.toUpperCase()}</p>
      <h1 className="page-title">
        Hello, <i>{account.name.split(' ')[0]}.</i>
      </h1>
      <Message feedback={feedback} />
      <div className="profile-plan">
        <div>
          <p className="eyebrow">YOUR PLAN</p>
          <h2>{premium ? 'Premium' : 'Free'}</h2>
          <p className="muted">
            {premium
              ? `Active since ${subscription?.premiumSince ? new Date(subscription.premiumSince).toLocaleDateString() : 'today'}. Unlimited AI.`
              : `Free includes 3 Fit Checks and 1 AI outfit a day. Premium is ${PREMIUM_PRICE}.`}
          </p>
        </div>
        {!premium && (
          <Button bsPrefix="dark-button" onClick={() => setPaying(true)}>
            GET PREMIUM ↗
          </Button>
        )}
      </div>
      {!subscription && <Loading text="Loading your usage…" />}
      {subscription && (
        <div className="partner-stats">
          <div>
            <b>{usageText(subscription.usage.fitChecks)}</b>
            <span>FIT CHECKS TODAY</span>
          </div>
          <div>
            <b>{usageText(subscription.usage.outfits)}</b>
            <span>AI OUTFITS TODAY</span>
          </div>
          <div>
            <b>{premium ? 'PREMIUM' : 'FREE'}</b>
            <span>CURRENT PLAN</span>
          </div>
        </div>
      )}
      {paying && <PaymentModal onClose={() => setPaying(false)} onPurchased={handlePurchased} />}
    </section>
  );
}

export default Profile;
