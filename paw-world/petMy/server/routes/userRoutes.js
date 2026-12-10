import express from 'express';
import { acceptConnectionRequest, discoverUsers, followUser, getUserData, getUsersConnections, sendFriendRequest, unfollowUser, updateUser } from '../controllers/userController.js'
import { protect } from "../middlewares/auth.js";
import { upload } from '../configs/multer.js';
import { getUserProfile } from '../controllers/userController.js';
import { addStory } from '../controllers/storyController.js';
import { getUserRecentMessages } from '../controllers/MessageController.js';


const userRouter = express.Router();


userRouter.get('/data', protect, getUserData)
userRouter.post('/update', upload.fields([{name: 'profile', maxCount: 1}, {name: 'cover', maxCount: 1}]), protect, updateUser)
userRouter.post('/discover', protect, discoverUsers)
userRouter.post('/follow', protect, followUser )
userRouter.post('/unfollow', protect, unfollowUser)
userRouter.post('/connect', protect, sendFriendRequest)
userRouter.post('/accept', protect, acceptConnectionRequest)
userRouter.get('/connections', protect, getUsersConnections)
userRouter.get('/profiles/:id', protect, getUserProfile)
userRouter.post('/stories', protect, addStory)
userRouter.get('/recent-messages', protect, getUserRecentMessages)

export default userRouter