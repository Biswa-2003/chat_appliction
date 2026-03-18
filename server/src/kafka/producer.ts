import { getProducer } from '../config/kafka'

interface MessagePayload {
    id: string
    conversationId: string
    senderId: string
    content: string
    messageType: string
    createdAt: string
}

interface StatusPayload {
    messageId: string
    userId: string
    status: 'SENT' | 'DELIVERED' | 'READ'
    conversationId: string
}

interface PresencePayload {
    userId: string
    isOnline: boolean
    lastSeen: string
}

interface NewUserPayload {
    userId: string
    username: string
    joinedAt: string
}

interface ReactionPayload {
    messageId: string
    userId: string
    username: string
    emoji: string
    conversationId: string
    action: 'ADD' | 'REMOVE'
}

export const produceMessage = async (payload: MessagePayload) => {
    const producer = await getProducer()
    await producer.send({
        topic: 'chat-messages',
        messages: [{ key: payload.conversationId, value: JSON.stringify(payload) }]
    })
}

export const produceMessageStatus = async (payload: StatusPayload) => {
    const producer = await getProducer()
    await producer.send({
        topic: 'message-status',
        messages: [{ key: payload.messageId, value: JSON.stringify(payload) }]
    })
}

export const produceUserPresence = async (payload: PresencePayload) => {
    const producer = await getProducer()
    await producer.send({
        topic: 'user-presence',
        messages: [{ key: payload.userId, value: JSON.stringify(payload) }]
    })
}

export const produceNewUserJoined = async (payload: NewUserPayload) => {
    const producer = await getProducer()
    await producer.send({
        topic: 'user-joined',
        messages: [{ key: payload.userId, value: JSON.stringify(payload) }]
    })
}

export const produceReaction = async (payload: ReactionPayload) => {
    const producer = await getProducer()
    await producer.send({
        topic: 'message-reactions',
        messages: [{ key: payload.messageId, value: JSON.stringify(payload) }]
    })
}
