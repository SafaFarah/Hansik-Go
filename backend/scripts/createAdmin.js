import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import UserModel from '../models/userModel.js'
import 'dotenv/config'

// Creates an admin account using credentials from environment variables.
const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI)

        // Load admin credentials from environment variables.
        const name = process.env.ADMIN_NAME
        const email = process.env.ADMIN_EMAIL
        const password = process.env.ADMIN_PASSWORD

        if (!name || !email || !password) {
            throw new Error(
                'ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required.'
            )
        }

        // Prevent duplicate admin accounts.
        const existingUser = await UserModel.findOne({ email })
        if (existingUser) {
            if (existingUser.role === 'admin') {
                console.log(`Admin already exists: ${email}`)
            } else {
                console.log(
                    `A user already exists with this email: ${email}`
                )
            }
            process.exit(0)
        }

        // Hash the password before saving the admin account.
        const hashedPassword = await bcrypt.hash(password, 10)

        const admin = await UserModel.create({
            name,
            email,
            password: hashedPassword,
            role: 'admin'
        })

        console.log(`Admin created successfully: ${admin.email}`)

        process.exit(0)
    } catch (error) {
        console.error('Failed to create admin:', error.message)
        process.exit(1)
    }
}

createAdmin()