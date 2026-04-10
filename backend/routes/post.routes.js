import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";
import { comment, getAllPosts, like, saved, uploadPost, deletePost } from "../controllers/post.controllers.js";
import { validate, postSchema } from "../middlewares/validate.js";

const postRouter = express.Router();

/**
 * Modernized routes with validation and authentication.
 */
postRouter.post("/upload", isAuth, upload.single("media"), validate(postSchema), uploadPost);
postRouter.get("/getAll", isAuth, getAllPosts);
postRouter.get("/like/:postId", isAuth, like);
postRouter.get("/saved/:postId", isAuth, saved);
postRouter.post("/comment/:postId", isAuth, comment);
postRouter.delete("/delete/:postId", isAuth, deletePost);

export default postRouter;