import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ArrowLeft, LoaderCircle, Package } from 'lucide-react'
import OrderInfoCards from '../../components/OrderInfoCards/OrderInfoCards'
import OrderItems from '../../components/OrderItems/OrderItems'
import OrderStatusControl from '../../components/OrderStatusControl/OrderStatusControl'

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
        // Fetch the selected order when the order ID changes.
        const response = await api.get(`/admin/orders/${orderId}`)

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

  // Format monetary values stored in cents.
  const formatPrice = (priceCent) => {
    return `${(priceCent / 100).toFixed(2)}$`
  }

  // Format the order creation date.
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
        <button onClick={() => navigate('/admin/orders')}>
          Back to Orders
        </button>
      </div>
    )
  }

  return (
    <div className="order-details">
      <button
        className="back-button"
        onClick={() => navigate('/admin/orders')}
      >
        <ArrowLeft size={18} />
        Back to Orders
      </button>
      <div className="order-details-header">
        <div>
          <h2>Order #{order._id.slice(-8)}</h2>
          <p className="order-date">{formatDate(order.createdAt)}</p>
        </div>
        <OrderStatusControl
          orderId={orderId}
          orderStatus={order.orderStatus}
          onStatusUpdated={setOrder}
        />
      </div>

      <div className="order-details-grid">
        <OrderInfoCards order={order} formatPrice={formatPrice} />
        <OrderItems order={order} formatPrice={formatPrice} />
      </div>

    </div>
  )
}
export default OrderDetails