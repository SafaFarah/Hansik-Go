import express from "express";
import { registerUser, loginUser } from "../controllers/userController.js";
import { forgotPassword, resetPassword } from "../controllers/passwordController.js";

const userRouter = express.Router();

// User authentication routes.
userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);

// Password recovery routes.
userRouter.post('/forgot-password', forgotPassword)
userRouter.post('/reset-password/:token', resetPassword)


export default userRouter;