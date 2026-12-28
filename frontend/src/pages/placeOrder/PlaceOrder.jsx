import { useContext, useEffect, useState } from 'react'
import './PlaceOrder.css'
import { StoreContext } from '../../context/StoreContext';
import { toast } from 'react-toastify'
import { LoaderCircle } from 'lucide-react'
import { calculateDeliveryFee, calculateOrderTotal } from '../../utils/pricing'
import api from '../../services/api'

const initialFormData = {
  firstName: '',
  lastName: '',
  email: '',
  street: '',
  city: '',
  state: '',
  zipCode: '',
  country: '',
  phone: ''
}

const PlaceOrder = () => {

  const { getTotalCartAmount, setShowLogin, setToken } = useContext(StoreContext);
  const subtotal = getTotalCartAmount();
  const deliveryFee = calculateDeliveryFee(subtotal)
  const total = calculateOrderTotal(subtotal)

  const [data, setData] = useState(() => {
    try {
      const savedData = sessionStorage.getItem('checkoutData')
      return savedData
        ? { ...initialFormData, ...JSON.parse(savedData) }
        : initialFormData
    } catch {
      return initialFormData
    }
  })

  const [isLoading, setIsLoading] = useState(false)

  // Update the corresponding form field
  const onChangeHandler = (event) => {
    const { name, value } = event.target

    setData((prev) => ({
      ...prev,
      [name]: value
    }))
  }

  // Handle returning from Stripe Checkout without completing payment.
  useEffect(() => {
    const handlePageShow = async () => {

      const wasRedirected =
        sessionStorage.getItem('checkoutRedirected')
      const orderId = sessionStorage.getItem('pendingOrderId')

      if (!wasRedirected || !orderId) return

      try {
        await api.post('/order/cancel', { orderId })

        sessionStorage.removeItem('pendingOrderId')
        sessionStorage.removeItem('checkoutRedirected')

        toast.info('Checkout closed. You can try again.')

      } catch (error) {
        console.error('Checkout cancellation error:', error)

        if (error.response?.status === 409) {
          sessionStorage.removeItem('pendingOrderId')
          sessionStorage.removeItem('checkoutRedirected')
          toast.info('Check My Orders to confirm your payment status.')
        } else {
          toast.warning('Please check My Orders before trying again.')
        }
      }
    }
    window.addEventListener('pageshow', handlePageShow)

    return () => {
      window.removeEventListener('pageshow', handlePageShow)
    }
  }, [])


  useEffect(() => {
    sessionStorage.setItem('checkoutData', JSON.stringify(data))
  }, [data])

  const onSubmitHandler = async (event) => {
    event.preventDefault()

    if (isLoading) return

    if (subtotal <= 0) {
      toast.error('Your cart is empty.')
      return
    }

    setIsLoading(true)
    try {
      // Create a new order
      const orderResponse = await api.post('/order/place', {
        address: data
      })
      const orderId = orderResponse.data.orderId
      if (!orderId) {
        throw new Error('Order creation failed. Please try again.')
      }
      // Create Stripe Checkout Session
      const paymentResponse = await api.post('/order/payment', {
        orderId
      })
      if (!paymentResponse.data.sessionUrl) {
        throw new Error('Payment session URL is missing.')
      }
      sessionStorage.setItem('pendingOrderId', orderId)
      sessionStorage.setItem('checkoutRedirected', 'true')

      window.location.assign(paymentResponse.data.sessionUrl)

    } catch (error) {
      console.error('Checkout error:', error)

      setIsLoading(false)

      if (error.response?.status === 401) {
        localStorage.removeItem('token')
        setToken('')
        setShowLogin(true)
        return
      }

      toast.error(
        error.response?.data?.message ||
        error.message ||
        'Something went wrong. Please try again.'
      )
    }
  }

  return (
    <>
      {isLoading && (
        <div className="checkout-overlay">
          <div className="checkout-loader">
            <LoaderCircle
              className="loading-icon"
              size={42}
            />
            <h3>Processing your order</h3>
            <p>Please wait while we prepare your payment.</p>
            <p>Do not close or refresh this page.</p>
          </div>
        </div>
      )}
      <form
        className='place-order'
        onSubmit={onSubmitHandler}
        aria-busy={isLoading}
      >
        <section className='place-order-left'>
          <h1>Delivery Information</h1>
          <div className='multi-fields'>
            <input
              type="text"
              name="firstName"
              placeholder="First name"
              value={data.firstName}
              onChange={onChangeHandler}
              required
            />
            <input
              type="text"
              name="lastName"
              placeholder="Last name"
              value={data.lastName}
              onChange={onChangeHandler}
              required
            />
          </div>
          <input
            type="email"
            name="email"
            placeholder="Email address"
            value={data.email}
            onChange={onChangeHandler}
            required
          />
          <input
            type="text"
            name="street"
            placeholder="Street"
            value={data.street}
            onChange={onChangeHandler}
            required
          />
          <div className='multi-fields'>
            <input
              type="text"
              name="city"
              placeholder="City"
              value={data.city}
              onChange={onChangeHandler}
              required
            />
            <input
              type="text"
              name="state"
              placeholder="State"
              value={data.state}
              onChange={onChangeHandler}
              required
            />
          </div>
          <div className='multi-fields'>
            <input
              type="text"
              name="zipCode"
              placeholder="Zip code"
              value={data.zipCode}
              onChange={onChangeHandler}
              required
            />
            <input
              type="text"
              name="country"
              placeholder="Country"
              value={data.country}
              onChange={onChangeHandler}
              required
            />
          </div>
          <input
            type="tel"
            name="phone"
            placeholder="Phone"
            value={data.phone}
            onChange={onChangeHandler}
            required
          />
        </section>

        <section className="place-order-right">
          <div className="cart-summary">
            <h2>Cart Total</h2>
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
            <div className="summary-row total">
              <strong>Total</strong>
              <strong>${total.toFixed(2)}</strong>
            </div>
            <button
              className="checkout-btn"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : 'Proceed to Payment'}
            </button>
          </div>
        </section>
      </form>
    </>
  )
}
export default PlaceOrder