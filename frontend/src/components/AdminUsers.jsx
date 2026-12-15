// Admin page: list, add, edit and delete personal accounts and shop accounts.
import { useCallback, useEffect, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import { adminApi } from '../services/api.js';
import UserFormModal from './UserFormModal.jsx';
import { Loading, Message } from './Status.jsx';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [paging, setPaging] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ role: '', search: '' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [editing, setEditing] = useState(null); // an account, or {} to add a new one
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    return adminApi
      .list({ ...filters, page, limit: 10 })
      .then((result) => {
        setUsers(result.users);
        setPaging({ page: result.page, pages: result.pages, total: result.total });
      })
      .catch((error) => setFeedback({ type: 'danger', text: error.message }))
      .finally(() => setLoading(false));
  }, [filters, page]);
  useEffect(() => {
    load();
  }, [load]);

  const handleFilter = (e) => {
    setPage(1);
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  // Returns true on success, or the error message for the form.
  const handleSave = async (body) => {
    try {
      if (editing.id) await adminApi.update(editing.id, body);
      else await adminApi.create(body);
      setFeedback({ type: 'success', text: editing.id ? 'Account updated.' : 'Account created.' });
      load();
      return true;
    } catch (error) {
      return error.message;
    }
  };

  const handleDelete = async () => {
    try {
      await adminApi.remove(deleting.id);
      setFeedback({ type: 'success', text: `${deleting.email} was deleted.` });
      setDeleting(null);
      load();
    } catch (error) {
      setFeedback({ type: 'danger', text: error.message });
      setDeleting(null);
    }
  };

  const detail = (u) =>
    u.accountType === 'partner'
      ? `${u.brand} · package ${u.sponsorTier}`
      : u.plan === 'premium'
        ? 'Premium'
        : 'Free';

  return (
    <section className="page-space">
      <p className="eyebrow">VELORA INTERNAL / ADMIN</p>
      <h1 className="page-title">
        Manage <i>accounts.</i>
      </h1>
      <Message feedback={feedback} />
      <div className="admin-toolbar">
        <Form.Control
          bsPrefix="app-control"
          name="search"
          placeholder="Search name, email or brand"
          value={filters.search}
          onChange={handleFilter}
        />
        <Form.Select bsPrefix="app-select" name="role" value={filters.role} onChange={handleFilter}>
          <option value="">All accounts</option>
          <option value="user">Personal users</option>
          <option value="partner">Shops</option>
        </Form.Select>
        <Button bsPrefix="dark-button" onClick={() => setEditing({})}>
          ＋ ADD ACCOUNT
        </Button>
      </div>
      {loading && <Loading text="Loading accounts…" />}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>NAME</th>
              <th>EMAIL</th>
              <th>TYPE</th>
              <th>PLAN / BRAND</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.accountType === 'partner' ? 'Shop' : 'User'}</td>
                <td>{detail(u)}</td>
                <td className="admin-actions">
                  <button onClick={() => setEditing(u)}>EDIT</button>
                  <button onClick={() => setDeleting(u)}>DELETE</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && users.length === 0 && <p className="empty-partner">No accounts match.</p>}
      </div>
      <div className="admin-paging">
        <span className="muted">
          {paging.total} accounts · page {paging.page} of {Math.max(1, paging.pages)}
        </span>
        <button className="outline-button" disabled={page <= 1} onClick={() => setPage(page - 1)}>
          ← PREVIOUS
        </button>
        <button className="outline-button" disabled={page >= paging.pages} onClick={() => setPage(page + 1)}>
          NEXT →
        </button>
      </div>
      {editing && (
        <UserFormModal
          user={editing.id ? editing : null}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <Modal show onHide={() => setDeleting(null)} contentClassName="edit-modal" centered>
          <Modal.Header closeButton>
            <Modal.Title>Delete account?</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <p>
              This permanently deletes <b>{deleting.email}</b> with their wardrobe, saved data and products.
            </p>
            <Button bsPrefix="dark-button" onClick={handleDelete}>
              YES, DELETE
            </Button>{' '}
            <Button bsPrefix="outline-button" onClick={() => setDeleting(null)}>
              CANCEL
            </Button>
          </Modal.Body>
        </Modal>
      )}
    </section>
  );
}

export default AdminUsers;
