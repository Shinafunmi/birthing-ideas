import fs from "fs";
import ImageKit from "../configs/imageKit.js";
import Message from "../models/Message.js";
import User from "../models/User.js";

// Store active SSE connections by user ID
const connections = {};

// SSE endpoint
export const sseController = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log("New client connected:", userId);

    await User.findById(userId).select("connections following");

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");

    connections[userId] = res;

    res.write("data: Connected to sse stream\n\n");

    req.on("close", () => {
      delete connections[userId];
      console.log("Client disconnected:", userId);
    });
  } catch (error) {
    console.error("Error establishing SSE connection:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Send message
export const sendMessage = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { senderId, recipientId, content } = req.body;
    const image = req.file;

    let mediaUrl = null;
    let resolvedMessageType = image ? "image" : "text";

    if (image) {
      const fileBuffer = fs.readFileSync(image.path);
      const response = await ImageKit.upload({
        file: fileBuffer,
        fileName: image.originalname,
        folder: "/messages",
      });

      mediaUrl = ImageKit.url({
        path: response.filePath,
        transformation: [
          { quality: "auto" },
          { format: "webp" },
          { width: 800, height: 800, crop: "maintain_ratio" },
        ],
      });
    }

    const message = await Message.create({
      sender: senderId || userId,
      recipient: recipientId,
      content,
      message_type: resolvedMessageType,
      media_url: mediaUrl,
    });

    res.status(201).json({ success: true, message });

    // send messages to the recipient if they are connected via SSE
    const messagewithUserData = await Message.findById(message._id)
      .populate("sender", "username profile_picture")
      .populate("recipient", "username profile_picture");

    
    if (recipientConnection) {
      recipientConnection.write(`data: ${JSON.stringify(message)}\n\n`);
    }

    if (connections[recipientId]) {
      connections[recipientId].write(`data: ${JSON.stringify(message)}\n\n`);
    }
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// get chat messages 
export const getChatMessages = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { recipientId } = req.params;

    const messages = await Message.find({
      $or: [
        { sender: userId, recipient: recipientId },
        { sender: recipientId, recipient: userId }
      ]
    }).sort({ createdAt: 1 }).populate("sender", "username profile_picture").populate("recipient", "username profile_picture");

    await Message.updateMany(
      { recipient: userId, sender: recipientId, seen: false },
      { $set: { seen: true } }
    );

    res.status(200).json({ success: true, messages });

    res.status(200).json({ success: true, messages });
  } catch (error) {
    console.error("Error fetching chat messages:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};


// mark messages as seen
export const markMessagesAsSeen = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { senderId } = req.params;

    await Message.updateMany(
      { recipient: userId, sender: senderId, seen: false },
      { $set: { seen: true } }
    );

    res.status(200).json({ success: true, message: "Messages marked as seen" });
  } catch (error) {
    console.error("Error marking messages as seen:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};


export const getUserRecentMessages = async (req, res) => {
  try {
    const { userId } = req.auth();

    const messages = await Message.find({ recipient: userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("sender", "username profile_picture")
      .populate("recipient", "username profile_picture");

    res.status(200).json({ success: true, messages });
  } catch (error) {
    console.error("Error fetching user's recent messages:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
