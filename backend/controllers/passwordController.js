import crypto from 'crypto'
import bcrypt from 'bcryptjs';
import transporter from '../config/email.js'
import UserModel from '../models/userModel.js'
import validator from 'validator';

/**
 * Sends a password reset link to the user's email.
 * The reset token is stored as a SHA-256 hash.
 */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body
    const user = await UserModel.findOne({ email })
    const successMessage =
      'If an account exists with this email, a reset link will be sent.'

    if (!user) {
      return res.status(200).json({
        success: true,
        message: successMessage
      })
    }

    // Generate a secure random token.
    const resetToken = crypto.randomBytes(32).toString('hex')
    // Hash the token before storing it in MongoDB
    const hashedToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex')

    // Save the hashed token with a 15-minute expiration.
    user.resetPasswordToken = hashedToken
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000

    await user.save()

    // Build the password reset link.
    const resetUrl =
      `${process.env.FRONTEND_URL}/reset-password/${resetToken}`

    // Send the reset link to the user's email.
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: 'HansikGo Password Reset',
        html: `
          <h2>Password Reset</h2>
          <p>You requested to reset your HansikGo password.</p>
          <p>Click the link below to create a new password:</p>
          <a href="${resetUrl}">Reset Password</a>
          <p>This link expires in 15 minutes.</p>
          <p>If you did not request this, you can ignore this email.</p>
        `
      })
    } catch (emailError) {
      // Invalidate the reset token if email delivery fails.
      user.resetPasswordToken = null
      user.resetPasswordExpires = null
      await user.save()

      throw emailError
    }
    return res.status(200).json({
      success: true,
      message: successMessage
    })
  } catch (error) {
    console.error('Forgot password error:', error)
    return res.status(500).json({
      success: false,
      message: 'Unable to process password reset request.'
    })
  }
}

/**
 * Verifies the reset token and updates the user's password.
 * The reset token is invalidated after a successful password reset.
 */
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params
    const { password } = req.body

    // Validate the new password
    if (!password || !validator.isStrongPassword(password)) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters and include uppercase, lowercase, number, and special character !, @, #, $" });
    }

    // Hash the token to compare it with the stored hash.
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex')

    // Find a user with a valid, non-expired reset token.
    const user = await UserModel.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    })
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Reset link is invalid or has expired.'
      })
    }

    // Hash the new password before saving it.
    user.password= await bcrypt.hash(password, 10);
    // Invalidate the reset token after use.
    user.resetPasswordToken = null
    user.resetPasswordExpires = null

    await user.save()
    return res.status(200).json({
      success: true,
      message: 'Password has been reset successfully.'
    })
  } catch (error) {
    console.error('Reset password error:', error)
    return res.status(500).json({
      success: false,
      message: 'Unable to reset password.'
    })
  }
}
export { forgotPassword, resetPassword };