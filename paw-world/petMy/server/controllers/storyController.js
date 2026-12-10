import fs from "fs";
import Story from "../models/Story.js";
import ImageKit  from "../configs/imagekit.js";
import { inngest } from "../inngest/index.js";
import User from "../models/User.js";

export const addStory = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { content, post_type, background_color } = req.body;
    const postFiles = req.files || [];

    // Reject if both content and postFiles are empty stories
    if (!content?.trim() && postFiles.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Story must contain text or media",
      });
    }

    // Read from disk (postfile.path) and upload to ImageKit
    const mediaUrls = await Promise.all(
      postFiles.map(async (postFile) => {
        const response = await ImageKit.upload({
          file: postFile.buffer,
          fileName: postFile.originalname,
          folder: "/stories",
        });
        return response.url;
      })
    );

    // Create the story and save to MongoDB First, then send the event to Inngest
    const story = await Story.create({
      user: userId,
      content: content?.trim(),
      post_type,
      background_color,
      media_url: mediaUrls,
    });

    // schedule 24-hour deletion of the story using Inngest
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
    // delete temp files from disk after upload to ImageKit
    await Promise.allSettled(postFiles.map((file) => fs.unlink(file.path)));
  }
}

// Get user stories
export const getUserStories = async (req, res) => {
  try {
    const { userId } = req.auth();
    const user = await User.findById(userId).select("connections following");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Deduplicate IDs using Set
    const userIds = [
      ...new Set([
        userId,
        ...user.connections.map((id) => id.toString()),
        ...user.following.map((id) => id.toString()),
      ]),
    ];

    // Only fetch stories created within the last 24 hours
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const stories = await Story.find({
      user: { $in: userIds },
      createdAt: { $gte: twentyFourHoursAgo },
    })
      .populate("user", "username profile_picture")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, stories });
  } catch (error) {
    console.error("Error fetching user stories:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user stories",
    });
  }
};
