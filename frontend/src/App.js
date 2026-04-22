import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Package, IndianRupee, AlertTriangle, Edit2, Trash2, Plus, X, Search, Filter, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import './index.css';

const CATEGORIES = ["Electronics", "Groceries", "Clothing", "Household", "Others"];
const LOW_STOCK_THRESHOLD = 10;
const CHART_COLORS = ['#3b82f6', '#10b981', '#a78bfa', '#fbbf24', '#f87171'];

function App() {
  const [items, setItems] = useState([]);
  const [formData, setFormData] = useState({ name: '', quantity: '', price: '', category: 'Others' });
  const [editId, setEditId] = useState(null);
  
  // New States for Filtering & Sorting
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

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
    
    if(!formData.name || !formData.quantity || !formData.price || !formData.category) {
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
      
      setFormData({ name: '', quantity: '', price: '', category: 'Others' });
      fetchItems();
    } catch (err) {
      console.error("Error saving item:", err);
      alert("Server error! Backend check karein.");
    }
  };

  const handleEdit = (item) => {
    setEditId(item._id);
    setFormData({ name: item.name, quantity: item.quantity, price: item.price, category: item.category || 'Others' });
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
    setFormData({ name: '', quantity: '', price: '', category: 'Others' });
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Process items (Filter & Sort)
  const processedItems = useMemo(() => {
    let result = [...items];

    // Filter
    if (searchTerm) {
      result = result.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (filterCategory) {
      result = result.filter(item => item.category === filterCategory);
    }

    // Sort
    if (sortConfig.key) {
      result.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        
        if (sortConfig.key === 'quantity' || sortConfig.key === 'price') {
           aVal = Number(aVal);
           bVal = Number(bVal);
        } else if (typeof aVal === 'string') {
           aVal = aVal.toLowerCase();
           bVal = bVal.toLowerCase();
        }

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [items, searchTerm, filterCategory, sortConfig]);

  // Chart Data Processing
  const chartData = useMemo(() => {
    // Category Value Distribution
    const categoryTotals = {};
    items.forEach(item => {
      const cat = item.category || 'Others';
      const val = Number(item.price) * Number(item.quantity);
      categoryTotals[cat] = (categoryTotals[cat] || 0) + val;
    });
    const pieData = Object.keys(categoryTotals).map(key => ({
      name: key,
      value: categoryTotals[key]
    })).filter(d => d.value > 0);

    // Top 5 Products by Quantity
    const barData = [...items]
      .sort((a, b) => Number(b.quantity) - Number(a.quantity))
      .slice(0, 5)
      .map(item => ({ name: item.name, quantity: Number(item.quantity) }));

    return { pieData, barData };
  }, [items]);

  // Derived Metrics
  const totalProducts = items.length;
  const totalValue = items.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
  const lowStockCount = items.filter(item => Number(item.quantity) < LOW_STOCK_THRESHOLD).length;

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return <ArrowUpDown size={14} className="sort-icon" color="#cecece" />;
    return sortConfig.direction === 'asc' ? <ArrowUp size={14} className="sort-icon" /> : <ArrowDown size={14} className="sort-icon" />;
  };

  return (
    <div className="container">
      <header>
        <h1>Zepto Inventory</h1>
        <p className="subtitle">Manage your high-performance stores</p>
      </header>

      {/* Dashboard Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#60a5fa' }}>
            <Package size={20} />
            <span className="metric-title">Total Products</span>
          </div>
          <div className="metric-value">{totalProducts}</div>
        </div>
        <div className="metric-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#34d399' }}>
            <IndianRupee size={20} />
            <span className="metric-title">Total Inventory Value</span>
          </div>
          <div className="metric-value">₹{totalValue.toLocaleString()}</div>
        </div>
        <div className="metric-card" style={{ borderColor: lowStockCount > 0 ? 'rgba(239, 68, 68, 0.5)' : '' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f87171' }}>
            <AlertTriangle size={20} />
            <span className="metric-title">Low Stock Alerts</span>
          </div>
          <div className="metric-value" style={{ color: lowStockCount > 0 ? '#f87171' : 'inherit' }}>
            {lowStockCount} <span style={{fontSize: '1rem', fontWeight: 500}}>{lowStockCount === 1 ? 'item' : 'items'}</span>
          </div>
        </div>
      </div>

      {/* Visualizations */}
      {items.length > 0 && (
        <div className="charts-grid">
          <div className="chart-card">
            <h3>Category Inventory Value</h3>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="chart-card">
            <h3>Top 5 Stocked Products</h3>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.barData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={80} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                  <Bar dataKey="quantity" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
      
      <div className="glass-panel">
        <form onSubmit={handleSubmit} className="form-container">
          <div className="input-group" style={{ flex: '2' }}>
            <input 
              placeholder="Product Name" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})} 
            />
          </div>
          <div className="input-group">
            <select 
              value={formData.category} 
              onChange={(e) => setFormData({...formData, category: e.target.value})}
            >
              <option value="" disabled>Category</option>
              {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div className="input-group" style={{ flex: '0.8' }}>
            <input 
              type="number" 
              placeholder="Quantity" 
              value={formData.quantity}
              onChange={(e) => setFormData({...formData, quantity: e.target.value})} 
            />
          </div>
          <div className="input-group" style={{ flex: '0.8' }}>
            <input 
              type="number" 
              placeholder="Price (₹)" 
              value={formData.price}
              onChange={(e) => setFormData({...formData, price: e.target.value})} 
            />
          </div>
          <div className="input-group" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button type="submit" className="btn btn-primary">
              {editId ? <><Edit2 size={18} /> Update</> : <><Plus size={18} /> Add</>}
            </button>
            {editId && (
              <button type="button" onClick={cancelEdit} className="btn" style={{ background: 'transparent', color: '#94a3b8' }}>
                <X size={18} /> Cancel
              </button>
            )}
          </div>
        </form>

        <div className="action-bar">
           <div className="input-group" style={{ flex: '2', position: 'relative' }}>
             <div style={{position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8'}}>
               <Search size={18} />
             </div>
             <input 
               placeholder="Search product..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               style={{ paddingLeft: '35px' }}
             />
           </div>
           <div className="input-group" style={{ position: 'relative' }}>
            <div style={{position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', zIndex: 1, pointerEvents: 'none'}}>
               <Filter size={18} />
             </div>
             <select 
               value={filterCategory} 
               onChange={(e) => setFilterCategory(e.target.value)}
               style={{ paddingLeft: '35px', position: 'relative' }}
             >
               <option value="">All Categories</option>
               {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
             </select>
           </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th className="sortable" onClick={() => handleSort('name')}>
                  Product Name {renderSortIcon('name')}
                </th>
                <th>Category</th>
                <th className="sortable" onClick={() => handleSort('quantity')}>
                  Quantity {renderSortIcon('quantity')}
                </th>
                <th className="sortable" onClick={() => handleSort('price')}>
                  Price {renderSortIcon('price')}
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {processedItems.length > 0 ? processedItems.map((item) => (
                <tr key={item._id}>
                  <td style={{ fontWeight: 500 }}>{item.name}</td>
                  <td>
                    <span className={`badge badge-${item.category || 'Others'}`}>
                      {item.category || 'Others'}
                    </span>
                  </td>
                  <td>
                    {item.quantity} units 
                    {Number(item.quantity) < LOW_STOCK_THRESHOLD && <AlertTriangle size={14} color="#f87171" style={{marginLeft: '6px', verticalAlign: 'middle', position: 'relative', top: '-1px'}}/> }
                  </td>
                  <td style={{ color: '#10b981', fontWeight: 600 }}>₹{Number(item.price).toLocaleString()}</td>
                  <td className="actions">
                    <button onClick={() => handleEdit(item)} className="btn btn-edit">
                      <Edit2 size={16} /> Edit
                    </button>
                    <button onClick={() => handleDelete(item._id)} className="btn btn-danger">
                      <Trash2 size={16} /> Delete
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="empty-state">No products found matching your criteria</td>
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