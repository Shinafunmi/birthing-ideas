import express from 'express';
import { sseController, getChatMessages, markMessagesAsSeen, getUserRecentMessages, sendMessage } from '../controllers/MessageController.js';

import { upload} from '../configs/multer.js';
import { protect } from '../middlewares/auth.js';


const messageRouter = express.Router();

messageRouter.get('/:userId', sseController);
messageRouter.post('/send', upload.single('image'), protect, sendMessage);
messageRouter.post('/get', protect, getChatMessages);


messageRouter.get('/chat/:recipientId', getChatMessages);
messageRouter.post('/mark-seen/:senderId', markMessagesAsSeen);
messageRouter.get('/recent', getUserRecentMessages);
messageRouter.post('/send', sendMessage);

export default messageRouter;