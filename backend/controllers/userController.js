import UserModel from '../models/userModel.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import validator from 'validator';

/**
 * Generates a JWT token for an authenticated user.
 * @param {string} id - The user's ID.
 * @returns {string} The signed JWT token.
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

/**
 * Authenticates a user and returns a JWT token.
 */
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    // Check that all required fields are provided.
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    // Find the user by email.
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    // Verify the password.
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    // Generate an authentication token.
    const token = generateToken(user._id);
    return res.status(200).json({ success: true, token });
  } catch (error) {
    console.error("Error logging in user:", error);
    return res.status(500).json({ success: false, message: "Error logging in user." });
  }
}

/**
 * Validates registration data and creates a new customer account.
 */
const registerUser = async (req, res) => {

  const { name, email, password } = req.body;

  try {
    // Check that all required fields are provided.
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required."
      });
    }

    // Validate email format.
    if (!validator.isEmail(email)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email." });
    }

    // Check whether the email is already registered.
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "User already exists." });
    }

    // Validate password strength.
    if (!validator.isStrongPassword(password)) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters and include uppercase, lowercase, number, and special character !, @, #, $" });
    }

    // Hash the password before saving it.
    const hashedPassword = await bcrypt.hash(password, 10);
    // Create the user account.
    const user = await UserModel.create({
      name,
      email,
      password: hashedPassword
    });

    const token = generateToken(user._id);
    return res.status(201).json({ success: true, token });
  } catch (error) {
    console.error("Error registering user:", error);
    return res.status(500).json({ success: false, message: "Error registering user." });
  }
}

export { loginUser, registerUser };