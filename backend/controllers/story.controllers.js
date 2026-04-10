import storyService from "../services/storyService.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "express-async-handler";

/**
 * Handle story uploads.
 */
export const uploadStory = asyncHandler(async (req, res) => {
    const { mediaType } = req.body;

    if (!req.file) {
        throw new AppError("Media is required for stories", 400);
    }

    const story = await storyService.uploadStory(req.userId, req.file, mediaType);
    return res.status(200).json(story);
});

/**
 * Handle story views.
 */
export const viewStory = asyncHandler(async (req, res) => {
    const { storyId } = req.params;
    const story = await storyService.viewStory(storyId, req.userId);
    return res.status(200).json(story);
});

/**
 * Get all stories for a specific user.
 */
export const getStoryByUserName = asyncHandler(async (req, res) => {
    const { userName } = req.params;
    const stories = await storyService.getStoriesByUserName(userName);
    return res.status(200).json(stories);
});

/**
 * Get the current user's story feed.
 */
export const getAllStories = asyncHandler(async (req, res) => {
    const stories = await storyService.getFeedStories(req.userId);
    return res.status(200).json(stories);
});

/**
 * Delete a story.
 */
export const deleteStory = asyncHandler(async (req, res) => {
    const { storyId } = req.params;
    const result = await storyService.deleteStory(storyId, req.userId);
    return res.status(200).json(result);
});