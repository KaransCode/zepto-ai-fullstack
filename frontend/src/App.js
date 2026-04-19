import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

function App() {
  const [items, setItems] = useState([]);
  const [formData, setFormData] = useState({ name: '', quantity: '', price: '' });
  const [editId, setEditId] = useState(null);

  const fetchItems = async () => {
    try {
      const res = await axios.get('http://localhost:5000/products');
      setItems(res.data);
    } catch (err) {
      console.error("Data load error:", err);
    }
  };

  useEffect(() => { 
    fetchItems(); 
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if(!formData.name || !formData.quantity || !formData.price) {
      alert("Please fill all fields");
      return;
    }

    try {
      if (editId) {
        await axios.put(`http://localhost:5000/edit-product/${editId}`, formData);
        setEditId(null);
      } else {
        await axios.post('http://localhost:5000/add-product', formData);
      }
      
      setFormData({ name: '', quantity: '', price: '' });
      fetchItems();
    } catch (err) {
      console.error("Error saving item:", err);
      alert("Server error! Backend check karein.");
    }
  };

  const handleEdit = (item) => {
    setEditId(item._id);
    setFormData({ name: item.name, quantity: item.quantity, price: item.price });
  };

  const handleDelete = async (id) => {
    if(window.confirm("Are you sure you want to delete this product?")) {
      try {
        await axios.delete(`http://localhost:5000/delete-product/${id}`);
        fetchItems();
      } catch (err) {
        console.error("Error deleting item:", err);
      }
    }
  };

  const cancelEdit = () => {
    setEditId(null);
    setFormData({ name: '', quantity: '', price: '' });
  };

  return (
    <div className="container">
      <header>
        <h1>Zepto Inventory</h1>
        <p className="subtitle">Manage your high-performance stores</p>
      </header>
      
      <div className="glass-panel">
        <form onSubmit={handleSubmit} className="form-container">
          <div className="input-group">
            <input 
              placeholder="Product Name" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})} 
            />
          </div>
          <div className="input-group" style={{ flex: '0.5' }}>
            <input 
              type="number" 
              placeholder="Quantity" 
              value={formData.quantity}
              onChange={(e) => setFormData({...formData, quantity: e.target.value})} 
            />
          </div>
          <div className="input-group" style={{ flex: '0.5' }}>
            <input 
              type="number" 
              placeholder="Price (₹)" 
              value={formData.price}
              onChange={(e) => setFormData({...formData, price: e.target.value})} 
            />
          </div>
          <div className="input-group" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button type="submit" className="btn btn-primary">
              {editId ? 'Update Item' : '+ Add Item'}
            </button>
            {editId && (
              <button type="button" onClick={cancelEdit} className="btn" style={{ background: 'transparent', color: '#94a3b8' }}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length > 0 ? items.map((item) => (
                <tr key={item._id}>
                  <td style={{ fontWeight: 500 }}>{item.name}</td>
                  <td>{item.quantity} units</td>
                  <td style={{ color: '#10b981', fontWeight: 600 }}>₹{item.price}</td>
                  <td className="actions">
                    <button onClick={() => handleEdit(item)} className="btn btn-edit">Edit</button>
                    <button onClick={() => handleDelete(item._id)} className="btn btn-danger">Delete</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="empty-state">No products in inventory yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default App;