import { useEffect, useState, useContext } from 'react'
import { StoreContext } from '../../context/StoreContext'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import api from '../../services/api'
import './Verify.css'
import { LoaderCircle, CircleCheck, CircleX, Clock3, LockKeyhole, SearchX, TriangleAlert, ArrowRight, ShoppingBag, RotateCcw } from 'lucide-react'

const Verify = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState('checking')
  const { token, setShowLogin, requireAuth } = useContext(StoreContext)

  useEffect(() => {
    let timeoutId
    let attempts = 0
    const maxAttempts = 10

    const verifyOrder = async () => {
      const orderId = searchParams.get('orderId')
      const success = searchParams.get('success')

      if (!orderId) {
        setStatus('error')
        return
      }

      if (!token) {
        setStatus('unauthorized')
        return
      }

      // Customer returned from Stripe cancellation URL.
      if (success === 'false') {
        try {
          await api.post('/order/cancel', { orderId })

          sessionStorage.removeItem('pendingOrderId')
          sessionStorage.removeItem('checkoutRedirected')

          setStatus('cancelled')
        } catch (error) {
          console.error('Order cancellation error:', error)

          if (error.response?.status === 409) {
            // Check whether the payment was completed.
            try {
              const response = await api.get(`/order/${orderId}`)

              if (response.data.paymentStatus === 'paid') {
                sessionStorage.removeItem('pendingOrderId')
                sessionStorage.removeItem('checkoutRedirected')
                setStatus('success')
                return
              }
            } catch (verificationError) {
              console.error('Payment verification error:', verificationError)
            }
          }
          setStatus('error')
        }
        return
      }
      setStatus('checking')

      try {
        // Ask the backend for the latest order status
        const response = await api.get(`/order/${orderId}`)

        // Payment confirmed by the Stripe webhook
        if (response.data.paymentStatus === 'paid') {
          sessionStorage.removeItem('pendingOrderId')
          sessionStorage.removeItem('checkoutRedirected')
          setStatus('success')
          return
        }

        if (
          response.data.orderStatus === 'cancelled' ||
          response.data.paymentStatus === 'cancelled'
        ) {
          setStatus('cancelled')
          return
        }
        // Payment is still pending
        attempts += 1

        if (attempts < maxAttempts) {
          timeoutId = setTimeout(verifyOrder, 1000)
        } else {
          setStatus('pending')
        }

      } catch (error) {
        console.error('Error verifying order:', error)

        // Token is missing or expired
        if (error.response?.status === 401) {
          setStatus('unauthorized')
          return
        }

        if (error.response?.status === 404) {
          setStatus('not-found')
          return
        }

        toast.error(
          error.response?.data?.message ||
          'Unable to verify your order.'
        )

        setStatus('error')
      }
    }

    // Start checking the payment
    verifyOrder()

    // Clean up the timer
    return () => {
      clearTimeout(timeoutId)
    }

  }, [searchParams, token])


  if (status === 'checking') {
    return (
      <div className="verify">
        <div className="verify-card">
          <div className="verify-icon checking-icon">
            <LoaderCircle className="spin" size={42} />
          </div>
          <h2>Checking your payment...</h2>
          <p>
            We're confirming your payment. Please wait a moment.
          </p>
        </div>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="verify">
        <div className="verify-card">
          <div className="verify-icon success-icon">
            <CircleCheck size={48} />
          </div>
          <h2>Payment successful</h2>
          <p>
            Your payment was confirmed and your order is now being processed.
          </p>
          <button onClick={() => {
            if (!requireAuth()) return
            navigate('/cart')
          }}>
            <ShoppingBag size={18} />
            Continue Shopping
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    )
  }

  if (status === 'cancelled') {
    return (
      <div className="verify">
        <div className="verify-card">
          <div className="verify-icon cancelled-icon">
            <CircleX size={48} />
          </div>
          <h2>Order cancelled</h2>
          <p>
            Your previous order has been cancelled.
            You can update your cart and place a new order.
          </p>

          <button onClick={() => {
            if (!requireAuth()) return
            navigate('/cart')
          }}>
            <ShoppingBag size={18} />
            Return to Cart
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    )
  }

  if (status === 'pending') {
    return (
      <div className="verify">
        <div className="verify-card">
          <div className="verify-icon pending-icon">
            <Clock3 size={48} />
          </div>
          <h2>Payment is taking a little longer</h2>
          <p>
            Your payment may still be processing. You can check your order
            status later.
          </p>
          <div className="actions">
            <button
              onClick={() => {
                if (!requireAuth()) return
                navigate('/orders')
              }}
            >
              <ShoppingBag size={18} />
              View My Orders
            </button>
            <button
              className="secondary-btn"
              onClick={() => window.location.reload()}
            >
              <RotateCcw size={18} />
              Check Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (status === 'unauthorized') {
    return (
      <div className="verify">
        <div className="verify-card">
          <div className="verify-icon unauthorized-icon">
            <LockKeyhole size={46} />
          </div>
          <h2>Please log in</h2>
          <p>
            Please log in to check your order status.
          </p>
          <button onClick={() => setShowLogin(true)}>
            <LockKeyhole size={18} />
            Log In
          </button>
        </div>
      </div>
    )
  }
  if (status === 'not-found') {
    return (
      <div className="verify">
        <div className="verify-card">
          <div className="verify-icon not-found-icon">
            <SearchX size={46} />
          </div>
          <h2>Order not found</h2>
          <p>
            We couldn't find this order. Please check your orders.
          </p>
          <button
            onClick={() => {
              if (!requireAuth()) return
              navigate('/orders')
            }}
          >
            <ShoppingBag size={18} />
            View My Orders
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="verify">
        <div className="verify-card">
          <div className="verify-icon error-icon">
            <TriangleAlert size={46} />
          </div>
          <h2>Something went wrong</h2>
          <p>
            We couldn't check your order right now. Please try again.
          </p>
          <div className="actions">
            <button onClick={() => window.location.reload()}>
              <RotateCcw size={18} />
              Try Again
            </button>
            <button
              className="secondary-btn"
              onClick={() => {
                if (!requireAuth()) return
                navigate('/orders')
              }}
            >
              <ShoppingBag size={18} />
              View My Orders
            </button>
          </div>
        </div>
      </div>
    )
  }
}

export default Verify