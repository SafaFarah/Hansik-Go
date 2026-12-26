import Stripe from 'stripe'
import stripe from '../config/stripe.js'
import UserModel from '../models/userModel.js'
import OrderModel from '../models/orderModel.js'

/**
 * Creates a Stripe Checkout Session for an existing order.
 * Only the order owner can initiate its payment.
 */
const createCheckoutSession = async (req, res) => {
  try {
    const { orderId } = req.body
    const userId = req.userId

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required.'
      })
    }

    // Find the order belonging to the logged-in user.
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
    // Prevent payment for an already paid order.
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Order has already been paid.'
      })
    }
    // Prevent payment for cancelled orders.
    if (order.orderStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot pay for a cancelled order.'
      })
    }

    // Reuse an existing active Stripe Checkout Session.
    if (order.stripeSessionId) {
      const existingSession = await stripe.checkout.sessions.retrieve(
        order.stripeSessionId
      )

      if (existingSession.payment_status === 'paid') {
        return res.status(409).json({
          success: false,
          message: 'Order has already been paid.'
        })
      }

      if (existingSession.status === 'open') {
        return res.status(200).json({
          success: true,
          sessionUrl: existingSession.url
        })
      }

      if (existingSession.status === 'complete') {
        return res.status(409).json({
          success: false,
          message: 'Payment is still being processed.'
        })
      }
    }

    // Convert order items into Stripe line items.
    const lineItems = order.items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.name
        },
        unit_amount: item.priceCent
      },
      quantity: item.quantity
    }))
    // Add the delivery fee when applicable.
    if (order.deliveryFeeCent > 0) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Delivery Fee'
          },
          unit_amount: order.deliveryFeeCent
        },
        quantity: 1
      })
    }

    // Create the Stripe Checkout Session.
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      customer_email: order.address.email,
      success_url: `${process.env.FRONTEND_URL}/verify?success=true&orderId=${order._id}`,
      cancel_url: `${process.env.FRONTEND_URL}/verify?success=false&orderId=${order._id}`,
      metadata: {
        orderId: order._id.toString()
      }
    })
    order.stripeSessionId = session.id
    await order.save()

    //  Return the Stripe Checkout URL
    return res.status(200).json({
      success: true,
      sessionUrl: session.url
    })
  } catch (error) {
    console.error('Error creating Stripe Checkout Session:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to create payment session.'
    })
  }
}

/**
 * Verifies Stripe webhook signatures and processes completed payments.
 * Updates the order status and clears the user's cart after payment.
 */
const handleStripeWebhook = async (req, res) => {

  const signature = req.headers['stripe-signature']
  let event

  try {
    // Verify that the webhook came from Stripe.
    event = Stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    )
  } catch (error) {
    console.error('Stripe webhook verification failed:', error.message)
    return res.status(400).send(`Webhook Error: ${error.message}`)
  }

  try {
    if (event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded') {
      const session = event.data.object
      const orderId = session.metadata?.orderId

      if (!orderId) {
        return res.status(400).json({
          success: false,
          message: 'Order ID is missing from Stripe session.'
        })
      }
      if (session.payment_status !== 'paid') {
        return res.status(200).json({
          received: true
        })
      }
      const order = await OrderModel.findOne({
        _id: orderId,
        stripeSessionId: session.id
      })

      if (!order) {
        console.warn('Stripe session does not match an order:', session.id)

        return res.status(200).json({
          received: true
        })
      }
      if (order.paymentStatus === 'paid') {
        return res.status(200).json({
          received: true
        })
      }
      order.paymentStatus = 'paid'
      order.orderStatus = 'processing'
      await order.save()

      await UserModel.findByIdAndUpdate(order.userId, {
        cartData: {}
      })
    }
    return res.status(200).json({
      received: true
    })
  } catch (error) {
    console.error('Error processing Stripe webhook:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to process Stripe webhook.'
    })
  }
}
export { createCheckoutSession, handleStripeWebhook }