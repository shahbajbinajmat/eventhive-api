import { pool } from "../../config/db.js";
import { AppError } from "../../utils/app-error.js";
import type { ICreateBooking } from "./booking.interface.js";

const createBooking = async (payload: ICreateBooking, attendeeId: number) => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [payload.event_id],
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    if (event.organizer_id === attendeeId) {
      throw new AppError(403, "Organizers cannot book their own events");
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Cannot book tickets for an event that has already started",
      );
    }

    if (event.available_seats < payload.tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [payload.tickets_booked, payload.event_id],
    );

    const bookingResult = await client.query(
      `INSERT INTO bookings (
          event_id,
          attendee_id,
          tickets_booked,
          total_price,
          status
      )
      SELECT
          e.id,
          $2,
          $3,
          e.price * ($3::integer)::numeric,
          'confirmed'
      FROM events e
      WHERE e.id = $1
      RETURNING *`,
      [payload.event_id, attendeeId, payload.tickets_booked],
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return bookingResult.rows[0];
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch {}
    }

    throw error;
  } finally {
    client.release();
  }
};

const getMyBookings = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT
       b.id,
       json_build_object(
         'id', e.id,
         'title', e.title,
         'date', e.date,
         'location', e.location
       ) AS event,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId],
  );

  return result.rows;
};

const cancelBooking = async (bookingId: number, attendeeId: number) => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const bookingReference = await client.query(
      `SELECT event_id
       FROM bookings
       WHERE id = $1`,
      [bookingId],
    );

    if (bookingReference.rows.length === 0) {
      throw new AppError(404, "Booking not found");
    }

    const eventId = bookingReference.rows[0].event_id;

    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId],
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    const bookingResult = await client.query(
      `SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId],
    );

    if (bookingResult.rows.length === 0) {
      throw new AppError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0];

    if (booking.attendee_id !== attendeeId) {
      throw new AppError(403, "You are not allowed to cancel this booking");
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Cannot cancel a booking after the event has started",
      );
    }

    const updatedBooking = await client.query(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [bookingId],
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [booking.tickets_booked, eventId],
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return updatedBooking.rows[0];
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch {}
    }

    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
