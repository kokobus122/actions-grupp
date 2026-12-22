import { useState } from "react";
import { NavLink, Outlet } from "react-router";

function App() {
  const [bookings, setBookings] = useState([]);

  const navigationLinkClass = ({ isActive }) =>
    `border-b-2 px-1 py-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 ${
      isActive
        ? "border-slate-900 text-slate-900"
        : "border-transparent text-slate-600 hover:text-slate-900"
    }`;

  function handleCreateBooking(booking) {
    setBookings((currentBookings) => [...currentBookings, booking]);
  }

  function handleRegisterPayment(bookingId, paymentMethod) {
    setBookings((currentBookings) =>
      currentBookings.map((booking) =>
        booking.id === bookingId ? { ...booking, paymentMethod } : booking,
      ),
    );
  }

  return (
    <>
      <header className="border-b border-slate-200">
        <nav
          aria-label="Huvudnavigation"
          className="mx-auto flex max-w-2xl gap-6 px-6"
        >
          <NavLink to="/" end className={navigationLinkClass}>
            Boka tid
          </NavLink>
          <NavLink to="/admin" className={navigationLinkClass}>
            Admin
          </NavLink>
        </nav>
      </header>
      <Outlet
        context={{
          bookings,
          onCreateBooking: handleCreateBooking,
          onRegisterPayment: handleRegisterPayment,
        }}
      />
    </>
  );
}

export default App;
