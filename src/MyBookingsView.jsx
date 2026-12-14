import {useEffect, useState} from 'react';
import {CURRENT_USER, formatDateDDMMYYYY} from './utils.js';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`, {signal: controller.signal})
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải lịch đặt');
        return response.json();
      })
      .then((data) => {
        setBookings(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError('Không thể tải danh sách lịch của bạn');
        setLoading(false);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!pendingCancel) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setPendingCancel(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingCancel, cancelling]);

  const confirmCancel = async () => {
    if (!pendingCancel || cancelling) return;
    setCancelling(true);
    setCancelError('');

    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        setCancelError(result.error || 'Không thể hủy lịch');
        return;
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === pendingCancel.id ? result.booking : item)),
      );
      setPendingCancel(null);
    } catch {
      setCancelError('Không thể kết nối máy chủ');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section aria-labelledby="my-bookings-heading">
      <h1 id="my-bookings-heading" className="page-title">Lịch của tôi</h1>

      {loading && <p className="status-message">Đang tải lịch của bạn...</p>}
      {error && <p className="feedback feedback-error">{error}</p>}

      {!loading && !error && bookings.length === 0 && (
        <p className="status-message">Bạn chưa có lịch đặt phòng nào.</p>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isBooked = booking.status === 'booked';
            return (
              <article key={booking.id} className="card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-text">{booking.roomName}</p>
                  <p className="card-text">
                    {formatDateDDMMYYYY(booking.date)} · {booking.startTime}–{booking.endTime}
                  </p>
                  <div className="card-status">
                    <span className={`badge ${isBooked ? 'badge-booked' : 'badge-cancelled'}`}>
                      {isBooked ? 'Đã đặt' : 'Đã hủy'}
                    </span>
                  </div>
                </div>
                {isBooked && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-outline-danger"
                      onClick={() => {
                        setCancelError('');
                        setPendingCancel(booking);
                      }}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div
          className="modal-backdrop"
          onClick={() => {
            if (!cancelling) setPendingCancel(null);
          }}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-body">
              Bạn có chắc chắn muốn hủy lịch <strong>{pendingCancel.title}</strong> tại{' '}
              {pendingCancel.roomName} ({formatDateDDMMYYYY(pendingCancel.date)} ·{' '}
              {pendingCancel.startTime}–{pendingCancel.endTime})?
            </p>
            {cancelError && <p className="feedback feedback-error">{cancelError}</p>}
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={cancelling}
                onClick={() => setPendingCancel(null)}
              >
                Đóng
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={cancelling}
                onClick={confirmCancel}
              >
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
