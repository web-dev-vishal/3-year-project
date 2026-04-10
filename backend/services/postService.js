import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";
import AppError from "../utils/AppError.js";
import { getSocketId, io } from "../socket.js";
import uploadOnCloudinary from "../config/cloudinary.js";

/**
 * Service for post-related business logic.
 */
export const createPost = async (userId, data, file) => {
    const { caption, mediaType } = data;
    if (!file) throw new AppError("Media is required", 400);

    const media = await uploadOnCloudinary(file.path);
    const post = await Post.create({
        caption, media, mediaType, author: userId
    });

    const user = await User.findById(userId);
    user.posts.push(post._id);
    await user.save();

    return await Post.findById(post._id).populate("author", "name userName profileImage");
};

export const fetchAllPosts = async (page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const totalPosts = await Post.countDocuments();
    const posts = await Post.find({})
        .populate("author", "name userName profileImage")
        .populate("comments.author", "name userName profileImage")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    return {
        posts,
        currentPage: page,
        totalPages: Math.ceil(totalPosts / limit),
        totalPosts
    };
};

export const removePostById = async (userId, postId) => {
    const post = await Post.findById(postId);
    if (!post) throw new AppError("Post not found", 404);
    if (post.author.toString() !== userId.toString()) {
        throw new AppError("Unauthorized to delete this post", 403);
    }

    await Post.findByIdAndDelete(postId);
    await User.findByIdAndUpdate(userId, { $pull: { posts: postId } });
    return { success: true };
};

export const toggleLikePost = async (userId, postId) => {
    const post = await Post.findById(postId);
    if (!post) throw new AppError("Post not found", 404);

    const alreadyLiked = post.likes.some(id => id.toString() === userId.toString());

    if (alreadyLiked) {
        post.likes = post.likes.filter(id => id.toString() !== userId.toString());
    } else {
        post.likes.push(userId);
        
        // Notify Author
        if (post.author.toString() !== userId.toString()) {
            const notification = await Notification.create({
                sender: userId,
                receiver: post.author,
                type: "like",
                post: postId,
                message: "liked your post"
            });
            const populatedNotification = await Notification.findById(notification._id).populate("sender receiver post");
            const receiverSocketId = getSocketId(post.author);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("newNotification", populatedNotification);
            }
        }
    }

    await post.save();
    await post.populate("author", "name userName profileImage");
    
    // Broadcast update
    io.emit("likedPost", { postId: post._id, likes: post.likes });
    
    return post;
};

export const addCommentToPost = async (userId, postId, message) => {
    const post = await Post.findById(postId);
    if (!post) throw new AppError("Post not found", 404);

    post.comments.push({ author: userId, message });

    if (post.author.toString() !== userId.toString()) {
        const notification = await Notification.create({
            sender: userId,
            receiver: post.author,
            type: "comment",
            post: postId,
            message: "commented on your post"
        });
        const populatedNotification = await Notification.findById(notification._id).populate("sender receiver post");
        const receiverSocketId = getSocketId(post.author);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newNotification", populatedNotification);
        }
    }

    await post.save();
    await post.populate("author", "name userName profileImage");
    await post.populate("comments.author");

    io.emit("commentedPost", { postId: post._id, comments: post.comments });
    
    return post;
};

export const toggleSavePost = async (userId, postId) => {
    const user = await User.findById(userId);
    const alreadySaved = user.saved.some(id => id.toString() === postId.toString());

    if (alreadySaved) {
        user.saved = user.saved.filter(id => id.toString() !== postId.toString());
    } else {
        user.saved.push(postId);
    }
    await user.save();
    return await user.populate("saved");
};
