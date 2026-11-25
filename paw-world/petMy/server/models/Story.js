import mongoose from "mongoose";

const StorySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: mongoose.Schema.Types.String,
        required: true,
    },
    media_url: [{
        type: mongoose.Schema.Types.String,
        enum: ['text', 'image', 'video'],
    }],
     post_type: {
        type: mongoose.Schema.Types.String,
        enum: ['text', 'image', 'text_with_image', 'video'],
        default: 'text',
        required: true,
    },
    views_count: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }],
    background_color: {
        type: mongoose.Schema.Types.String,
        default: '#FFFFFF'
    }
}, {timestamps: true, minimize: false});

const Story = mongoose.model('Story', StorySchema)

export default Story; 