import { useContext } from 'react'
import './Cart.css'
import { StoreContext } from '../../context/StoreContext'
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useNavigate } from 'react-router-dom'
import { calculateDeliveryFee } from '../../utils/pricing'
import { formatPrice } from '../../utils/formatters'


const Cart = () => {

  const { cartItems, food_list, removeFromCart, addToCart, getTotalCartAmount, requireAuth, isFoodLoading, isCartLoading } = useContext(StoreContext);
  const subtotal = getTotalCartAmount();
  const deliveryFee = calculateDeliveryFee(subtotal)
  const total = subtotal + deliveryFee
  const navigate = useNavigate();

  const hasItems = Object.values(cartItems).some(
    quantity => quantity > 0
  )

  if (isFoodLoading || isCartLoading) {
    return <div className="cart-loading">Loading cart...</div>
  }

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
          {food_list
            .filter(item => cartItems[item._id] > 0)
            .map((item) => {
              return (
                <div key={item._id} className="cart-card">
                  <div className="cart-image">
                    <img src={`${import.meta.env.VITE_SERVER_URL}/images/${item.image}`} alt={item.name} />
                  </div>

                  <div className="cart-info">
                    <h3>{item.name}</h3>
                    <p className="item-price">{formatPrice(item.priceCent)}</p>
                  </div>

                  <div className="cart-actions">
                    <div className="quantity">
                      {cartItems[item._id] === 1 ? (
                        <button className="delete-btn" aria-label={`Remove ${item.name} from cart`} onClick={() => {
                          removeFromCart(item._id)
                        }}>
                          <Trash2 />
                        </button>
                      ) : (
                        <button className="minus-btn" aria-label={`Decrease ${item.name} quantity`} onClick={() => {
                          removeFromCart(item._id)
                        }}>
                          -
                        </button>
                      )}
                      <span>{cartItems[item._id]}</span>

                      <button className="plus-btn" aria-label={`Increase ${item.name} quantity`} onClick={() => {
                        addToCart(item._id)
                      }}>
                        +
                      </button>
                    </div>

                    <p className="item-total">
                      {formatPrice(item.priceCent * cartItems[item._id])}
                    </p>
                  </div>
                </div>
              )
            }
            )}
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