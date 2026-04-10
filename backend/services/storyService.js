import Story from "../models/story.model.js";
import User from "../models/user.model.js";
import uploadOnCloudinary from "../config/cloudinary.js";
import AppError from "../utils/AppError.js";

/**
 * Service to handle story-related business logic.
 */
class StoryService {
    /**
     * Upload a new story.
     */
    async uploadStory(userId, mediaFile, mediaType) {
        const user = await User.findById(userId);
        if (!user) throw new AppError("User not found", 404);

        // If user already has a story, delete the old one first
        if (user.story) {
            await Story.findByIdAndDelete(user.story);
        }

        if (!mediaFile) {
            throw new AppError("Media file is required for stories", 400);
        }

        const mediaUrl = await uploadOnCloudinary(mediaFile.path);
        
        const story = await Story.create({
            author: userId,
            mediaType,
            media: mediaUrl
        });

        user.story = story._id;
        await user.save();

        return await Story.findById(story._id)
            .populate("author", "name userName profileImage")
            .populate("viewers", "name userName profileImage");
    }

    /**
     * Mark a story as viewed by the current user.
     */
    async viewStory(storyId, userId) {
        const story = await Story.findById(storyId);
        if (!story) throw new AppError("Story not found", 404);

        const viewerIdStr = userId.toString();
        const viewers = story.viewers.map(id => id.toString());

        if (!viewers.includes(viewerIdStr)) {
            story.viewers.push(userId);
            await story.save();
        }

        return await Story.findById(story._id)
            .populate("author", "name userName profileImage")
            .populate("viewers", "name userName profileImage");
    }

    /**
     * Get stories from users the current user follows.
     */
    async getFeedStories(userId) {
        const user = await User.findById(userId);
        if (!user) throw new AppError("User not found", 404);

        const followingIds = user.following;

        return await Story.find({
            author: { $in: followingIds }
        })
        .populate("author", "name userName profileImage")
        .populate("viewers", "name userName profileImage")
        .sort({ createdAt: -1 });
    }

    /**
     * Get stories for a specific user.
     */
    async getStoriesByUserName(userName) {
        const user = await User.findOne({ userName });
        if (!user) throw new AppError("User not found", 404);

        return await Story.find({ author: user._id })
            .populate("author", "name userName profileImage")
            .populate("viewers", "name userName profileImage");
    }

    /**
     * Delete a story.
     */
    async deleteStory(storyId, userId) {
        const story = await Story.findById(storyId);
        if (!story) throw new AppError("Story not found", 404);

        // Check ownership
        if (story.author.toString() !== userId.toString()) {
            throw new AppError("Not authorized to delete this story", 403);
        }

        await Story.findByIdAndDelete(storyId);

        // Remove reference from user
        const user = await User.findById(userId);
        if (user && user.story?.toString() === storyId) {
            user.story = null;
            await user.save();
        }

        return { message: "Story deleted successfully" };
    }
}

export default new StoryService();
