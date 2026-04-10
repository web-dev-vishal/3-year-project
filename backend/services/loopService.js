import Loop from "../models/loop.model.js";
import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";
import AppError from "../utils/AppError.js";
import { getSocketId, io } from "../socket.js";
import uploadOnCloudinary from "../config/cloudinary.js";

/**
 * Service for loop-related business logic.
 */
export const createLoop = async (userId, data, file) => {
    const { caption } = data;
    if (!file) throw new AppError("Video is required", 400);

    const media = await uploadOnCloudinary(file.path);
    const loop = await Loop.create({
        caption, media, author: userId
    });

    const user = await User.findById(userId);
    user.loops.push(loop._id);
    await user.save();

    return await Loop.findById(loop._id).populate("author", "name userName profileImage");
};

export const fetchAllLoops = async (page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const totalLoops = await Loop.countDocuments();
    const loops = await Loop.find({})
        .populate("author", "name userName profileImage")
        .populate("comments.author", "name userName profileImage")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    return {
        loops,
        currentPage: page,
        totalPages: Math.ceil(totalLoops / limit),
        totalLoops
    };
};

export const removeLoopById = async (userId, loopId) => {
    const loop = await Loop.findById(loopId);
    if (!loop) throw new AppError("Loop not found", 404);
    if (loop.author.toString() !== userId.toString()) {
        throw new AppError("Unauthorized to delete this loop", 403);
    }

    await Loop.findByIdAndDelete(loopId);
    await User.findByIdAndUpdate(userId, { $pull: { loops: loopId } });
    return { success: true };
};

export const toggleLikeLoop = async (userId, loopId) => {
    const loop = await Loop.findById(loopId);
    if (!loop) throw new AppError("Loop not found", 404);

    const alreadyLiked = loop.likes.some(id => id.toString() === userId.toString());

    if (alreadyLiked) {
        loop.likes = loop.likes.filter(id => id.toString() !== userId.toString());
    } else {
        loop.likes.push(userId);
        
        // Notify Author
        if (loop.author.toString() !== userId.toString()) {
            const notification = await Notification.create({
                sender: userId,
                receiver: loop.author,
                type: "like",
                loop: loopId,
                message: "liked your loop"
            });
            const populatedNotification = await Notification.findById(notification._id).populate("sender receiver loop");
            const receiverSocketId = getSocketId(loop.author);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("newNotification", populatedNotification);
            }
        }
    }

    await loop.save();
    await loop.populate("author", "name userName profileImage");
    
    // Broadcast update
    io.emit("likedLoop", { loopId: loop._id, likes: loop.likes });
    
    return loop;
};

export const addCommentToLoop = async (userId, loopId, message) => {
    const loop = await Loop.findById(loopId);
    if (!loop) throw new AppError("Loop not found", 404);

    loop.comments.push({ author: userId, message });

    if (loop.author.toString() !== userId.toString()) {
        const notification = await Notification.create({
            sender: userId,
            receiver: loop.author,
            type: "comment",
            loop: loopId,
            message: "commented on your loop"
        });
        const populatedNotification = await Notification.findById(notification._id).populate("sender receiver loop");
        const receiverSocketId = getSocketId(loop.author);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newNotification", populatedNotification);
        }
    }

    await loop.save();
    await loop.populate("author", "name userName profileImage");
    await loop.populate("comments.author");

    io.emit("commentedLoop", { loopId: loop._id, comments: loop.comments });
    
    return loop;
};
