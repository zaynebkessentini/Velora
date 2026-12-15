import React, { useState } from 'react';

// Product imagery and links point to live retailer product pages. Prices are shown
// only as captured examples and should be refreshed before a public launch.
const products = [
  {
    brand: 'ZARA',
    name: 'Regular fit overshirt',
    price: 'US$119.00',
    colour: 'Light beige',
    fabric: 'Cotton, lyocell and linen blend',
    image:
      'https://static.zara.net/assets/public/1c7d/f1ce/fbbf434dbef5/a35b35ec6868/06345300721-p/06345300721-p.jpg?f=auto&ts=1789636552449&w=560',
    url: 'https://www.zara.com/us/en/regular-fit-overshirt-p06345300.html',
    tag: 'NEW SEASON',
    note: 'A light neutral overshirt with a relaxed, versatile shape.',
  },
  {
    brand: 'MANGO',
    name: 'Check wool-blend overshirt',
    price: 'US$79.99',
    was: 'US$119.99',
    colour: 'Sand',
    fabric: 'Wool blend · recycled wool',
    image: 'https://media.mango.com/is/image/punto/27071230-07-001?wid=1200',
    url: 'https://shop.mango.com/tz/en/p/men/overshirts/check/check-wool-blend-overshirt/27071230/07/00',
    tag: 'WARDROBE GAP',
    note: 'A textured layer that works over a white tee with denim or tailored trousers.',
  },
  {
    brand: 'MANGO',
    name: '100% linen overshirt with pockets',
    price: 'US$139.99',
    colour: 'Ivory white',
    fabric: '100% linen',
    image: 'https://media.mango.com/is/image/punto/87015922-04-001?wid=1200',
    url: 'https://shop.mango.com/ne/en/p/men/jackets-and-overshirts/100-linen-overshirt-with-pockets/87015922/04/00',
    tag: 'LIGHTWEIGHT LAYER',
    note: 'A breathable, easy layer for warmer days and relaxed smart-casual outfits.',
  },
];
export default function ShopGaps({ partnerProducts = [], onAnalyzeGaps = null, limit = 24 }) {
  const [showSponsored, setShowSponsored] = useState(true),
    [analysis, setAnalysis] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const [visible, setVisible] = useState(limit);
  // The server already orders partner products by sponsor package.
  const approved = partnerProducts.map((p) => ({ ...p, sponsored: p.sponsorTier > 0 }));
  const sponsored = showSponsored ? approved.filter((p) => p.sponsored) : [];
  const all = [...sponsored, ...approved.filter((p) => !p.sponsored), ...products];
  return (
    <section className="shop-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">THE CONSIDERED SHOP</p>
          <h2>
            Pieces worth
            <br />
            <i>adding next.</i>
          </h2>
        </div>
        <p className="muted">
          Real product picks with product photography and direct retailer links. Availability and delivery
          depend on your region.
        </p>
      </div>
      <div className="brand-note">
        <strong>BRAND PARTNERSHIPS</strong>
        <span>
          Top sponsors appear first. 7weyji is a fictional demo brand, not live inventory or a real commercial
          partnership.
        </span>
        <label>
          <input
            type="checkbox"
            checked={showSponsored}
            onChange={(e) => setShowSponsored(e.target.checked)}
          />{' '}
          SHOW SPONSORED PRODUCTS
        </label>
      </div>
      {onAnalyzeGaps && (
        <div className="brand-note">
          <strong>AI WARDROBE ANALYSIS</strong>
          <span>Ask the stylist to review your saved wardrobe and identify useful gaps.</span>
          <button
            className="dark-button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError('');
              try {
                setAnalysis(await onAnalyzeGaps());
              } catch (e) {
                setError(e.message);
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? 'ANALYSING...' : 'ANALYSE MY WARDROBE ↗'}
          </button>
          {error && <p>{error}</p>}
          {analysis && (
            <p>
              <b>{analysis.provider}:</b> {analysis.analysis}{' '}
              {analysis.gaps?.length ? `Suggested gaps: ${analysis.gaps.join(', ')}` : ''}
            </p>
          )}
        </div>
      )}
      <div className="shop-product-grid">
        {all.slice(0, visible).map((p, i) => (
          <article className="shop-product" key={p.id || `${p.url}-${i}`}>
            <a className="shop-product-image" href={p.url || '#'} target="_blank" rel="noreferrer">
              <img
                src={p.image}
                alt={p.name}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement.classList.add('image-unavailable');
                }}
              />
              <span>VIEW PRODUCT ↗</span>
            </a>
            <div className="shop-product-meta">
              <span>{p.brand}</span>
              <span>{p.sponsored ? 'SPONSORED · FEATURED' : p.tag || 'PARTNER COLLECTION'}</span>
            </div>
            <h3>{p.name}</h3>
            <p className="shop-product-description">
              {p.note || p.description || p.fabric || 'A new piece from a featured collection.'}
            </p>
            <div className="shop-product-price">
              {p.price || 'See retailer'} {p.was && <del>{p.was}</del>}
            </div>
            <a className="shop-product-link" href={p.url || '#'} target="_blank" rel="noreferrer">
              SHOP THIS PIECE ↗
            </a>
          </article>
        ))}
      </div>
      {visible < all.length && (
        <button className="outline-button" onClick={() => setVisible((v) => v + 24)}>
          LOAD MORE ({all.length - visible})
        </button>
      )}
      <p className="shop-disclaimer">
        Retailer product details and prices can change. Partner-submitted products appear only after approval.
        VELORA does not imply a sponsorship or endorsement by independent retailers.
      </p>
    </section>
  );
}
