import express from "express";
import cors from "cors";

import { errorMiddleware } from "./middleware/error.middleware.js";

import authRouter from "./modules/auth/auth.route.js";
import eventRouter from "./modules/event/event.route.js";
import bookingRouter from "./modules/booking/booking.route.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);
app.get("/", (_req, res) => {
  res.status(200).json({ status: "ok", api: "eventhive", version: "v1" });
});

app.use(errorMiddleware);

export default app;
