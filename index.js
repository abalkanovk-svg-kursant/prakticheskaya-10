import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';

import router from './router/index.js';
import Message from './models/Message.js';

dotenv.config();

const PORT = 5000;

const application = express();

application.use(cors());
application.use(express.json());
application.use('/api', router);

const server = http.createServer(application);

const socketServer = new Server(server, {
    cors: {
        origin: '*'
    }
});

const handleMessage = async (payload) => {
    const { senderId, receiverId, text } = payload;

    return await Message.create({
        sender: senderId,
        receiver: receiverId,
        text
    });
};

socketServer.on('connection', (client) => {

    console.log(`Socket connected: ${client.id}`);

    client.on('join', (roomId) => {
        client.join(roomId);

        console.log(`Room joined: ${roomId}`);
    });

    client.on('send_message', async (payload) => {

        try {

            const savedMessage = await handleMessage(payload);

            socketServer
                .to(payload.senderId)
                .to(payload.receiverId)
                .emit('new_message', savedMessage);

        } catch (error) {

            console.log('Message sending error:', error.message);
        }
    });

    client.on('disconnect', () => {

        console.log(`Socket disconnected: ${client.id}`);
    });
});

async function bootstrap() {

    try {

        await mongoose.connect(process.env.DB_URL);

        server.listen(PORT, () => {

            console.log(`SERVER STARTED ON PORT ${PORT}`);
        });

    } catch (error) {

        console.log('Server startup error:', error);
    }
}

bootstrap();