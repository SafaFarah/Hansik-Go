import Stripe from 'stripe'

// Initialize Stripe using the secret API key.
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export default stripe