import { getHairdresserById } from "../data/hairdressers.js";
import { getTreatmentById } from "../data/treatments.js";

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function TodaysBookings({ bookings, customers, onRegisterPayment }) {
  const todayDate = getTodayDateString();
  const todaysBookings = bookings
    .filter((booking) => booking.date === todayDate)
    .sort((first, second) => first.startTime.localeCompare(second.startTime));
  const paidRevenue = todaysBookings
    .filter((booking) => booking.paymentMethod)
    .reduce((total, booking) => total + booking.priceSek, 0);

  return (
    <section className="mt-10" aria-labelledby="todays-bookings-heading">
      <h2
        id="todays-bookings-heading"
        className="mb-4 text-xl font-semibold"
      >
        Dagens bokningar
      </h2>
      <p className="mb-4 text-sm">
        Dagens betalda intäkter:{" "}
        <span className="font-semibold">
          {new Intl.NumberFormat("sv-SE", {
            style: "currency",
            currency: "SEK",
            maximumFractionDigits: 0,
          }).format(paidRevenue)}
        </span>
      </p>
      {todaysBookings.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th scope="col" className="px-3 py-2">Tid</th>
                <th scope="col" className="px-3 py-2">Kund</th>
                <th scope="col" className="px-3 py-2">Frisör</th>
                <th scope="col" className="px-3 py-2">Behandling</th>
                <th scope="col" className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {todaysBookings.map((booking) => (
                <tr key={booking.id}>
                  <td className="whitespace-nowrap px-3 py-3">
                    {booking.startTime}
                  </td>
                  <td className="px-3 py-3">
                    {customers.find(
                      (customer) => customer.id === booking.customerId,
                    )?.name ?? "Okänd kund"}
                  </td>
                  <td className="px-3 py-3">
                    {getHairdresserById(booking.hairdresserId)?.name ??
                      "Okänd frisör"}
                  </td>
                  <td className="px-3 py-3">
                    {getTreatmentById(booking.treatmentId)?.name ??
                      "Okänd behandling"}
                  </td>
                  <td className="px-3 py-3">
                    {booking.paymentMethod ? (
                      `Betald (${booking.paymentMethod === "kort" ? "Kort" : "Swish"})`
                    ) : (
                      <div className="space-y-2">
                        <span className="inline-block rounded bg-amber-100 px-2 py-1 font-medium text-amber-900">
                          Obetald
                        </span>
                        <form
                          className="flex flex-wrap items-center gap-2"
                          onSubmit={(event) => {
                            event.preventDefault();
                            const paymentMethod = new FormData(
                              event.currentTarget,
                            ).get("paymentMethod");
                            onRegisterPayment(booking.id, paymentMethod);
                          }}
                        >
                          <label
                            className="sr-only"
                            htmlFor={`payment-method-${booking.id}`}
                          >
                            Betalsätt för{" "}
                            {customers.find(
                              (customer) => customer.id === booking.customerId,
                            )?.name ?? "bokningen"}
                          </label>
                          <select
                            id={`payment-method-${booking.id}`}
                            name="paymentMethod"
                            defaultValue="kort"
                            className="rounded border border-slate-300 bg-white px-2 py-1"
                          >
                            <option value="kort">Kort</option>
                            <option value="swish">Swish</option>
                          </select>
                          <button
                            type="submit"
                            className="rounded bg-slate-900 px-3 py-1 text-white hover:bg-slate-700"
                          >
                            Registrera betalning
                          </button>
                        </form>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-slate-600">Inga bokningar idag.</p>
      )}
    </section>
  );
}

export default TodaysBookings;
