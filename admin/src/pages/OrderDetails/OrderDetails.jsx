import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ArrowLeft, LoaderCircle, Package, User, MapPin, CreditCard } from 'lucide-react'
import api from '../../services/api'
import './OrderDetails.css'

const OrderDetails = () => {
  const { orderId } = useParams()
  const navigate = useNavigate()

  const [order, setOrder] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        // Get the selected order
        const response = await api.get(`/order/admin/${orderId}`)

        if (response.data.success) {
          setOrder(response.data.order)
        } else {
          toast.error(
            response.data.message || 'Failed to load order.'
          )
        }
      } catch (error) {
        console.error('Error fetching order:', error)
        toast.error(
          error.response?.data?.message ||
          'Failed to load order.'
        )
      } finally {
        setIsLoading(false)
      }
    }
    fetchOrder()
  }, [orderId])

  const formatPrice = (priceCent) => {
    return `$${(priceCent / 100).toFixed(2)}`
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (isLoading) {
    return (
      <div className="order-details-loading">
        <LoaderCircle
          className="loading-icon"
          size={42}
        />
        <h2>Order Details</h2>
        <p>Loading order...</p>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="order-details-empty">
        <Package size={48} />
        <h2>Order not found</h2>
        <p>This order could not be found.</p>

        <button onClick={() => navigate('/orders')}>
          Back to Orders
        </button>
      </div>
    )
  }

  return (
    <div className="order-details">
      <button
        className="back-button"
        onClick={() => navigate('/orders')}
      >
        <ArrowLeft size={18} />
        Back to Orders
      </button>

      <div className="order-details-header">
        <div>
          <h2>Order #{order._id.slice(-8)}</h2>
          <p>{formatDate(order.createdAt)}</p>
        </div>

        <span className={`order-status ${order.orderStatus}`}>
          {order.orderStatus.replaceAll('_', ' ')}
        </span>
      </div>

      <div className="order-details-grid">

        {/* Customer */}
        <div className="details-card">
          <div className="details-title">
            <User size={20} />
            <h3>Customer</h3>
          </div>

          <p>
            <strong>
              {order.address.firstName}{' '}
              {order.address.lastName}
            </strong>
          </p>

          <p>{order.address.email}</p>
          <p>{order.address.phone}</p>
        </div>

        {/* Delivery address */}
        <div className="details-card">
          <div className="details-title">
            <MapPin size={20} />
            <h3>Delivery Address</h3>
          </div>

          <p>
            {order.address.street}
          </p>

          <p>
            {order.address.city}, {order.address.state}
          </p>

          <p>
            {order.address.zipCode}
          </p>

          <p>
            {order.address.country}
          </p>
        </div>

        {/* Payment */}
        <div className="details-card">
          <div className="details-title">
            <CreditCard size={20} />
            <h3>Payment</h3>
          </div>
          <p>
            Status:{' '}
            <strong
              className={`payment-status ${order.paymentStatus}`}
            >
              {order.paymentStatus}
            </strong>
          </p>
          <p>
            Total:{' '}
            <strong>
              {formatPrice(order.amountCent)}
            </strong>
          </p>
        </div>

        {/* Items */}
        <div className="details-card order-items-card">
          <div className="details-title">
            <Package size={20} />
            <h3>Order Items</h3>
          </div>

          <div className="details-items">
            {order.items.map((item) => (
              <div
                className="details-item"
                key={item.foodId}
              >
                <div>
                  <strong>{item.name}</strong>
                  <p>
                    Quantity: {item.quantity}
                  </p>
                </div>

                <strong>
                  {formatPrice(
                    item.priceCent * item.quantity
                  )}
                </strong>
              </div>
            ))}
          </div>

          <div className="details-total">
            <span>Total</span>

            <strong>
              {formatPrice(order.amountCent)}
            </strong>
          </div>
        </div>

      </div>
    </div>
  )
}

export default OrderDetails