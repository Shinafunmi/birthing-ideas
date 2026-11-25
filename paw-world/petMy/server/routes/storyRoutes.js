import express from 'express';
import { createPost, getAllPosts, getPostById, updatePost, deletePost } from '../controllers/postController.js';
import { upload } from '../configs/multer.js';
import { protect } from '../middlewares/auth.js';


const storyRouter = express.Router();

storyRouter.post('/create', upload.array('postFiles'), protect, addStory);
storyRouter.get('/user', protect, getUserStories);

export default storyRouter;

