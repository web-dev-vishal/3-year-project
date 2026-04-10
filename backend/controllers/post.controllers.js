import * as postService from "../services/postService.js";
import AppError from "../utils/AppError.js";

/**
 * Controller for post-specific HTTP routes.
 * Stays lean by delegating business logic to postService.
 */
export const uploadPost = async (req, res, next) => {
    try {
        const result = await postService.createPost(req.userId, req.body, req.file);
        res.status(201).json(result);
    } catch (error) {
        next(error);
    }
};

export const getAllPosts = async (req, res, next) => {
    try {
        const { page, limit } = req.query;
        const result = await postService.fetchAllPosts(
            parseInt(page) || 1, 
            parseInt(limit) || 10
        );
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export const deletePost = async (req, res, next) => {
    try {
        const result = await postService.removePostById(req.userId, req.params.postId);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export const like = async (req, res, next) => {
    try {
        const result = await postService.toggleLikePost(req.userId, req.params.postId);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export const comment = async (req, res, next) => {
    try {
        const { message } = req.body;
        if (!message) throw new AppError("Comment message is required", 400);

        const result = await postService.addCommentToPost(req.userId, req.params.postId, message);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export const saved = async (req, res, next) => {
    try {
        const result = await postService.toggleSavePost(req.userId, req.params.postId);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};