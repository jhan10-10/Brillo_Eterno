import React, { useState, useEffect, useMemo } from 'react';
import { fetchSheetData } from '../utils/googleSheetsService';
import { useCart } from '../context/CartContext';
import './GoogleSheetRead.css';

const GoogleSheetRead = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortOption, setSortOption] = useState('name');

  // 🚀 Hook del carrito
  const { addToCart, getItemQuantity } = useCart();

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    filterAndSortProducts();
  }, [products, searchTerm, selectedCategory, sortOption]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchSheetData();
      setProducts(data);
    } catch (err) {
      setError('Error al cargar productos');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortProducts = () => {
    let result = [...products];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(product =>
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        (product.category && product.category.toLowerCase().includes(term))
      );
    }

    if (selectedCategory !== 'all') {
      result = result.filter(product =>
        product.category && product.category === selectedCategory
      );
    }

    switch(sortOption) {
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'stock':
        result.sort((a, b) => b.stock - a.stock);
        break;
      default:
        break;
    }

    setFilteredProducts(result);
  };

  const categories = useMemo(() => {
    const cats = products
      .map(product => product.category)
      .filter((cat, index, arr) => cat && arr.indexOf(cat) === index);
    return ['all', ...cats];
  }, [products]);

  const stats = useMemo(() => {
    const total = products.length;
    const available = products.filter(p => p.stock > 5).length;
    const lowStock = products.filter(p => p.stock > 0 && p.stock <= 5).length;
    const outOfStock = products.filter(p => p.stock <= 0).length;
    return { total, available, lowStock, outOfStock };
  }, [products]);

  if (loading) {
    return (
      <div className="products-section">
        <h2>📦 Productos Disponibles</h2>
        <p>Cargando productos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="products-section">
        <h2>📦 Productos Disponibles</h2>
        <p className="error">{error}</p>
        <button onClick={loadProducts} className="retry-btn">Reintentar</button>
      </div>
    );
  }

  return (
    <div id='productos' className="products-section">
      <h2>📦 Productos Disponibles</h2>

      {/* Estadísticas */}
      <div className="products-stats">
        <div className="stat-item">
          <span className="stat-number">{stats.total}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{stats.available}</span>
          <span className="stat-label">Disponibles</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{stats.lowStock}</span>
          <span className="stat-label">Poco Stock</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{stats.outOfStock}</span>
          <span className="stat-label">Agotados</span>
        </div>
      </div>

      {/* Controles */}
      <div className="products-controls">
        <input
          type="text"
          placeholder="Buscar productos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat === 'all' ? 'Todas las categorías' : cat}
            </option>
          ))}
        </select>

        <select value={sortOption} onChange={(e) => setSortOption(e.target.value)}>
          <option value="name">Ordenar por nombre</option>
          <option value="price-asc">Precio: menor a mayor</option>
          <option value="price-desc">Precio: mayor a menor</option>
          <option value="stock">Más stock primero</option>
        </select>
      </div>

      {/* Lista de productos */}
      <div className="products-grid">
        {filteredProducts.map(product => {
          const isOutOfStock = product.stock <= 0;
          const isLowStock = product.stock <= 5 && product.stock > 0;

          return (
            <div key={product.id} className={`product-card ${isOutOfStock ? 'out-of-stock' : ''}`}>
              <div className="product-image">
                <img
                  src={product.image}
                  alt={product.name}
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/300x200?text=Producto'; }}
                />
                {isOutOfStock && <div className="stock-overlay">Agotado</div>}
                {isLowStock && <div className="low-stock-badge">Últimas unidades</div>}
                {product.category && <div className="category-badge">{product.category}</div>}
              </div>

              <div className="product-info">
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <div className="product-details">
                  <span className="product-price">${product.price.toLocaleString()}</span>
                  <span className={`product-stock ${isLowStock ? 'low' : ''}`}>
                    Stock: {product.stock}
                  </span>
                </div>

                {/* 🚀 Botón de carrito */}
                <div className="product-actions">
                  {getItemQuantity(product.id) > 0 ? (
                    <button
                      className="in-cart-btn"
                      onClick={() => addToCart(product, 1)}
                      disabled={getItemQuantity(product.id) >= product.stock}
                    >
                      ➕ Añadir más ({getItemQuantity(product.id)})
                    </button>
                  ) : (
                    <button
                      className="add-to-cart-btn"
                      onClick={() => addToCart(product, 1)}
                      disabled={product.stock <= 0}
                    >
                      🛒 Agregar al carrito
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <p>No se encontraron productos con los filtros aplicados.</p>
      )}
    </div>
  );
};

export default GoogleSheetRead;
