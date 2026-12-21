import { useState, useSyncExternalStore } from "react";
import BookingForm from "./components/BookingForm.jsx";
import CustomerRegistrationForm from "./components/CustomerRegistrationForm.jsx";
import {
  addCustomer,
  getCustomerList,
  subscribeToCustomerList,
} from "./data/customerList.js";
import TodaysBookings from "./components/TodaysBookings.jsx";

function App() {
  const customers = useSyncExternalStore(
    subscribeToCustomerList,
    getCustomerList,
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [bookings, setBookings] = useState([]);

  function registerCustomer(customer) {
    const customerWithId = { ...customer, id: crypto.randomUUID() };
    addCustomer(customerWithId);
  }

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

  const nameSearch = searchTerm.trim().toLocaleLowerCase("sv-SE");
  const phoneSearch = searchTerm.replace(/\D/g, "");
  const filteredCustomers = customers.filter((customer) => {
    const matchesName = customer.name
      .toLocaleLowerCase("sv-SE")
      .includes(nameSearch);
    const matchesPhone =
      phoneSearch.length > 0 &&
      customer.phone.replace(/\D/g, "").includes(phoneSearch);

    return matchesName || matchesPhone;
  });

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 text-slate-900">
      <h1 className="mb-8 text-3xl font-semibold">Registrera kund</h1>
      <CustomerRegistrationForm onRegister={registerCustomer} />

      {customers.length > 0 && (
        <section className="mt-10" aria-labelledby="registered-customers">
          <h2 id="registered-customers" className="mb-4 text-xl font-semibold">
            Registrerade kunder
          </h2>
          <label
            htmlFor="customer-search"
            className="mb-2 block text-sm font-medium"
          >
            Sök på namn eller telefonnummfer
          </label>
          <input
            id="customer-search"
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="mb-4 w-full rounded border border-slate-300 px-3 py-2"
          />

          {filteredCustomers.length > 0 ? (
            <ul className="divide-y divide-slate-200">
              {filteredCustomers.map((customer) => (
                <li key={customer.id} className="py-4">
                  <p className="font-mono text-xs text-slate-500">
                    ID: {customer.id}
                  </p>
                  <p className="font-medium">{customer.name}</p>
                  <p className="text-sm text-slate-600">
                    {customer.phone} · {customer.email}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-600">
              Inga kunder matchar sökningen.
            </p>
          )}
        </section>
      )}
      <section className="mt-10" aria-labelledby="booking-heading">
        <h2 id="booking-heading" className="mb-4 text-xl font-semibold">
          Skapa bokning
        </h2>
        <BookingForm
          customers={customers}
          bookings={bookings}
          onCreateBooking={handleCreateBooking}
        />
      </section>
      <TodaysBookings
        bookings={bookings}
        customers={customers}
        onRegisterPayment={handleRegisterPayment}
      />
    </main>
  );
}

export default App;
