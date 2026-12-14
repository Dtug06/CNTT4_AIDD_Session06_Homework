import {useEffect, useState} from 'react';
import {CURRENT_USER} from './utils.js';

const empty = {
  roomId: '1',
  owner: CURRENT_USER,
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

export default function BookingForm({prefill}) {
  const [rooms, setRooms] = useState([]);
  const [roomsError, setRoomsError] = useState('');
  const [form, setForm] = useState(() =>
    prefill
      ? {...empty, roomId: String(prefill.roomId), date: prefill.date}
      : empty,
  );
  const [feedback, setFeedback] = useState({text: '', isError: false});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setRoomsError('');

    fetch('/api/rooms', {signal: controller.signal})
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách phòng');
        return response.json();
      })
      .then((data) => {
        setRooms(data);
        if (data.length > 0) {
          setForm((prev) =>
            data.some((room) => String(room.id) === String(prev.roomId))
              ? prev
              : {...prev, roomId: String(data[0].id)},
          );
        }
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setRoomsError('Không thể tải danh sách phòng họp');
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!prefill) return;
    setForm((prev) => ({
      ...prev,
      roomId: String(prefill.roomId),
      date: prefill.date,
    }));
    setFeedback({text: '', isError: false});
  }, [prefill]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    if (submitting || rooms.length === 0) return;
    setSubmitting(true);
    setFeedback({text: '', isError: false});
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (response.ok) {
        setFeedback({text: 'Đã đặt phòng', isError: false});
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setFeedback({text: result.error || 'Đặt phòng thất bại', isError: true});
      }
    } catch {
      setFeedback({text: 'Không thể kết nối máy chủ', isError: true});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="booking-heading">
      <h1 id="booking-heading" className="page-title">Đặt phòng</h1>
      <form className="card form-card" onSubmit={submit}>
        <label className="form-field">
          <span>Phòng</span>
          <select {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </select>
        </label>
        {roomsError && <p className="feedback feedback-error">{roomsError}</p>}
        <label className="form-field">
          <span>Nội dung</span>
          <input placeholder="Ví dụ: Họp kế hoạch tuần" {...field('title')} />
        </label>
        <label className="form-field">
          <span>Ngày</span>
          <input type="date" {...field('date')} />
        </label>
        <div className="form-row">
          <label className="form-field">
            <span>Từ</span>
            <input type="time" {...field('startTime')} />
          </label>
          <label className="form-field">
            <span>Đến</span>
            <input type="time" {...field('endTime')} />
          </label>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={submitting || rooms.length === 0}>
            {submitting ? 'Đang xử lý...' : 'Đặt phòng'}
          </button>
        </div>
        {feedback.text && (
          <p className={`feedback ${feedback.isError ? 'feedback-error' : 'feedback-success'}`}>
            {feedback.text}
          </p>
        )}
      </form>
    </section>
  );
}
