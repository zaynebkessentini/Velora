import { useState } from 'react';
import AddWardrobeItem from './AddWardrobeItem.jsx';
import EditItemModal from './EditItemModal.jsx';
import WardrobeTools from './WardrobeTools.jsx';
import { Loading, Message } from './Status.jsx';

function Wardrobe({ account, wardrobe }) {
  const { items, loading, saving, feedback, addItem, editItem, removeItem, importItems } = wardrobe;
  const [editing, setEditing] = useState(null);
  const [favouriteCount, setFavouriteCount] = useState(0);
  const empty = !loading && items.length === 0;

  return (
    <section className="collection page-space">
      <p className="eyebrow">
        PRIVATE WARDROBE / {account.name.toUpperCase()} / {items.length} PIECES
      </p>
      <h1 className="page-title">Your wardrobe.</h1>
      <p className="muted">
        Only items saved to your account appear here. Your wardrobe is stored in MongoDB Atlas.
      </p>
      {loading && <Loading text="Loading your wardrobe…" />}
      {saving && <Loading text="Saving…" />}
      <Message feedback={feedback} />
      {empty && (
        <div className="empty-wardrobe-welcome">
          <span>✳</span>
          <h2>
            A fresh start, <i>your style.</i>
          </h2>
          <p>
            Your VELORA wardrobe is yours to build. Add your first clothing piece to start creating outfits
            around what you actually own.
          </p>
        </div>
      )}
      {!(loading && items.length === 0) && (
        <AddWardrobeItem initialOpen={empty} onAdd={addItem} saving={saving} />
      )}
      {items.length > 0 && (
        <WardrobeTools
          key={account.id}
          account={account}
          items={items}
          onEdit={setEditing}
          onRemove={removeItem}
          onRestore={addItem}
          onImport={importItems}
          onFavouriteCount={setFavouriteCount}
        />
      )}
      {editing && (
        <EditItemModal item={editing} onSave={editItem} onClose={() => setEditing(null)} saving={saving} />
      )}
      <p className="muted wardrobe-saved">
        {items.length} pieces in your private wardrobe · {favouriteCount} favourites.
      </p>
    </section>
  );
}

export default Wardrobe;
