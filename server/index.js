import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw);
};

const bookingSelectSql = `
  SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title, b.date,
         b.start_time AS startTime, b.end_time AS endTime, b.status
  FROM bookings b
  JOIN rooms r ON r.id = b.room_id
`;

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
    const date = url.searchParams.get('date');
    if (!date) return send(response, 200, rooms);

    const activeBookings = db
      .prepare(
        "SELECT id, room_id AS roomId, start_time AS startTime, end_time AS endTime FROM bookings WHERE date = ? AND status = 'booked' ORDER BY start_time ASC",
      )
      .all(date);
    const slotsByRoom = new Map();
    for (const booking of activeBookings) {
      const list = slotsByRoom.get(booking.roomId) ?? [];
      list.push({id: booking.id, startTime: booking.startTime, endTime: booking.endTime});
      slotsByRoom.set(booking.roomId, list);
    }
    return send(
      response,
      200,
      rooms.map((room) => ({...room, bookings: slotsByRoom.get(room.id) ?? []})),
    );
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const conditions = [];
    const params = [];
    const owner = url.searchParams.get('owner');
    const date = url.searchParams.get('date');
    if (owner) {
      conditions.push('b.owner = ?');
      params.push(owner);
    }
    if (date) {
      conditions.push('b.date = ?');
      params.push(date);
    }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const bookings = db
      .prepare(
        `${bookingSelectSql} ${whereClause}
         ORDER BY CASE WHEN b.status = 'booked' THEN 0 ELSE 1 END, b.date ASC, b.start_time ASC, b.id DESC`,
      )
      .all(...params);
    return send(response, 200, bookings);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJson(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu không hợp lệ'});
    }
    const roomId = Number(payload.roomId);
    const owner = String(payload.owner ?? '').trim();
    const title = String(payload.title ?? '').trim();
    const date = String(payload.date ?? '').trim();
    const startTime = String(payload.startTime ?? '').trim();
    const endTime = String(payload.endTime ?? '').trim();

    if (!Number.isInteger(roomId) || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
    if (!room) return send(response, 404, {error: 'Không tìm thấy phòng'});

    const clash = db
      .prepare(
        "SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status = 'booked' AND start_time < ? AND end_time > ?",
      )
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});

    const result = db
      .prepare(
        "INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')",
      )
      .run(roomId, owner, title, date, startTime, endTime);
    const created = db.prepare(`${bookingSelectSql} WHERE b.id = ?`).get(result.lastInsertRowid);
    return send(response, 201, {ok: true, booking: created});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const bookingId = Number(cancelMatch[1]);
    const existing = db.prepare('SELECT id FROM bookings WHERE id = ?').get(bookingId);
    if (!existing) return send(response, 404, {error: 'Không tìm thấy lịch đặt'});

    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
    const updated = db.prepare(`${bookingSelectSql} WHERE b.id = ?`).get(bookingId);
    return send(response, 200, {ok: true, booking: updated});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
