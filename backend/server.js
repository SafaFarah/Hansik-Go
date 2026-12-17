import express from "express"
import 'dotenv/config'
import cors from "cors"
import connectDB from "./config/db.js"
import foodRouter from "./routes/foodRoute.js"
import userRouter from "./routes/userRoute.js"
import cartRouter from "./routes/cartRoute.js"
import orderRouter from './routes/orderRoute.js'
import adminRouter from './routes/adminRoute.js'
import { handleStripeWebhook } from './controllers/paymentController.js'


// Initialize the Express application.
const app = express()
const port = process.env.PORT || 4000

// Handle Stripe webhooks using the raw request body for signature verification.
app.post(
    '/api/order/webhook',
    express.raw({ type: 'application/json' }),
    handleStripeWebhook
)

// Configure application middleware.
app.use(express.json());
app.use(cors());

// Connect to MongoDB.
connectDB();

// Register API routes.
app.use("/api/food", foodRouter);
app.use("/images", express.static('uploads'));
app.use("/api/user", userRouter);
app.use("/api/cart", cartRouter);
app.use('/api/order', orderRouter);
app.use('/api/admin', adminRouter);

// Check if the API server is running.
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "API is running"
    })
})

// Start the server.
app.listen(port, ()=>{
  console.log(`Server Started on http://localhost:${port}`)
})