import {useEffect, useState} from 'react';
import {DEFAULT_ROOMS_DATE, formatDateDDMMYYYY} from './utils.js';

export default function RoomsView({onBookRoom}) {
  const [selectedDate, setSelectedDate] = useState(DEFAULT_ROOMS_DATE);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    fetch(`/api/rooms?date=${encodeURIComponent(selectedDate)}`, {signal: controller.signal})
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách phòng');
        return response.json();
      })
      .then((data) => {
        setRooms(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError('Không thể tải danh sách phòng họp');
        setLoading(false);
      });

    return () => controller.abort();
  }, [selectedDate]);

  return (
    <section aria-labelledby="rooms-heading">
      <h1 id="rooms-heading" className="page-title">Phòng họp</h1>

      <div className="date-filter">
        <label className="date-pill">
          <span className="date-pill-label">Ngày: {formatDateDDMMYYYY(selectedDate)}</span>
          <input
            type="date"
            className="date-pill-input"
            aria-label="Chọn ngày xem phòng họp"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) setSelectedDate(event.target.value);
            }}
            onClick={(event) => {
              try {
                event.currentTarget.showPicker?.();
              } catch {
                // Ignore if browser blocks programmatic picker opening
              }
            }}
          />
        </label>
      </div>

      {loading && <p className="status-message">Đang tải danh sách phòng...</p>}
      {error && <p className="feedback feedback-error">{error}</p>}

      {!loading && !error && (
        <div className="card-grid">
          {rooms.map((room) => (
            <article key={room.id} className="card">
              <div className="card-body">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-text">Sức chứa: {room.capacity} người</p>
                <div className="room-slots">
                  {room.bookings && room.bookings.length > 0 ? (
                    room.bookings.map((slot) => (
                      <p key={slot.id} className="card-text">
                        {slot.startTime}–{slot.endTime} đã đặt
                      </p>
                    ))
                  ) : (
                    <p className="card-text">Còn trống cả ngày</p>
                  )}
                </div>
              </div>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onBookRoom(room.id, selectedDate)}
                >
                  Đặt phòng này
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
