import fs from 'fs';
import Post from '../models/Post.js';
import ImageKit from '../configs/imagekit.js';
// import User from '../models/User.js';

// add post

export const addPost = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { content, post_type } = req.body;

        const files = req.files || [];

        if (!content?.trim() && files.length === 0) {
            return res.status(400).json({
                message: 'Content or image is required'
            });
        }

        // Upload images to ImageKit
        const image = await Promise.all(
            files.map(async (file) => {
                const response = await ImageKit.upload({
                    file: file.buffer,
                    fileName: file.originalname,
                    folder: '/posts'
                });

                return ImageKit.url({
                    path: response.filePath,
                    transformation: [
                        { quality: 'auto' },
                        { format: 'webp' },
                        { width: '512' }
                    ]
                });
            })
        );

        // Create the post
        const newPost = new Post({
            user: userId,
            content,
            post_type,
            image
        });

        await newPost.save();

        return res.status(201).json({
            message: 'Post created successfully',
            post: newPost
        });

    } catch (error) {
        console.error('Error creating post:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// get feed posts
export const getFeedPosts = async (req, res) => {
    try {
        const { userId } = req.auth();

        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));

        const skip = (page - 1) * limit;

        const [posts, totalPosts] = await Promise.all([
            Post.find({ user: userId })
                .populate('user', 'username profile_picture')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Post.countDocuments({ user: userId })
        ]);

        const totalPages = Math.ceil(totalPosts / limit);

        return res.status(200).json({
            message: 'Posts fetched successfully',
            posts,
            pagination: {
                currentPage: page,
                limit,
                totalPosts,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
            }
        });

    } catch (error) {
        console.error('Error fetching posts:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// like post
export const likePost = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { postId } = req.params;

        const post = await Post.findById(postId).select('likes_count');
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const isLiked = post.likes_count.some((id) => id.toString() === userId);

        const updatedPost = await Post.findByIdAndUpdate(
            postId,
            isLiked
                ? { $pull: { likes_count: userId } }
                : { $addToSet: { likes_count: userId } },
            { new: true }
        );

        return res.status(200).json({
            message: isLiked ? 'Post unliked successfully' : 'Post liked successfully',
            likesCount: updatedPost.likes_count.length,
            isLiked: !isLiked,
            post: updatedPost
        });
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid post ID format' });
        }
        console.error('Error toggling post like:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};




