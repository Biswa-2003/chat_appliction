import { Response } from 'express'
import { AuthRequest } from '../../middleware/auth.middleware'
import {
    createConversation,
    getUserConversations,
    getConversationMessages,
    getAllUsers,
    searchUsers
} from './chat.service'

// Create conversation
export const createConv = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id as string
        const { memberIds, name, isGroup } = req.body

        if (!memberIds || memberIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Member ids are required'
            })
        }

        const conversation = await createConversation(
            userId,
            memberIds,
            name,
            isGroup
        )

        return res.status(201).json({
            success: true,
            data: conversation
        })
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }
}

// Get all conversations
export const getConversations = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id as string
        const conversations = await getUserConversations(userId)

        return res.status(200).json({
            success: true,
            data: conversations
        })
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }
}

// Get messages of a conversation
export const getMessages = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id as string
        const conversationId = req.params.conversationId as string

        const rows = await getConversationMessages(conversationId, userId)

        // Normalize snake_case DB fields → camelCase to match socket message format
        const messages = rows.map((row: any) => ({
            id: row.id,
            conversationId: row.conversation_id ?? row.conversationId,
            senderId: row.sender_id ?? row.senderId,
            senderUsername: row.sender_username ?? row.senderUsername,
            content: row.content,
            messageType: row.message_type ?? row.messageType,
            createdAt: row.created_at ?? row.createdAt,
            status: row.status ?? 'SENT',
            isDeleted: row.is_deleted ?? row.isDeleted ?? false,
        }))

        return res.status(200).json({
            success: true,
            data: messages
        })
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }
}


// Get all users
export const getUsers = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id as string
        const users = await getAllUsers(userId)

        return res.status(200).json({
            success: true,
            data: users
        })
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }
}

// Search users by username or email
export const searchUsersController = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id as string
        const { q } = req.query

        if (!q || (q as string).trim().length < 2) {
            return res.status(400).json({
                success: false,
                message: 'Search query must be at least 2 characters'
            })
        }

        const users = await searchUsers(q as string, userId)

        return res.status(200).json({
            success: true,
            data: users
        })
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }
}
