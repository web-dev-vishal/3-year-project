import * as userService from "../services/userService.js";
import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";
import uploadOnCloudinary from "../config/cloudinary.js";
import AppError from "../utils/AppError.js";

/**
 * Controller for user-specific HTTP routes.
 * Stays lean by delegating business logic to userService.
 */
export const getCurrentUser = async (req, res, next) => {
    try {
        const userId = req.userId;
        const user = await User.findById(userId)
            .populate("posts loops posts.author posts.comments story following")
            .select("-password");
            
        if (!user) throw new AppError("User not found", 404);
        res.status(200).json(user);
    } catch (error) {
        next(error);
    }
};

export const suggestedUsers = async (req, res, next) => {
    try {
        const users = await User.find({ _id: { $ne: req.userId } }).select("-password");
        res.status(200).json(users);
    } catch (error) {
        next(error);
    }
};

export const editProfile = async (req, res, next) => {
    try {
        const { name, userName, bio, profession, gender } = req.body;
        const user = await User.findById(req.userId).select("-password");
        
        if (!user) throw new AppError("User not found", 404);

        if (userName) {
            const sameUser = await User.findOne({ userName }).select("_id");
            if (sameUser && sameUser._id.toString() !== req.userId.toString()) {
                throw new AppError("Username already exists", 400);
            }
        }

        let profileImage;
        if (req.file) {
            profileImage = await uploadOnCloudinary(req.file.path);
        }

        user.name = name || user.name;
        user.userName = userName || user.userName;
        user.profileImage = profileImage || user.profileImage;
        user.bio = bio || user.bio;
        user.profession = profession || user.profession;
        user.gender = gender || user.gender;

        await user.save();
        res.status(200).json(user);
    } catch (error) {
        next(error);
    }
};

export const getProfile = async (req, res, next) => {
    try {
        const user = await userService.fetchUserProfile(req.params.userName);
        res.status(200).json(user);
    } catch (error) {
        next(error);
    }
};

export const follow = async (req, res, next) => {
    try {
        const result = await userService.toggleFollowUser(req.userId, req.params.targetUserId);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export const search = async (req, res, next) => {
    try {
        const users = await userService.searchUsers(req.query.keyWord);
        res.status(200).json(users);
    } catch (error) {
        next(error);
    }
};

export const getAllNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.find({ receiver: req.userId })
            .populate("sender receiver post loop")
            .sort({ createdAt: -1 });
        res.status(200).json(notifications);
    } catch (error) {
        next(error);
    }
};

export const markAsRead = async (req, res, next) => {
    try {
        const { notificationId } = req.body;
        const query = Array.isArray(notificationId) 
            ? { _id: { $in: notificationId }, receiver: req.userId }
            : { _id: notificationId, receiver: req.userId };
            
        await Notification.updateMany(query, { $set: { isRead: true } });
        res.status(200).json({ message: "marked as read" });
    } catch (error) {
        next(error);
    }
};

export const followingList = async (req, res, next) => {
    try {
        const user = await User.findById(req.userId).select("following");
        res.status(200).json(user?.following || []);
    } catch (error) {
        next(error);
    }
};