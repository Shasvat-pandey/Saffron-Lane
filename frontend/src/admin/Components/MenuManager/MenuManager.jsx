import React, { useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '../../../config/api';
import './MenuManager.css';

const filterTabs = ['ALL', 'Starters', 'Mains', 'Desserts', 'Tea & Elixirs'];
const formCategories = ['Starters', 'Mains', 'Desserts', 'Tea & Elixirs'];

const MenuManager = () => {
  const [activeTab, setActiveTab] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const getAuthHeaders = () => {
    const token = localStorage.getItem('saffron_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const showFeedback = (type, text) => {
    setFeedback({ type, text });
    if (type === 'success') {
      setTimeout(() => setFeedback({ type: '', text: '' }), 3000);
    }
  };

  const fetchMenu = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/menu`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch menu.');
      }
      setMenuItems(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch menu:', error);
      showFeedback('error', error.message || 'Failed to load menu items.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  const filteredItems = activeTab === 'ALL'
    ? menuItems
    : menuItems.filter((item) => item.category === activeTab);

  const getTabCount = (tab) =>
    tab === 'ALL' ? menuItems.length : menuItems.filter((item) => item.category === tab).length;

  const openModal = (dish = { category: 'Starters', name: '', note: '', price: '', order: menuItems.length + 1 }) => {
    setEditingDish(dish);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingDish(null);
    setIsModalOpen(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback({ type: '', text: '' });

    const formData = new FormData(e.target);
    const dishData = {
      category: formData.get('category'),
      name: formData.get('name'),
      note: formData.get('note'),
      price: Number(formData.get('price')),
      order: Number(formData.get('order')),
      isHidden: editingDish.isHidden || false,
    };

    try {
      const isEdit = Boolean(editingDish._id);
      const url = isEdit
        ? `${API_BASE_URL}/api/menu/${editingDish._id}`
        : `${API_BASE_URL}/api/menu`;

      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(dishData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to save dish.');
      }

      if (isEdit) {
        setMenuItems((prev) => prev.map((item) => (item._id === data._id ? data : item)));
        showFeedback('success', `"${data.name}" updated.`);
      } else {
        setMenuItems((prev) => [...prev, data]);
        showFeedback('success', `"${data.name}" added to menu.`);
      }

      closeModal();
    } catch (error) {
      console.error('Failed to save dish:', error);
      showFeedback('error', error.message || 'Failed to save dish.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this dish?')) return;
    setFeedback({ type: '', text: '' });

    try {
      const response = await fetch(`${API_BASE_URL}/api/menu/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete dish.');
      }

      setMenuItems((prev) => prev.filter((item) => item._id !== id));
      showFeedback('success', 'Dish deleted from menu.');
    } catch (error) {
      console.error('Failed to delete dish:', error);
      showFeedback('error', error.message || 'Failed to delete dish.');
    }
  };

  const handleToggleHide = async (id) => {
    const dishToToggle = menuItems.find((item) => item._id === id);
    if (!dishToToggle) return;

    const updatedData = { ...dishToToggle, isHidden: !dishToToggle.isHidden };

    try {
      const response = await fetch(`${API_BASE_URL}/api/menu/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(updatedData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update dish visibility.');
      }

      setMenuItems((prev) => prev.map((item) => (item._id === data._id ? data : item)));
      showFeedback('success', `"${data.name}" is now ${data.isHidden ? 'hidden' : 'visible'} on the menu.`);
    } catch (error) {
      console.error('Failed to toggle hide status:', error);
      showFeedback('error', error.message || 'Failed to toggle visibility.');
    }
  };

  if (loading) {
    return <div style={{ color: '#c9933b', padding: '40px' }}>Loading menu offerings...</div>;
  }

  return (
    <div className="menu-manager-container">
      <div className="admin-header-new" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px', flexWrap: 'wrap' }}>
        <div>
          <span className="house-console">MENU MANAGER</span>
          <h1 className="admin-title-new">Current Offerings</h1>
          <div className="title-divider"></div>
        </div>
        <button className="btn-gold" onClick={() => openModal()}>
          + ADD NEW DISH
        </button>
      </div>

      {feedback.text && (
        <p className={`admin-feedback-banner ${feedback.type}`}>{feedback.text}</p>
      )}

      {/* ---------------- Filter Tabs ---------------- */}
      <div className="menu-filter-tabs">
        {filterTabs.map((tab) => (
          <button
            key={tab}
            className={`menu-tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab} ({getTabCount(tab)})
          </button>
        ))}
      </div>

      {/* ---------------- Menu List ---------------- */}
      <div className="menu-list-container">
        {filteredItems.length === 0 ? (
          <div className="res-empty">No dishes found in this category.</div>
        ) : (
          formCategories.map((category) => {
            if (activeTab !== 'ALL' && activeTab !== category) return null;

            const categoryItems = filteredItems
              .filter((item) => item.category === category)
              .sort((a, b) => a.order - b.order);

            if (categoryItems.length === 0) return null;

            return (
              <div key={category} className="menu-category-section">
                <h2 className="menu-category-title">{category}</h2>

                <div className="menu-items-wrapper">
                  {categoryItems.map((item) => (
                    <div className={`menu-item-row ${item.isHidden ? 'item-hidden' : ''}`} key={item._id}>
                      <div className="item-info">
                        <h4 className="item-name">{item.name}</h4>
                        <p className="item-note">{item.note}</p>
                      </div>
                      <div className="item-controls">
                        <span className="item-price">₹{item.price}</span>
                        <div className="item-actions">
                          <button className="action-btn btn-hide" onClick={() => handleToggleHide(item._id)}>
                            {item.isHidden ? 'SHOW' : 'HIDE'}
                          </button>
                          <button className="action-btn btn-edit" onClick={() => openModal(item)}>
                            EDIT
                          </button>
                          <button className="action-btn btn-delete" onClick={() => handleDelete(item._id)}>
                            DELETE
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ---------------- Popup Modal ---------------- */}
      {isModalOpen && editingDish && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="edit-section-title">{editingDish._id ? 'EDIT DISH' : 'ADD NEW DISH'}</h3>

            <form onSubmit={handleSave} key={editingDish._id || 'new'}>
              <div className="edit-group">
                <label>CATEGORY</label>
                <div className="select-wrapper">
                  <select name="category" defaultValue={editingDish.category} required>
                    {formCategories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
              </div>

              <div className="edit-group">
                <label>NAME</label>
                <input type="text" name="name" defaultValue={editingDish.name} required />
              </div>

              <div className="edit-group">
                <label>TASTING NOTE</label>
                <input type="text" name="note" defaultValue={editingDish.note} />
              </div>

              <div className="edit-row">
                <div className="edit-group">
                  <label>PRICE (₹)</label>
                  <input type="number" name="price" min="0" defaultValue={editingDish.price} required />
                </div>
                <div className="edit-group">
                  <label>ORDER (List Position)</label>
                  <input type="number" name="order" min="0" defaultValue={editingDish.order} required />
                </div>
              </div>

              <div className="edit-actions">
                <button type="submit" className="btn-save-dish" disabled={isSaving}>
                  {isSaving ? 'SAVING...' : 'SAVE'}
                </button>
                <button type="button" className="btn-cancel-dish" onClick={closeModal}>CANCEL</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuManager;
