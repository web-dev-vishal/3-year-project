import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";
import { comment, getAllLoops, like, uploadLoop, deleteLoop } from "../controllers/loop.controllers.js";
import { validate, loopSchema } from "../middlewares/validate.js";

const loopRouter = express.Router();

/**
 * Modernized routes with validation and authentication.
 */
loopRouter.post("/upload", isAuth, upload.single("media"), validate(loopSchema), uploadLoop);
loopRouter.get("/getAll", isAuth, getAllLoops);
loopRouter.get("/like/:loopId", isAuth, like);
loopRouter.post("/comment/:loopId", isAuth, comment);
loopRouter.delete("/delete/:loopId", isAuth, deleteLoop);

export default loopRouter;