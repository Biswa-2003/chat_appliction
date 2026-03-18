import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export const getSocket = (): Socket => {
    if (!socket) {
        const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null

        socket = io(
            process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000',
            {
                auth: { token },
                transports: ['websocket'],
                autoConnect: true,
            }
        )
    }
    return socket
}

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect()
        socket = null
    }
}

export default getSocket
