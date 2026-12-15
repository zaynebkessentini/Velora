import { useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import GarmentFields from './GarmentFields.jsx';

// Popup that opens pre-filled with the item's current values.
function EditItemModal({ item, onSave, onClose, saving }) {
  const [form, setForm] = useState({
    name: item.name,
    category: item.category,
    color: item.color || '',
    season: item.season || [],
    image: item.image,
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Send only what changed, so an unchanged photo is not uploaded again.
    const changes = Object.fromEntries(
      Object.entries(form).filter(
        ([key, value]) => JSON.stringify(value) !== JSON.stringify(item[key] ?? (key === 'season' ? [] : '')),
      ),
    );
    if (await onSave(item.id, changes)) onClose();
    else setError('The changes could not be saved. Please try again.');
  };

  return (
    <Modal show onHide={onClose} contentClassName="edit-modal" centered scrollable>
      <Modal.Header closeButton>
        <Modal.Title>Edit item</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <GarmentFields form={form} setForm={setForm} setError={setError} />
          {error && <p className="auth-error">{error}</p>}
          <Button bsPrefix="dark-button" type="submit" disabled={saving}>
            {saving ? 'SAVING…' : 'SAVE CHANGES'}
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
}

export default EditItemModal;
