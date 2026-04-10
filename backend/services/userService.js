import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";
import AppError from "../utils/AppError.js";
import { getSocketId, io } from "../socket.js";

/**
 * Service for user-related business logic.
 * Decouples database/socket logic from controllers for reusability and testability.
 */
export const fetchUserProfile = async (userName) => {
    const user = await User.findOne({ userName })
        .select("-password")
        .populate("posts loops followers following");
    
    if (!user) {
        throw new AppError("User not found", 404);
    }
    return user;
};

export const toggleFollowUser = async (currentUserId, targetUserId) => {
    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!targetUser) throw new AppError("Target user not found", 404);
    if (currentUserId.toString() === targetUserId.toString()) {
        throw new AppError("You cannot follow yourself", 400);
    }

    const isFollowing = currentUser.following.includes(targetUserId);

    if (isFollowing) {
        // Unfollow logic
        currentUser.following = currentUser.following.filter(id => id.toString() !== targetUserId.toString());
        targetUser.followers = targetUser.followers.filter(id => id.toString() !== currentUserId.toString());
        await currentUser.save();
        await targetUser.save();
        return { following: false, message: "Unfollowed successfully" };
    } else {
        // Follow logic
        currentUser.following.push(targetUserId);
        targetUser.followers.push(currentUserId);

        // Notify target user
        const notification = await Notification.create({
            sender: currentUser._id,
            receiver: targetUser._id,
            type: "follow",
            message: "started following you"
        });

        const populatedNotification = await Notification.findById(notification._id).populate("sender receiver");
        const receiverSocketId = getSocketId(targetUser._id);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newNotification", populatedNotification);
        }

        await currentUser.save();
        await targetUser.save();
        return { following: true, message: "Followed successfully" };
    }
};

export const searchUsers = async (keyWord) => {
    if (!keyWord) throw new AppError("Keyword is required", 400);

    return await User.find({
        $or: [
            { userName: { $regex: keyWord, $options: "i" } },
            { name: { $regex: keyWord, $options: "i" } }
        ]
    }).select("-password");
};
