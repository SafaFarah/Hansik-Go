import express from "express";
import authMiddleware from "../middleware/auth.js";
import { addToCart, removeFromCart, getCart} from "../controllers/cartController.js"


const cartRouter = express.Router();

// All cart operations require user authentication.
cartRouter.post('/add', authMiddleware, addToCart)
cartRouter.post('/remove', authMiddleware, removeFromCart)
cartRouter.get('/get', authMiddleware, getCart)


export default cartRouter;