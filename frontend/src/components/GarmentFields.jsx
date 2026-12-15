// Form fields shared by "Add item" and "Edit item".
import Form from 'react-bootstrap/Form';

export const CATEGORIES = ['Tops', 'Bottoms', 'Knitwear', 'Outerwear', 'Shoes', 'Accessories'];
const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter', 'All season'];

// Shrinks the photo before it is sent to the server.
const readPhoto = (file) =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Choose an image file.'));
    if (file.size > 8 * 1024 * 1024) return reject(new Error('Image must be smaller than 8 MB.'));
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      image.onerror = () => reject(new Error('This image could not be opened.'));
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

function GarmentFields({ form, setForm, setError, photoRequired }) {
  const handleChange = (e) => {
    const { name, value, multiple, selectedOptions } = e.target;
    setForm({ ...form, [name]: multiple ? Array.from(selectedOptions, (o) => o.value) : value });
  };

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const image = await readPhoto(file);
      setForm((current) => ({ ...current, image }));
      setError('');
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <>
      <label className="auth-label">
        ITEM NAME
        <Form.Control
          bsPrefix="app-control"
          name="name"
          required
          maxLength={80}
          value={form.name}
          onChange={handleChange}
          placeholder="e.g. White linen shirt"
        />
      </label>
      <div className="add-fields">
        <label className="auth-label">
          CATEGORY
          <Form.Select bsPrefix="app-select" name="category" value={form.category} onChange={handleChange}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Form.Select>
        </label>
        <label className="auth-label">
          MAIN COLOUR
          <Form.Control
            bsPrefix="app-control"
            name="color"
            maxLength={40}
            value={form.color}
            onChange={handleChange}
            placeholder="e.g. navy"
          />
        </label>
        <label className="auth-label season-select-label">
          SUITABLE SEASONS
          <Form.Select
            bsPrefix="app-select"
            name="season"
            multiple
            value={form.season}
            onChange={handleChange}
          >
            {SEASONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Form.Select>
          <small>Hold Ctrl to choose more than one. Leave empty for automatic category-based scoring.</small>
        </label>
      </div>
      <label className="auth-label">
        PHOTO
        <Form.Control
          bsPrefix="app-control"
          type="file"
          accept="image/*"
          required={photoRequired}
          onChange={handlePhoto}
        />
      </label>
      {form.image && <img className="upload-preview" src={form.image} alt="Your garment preview" />}
    </>
  );
}

export default GarmentFields;
