import fs from "fs/promises";
import Story from "../models/Story.js";
import ImageKit from "../config/imagekit.js";
import { inngest } from "../inngest/client.js";
import User from "../models/User.js";

export const addStory = async (req, res) => {
  const postFiles = req.files || [];

  try {
    const { userId } = req.auth();
    const { content, post_type, background_color } = req.body;

    // 1. Reject completely empty stories early
    if (!content?.trim() && postFiles.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Story must contain text or media",
      });
    }

    // 2. Upload all media files to ImageKit in parallel
    let mediaUrls = [];
    if (postFiles.length > 0) {
      const uploadPromises = postFiles.map(async (postFile) => {
        const fileBuffer = await fs.readFile(postFile.path);
        const response = await ImageKit.upload({
          file: fileBuffer,
          fileName: postFile.originalname,
          folder: "/stories",
        });
        return response.url;
      });

      mediaUrls = await Promise.all(uploadPromises);
    }

    // 3. Save story to MongoDB FIRST
    const story = new Story({
      user: userId,
      content: content?.trim(),
      post_type,
      background_color,
      media_url: mediaUrls,
    });

    await story.save();

    // 4. Schedule 24h auto-deletion in Inngest
    await inngest.send({
      name: "app/story-created",
      data: { storyId: story._id.toString() },
    });

    return res.status(201).json({ success: true, story });
  } catch (error) {
    console.error("Error creating story:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create story",
    });
  } finally {
    // 5. Always delete temporary Multer files from disk (whether upload succeeded or failed)
    await Promise.allSettled(
      postFiles.map((file) => fs.unlink(file.path))
    );
  }
};


// get user stories
export const getUserStories = async (req, res) => {
    try {
        const { userId } = req.auth();
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const userIds = [userId, ...user.connections.map(connection => connection.toString()), ...user.following.map(following => following.toString())];

        const stories = await Story.find({
             user: { $in: userIds } }).populate("user").sort({ createdAt: -1 });

        res.status(200).json({ success: true, stories });
    } catch (error) {
        console.error('Error fetching user stories:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch user stories' });
    }
}