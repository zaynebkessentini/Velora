import React from 'react';
export default function Hero({ setPage }) {
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">A MORE CONSIDERED WAY TO DRESS</p>
        <h1>
          Less, but
          <br />
          <i>better.</i>
        </h1>
        <p className="hero-intro">
          A wardrobe with intention. Discover the pieces you own, the outfits you love, and what is worth
          adding next.
        </p>
        <button className="dark-button" onClick={() => setPage('stylist')}>
          FIND YOUR NEXT LOOK <span>↗</span>
        </button>
        <p className="hero-note">THE DAILY EDIT — VOL. 01 / 2026</p>
      </div>
      <div className="hero-image">
        <img src="/products/item-05.jpg" alt="Navy tailored blazer from the sample wardrobe" />
        <div className="image-caption">
          01 / THE FOUNDATIONS
          <br />
          NAVY TAILORING
        </div>
      </div>
      <div className="hero-side">DRESS WITH INTENTION · EST. 2026</div>
    </section>
  );
}
