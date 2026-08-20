import express from "express";
import pixelRouter from "./routes/pixels.router.js";

const app = express();

app.use("/mentions", pixelRouter);
app.use("/internal/mentions", pixelRouter);
export default app;
