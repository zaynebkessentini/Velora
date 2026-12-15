import Hero from './Hero.jsx';
import ProductCard from './ProductCard.jsx';
import OutfitStudio from './OutfitStudio.jsx';
import ShopGaps from './ShopGaps.jsx';
import { Loading } from './Status.jsx';

function Home({
  isUser,
  items,
  loading,
  gender,
  setPage,
  openLogin,
  onAiGenerate,
  onAnalyzeGaps,
  partnerProducts,
}) {
  return (
    <>
      <Hero setPage={setPage} />
      <section className="collection">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              {isUser ? `YOUR WARDROBE / ${items.length} PIECES` : 'SAMPLE COLLECTION'}
            </p>
            <h2>
              Good things, <i>well chosen.</i>
            </h2>
            {loading && <Loading text="Loading your wardrobe…" />}
            {isUser && !loading && items.length === 0 && (
              <p className="muted">Your wardrobe is empty. Open it to add your first piece.</p>
            )}
          </div>
          <button className="text-link" onClick={() => setPage(isUser ? 'wardrobe' : 'auth')}>
            OPEN MY WARDROBE ↗
          </button>
        </div>
        <div className="product-grid">
          {items.slice(0, 8).map((item) => (
            <ProductCard key={item.id} item={item} selected={false} onToggle={openLogin} />
          ))}
        </div>
      </section>
      <OutfitStudio items={isUser ? items : []} gender={gender} onAiGenerate={onAiGenerate} />
      <ShopGaps limit={6} partnerProducts={partnerProducts} onAnalyzeGaps={onAnalyzeGaps} />
    </>
  );
}

export default Home;
