import { Kafka, Producer, Consumer } from 'kafkajs'
import dotenv from 'dotenv'

dotenv.config()

const kafka = new Kafka({
    clientId: 'chat-app',
    brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
    retry: {
        retries: 3,
        initialRetryTime: 300,
    },
    logLevel: 0,
})

let producer: Producer | null = null
let consumer: Consumer | null = null

export const getProducer = async (): Promise<Producer> => {
    if (!producer) {
        producer = kafka.producer()
        await producer.connect()
        console.log('✅ Kafka Producer connected!')
    }
    return producer
}

export const getConsumer = async (groupId: string): Promise<Consumer> => {
    consumer = kafka.consumer({ groupId })
    await consumer.connect()
    console.log('✅ Kafka Consumer connected!')
    return consumer
}

export const createTopics = async () => {
    const admin = kafka.admin()
    await admin.connect()
    await admin.createTopics({
        topics: [
            { topic: 'chat-messages', numPartitions: 3 },
            { topic: 'message-status', numPartitions: 3 },
            { topic: 'user-presence', numPartitions: 1 },
            { topic: 'notifications', numPartitions: 1 },
            { topic: 'user-joined', numPartitions: 1 },
            { topic: 'message-reactions', numPartitions: 1 },
        ]
    })
    await admin.disconnect()
    console.log('✅ Kafka topics created!')
}

export default kafka
