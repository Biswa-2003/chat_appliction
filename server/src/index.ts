import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { createServer } from 'http'
import { Server } from 'socket.io'
import authRoutes from './modules/auth/auth.routes'
import chatRoutes from './modules/chat/chat.routes'
import { initializeSocket } from './modules/chat/chat.gateway'

dotenv.config()

const app = express()
const httpServer = createServer(app)

const io = new Server(httpServer, {
    cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:3000',
        credentials: true
    }
})

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
}))
app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/chats', chatRoutes)

app.get('/health', (req, res) => {
    res.json({ status: '✅ Server is running!' })
})

const PORT = process.env.PORT || 5000

async function main() {
    // Try to start Kafka — but don't crash if unavailable
    try {
        const { createTopics } = await import('./config/kafka')
        const { startMessageConsumer } = await import('./kafka/consumer')
        await createTopics()
        await startMessageConsumer(io)
        console.log('✅ Kafka connected!')
    } catch (err) {
        console.warn('⚠️  Kafka not available — running without message queue. Real-time still works via Socket.io.')
    }

    initializeSocket(io)

    httpServer.listen(PORT, () => {
        console.log(`✅ Server running on port ${PORT}`)
    })
}

main()