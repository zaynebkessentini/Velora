import { useState } from 'react';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import GarmentFields from './GarmentFields.jsx';

const emptyForm = { name: '', category: 'Tops', color: '', season: [], image: '' };

function AddWardrobeItem({ onAdd, saving, initialOpen = false }) {
  const [form, setForm] = useState(emptyForm);
  const [open, setOpen] = useState(initialOpen);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.image) return setError('Please upload a photo of the item.');
    const saved = await onAdd({
      ...form,
      id: crypto.randomUUID ? crypto.randomUUID() : `custom-${Date.now()}`,
      color: form.color.toLowerCase(),
      formality: 3,
      style: ['classic', 'minimal'],
      owner: 'account',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    // Keep the typed values if saving failed.
    if (saved) {
      setForm(emptyForm);
      setOpen(false);
    }
  };

  return (
    <div className="add-wardrobe">
      <button className="text-link" onClick={() => setOpen((v) => !v)}>
        {open ? '− CLOSE' : '＋ ADD A PIECE TO YOUR WARDROBE'}
      </button>
      {open && (
        <Form className="add-wardrobe-form" onSubmit={handleSubmit}>
          <GarmentFields form={form} setForm={setForm} setError={setError} photoRequired />
          {error && <p className="auth-error">{error}</p>}
          <Button bsPrefix="dark-button" type="submit" disabled={saving}>
            {saving ? 'SAVING…' : 'ADD TO MY WARDROBE ↗'}
          </Button>
        </Form>
      )}
    </div>
  );
}

export default AddWardrobeItem;
