import { pool } from "../../config/db.js";
import { AppError } from "../../utils/app-error.js";
import type { ICreateEvent } from "./event.interface.js";
import type { IUpdateEvent } from "./event.interface.js";

const createEvent = async (payload: ICreateEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `INSERT INTO events (
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price,
            organizer_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result.rows[0];
};

const getAllEvents = async (search?: string) => {
  let result;

  if (search) {
    result = await pool.query(
      `SELECT *
             FROM events
             WHERE title ILIKE $1
                OR description ILIKE $1
             ORDER BY created_at DESC`,
      [`%${search}%`],
    );
  } else {
    result = await pool.query(
      `SELECT *
             FROM events
             ORDER BY created_at DESC`,
    );
  }

  return result.rows;
};

const getEventById = async (id: number) => {
  const result = await pool.query(
    `SELECT
            e.*,
            json_build_object(
                'id', u.id,
                'name', u.name,
                'email', u.email
            ) AS organizer
         FROM events e
         JOIN users u ON e.organizer_id = u.id
         WHERE e.id = $1`,
    [id],
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  return result.rows[0];
};

const updateEvent = async (
  id: number,
  organizerId: number,
  payload: IUpdateEvent,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existingEvent = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id],
    );

    if (existingEvent.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = existingEvent.rows[0];

    if (event.organizer_id !== organizerId) {
      throw new AppError(403, "You are not allowed to update this event");
    }

    const updates: Record<string, unknown> = { ...payload };

    if (payload.total_seats !== undefined) {
      const bookingResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold_seats
         FROM bookings
         WHERE event_id = $1
         AND status = 'confirmed'`,
        [id],
      );

      const soldSeats = Number(bookingResult.rows[0].sold_seats);

      if (payload.total_seats < soldSeats) {
        throw new AppError(
          400,
          `Total seats cannot be less than confirmed booked seats (${soldSeats})`,
        );
      }

      updates.available_seats = payload.total_seats - soldSeats;
    }

    const fields = Object.keys(updates);
    const values = Object.values(updates);

    const setClause = fields
      .map((field, index) => `${field} = $${index + 1}`)
      .join(", ");

    values.push(id);

    const result = await client.query(
      `UPDATE events
       SET ${setClause},
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $${values.length}
       RETURNING *`,
      values,
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {}

    throw error;
  } finally {
    client.release();
  }
};

const deleteEvent = async (id: number, organizerId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id],
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    if (event.organizer_id !== organizerId) {
      throw new AppError(403, "You are not allowed to delete this event");
    }

    const bookingResult = await client.query(
      `SELECT COUNT(*) AS total
       FROM bookings
       WHERE event_id = $1
       AND status = 'confirmed'`,
      [id],
    );

    const confirmedBookings = Number(bookingResult.rows[0].total);

    if (confirmedBookings > 0) {
      throw new AppError(400, "Cannot delete an event with confirmed bookings");
    }

    await client.query(
      `DELETE FROM events
       WHERE id = $1`,
      [id],
    );

    await client.query("COMMIT");

    return null;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {}

    throw error;
  } finally {
    client.release();
  }
};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
