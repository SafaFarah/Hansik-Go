import OrderModel from '../models/orderModel.js'
import stripe from '../config/stripe.js'

/**
 * Retrieves a specific order belonging to the logged-in user.
 * Returns the payment and order status.
 */
const getOrder = async (req, res) => {
    try {
        const { orderId } = req.params
        const userId = req.userId

        // Find the order belonging to the logged-in user
        const order = await OrderModel.findOne({
            _id: orderId,
            userId
        })
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found.'
            })
        }
        return res.status(200).json({
            success: true,
            paymentStatus: order.paymentStatus,
            orderStatus: order.orderStatus
        })
    } catch (error) {
        console.error('Error getting order:', error)
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve order.'
        })
    }
}

/**
 * Retrieves all orders placed by the logged-in user.
 * Orders are sorted by creation date, newest first.
 */
const getUserOrders = async (req, res) => {
    try {
        const userId = req.userId

        // Get only the logged-in user's orders
        const orders = await OrderModel
            .find({ userId })
            .sort({ createdAt: -1 })

        return res.status(200).json({
            success: true,
            orders
        })

    } catch (error) {
        console.error('Error getting user orders:', error)
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve orders.'
        })
    }
}

/**
 * Cancels an unpaid order belonging to the logged-in user.
 */
const cancelOrder = async (req, res) => {
    try {
        const { orderId } = req.body

        if (!orderId) {
            return res.status(400).json({
                success: false,
                message: 'Order ID is required.'
            })
        }

        const order = await OrderModel.findOne({
            _id: orderId,
            userId: req.userId
        })

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found.'
            })
        }

        if (order.paymentStatus === 'paid') {
            return res.status(409).json({
                success: false,
                message: 'Paid orders cannot be cancelled.'
            })
        }

        if (order.orderStatus === 'cancelled') {
            return res.status(200).json({
                success: true,
                message: 'Order is already cancelled.'
            })
        }

        if (order.stripeSessionId) {
            let session = await stripe.checkout.sessions.retrieve(
                order.stripeSessionId
            )

            if (session.payment_status === 'paid') {
                return res.status(409).json({
                    success: false,
                    message: 'Order has already been paid.'
                })
            }

            if (session.status === 'complete') {
                return res.status(409).json({
                    success: false,
                    message: 'Payment is still being processed.'
                })
            }

            if (session.status === 'open') {
                await stripe.checkout.sessions.expire(session.id)

                session = await stripe.checkout.sessions.retrieve(session.id)
            }

            if (session.status !== 'expired') {
                return res.status(409).json({
                    success: false,
                    message: 'Unable to cancel the payment session.'
                })
            }
        }

        const cancelledOrder = await OrderModel.findOneAndUpdate(
            {
                _id: orderId,
                userId: req.userId,
                paymentStatus: 'pending',
                orderStatus: 'pending'
            },
            {
                $set: {
                    paymentStatus: 'cancelled',
                    orderStatus: 'cancelled'
                }
            },
            { new: true }
        )

        if (!cancelledOrder) {
            return res.status(409).json({
                success: false,
                message: 'Order status changed. Please check your order.'
            })
        }

        return res.status(200).json({
            success: true,
            message: 'Order cancelled successfully.'
        })

    } catch (error) {
        console.error('Error cancelling order:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to cancel order.'
        })
    }
}

export { getOrder, getUserOrders, cancelOrder }