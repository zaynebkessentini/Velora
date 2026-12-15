// Loads the wardrobe page by page and saves one item at a time.
import { useCallback, useEffect, useState } from 'react';
import { wardrobeApi } from './api.js';

export default function useWardrobe(account) {
  const ownerId = account?.accountType === 'user' ? account.id : null;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const fetchAll = useCallback(async (isActive = () => true) => {
    let page = 1;
    let pages = 1;
    do {
      const result = await wardrobeApi.getPage(page);
      if (!isActive()) return;
      const first = page === 1;
      setItems((current) => {
        if (first) return result.items;
        const known = new Set(current.map((item) => String(item.id)));
        return [...current, ...result.items.filter((item) => !known.has(String(item.id)))];
      });
      pages = result.pages;
      page += 1;
    } while (page <= pages);
  }, []);

  useEffect(() => {
    let active = true;
    setItems([]);
    setFeedback(null);
    if (!ownerId) return undefined;
    setLoading(true);
    fetchAll(() => active)
      .catch(
        (error) =>
          active && setFeedback({ type: 'danger', text: `Could not load your wardrobe: ${error.message}` }),
      )
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [ownerId, fetchAll]);

  // Runs one change with shared saving, success and error messages.
  const run = async (action, success) => {
    setSaving(true);
    setFeedback(null);
    try {
      await action();
      setFeedback({ type: 'success', text: success });
      return true;
    } catch (error) {
      setFeedback({ type: 'danger', text: error.message });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const addItem = (item) =>
    run(async () => {
      const { item: saved } = await wardrobeApi.create(item);
      setItems((current) => [saved, ...current]);
    }, 'Item added.');

  const editItem = (id, changes) =>
    run(async () => {
      const { item: saved } = await wardrobeApi.update(id, changes);
      setItems((current) => current.map((item) => (item.id === id ? saved : item)));
    }, 'Item updated.');

  const removeItem = (id) =>
    run(async () => {
      await wardrobeApi.remove(id);
      setItems((current) => current.filter((item) => item.id !== id));
    }, 'Item removed.');

  // Restores a backup file: save every item first, then delete the ones it does not contain.
  const importItems = (backup) =>
    run(async () => {
      const current = new Set(items.map((item) => String(item.id)));
      const wanted = new Set(backup.map((item) => String(item.id)));
      for (const item of [...backup].reverse()) {
        if (current.has(String(item.id))) await wardrobeApi.update(item.id, item);
        else await wardrobeApi.create(item);
      }
      for (const id of current) if (!wanted.has(id)) await wardrobeApi.remove(id);
      await fetchAll();
    }, 'Backup restored.');

  return { items, loading, saving, feedback, addItem, editItem, removeItem, importItems };
}
