import { Request, Response } from 'express'
import { registerUser, loginUser, getMe } from './auth.service'
import { AuthRequest } from '../../middleware/auth.middleware'

export const register = async (req: Request, res: Response) => {
    try {
        const { username, email, password } = req.body

        // Basic validation
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            })
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters'
            })
        }

        const data = await registerUser({ username, email, password })

        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data
        })
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }
}

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            })
        }

        const data = await loginUser({ email, password })

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            data
        })
    } catch (error: any) {
        return res.status(401).json({
            success: false,
            message: error.message
        })
    }
}

export const me = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id as string
        const user = await getMe(userId)

        return res.status(200).json({
            success: true,
            data: user
        })
    } catch (error: any) {
        return res.status(404).json({
            success: false,
            message: error.message
        })
    }
}
