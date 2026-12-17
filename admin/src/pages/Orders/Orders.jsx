import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import api from '../../services/api'
import './Orders.css'
import { LoaderCircle, ClipboardList } from 'lucide-react'
import OrderCard from '../../components/OrderCard/OrderCard'

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState('all')

  useEffect(() => {
    const fetchOrders = async () => {
      try {

        const response = await api.get('/admin/orders')

        if (response.data.success) {
          setOrders(response.data.orders)
        } else {
          toast.error(
            response.data.message || 'Failed to load orders.'
          )
        }
      } catch (error) {
        console.error('Error fetching admin orders:', error)
        toast.error(
          error.response?.data?.message ||
          'Failed to load orders.'
        )
      } finally {
        setIsLoading(false)
      }
    }

    fetchOrders()
  }, [])

  const filteredOrders = orders.filter((order) => {
    if (activeFilter === 'all') {
      return true
    }

    if (activeFilter === 'active') {
      return (
        order.paymentStatus === 'paid' &&
        ['processing', 'out_for_delivery'].includes(order.orderStatus)
      )
    }

    if (activeFilter === 'pending_payment') {
      return order.paymentStatus === 'pending'
    }

    if (activeFilter === 'delivered') {
      return order.orderStatus === 'delivered'
    }

    if (activeFilter === 'cancelled') {
      return order.orderStatus === 'cancelled'
    }

    return true
  })

  if (isLoading) {
    return (
      <div className="orders-loading">
        <LoaderCircle
          className="loading-icon"
          size={42}
        />
        <h2>Orders</h2>
        <p>Loading orders...</p>
      </div>
    )
  }
  // Empty state
  if (orders.length === 0) {
    return (
      <div className="orders-empty">
        <div className="empty-icon">
          <ClipboardList size={48} />
        </div>
        <h2>No orders yet</h2>
        <p>
          There are no orders in the system yet.
        </p>
      </div>
    )
  }

  return (
    <div className="orders">
      <h2>Orders</h2>
      <div className="order-filters">
        <button
          className={activeFilter === 'all' ? 'active' : ''}
          onClick={() => setActiveFilter('all')}
        >
          All
        </button>

        <button
          className={activeFilter === 'active' ? 'active' : ''}
          onClick={() => setActiveFilter('active')}
        >
          Active
        </button>

        <button
          className={activeFilter === 'pending_payment' ? 'active' : ''}
          onClick={() => setActiveFilter('pending_payment')}
        >
          Pending Payment
        </button>

        <button
          className={activeFilter === 'delivered' ? 'active' : ''}
          onClick={() => setActiveFilter('delivered')}
        >
          Delivered
        </button>

        <button
          className={activeFilter === 'cancelled' ? 'active' : ''}
          onClick={() => setActiveFilter('cancelled')}
        >
          Cancelled
        </button>
      </div>
      {filteredOrders.length === 0 ? (
        <div className="orders-empty filtered-empty">
          <div className="empty-icon">
            <ClipboardList size={48} />
          </div>
          <h2>No matching orders</h2>
          <p>
            There are no orders in this filter.
          </p>
          <button
            className="clear-filter-btn"
            onClick={() => setActiveFilter('all')}
          >
            View All Orders
          </button>
        </div>
      ) : (
        <div className="orders-list">
          {filteredOrders.map((order) => (
            <OrderCard key={order._id} order={order} />
          ))}
        </div>
      )}
    </div>
  )
}
export default Orders