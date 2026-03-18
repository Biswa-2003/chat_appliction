import { Router } from 'express'
import { authMiddleware } from '../../middleware/auth.middleware'
import {
    createConv,
    getConversations,
    getMessages,
    getUsers,
    searchUsersController
} from './chat.controller'

const router = Router()

// All routes protected
router.use(authMiddleware)

router.post('/', createConv)
router.get('/', getConversations)
router.get('/users', getUsers)
router.get('/search', searchUsersController)
router.get('/:conversationId/messages', getMessages)

export default router
