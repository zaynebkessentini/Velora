import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { wardrobeApi } from '../services/api.js';
import { Loading } from './Status.jsx';

// Dynamic route: /wardrobe/:itemId
function ItemDetails() {
  const { itemId } = useParams();
  const [state, setState] = useState({ loading: true, item: null });

  useEffect(() => {
    let active = true;
    setState({ loading: true, item: null });
    wardrobeApi
      .getOne(itemId)
      .then(({ item }) => active && setState({ loading: false, item }))
      .catch(() => active && setState({ loading: false, item: null }));
    return () => {
      active = false;
    };
  }, [itemId]);

  const { loading, item } = state;
  return (
    <section className="page-space">
      {loading && <Loading text="Loading item…" />}
      {!loading && item && (
        <>
          <p className="eyebrow">PRIVATE WARDROBE / ITEM DETAILS</p>
          <h1 className="page-title">{item.name}</h1>
          <p className="muted">
            {[item.category, item.color, item.style?.join(', ')].filter(Boolean).join(' · ')}
          </p>
        </>
      )}
      {!loading && !item && (
        <>
          <h1 className="page-title">Item not found.</h1>
          <p className="muted">This item may have been removed from your wardrobe.</p>
        </>
      )}
      <Link to="/wardrobe" className="text-link">
        ← BACK TO WARDROBE
      </Link>
    </section>
  );
}

export default ItemDetails;
