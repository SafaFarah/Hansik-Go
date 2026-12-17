import { useState } from 'react'
import { toast } from 'react-toastify'

import api from '../../services/api'
import "./OrderStatusControl.css"

const OrderStatusControl = ({ orderId, orderStatus, onStatusUpdated }) => {
    const [pendingStatus, setPendingStatus] = useState('')
    const [isUpdating, setIsUpdating] = useState(false)

    const handleStatusChange = (event) => {
        const newStatus = event.target.value

        if (!newStatus || newStatus === orderStatus) return

        setPendingStatus(newStatus)
    }

    const confirmStatusChange = async () => {
        if (!pendingStatus || isUpdating) return

        try {
            setIsUpdating(true)

            const response = await api.put(
                `/admin/orders/${orderId}/status`,
                { orderStatus: pendingStatus }
            )

            onStatusUpdated(response.data.order)
            toast.success(response.data.message)
        } catch (error) {
            console.error('Error updating order status:', error)

            toast.error(
                error.response?.data?.message ||
                'Failed to update order status.'
            )
        } finally {
            setIsUpdating(false)
            setPendingStatus('')
        }
    }

    const isFinalStatus = ['delivered', 'cancelled'].includes(orderStatus)

    return (
        <>
            <div className="order-status-section">
                <div className="current-status">
                    <span>Current Status</span>

                    <strong className={`order-status ${orderStatus}`}>
                        {orderStatus.replaceAll('_', ' ')}
                    </strong>
                </div>

                <div className="order-status-control">
                    <label htmlFor="order-status">
                        Update Status
                    </label>

                    <select
                        id="order-status"
                        value=""
                        onChange={handleStatusChange}
                        disabled={isUpdating || isFinalStatus}
                    >
                        <option value="" disabled>
                            Select new status
                        </option>
                        <option value="processing">Processing</option>
                        <option value="out_for_delivery">
                            Out for Delivery
                        </option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            {pendingStatus && (
                <div className="status-modal-overlay">
                    <div className="status-modal">
                        <div className="status-modal-content">
                            <h3>
                                Update Order Status?
                            </h3>
                            <p>
                                Are you sure you want to change the order
                                status to{' '}
                                <strong>
                                    {pendingStatus.replaceAll('_', ' ')}
                                </strong>
                                ?
                            </p>
                        </div>

                        <div className="status-modal-actions">
                            <button
                                type="button"
                                className="status-modal-cancel"
                                onClick={() => setPendingStatus('')}
                                disabled={isUpdating}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="status-modal-confirm"
                                onClick={confirmStatusChange}
                                disabled={isUpdating}
                            >
                                {isUpdating ? 'Updating...' : 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default OrderStatusControl