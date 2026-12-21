import type { Request, Response } from "express";
import { AppError } from "../../utils/app-error.js";
import { bookingService } from "./booking.service.js";

const createBooking = async (req: Request, res: Response) => {
    const result = await bookingService.createBooking(
        req.body,
        req.user!.id
    );

    res.status(201).json({
        success: true,
        message: "Tickets booked successfully",
        data: result
    });
};


const getMyBookings = async (req: Request, res: Response) => {
    const result = await bookingService.getMyBookings(
        req.user!.id
    );

    res.status(200).json({
        success: true,
        message: "Bookings retrieved successfully",
        data: result
    });
};


const cancelBooking = async (req: Request, res: Response) => {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
        throw new AppError(400, "Invalid booking ID");
    }

    const result = await bookingService.cancelBooking(
        bookingId,
        req.user!.id
    );

    res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
        data: result
    });
};


export const bookingController = {
    createBooking,
    getMyBookings,
    cancelBooking
};