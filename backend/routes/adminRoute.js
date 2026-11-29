import express from 'express'
import multer from 'multer'

import authMiddleware from '../middleware/auth.js'
import adminMiddleware from '../middleware/adminMiddleware.js'

import { addFood, removeFood } from '../controllers/foodController.js'
import { getAdminOrders, getAdminOrder, updateAdminOrderStatus } from '../controllers/adminOrderController.js'


const adminRouter = express.Router()

// Image Storage Engine
const storage = multer.diskStorage({
    destination: 'uploads',
    filename: (req, file, cb) => {
        return cb(null, `${Date.now()}-${file.originalname}`)
    }
})

const upload = multer({ storage })

// All routes in this router require authentication and admin access
adminRouter.use(authMiddleware)
adminRouter.use(adminMiddleware)

// Verify admin access
adminRouter.get('/verify', (req, res) => {
    return res.status(200).json({
        success: true,
        message: 'Admin access verified.'
    })
})

// Food management
adminRouter.post('/food/add', upload.single('image'), addFood)
adminRouter.delete('/food/:id', removeFood)

// Order management
adminRouter.get('/orders', getAdminOrders)
adminRouter.get('/orders/:orderId', getAdminOrder)
adminRouter.put('/orders/:orderId/status', updateAdminOrderStatus)

export default adminRouter