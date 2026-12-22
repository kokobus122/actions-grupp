import { useSyncExternalStore } from "react";
import { useOutletContext } from "react-router";
import BookingForm from "../components/BookingForm.jsx";
import CustomerRegistrationForm from "../components/CustomerRegistrationForm.jsx";
import {
  addCustomer,
  getCustomerList,
  subscribeToCustomerList,
} from "../data/customerList.js";

function CustomerPage() {
  const customers = useSyncExternalStore(
    subscribeToCustomerList,
    getCustomerList,
  );
  const { bookings, onCreateBooking } = useOutletContext();

  function registerCustomer(customer) {
    addCustomer({ ...customer, id: crypto.randomUUID() });
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 text-slate-900">
      <h1 className="mb-8 text-3xl font-semibold">Boka tid</h1>
      <section aria-labelledby="customer-registration-heading">
        <h2
          id="customer-registration-heading"
          className="mb-4 text-xl font-semibold"
        >
          Registrera dig
        </h2>
        <CustomerRegistrationForm onRegister={registerCustomer} />
      </section>
      <section className="mt-10" aria-labelledby="booking-heading">
        <h2 id="booking-heading" className="mb-4 text-xl font-semibold">
          Skapa bokning
        </h2>
        <BookingForm
          customers={customers}
          bookings={bookings}
          onCreateBooking={onCreateBooking}
        />
      </section>
    </main>
  );
}

export default CustomerPage;
