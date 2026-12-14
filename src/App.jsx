import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsView from './RoomsView.jsx';
import MyBookingsView from './MyBookingsView.jsx';

const NAV_ITEMS = [
  {id: 'booking', hash: '#dat-phong', label: 'Đặt phòng'},
  {id: 'rooms', hash: '#phong-hop', label: 'Phòng họp'},
  {id: 'my-bookings', hash: '#lich-cua-toi', label: 'Lịch của tôi'},
];

function getScreenFromHash() {
  const hash = window.location.hash;
  const matched = NAV_ITEMS.find((item) => item.hash === hash);
  return matched ? matched.id : 'booking';
}

export default function App() {
  const [screen, setScreen] = useState(getScreenFromHash);
  const [bookingPrefill, setBookingPrefill] = useState(null);

  useEffect(() => {
    const onHashChange = () => setScreen(getScreenFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (targetScreen) => {
    const item = NAV_ITEMS.find((nav) => nav.id === targetScreen);
    if (item && window.location.hash !== item.hash) {
      window.location.hash = item.hash;
    }
    setScreen(targetScreen);
  };

  const handleBookRoom = (roomId, date) => {
    setBookingPrefill({roomId: String(roomId), date});
    navigateTo('booking');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Đặt phòng họp</span>
          <nav className="nav" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${active ? 'nav-item-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => navigateTo(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="page-container">
        {screen === 'booking' && <BookingForm prefill={bookingPrefill} />}
        {screen === 'rooms' && <RoomsView onBookRoom={handleBookRoom} />}
        {screen === 'my-bookings' && <MyBookingsView />}
      </main>
    </div>
  );
}
