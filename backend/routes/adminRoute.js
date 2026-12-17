import express from 'express'
import multer from 'multer'

import authMiddleware from '../middleware/auth.js'
import adminMiddleware from '../middleware/adminMiddleware.js'

import { addFood, removeFood } from '../controllers/foodController.js'
import { getAdminOrders, getAdminOrder, updateAdminOrderStatus } from '../controllers/adminOrderController.js'


const adminRouter = express.Router()

// Configure image storage for food uploads.
const storage = multer.diskStorage({
    destination: 'uploads',
    filename: (req, file, cb) => {
        return cb(null, `${Date.now()}-${file.originalname}`)
    }
})
const upload = multer({ storage })

// Protect all admin routes with authentication and role verification.
adminRouter.use(authMiddleware)
adminRouter.use(adminMiddleware)

// Verify admin access
adminRouter.get('/verify', (req, res) => {
    return res.status(200).json({
        success: true,
        message: 'Admin access verified.'
    })
})

// Food management routes.
adminRouter.post('/food/add', upload.single('image'), addFood)
adminRouter.delete('/food/:id', removeFood)

// Order management routes.
adminRouter.get('/orders', getAdminOrders)
adminRouter.get('/orders/:orderId', getAdminOrder)
adminRouter.put('/orders/:orderId/status', updateAdminOrderStatus)

export default adminRouter