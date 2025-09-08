import React, { useState, useRef, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import './Carts.css';

const Cart = () => {
  const {
    items,
    totalItems,
    totalPrice,
    removeFromCart,
    updateQuantity,
    clearCart,
    generateWhatsAppMessage
  } = useCart();

  const [isOpen, setIsOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState('');
  const itemRefs = useRef({});

  useEffect(() => {
    if (items.length > 0 && !selectedItemId) {
      setSelectedItemId(items[0].id);
    }
  }, [items, selectedItemId]);

  // Formatear precio en COP
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price);
  };

  // Enviar pedido a WhatsApp
  const sendToWhatsApp = () => {
    if (items.length === 0) {
      alert('El carrito está vacío');
      return;
    }

    const message = generateWhatsAppMessage();
    const phoneNumber = '573207345963'; // 
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
    clearCart(); // opcional: limpiar carrito al finalizar
  };

  const incrementQuantity = (productId, currentQuantity, maxStock) => {
    if (currentQuantity < maxStock) {
      updateQuantity(productId, currentQuantity + 1);
    }
  };

  const decrementQuantity = (productId, currentQuantity) => {
    if (currentQuantity > 1) {
      updateQuantity(productId, currentQuantity - 1);
    } else {
      removeFromCart(productId);
    }
  };

  const handleSelectChange = (e) => {
    const id = e.target.value;
    setSelectedItemId(id);
    const el = itemRefs.current[id];
    if (el && el.scrollIntoView) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const openCart = () => {
    setIsOpen(true);
    if (items.length > 0) setSelectedItemId(items[0].id);
  };

  return (
    <>
      {/* Botón flotante del carrito */}
      <div className="cart-float-button" onClick={openCart} aria-label="Abrir carrito">
        <span className="cart-icon">🛒</span>
        {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
      </div>

      {/* Modal del carrito */}
      {isOpen && (
        <div className="cart-modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="cart-modal" onClick={(e) => e.stopPropagation()}>

            {/* Header */}
            <div className="cart-header">
              <h2>🛒 Carrito de Compras</h2>
              <button className="cart-close-btn" onClick={() => setIsOpen(false)} aria-label="Cerrar carrito">✕</button>
            </div>

            {/* Select para saltar a item cuando hay muchos */}
            {items.length > 1 && (
              <div className="cart-jumpbar">
                <label htmlFor="jump-to" className="jump-label">Ir a:</label>
                <select id="jump-to" value={selectedItemId} onChange={handleSelectChange}>
                  {items.map(it => (
                    <option key={it.id} value={it.id}>
                      {it.name} ({it.quantity})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Contenido */}
            <div className="cart-content">
              {items.length === 0 ? (
                <div className="cart-empty">
                  <p>Tu carrito está vacío</p>
                  <span className="empty-cart-icon">🛒</span>
                </div>
              ) : (
                <>
                  {/* Lista de items - scrollable */}
                  <div className="cart-items" role="list">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="cart-item"
                        ref={el => itemRefs.current[item.id] = el}
                        role="listitem"
                      >
                        <div className="cart-item-left">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="cart-item-thumb"
                              onError={(e) => { e.target.src = 'https://via.placeholder.com/60x60?text=Img'; }}
                            />
                          ) : (
                            <div className="cart-item-thumb placeholder">💍</div>
                          )}
                        </div>

                        <div className="cart-item-info">
                          <h4 className="cart-item-title">{item.name}</h4>
                          <p className="cart-item-price">{formatPrice(item.price)} c/u</p>
                          {item.category && <span className="cart-item-category">{item.category}</span>}
                        </div>

                        <div className="cart-item-controls">
                          <div className="quantity-controls">
                            <button
                              className="quantity-btn"
                              onClick={() => decrementQuantity(item.id, item.quantity)}
                              aria-label={`Disminuir cantidad de ${item.name}`}
                            >
                              −
                            </button>
                            <span className="quantity-display">{item.quantity}</span>
                            <button
                              className="quantity-btn"
                              onClick={() => incrementQuantity(item.id, item.quantity, item.stock)}
                              disabled={item.quantity >= item.stock}
                              aria-label={`Aumentar cantidad de ${item.name}`}
                            >
                              +
                            </button>
                          </div>

                          <div className="cart-item-total">{formatPrice(item.price * item.quantity)}</div>

                          <button
                            className="remove-item-btn"
                            onClick={() => removeFromCart(item.id)}
                            title="Eliminar del carrito"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Resumen */}
                  <div className="cart-summary">
                    <div className="cart-totals">
                      <div className="total-items">Total de productos: {totalItems}</div>
                      <div className="total-price"><strong>Total: {formatPrice(totalPrice)}</strong></div>
                    </div>

                    {/* Acciones */}
                    <div className="cart-actions">
                      <button className="clear-cart-btn" onClick={clearCart}>Vaciar carrito</button>
                      <button className="checkout-btn" onClick={sendToWhatsApp}>
                        ✅ Finalizar compra por WhatsApp
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Cart;
