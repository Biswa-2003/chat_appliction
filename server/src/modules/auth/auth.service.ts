import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pool from '../../config/db'
import { produceNewUserJoined } from '../../kafka/producer'

interface RegisterInput {
    username: string
    email: string
    password: string
}

interface LoginInput {
    email: string
    password: string
}

export const registerUser = async (input: RegisterInput) => {
    const { username, email, password } = input

    // Check if user already exists
    const existingUser = await pool.query(
        `SELECT id FROM users WHERE email = $1 OR username = $2`,
        [email, username]
    )

    if (existingUser.rows.length > 0) {
        throw new Error('Email or username already exists')
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const result = await pool.query(
        `INSERT INTO users (username, email, password)
     VALUES ($1, $2, $3)
     RETURNING id, username, email, avatar_url, is_online, created_at`,
        [username, email, hashedPassword]
    )

    const user = result.rows[0]

    // Notify everyone that a new user joined (via Kafka → Socket.io)
    await produceNewUserJoined({
        userId: user.id,
        username: user.username,
        joinedAt: new Date().toISOString()
    })

    // Generate token
    const token = jwt.sign(
        {
            id: user.id,
            email: user.email,
            username: user.username
        },
        process.env.JWT_SECRET as string,
        { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as any }
    )

    return { user, token }
}

export const loginUser = async (input: LoginInput) => {
    const { email, password } = input

    // Find user
    const result = await pool.query(
        `SELECT id, username, email, password, avatar_url, is_online
     FROM users WHERE email = $1`,
        [email]
    )

    if (result.rows.length === 0) {
        throw new Error('Invalid email or password')
    }

    const user = result.rows[0]

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
        throw new Error('Invalid email or password')
    }

    // Update online status
    await pool.query(
        `UPDATE users SET is_online = true, last_seen = NOW()
     WHERE id = $1`,
        [user.id]
    )

    // Generate token
    const token = jwt.sign(
        {
            id: user.id,
            email: user.email,
            username: user.username
        },
        process.env.JWT_SECRET as string,
        { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as any }
    )

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user

    return { user: userWithoutPassword, token }
}

export const getMe = async (userId: string) => {
    const result = await pool.query(
        `SELECT id, username, email, avatar_url, is_online, last_seen, created_at
     FROM users WHERE id = $1`,
        [userId]
    )

    if (result.rows.length === 0) {
        throw new Error('User not found')
    }

    return result.rows[0]
}