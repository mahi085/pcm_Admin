

import React, { useState, useEffect } from 'react';
import { adminAPI } from '../utils/api';

const AdminPanel = ({ activePage }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    resetState();
    if (activePage && activePage !== 'dashboard') {
      fetchItems();
    } else {
      setLoading(false);
    }
  }, [activePage]);

  const resetState = () => {
    setItems([]);
    setError('');
    setSuccess('');
    setForm({});
    setEditingId(null);
    setImagePreview('');
  };

  const fetchItems = async () => {
    try {
      let res;
      if (activePage === 'products') res = await adminAPI.getProducts();
      if (activePage === 'gallery') res = await adminAPI.getGallery();
      if (activePage === 'team') res = await adminAPI.getTeam();
      if (activePage === 'blog') res = await adminAPI.getBlogs();

      console.log('API Response:', res);

      if (activePage === 'blog') {
        setItems(res.data.data?.blogs || res.data.blogs || []);
      } else {
        const dataKey = activePage;
        setItems(res.data.data?.[dataKey] || res.data[dataKey] || []);
      }

      setLoading(false);
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Failed to load data: ' + (err.response?.data?.message || err.message));
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm(item);
    const imageUrl = item.image_url || item.photo_url;
    setImagePreview(imageUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm({});
    setImagePreview('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    try {
      setError('');
      setSuccess('');
      if (activePage === 'products') await adminAPI.deleteProduct(id);
      if (activePage === 'gallery') await adminAPI.deleteGallery(id);
      if (activePage === 'team') await adminAPI.deleteTeam(id);
      if (activePage === 'blog') await adminAPI.deleteBlog(id);
      await fetchItems();
      setSuccess('Item deleted successfully');
    } catch (err) {
      setError('Delete failed: ' + err.response?.data?.message || err.message);
      console.error(err);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setForm((prev) => ({ ...prev, file }));
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const data = new FormData();
      
      // Add all form fields to FormData
      Object.entries(form).forEach(([key, value]) => {
        if (key !== 'id' && key !== 'created_at' && key !== 'updated_at' && key !== 'image_url' && key !== 'photo_url') {
          if (value !== undefined && value !== null) {
            data.append(key, value);
          }
        }
      });

      if (editingId) {
        // Update mode
        if (activePage === 'products') await adminAPI.updateProduct(editingId, data);
        else if (activePage === 'gallery') await adminAPI.updateGallery(editingId, data);
        else if (activePage === 'team') await adminAPI.updateTeam(editingId, data);
        else if (activePage === 'blog') await adminAPI.updateBlog(editingId, data);
        
        setSuccess('Item updated successfully');
      } else {
        // Create mode
        if (activePage === 'products') await adminAPI.createProduct(data);
        else if (activePage === 'gallery') await adminAPI.createGallery(data);
        else if (activePage === 'team') await adminAPI.createTeam(data);
        else if (activePage === 'blog') await adminAPI.createBlog(data);
        
        setSuccess('Item created successfully');
      }

      setForm({});
      setEditingId(null);
      setImagePreview('');
      await fetchItems();
    } catch (err) {
      console.error(err);
      setError('Submit failed: ' + err.response?.data?.message || err.message);
    }
  };

  const renderForm = () => {
    const common = (
      <div className="space-y-4 sm:space-y-6">
        {imagePreview && (
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Image Preview</label>
            <img src={imagePreview} alt="Preview" className="w-full h-40 sm:h-60 object-cover rounded-lg sm:rounded-2xl border-2 border-dashed border-blue-300" />
          </div>
        )}
        <div>
          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3 bg-gradient-to-r from-gray-100 to-gray-200 px-2 sm:px-3 py-1 rounded-lg">
            Upload Image/File
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="w-full appearance-none rounded-xl sm:rounded-2xl border-2 border-dashed border-gray-300 bg-gradient-to-r from-gray-50 to-white px-3 sm:px-6 py-6 sm:py-8 text-xs sm:text-sm text-gray-700 shadow-sm transition-all duration-200 hover:border-blue-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100/50 file:mr-2 sm:file:mr-4 file:py-1 sm:file:py-2 file:px-2 sm:file:px-4 file:rounded-lg sm:file:rounded-xl file:border-0 file:text-xs sm:file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold text-sm sm:text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 transform"
          >
            {editingId ? 'Update' : 'Save'} {activePage === 'blog' ? 'Blog' : activePage.slice(0, 1).toUpperCase() + activePage.slice(1)}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={handleCancel}
              className="flex-1 bg-gradient-to-r from-gray-400 to-gray-500 hover:from-gray-500 hover:to-gray-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold text-sm sm:text-lg shadow-xl hover:shadow-2xl transition-all duration-300"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </div>
    );

    switch (activePage) {
      case 'products':
        return (
          <form onSubmit={handleSubmit} className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Product Name *</label>
              <input
                value={form.name || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                required
                placeholder="Enter product name"
                className="w-full rounded-xl sm:rounded-2xl border border-gray-300 bg-white px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm text-gray-700 shadow-sm transition-all duration-200 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100/50 hover:shadow-md"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Category</label>
              <input
                value={form.category || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                placeholder="e.g., Vitamins, Syrups"
                className="w-full rounded-xl sm:rounded-2xl border border-gray-300 bg-white px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm text-gray-700 shadow-sm transition-all duration-200 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100/50 hover:shadow-md"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Description *</label>
              <textarea
                value={form.description || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                required
                placeholder="Enter product description"
                rows={4}
                className="w-full rounded-xl sm:rounded-2xl border border-gray-300 bg-white px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm text-gray-700 shadow-sm transition-all duration-200 placeholder-gray-400 resize-vertical focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100/50 hover:shadow-md"
              />
            </div>
            {common}
          </form>
        );
      case 'gallery':
        return (
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Image Description</label>
              <textarea
                value={form.description || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Describe this gallery image"
                rows={4}
                className="w-full rounded-xl sm:rounded-2xl border border-gray-300 bg-white px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm text-gray-700 shadow-sm transition-all duration-200 placeholder-gray-400 resize-vertical focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100/50 hover:shadow-md"
              />
            </div>
            {common}
          </form>
        );
      case 'team':
        return (
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Full Name *</label>
              <input
                value={form.name || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                required
                placeholder="Enter full name"
                className="w-full rounded-xl sm:rounded-2xl border border-gray-300 bg-white px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm text-gray-700 shadow-sm transition-all duration-200 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100/50 hover:shadow-md"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Role</label>
              <input
                value={form.role || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
                placeholder="e.g., Managing Director"
                className="w-full rounded-xl sm:rounded-2xl border border-gray-300 bg-white px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm text-gray-700 shadow-sm transition-all duration-200 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100/50 hover:shadow-md"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Bio</label>
              <textarea
                value={form.bio || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
                placeholder="Team member bio"
                rows={4}
                className="w-full rounded-xl sm:rounded-2xl border border-gray-300 bg-white px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm text-gray-700 shadow-sm transition-all duration-200 placeholder-gray-400 resize-vertical focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100/50 hover:shadow-md"
              />
            </div>
            {common}
          </form>
        );
      case 'blog':
        return (
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Blog Title *</label>
              <input
                value={form.title || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                required
                placeholder="Enter blog title"
                className="w-full rounded-xl sm:rounded-2xl border border-gray-300 bg-white px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm text-gray-700 shadow-sm transition-all duration-200 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100/50 hover:shadow-md"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Summary</label>
              <input
                value={form.summary || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
                placeholder="Blog summary"
                className="w-full rounded-xl sm:rounded-2xl border border-gray-300 bg-white px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm text-gray-700 shadow-sm transition-all duration-200 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100/50 hover:shadow-md"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Content *</label>
              <textarea
                value={form.content || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                required
                placeholder="Write blog content..."
                rows={6}
                className="w-full rounded-xl sm:rounded-2xl border border-gray-300 bg-white px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm text-gray-700 shadow-sm transition-all duration-200 placeholder-gray-400 resize-vertical focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100/50 hover:shadow-md"
              />
            </div>
            {common}
          </form>
        );
      default:
        return <div className="text-center py-8 sm:py-12"><p className="text-gray-500 text-sm sm:text-lg">Please select a section from the sidebar.</p></div>;
    }
  };

  const renderTable = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-8 sm:py-12 gap-2 sm:gap-3">
          <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-blue-600"></div>
          <span className="text-gray-600 font-medium text-xs sm:text-base">Loading...</span>
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <div className="text-center py-8 sm:py-12 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl sm:rounded-2xl p-6 sm:p-8">
          <p className="text-gray-500 text-sm sm:text-lg">No items available.</p>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto rounded-xl sm:rounded-3xl border border-gray-200/50 shadow-xl bg-white/80 backdrop-blur-sm">
        <table className="min-w-full text-xs sm:text-sm">
          <thead>
            <tr className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white">
              <th className="px-4 sm:px-8 py-2 sm:py-4 rounded-tl-2xl sm:rounded-tl-3xl text-left font-bold text-xs sm:text-sm">#</th>
              <th className="px-2 sm:px-6 py-2 sm:py-4 text-left font-bold text-xs sm:text-sm">Title</th>
              <th className="hidden sm:table-cell px-2 sm:px-6 py-2 sm:py-4 text-left font-bold text-xs sm:text-sm">Details</th>
              <th className="px-4 sm:px-8 py-2 sm:py-4 rounded-tr-2xl sm:rounded-tr-3xl text-left font-bold text-xs sm:text-sm">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((item, index) => {
              let title = item.name || item.title || item.heading || `Item #${item.id}`;
              let details = '';
              if (activePage === 'products') details = item.category || item.description;
              if (activePage === 'gallery') details = item.description;
              if (activePage === 'team') details = item.role || item.bio;
              if (activePage === 'blog') details = item.summary || item.content?.slice(0, 80) + '...';

              return (
                <tr key={item.id || index} className="hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50 transition-all duration-200 group">
                  <td className="px-4 sm:px-8 py-2 sm:py-6 font-medium text-gray-900 text-xs sm:text-sm">{index + 1}</td>
                  <td className="px-2 sm:px-6 py-2 sm:py-6">
                    <div className="font-semibold text-gray-900 max-w-xs sm:max-w-md truncate text-xs sm:text-sm">{title}</div>
                    <div className="sm:hidden text-gray-600 text-xs mt-1 truncate" title={details}>{details}</div>
                  </td>
                  <td className="hidden sm:table-cell px-2 sm:px-6 py-2 sm:py-6">
                    <div className="text-gray-600 max-w-lg truncate text-xs sm:text-sm" title={details}>{details}</div>
                  </td>
                  <td className="px-4 sm:px-8 py-2 sm:py-6">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="inline-flex items-center gap-1 sm:gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-semibold text-xs sm:text-sm shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 transform"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex items-center gap-1 sm:gap-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-semibold text-xs sm:text-sm shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 transform"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const title = activePage ? activePage.charAt(0).toUpperCase() + activePage.slice(1) : 'Dashboard';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl sm:shadow-2xl p-4 sm:p-6 lg:p-8 border border-white/50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 gap-3 sm:gap-4">
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl sm:text-3xl lg:text-5xl font-black bg-gradient-to-r from-gray-900 via-gray-800 to-blue-900 bg-clip-text text-transparent mb-1 sm:mb-2 break-words">
                {title} Management
              </h2>
              <p className="text-sm sm:text-lg lg:text-2xl text-gray-600 font-semibold">{new Date().toLocaleDateString('en-IN', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</p>
            </div>
            <div className="flex justify-end sm:justify-start lg:justify-end">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-3 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-2xl font-bold text-xs sm:text-sm lg:text-base shadow-lg whitespace-nowrap">
                <span>Active: {title}</span>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3 sm:p-6 bg-gradient-to-r from-red-500/10 to-red-400/10 border-2 border-red-200/50 rounded-lg sm:rounded-2xl shadow-lg mb-4 sm:mb-8">
              <div className="flex items-start gap-2 sm:gap-3">
                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-red-500 rounded-lg sm:rounded-xl flex-shrink-0 flex items-center justify-center">
                  <span className="text-white font-bold text-xs sm:text-sm">!</span>
                </div>
                <span className="text-sm sm:text-lg font-semibold text-red-800 break-words">{error}</span>
              </div>
            </div>
          )}
          
          {success && (
            <div className="p-3 sm:p-6 bg-gradient-to-r from-emerald-500/10 to-emerald-400/10 border-2 border-emerald-200/50 rounded-lg sm:rounded-2xl shadow-lg mb-4 sm:mb-8 animate-pulse">
              <div className="flex items-start gap-2 sm:gap-3">
                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-emerald-500 rounded-lg sm:rounded-xl flex-shrink-0 flex items-center justify-center">
                  <span className="text-white font-bold text-xs sm:text-sm">✓</span>
                </div>
                <span className="text-sm sm:text-lg font-semibold text-emerald-800 break-words">{success}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-start">
            <div className="lg:min-h-[600px]">
              <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg sm:rounded-2xl flex flex-shrink-0 items-center justify-center">
                  <span className="text-white font-bold text-sm">+</span>
                </div>
                <span className="truncate">Add New {title}</span>
              </h3>
              {renderForm()}
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-8 flex items-center gap-2 sm:gap-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-r from-gray-400 to-gray-500 rounded-lg sm:rounded-2xl flex flex-shrink-0 items-center justify-center">
                  <span className="text-white font-bold text-sm">📋</span>
                </div>
                <span className="truncate">Existing {title}s ({items.length})</span>
              </h3>
              {renderTable()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
