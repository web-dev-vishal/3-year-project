import { z } from "zod";
import AppError from "../utils/AppError.js";

/**
 * Higher-order function that returns a middleware for validating request bodies using Zod.
 */
export const validate = (schema) => (req, res, next) => {
    try {
        schema.parse(req.body);
        next();
    } catch (error) {
        if (error instanceof z.ZodError) {
            const message = error.errors.map(err => `${err.path.join(".")}: ${err.message}`).join(", ");
            return next(new AppError(message, 400));
        }
        next(error);
    }
};

/**
 * Common Schemas
 */
export const postSchema = z.object({
    caption: z.string().max(2200).optional(),
    mediaType: z.enum(["image", "video"]),
});

export const loopSchema = z.object({
    caption: z.string().max(2200).optional(),
});

export const authSchema = z.object({
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
    userName: z.string().min(3).max(30).optional(),
    name: z.string().min(1).optional(),
});
