import React, { useState, useEffect } from 'react';
import './MenuManager.css';

const MenuManager = () => {
  const [activeTab, setActiveTab] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  
  // 1. Start with an empty array instead of hardcoded data
  const [menuItems, setMenuItems] = useState([]);

  const filterTabs = ['ALL', 'Starters', 'Mains', 'Desserts', 'Tea & Elixirs'];
  const formCategories = ['Starters', 'Mains', 'Desserts', 'Tea & Elixirs'];

  // 2. Fetch the data from your Express backend when the component loads
  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/menu');
      const data = await response.json();
      setMenuItems(data); // Put the database items into React state
    } catch (error) {
      console.error("Failed to fetch menu:", error);
    }
  };

  const filteredItems = activeTab === 'ALL' 
    ? menuItems 
    : menuItems.filter(item => item.category === activeTab);

  const openModal = (dish = { category: 'Starters', name: '', note: '', price: '', order: '' }) => {
    setEditingDish(dish);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingDish(null);
    setIsModalOpen(false);
  };

  const token = localStorage.getItem('saffron_token');
  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  // 3. Update Save logic to handle BOTH adding and editing
  const handleSave = async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const dishData = {
      category: formData.get('category'),
      name: formData.get('name'),
      note: formData.get('note'),
      price: Number(formData.get('price')),
      order: Number(formData.get('order')),
      isHidden: editingDish.isHidden || false,
    };

    if (editingDish._id) {
      // EDIT DISH (Sending data to your PUT route)
      try {
        const response = await fetch(`http://localhost:5000/api/menu/${editingDish._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders
          },
          body: JSON.stringify(dishData)
        });
        
        if (response.ok) {
          const updatedDish = await response.json();
          // Update the specific dish in the React state without refreshing the page
          setMenuItems(menuItems.map(item => item._id === updatedDish._id ? updatedDish : item));
        }
      } catch (error) {
        console.error("Failed to update dish:", error);
      }
    } else {
      // ADD NEW DISH (Sending data to your POST route)
      try {
        const response = await fetch('http://localhost:5000/api/menu', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders
          },
          body: JSON.stringify(dishData)
        });
        
        if (response.ok) {
          const savedDish = await response.json();
          setMenuItems([...menuItems, savedDish]);
        }
      } catch (error) {
        console.error("Failed to save new dish:", error);
      }
    }
    
    closeModal();
  };

  // 4. Delete functionality
  const handleDelete = async (id) => {
    // Add a confirmation prompt so you don't accidentally delete things
    if (window.confirm("Are you sure you want to permanently delete this dish?")) {
      try {
        const response = await fetch(`http://localhost:5000/api/menu/${id}`, {
          method: 'DELETE',
          headers: {
            ...authHeaders
          }
        });
        
        if (response.ok) {
          // Remove the dish from the screen by filtering it out of the state
          setMenuItems(menuItems.filter(item => item._id !== id));
        }
      } catch (error) {
        console.error("Failed to delete dish:", error);
      }
    }
  };

  // 5. Hide functionality
  const handleToggleHide = async (id) => {
    // Find the dish we are clicking on
    const dishToToggle = menuItems.find(item => item._id === id);
    if (!dishToToggle) return;

    // Flip its isHidden status
    const updatedData = { ...dishToToggle, isHidden: !dishToToggle.isHidden };

    try {
      // Send a PUT request just like editing, but only changing the visibility
      const response = await fetch(`http://localhost:5000/api/menu/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders
        },
        body: JSON.stringify(updatedData)
      });
      
      if (response.ok) {
        const updatedDish = await response.json();
        // Update the screen instantly
        setMenuItems(menuItems.map(item => item._id === updatedDish._id ? updatedDish : item));
      }
    } catch (error) {
      console.error("Failed to toggle hide status:", error);
    }
  };

  return (
    <div className="menu-manager-container">
      <div className="admin-header-new" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <span className="house-console">MENU MANAGER</span>
          <h1 className="admin-title-new">Current Offerings</h1>
          <div className="title-divider"></div>
        </div>
        <button className="btn-gold" onClick={() => openModal()}>
          + ADD NEW DISH
        </button>
      </div>

      {/* ---------------- Filter Tabs ---------------- */}
      <div className="menu-filter-tabs">
        {filterTabs.map(tab => (
          <button 
            key={tab}
            className={`menu-tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ---------------- Menu List ---------------- */}
      <div className="menu-list-container">
        {formCategories.map(category => {
          if (activeTab !== 'ALL' && activeTab !== category) return null;
          
          const categoryItems = filteredItems
            .filter(item => item.category === category)
            .sort((a, b) => a.order - b.order);
            
          if (categoryItems.length === 0) return null;

          return (
            <div key={category} className="menu-category-section">
              <h2 className="menu-category-title">{category}</h2>
              
              <div className="menu-items-wrapper">
                {/* Changed item.id to item._id to match MongoDB */}
                {categoryItems.map(item => (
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
        })}
      </div>

      {/* ---------------- Popup Modal ---------------- */}
      {isModalOpen && editingDish && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            {/* Changed to _id */}
            <h3 className="edit-section-title">{editingDish._id ? 'EDIT DISH' : 'ADD NEW DISH'}</h3>
            
            {/* Changed to _id */}
            <form onSubmit={handleSave} key={editingDish._id || 'new'}>
              <div className="edit-group">
                <label>CATEGORY</label>
                <div className="select-wrapper">
                  <select name="category" defaultValue={editingDish.category} required>
                    {formCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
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
                  <input type="number" name="price" defaultValue={editingDish.price} required />
                </div>
                <div className="edit-group">
                  <label>ORDER (List Position)</label>
                  <input type="number" name="order" defaultValue={editingDish.order} required />
                </div>
              </div>

              <div className="edit-actions">
                <button type="submit" className="btn-save-dish">SAVE</button>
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