import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: mongoose.Schema.Types.String,
        required: true,
    },
    image: [{
        type: mongoose.Schema.Types.String,
    }],
     post_type: {
        type: mongoose.Schema.Types.String,
        enum: ['text', 'image', 'text_with_image', 'video'],
        default: 'text',
        required: true,
    },
    likes_count: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }]
}, {timestamps: true, minimize: false});

const Post = mongoose.model('Post', postSchema)

export default Post; 