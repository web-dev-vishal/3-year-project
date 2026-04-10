import Message from "../models/message.model.js";
import Conversation from "../models/conversation.model.js";
import AppError from "../utils/AppError.js";
import { getSocketId, io } from "../socket.js";
import uploadOnCloudinary from "../config/cloudinary.js";

/**
 * Service for messaging business logic.
 */
export const sendNewMessage = async (senderId, receiverId, data, file) => {
    const { message } = data;
    
    let image;
    if (file) {
        image = await uploadOnCloudinary(file.path);
    }

    const newMessage = await Message.create({
        sender: senderId,
        receiver: receiverId,
        message,
        image
    });

    let conversation = await Conversation.findOne({
        participants: { $all: [senderId, receiverId] }
    });

    if (!conversation) {
        conversation = await Conversation.create({
            participants: [senderId, receiverId],
            messages: [newMessage._id]
        });
    } else {
        conversation.messages.push(newMessage._id);
        await conversation.save();
    }

    // Real-time emission
    const receiverSocketId = getSocketId(receiverId);
    if (receiverSocketId) {
        io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    return newMessage;
};

export const fetchAllMessages = async (senderId, receiverId, page = 1, limit = 20) => {
    const skip = (page - 1) * limit;

    const conversation = await Conversation.findOne({
        participants: { $all: [senderId, receiverId] }
    });

    if (!conversation) return [];

    const messages = await Message.find({
        _id: { $in: conversation.messages }
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    return messages.reverse();
};

export const fetchPrevUserChats = async (currentUserId) => {
    const conversations = await Conversation.find({
        participants: currentUserId
    })
    .populate("participants", "-password")
    .sort({ updatedAt: -1 });

    const userMap = {};
    conversations.forEach(conv => {
        conv.participants.forEach(user => {
            if (user._id.toString() !== currentUserId.toString()) {
                userMap[user._id] = user;
            }
        });
    });

    return Object.values(userMap);
};
