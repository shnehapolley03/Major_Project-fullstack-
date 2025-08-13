import React, { useEffect, useState } from 'react';
import { 
  getUsers, 
  createUser, 
  deleteUser, 
  getUserById, 
  updateUser 
} from '../services/userService';

export default function Home() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitError, setSubmitError] = useState('');

  const [editingUserId, setEditingUserId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch all users
  const fetchUsers = () => {
    setLoading(true);
    getUsers()
      .then(data => {
        setUsers(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to fetch users');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Load user data into form for editing
  const startEdit = async (id) => {
    setSubmitError('');
    setIsSaving(true);
    try {
      const user = await getUserById(id);
      setName(user.name);
      setEmail(user.email);
      setEditingUserId(id);
    } catch {
      alert('Failed to load user data');
    } finally {
      setIsSaving(false);
    }
  };

  // Cancel editing mode
  const cancelEdit = () => {
    setEditingUserId(null);
    setName('');
    setEmail('');
    setSubmitError('');
  };

  // Handle form submit for add or update
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!name.trim() || !email.trim()) {
      setSubmitError('Please enter name and email');
      return;
    }

    setIsSaving(true);

    try {
      if (editingUserId) {
        // Update existing user
        await updateUser(editingUserId, { name, email });
        cancelEdit();
      } else {
        // Create new user
        await createUser({ name, email });
        setName('');
        setEmail('');
      }
      fetchUsers();
    } catch {
      setSubmitError('Failed to save user');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete user
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      await deleteUser(id);
      fetchUsers();
    } catch {
      alert('Failed to delete user');
    }
  };

  if (loading) return <p>Loading users...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: 'auto' }}>
      <h1>Users List</h1>
      {users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {users.map(user => (
            <li key={user._id} style={{ marginBottom: '10px' }}>
              <strong>{user.name}</strong> ({user.email})
              <button 
                onClick={() => startEdit(user._id)} 
                style={{ marginLeft: '10px' }} 
                disabled={isSaving}
              >
                Edit
              </button>
              <button 
                onClick={() => handleDelete(user._id)} 
                style={{ marginLeft: '5px' }} 
                disabled={isSaving}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <h2>{editingUserId ? 'Edit User' : 'Add New User'}</h2>
      <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={e => setName(e.target.value)}
          style={{ marginRight: '10px' }}
          disabled={isSaving}
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          style={{ marginRight: '10px' }}
          disabled={isSaving}
        />
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving...' : (editingUserId ? 'Update User' : 'Add User')}
        </button>
        {editingUserId && (
          <button 
            type="button" 
            onClick={cancelEdit} 
            disabled={isSaving}
            style={{ marginLeft: '10px' }}
          >
            Cancel
          </button>
        )}
      </form>

      {submitError && <p style={{ color: 'red' }}>{submitError}</p>}
    </div>
  );
}
