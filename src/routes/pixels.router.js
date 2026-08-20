import { Router } from "express";
import * as pixelController from "../controllers/pixels.controller.js";

const pixelRouter = Router();

pixelRouter.get("", pixelController.getPixels);
pixelRouter.get("/stats", pixelController.getPixelStats);
pixelRouter.post("/bulk", pixelController.bulkInsertPixels);

export default pixelRouter;
