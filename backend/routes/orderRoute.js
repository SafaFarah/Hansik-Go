import express from 'express'
import authMiddleware from '../middleware/auth.js'
import { placeOrder } from '../controllers/orderController.js' 
import { getOrder, getUserOrders, cancelOrder } from '../controllers/userOrderController.js'
import { createCheckoutSession } from '../controllers/paymentController.js'


const orderRouter = express.Router()
// All order operations require user authentication.

// Create a new order.
orderRouter.post('/place', authMiddleware, placeOrder)

// Create Stripe Checkout Session
orderRouter.post('/payment', authMiddleware, createCheckoutSession)

// Cancel an order.
orderRouter.post('/cancel', authMiddleware, cancelOrder)

// Get orders belonging to the logged-in user
orderRouter.get('/list', authMiddleware, getUserOrders)

// Get a specific order by ID.
orderRouter.get('/:orderId', authMiddleware, getOrder)

export default orderRouter