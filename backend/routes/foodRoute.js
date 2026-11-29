import express from "express";
import { addFood, listFood, removeFood } from "../controllers/foodController.js";
import multer from "multer";
import authMiddleware from "../middleware/auth.js";
import adminMiddleware from "../middleware/adminMiddleware.js";


const foodRouter = express.Router();

// Image Storage Engine
const storage = multer.diskStorage({
  destination:"uploads",
  filename:(req, file, cb) =>{
    return cb(null, `${Date.now()}-${file.originalname}`)
  }
})

const upload = multer({ storage }) 


foodRouter.get("/list", listFood);

// Admin only
foodRouter.post("/add", authMiddleware, adminMiddleware, upload.single("image"), addFood);
foodRouter.delete("/:id", authMiddleware, adminMiddleware, removeFood);

export default foodRouter;