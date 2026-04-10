import * as loopService from "../services/loopService.js"
import AppError from "../utils/AppError.js"

/**
 * Controller for loop-specific HTTP routes.
 * Stays lean by delegating business logic to loopService.
 */
export const uploadLoop = async (req, res, next) => {
    try {
        const result = await loopService.createLoop(req.userId, req.body, req.file)
        res.status(201).json(result)
    } catch (error) {
        next(error)
    }
}

export const getAllLoops = async (req, res, next) => {
    try {
        const { page, limit } = req.query
        const result = await loopService.fetchAllLoops(
            parseInt(page) || 1, 
            parseInt(limit) || 10
        )
        res.status(200).json(result)
    } catch (error) {
        next(error)
    }
}

export const deleteLoop = async (req, res, next) => {
    try {
        const result = await loopService.removeLoopById(req.userId, req.params.loopId)
        res.status(200).json(result)
    } catch (error) {
        next(error)
    }
}

export const like = async (req, res, next) => {
    try {
        const result = await loopService.toggleLikeLoop(req.userId, req.params.loopId)
        res.status(200).json(result)
    } catch (error) {
        next(error)
    }
}

export const comment = async (req, res, next) => {
    try {
        const { message } = req.body
        if (!message) throw new AppError("Comment message is required", 400)

        const result = await loopService.addCommentToLoop(req.userId, req.params.loopId, message)
        res.status(200).json(result)
    } catch (error) {
        next(error)
    }
}