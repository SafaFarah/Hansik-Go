import mongoose from 'mongoose'

// Defines the order data structure and its payment and delivery information.
const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    items: [
      {
        foodId: { type: mongoose.Schema.Types.ObjectId, ref: 'food', required: true },
        name: { type: String, required: true },
        priceCent: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1 }
      }
    ],

    // All monetary values are stored in cents.
    amountCent: { type: Number, required: true, min: 0 },
    deliveryFeeCent: { type: Number, required: true, min: 0 },
    totalAmountCent: { type: Number, required: true, min: 0 },

    address: {
      firstName: { type: String, required: true },
      lastName: { type: String, required: true },
      email: { type: String, required: true },
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      zipCode: { type: String, required: true },
      country: { type: String, required: true },
      phone: { type: String, required: true }
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'cancelled'],
      default: 'pending'
    },
    stripeSessionId: {
      type: String,
      default: null
    },
    orderStatus: {
      type: String,
      enum: ['pending', 'processing', 'out_for_delivery', 'delivered', 'cancelled'], default: 'pending'
    }
  },
  { timestamps: true }
)

const OrderModel = mongoose.model.order || mongoose.model('order', orderSchema)

export default OrderModel