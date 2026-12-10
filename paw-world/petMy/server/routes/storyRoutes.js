import express from 'express';
import { upload } from '../configs/multer.js';
import { protect } from '../middlewares/auth.js';
import { addStory, getUserStories } from '../controllers/storyController.js';

const storyRouter = express.Router();

storyRouter.post('/create', protect, upload.array('postFiles'), addStory);
storyRouter.get('/user', protect, getUserStories);

export default storyRouter;
