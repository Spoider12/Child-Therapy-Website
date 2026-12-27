import { useState } from 'react';
import Toolbar from '../components/Toolbar';
import { apiRequest } from '../../api/http';
import { useToast } from '../../context/ToastContext';

export default function Gallery({ gallery, setGallery, onDelete, loading }) {
  const { notify } = useToast();
  const [uploading, setUploading] = useState(false);
  const [approved, setApproved] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const rows = gallery.filter((item) => `${item.title || ''} ${item.category || ''}`.toLowerCase().includes(search.toLowerCase()) && (category === 'All' || item.category === category));

  const addPreview = async event => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    if (files.length > 5) return notify('Choose up to five images at a time.', 'error');
    if (!approved) return notify('Confirm that you have permission to publish these images first.', 'error');
    const body = new FormData();
    files.forEach(file => body.append('images', file));
    body.append('category', 'General');
    body.append('approved', 'true');
    setUploading(true);
    try {
      const records = await apiRequest('/admin/gallery/bulk', { method:'POST', body });
      setGallery(items => [...records.map(item => ({...item, id:item._id, image:item.image?.url})), ...items]);
      notify('Gallery images saved.');
      setApproved(false);
    } catch (error) { notify(error.message, 'error'); }
    finally { setUploading(false); }
  };

  const remove = async (row) => {
    if (String(row.id).includes('.')) {
      setGallery((items) => items.filter((image) => image.id !== row.id));
      notify('Local preview removed.');
      return;
    }
    try {
      await onDelete(row);
      notify('Image deleted from MongoDB.');
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  return (
    <div className="page-stack">
      <section className="upload-zone">
        <label><input type="checkbox" checked={approved} onChange={event => setApproved(event.target.checked)}/> I confirm the clinic has permission to publish these images.</label>
        <input id="galleryUpload" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={addPreview} disabled={!approved || uploading} />
        <label htmlFor="galleryUpload"><strong>Upload gallery images</strong><span>Up to five JPEG, PNG or WebP images, 5 MB each.</span></label>
      </section>
      <section className="panel">
        <Toolbar search={search} onSearch={setSearch} filter={category} onFilter={setCategory} filterOptions={['All', 'Clinic', 'Activities', 'Therapy', 'Uploads', 'General']} />
        {loading && <div className="empty-state">Loading live gallery...</div>}
        <div className="gallery-grid">
          {rows.map((item) => (
            <article className="image-card" key={item.id}>
              {item.image ? <img src={item.image} alt={item.title} /> : <div className="empty-state">No image</div>}
              <div><strong>{item.title || 'Untitled image'}</strong><span>{item.category}</span></div>
              <button onClick={() => remove(item)}>Delete</button>
            </article>
          ))}
        </div>
        {!rows.length && !loading && <div className="empty-state">No gallery images found.</div>}
      </section>
    </div>
  );
}