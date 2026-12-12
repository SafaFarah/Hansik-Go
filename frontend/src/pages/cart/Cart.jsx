import { useContext } from 'react'
import './Cart.css'
import { StoreContext } from '../../context/StoreContext'
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useNavigate } from 'react-router-dom'
import { calculateDeliveryFee, calculateOrderTotal } from '../../utils/pricing'


const Cart = () => {

  const { cartItems, food_list, removeFromCart, addToCart, getTotalCartAmount, requireAuth } = useContext(StoreContext);
  const subtotal = getTotalCartAmount();
  const deliveryFee = calculateDeliveryFee(subtotal)
  const total = calculateOrderTotal(subtotal)
  const navigate = useNavigate();

  const hasItems = food_list.some(
    item => cartItems[item._id] > 0
  )

  // Empty cart
  if (!hasItems) {
    return (
      <section className="cart">
        <div className="empty-cart">
          <div className="empty-cart-icon">
            <ShoppingBag size={55} strokeWidth={1.5} />
          </div>

          <h2>Your cart is empty</h2>

          <p>
            Looks like you haven't added anything to your cart yet.
            Explore our menu and find something delicious!
          </p>

          <button
            className="continue-shopping-btn"
            onClick={() => navigate('/')}
          >
            Explore Menu
            <ArrowRight size={18} />
          </button>
        </div>
      </section>
    )
  }


  return (
    <section className="cart">
      <h1 className="cart-heading">Your Order</h1>
      <div className="cart-content">
        <div className="cart-list">
          {food_list.map((item) => {
            if (cartItems[item._id] > 0) {
              return (
                <div key={item._id} className="cart-card">
                  <div className="cart-image">
                    <img src={`${import.meta.env.VITE_SERVER_URL}/images/${item.image}`} alt={item.name} />
                  </div>

                  <div className="cart-info">
                    <h3>{item.name}</h3>
                    <p className="item-price">${(item.priceCent / 100).toFixed(2)}</p>
                  </div>

                  <div className="cart-actions">
                    <div className="quantity">
                      {cartItems[item._id] === 1 ? (
                        <button className="delete-btn" onClick={() => {
                          if (!requireAuth()) return
                          removeFromCart(item._id)
                        }}>
                          <Trash2 />
                        </button>
                      ) : (
                        <button className="minus-btn" onClick={() => {
                          if (!requireAuth()) return
                          removeFromCart(item._id)
                        }}>
                          -
                        </button>
                      )}
                      <span>{cartItems[item._id]}</span>

                      <button className="plus-btn" onClick={() => {
                        if (!requireAuth()) return
                        addToCart(item._id)
                      }}>
                        +
                      </button>
                    </div>

                    <p className="item-total">
                      ${((item.priceCent / 100) * cartItems[item._id]).toFixed(2)}
                    </p>
                  </div>
                </div>
              )
            }
          })}
        </div>

        <div className="cart-summary">
          <h2>Order Summary</h2>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery Fee</span>
            <span>
              {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
            </span>
          </div>
          {deliveryFee === 0 && (
            <p className="free-delivery-message">
              You've unlocked free delivery!
            </p>
          )}
          <div className="summary-row total">
            <strong>Total</strong>
            <strong>${total.toFixed(2)}</strong>
          </div>
          <div className="promo">
            <input type="text" placeholder="Promo Code" />
            <button>Apply</button>
          </div>
          <button
            className="checkout-btn"
            onClick={() => {
              if (!requireAuth()) return
              navigate('/order')
            }}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </section>
  )
}

export default Cart