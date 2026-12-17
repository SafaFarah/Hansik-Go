import mongoose from 'mongoose';

// Defines the user data structure stored in MongoDB.
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  cartData: { type: Object, default: {} },

  // Stores the hashed password reset token and its expiration date.
  resetPasswordToken: { type: String, default: null },
  resetPasswordExpires: { type: Date, default: null }
}, { minimize: false });

const UserModel = mongoose.model.user || mongoose.model('user', userSchema);

export default UserModel;
