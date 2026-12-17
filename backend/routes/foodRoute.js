import express from "express";
import { listFood } from "../controllers/foodController.js";

const foodRouter = express.Router();

// Get the list of available food items.
foodRouter.get("/list", listFood);

export default foodRouter;