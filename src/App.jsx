import { useState, useSyncExternalStore } from "react";
import CustomerRegistrationForm from "./components/CustomerRegistrationForm.jsx";
import TreatmentSelector from "./components/TreatmentSelector.jsx";
import {
  addCustomer,
  getCustomerList,
  subscribeToCustomerList,
} from "./data/customerList.js";
import {
  OPENING_HOURS,
  getHourOptions,
  getMinuteOptions,
  validateStartTime,
  validateTreatmentTime,
} from "./data/treatments.js";

const HOUR_OPTIONS = getHourOptions();
const MINUTE_OPTIONS = getMinuteOptions();

function App() {
  const customers = useSyncExternalStore(
    subscribeToCustomerList,
    getCustomerList,
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTreatment, setSelectedTreatment] = useState(null);
  const [startTime, setStartTime] = useState("10:00");
  const [startHour = "10", startMinute = "00"] = startTime.split(":");
  const startTimeValidation = validateStartTime(startTime);

  function handleSelectTreatment(treatment) {
    if (!startTimeValidation.isValid) {
      return;
    }

    if (!validateTreatmentTime(startTime, treatment.durationMinutes).isValid) {
      return;
    }

    setSelectedTreatment(treatment);
  }

  function registerCustomer(customer) {
    const customerWithId = { ...customer, id: crypto.randomUUID() };
    addCustomer(customerWithId);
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
            Sök på namn eller telefonnummer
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
      <section className="mt-10" aria-labelledby="treatments-heading">
        <h2 id="treatments-heading" className="mb-4 text-xl font-semibold">
          Behandlingar
        </h2>
        <div className="mb-4">
          <label
            htmlFor="treatment-start-hour"
            className="mb-1 block text-sm font-medium"
          >
            Starttid (öppettider {OPENING_HOURS.start}–{OPENING_HOURS.end})
          </label>
          <div className="flex items-center gap-2">
            <select
              id="treatment-start-hour"
              aria-label="Starttid timme"
              value={startHour}
              aria-invalid={!startTimeValidation.isValid}
              onChange={(event) =>
                setStartTime(`${event.target.value}:${startMinute}`)
              }
              className={`rounded border px-3 py-2 ${
                startTimeValidation.isValid
                  ? "border-slate-300 bg-white"
                  : "border-red-500 bg-red-50"
              }`}
            >
              {HOUR_OPTIONS.map((hour) => (
                <option key={hour} value={hour}>
                  {hour}
                </option>
              ))}
            </select>
            <span aria-hidden="true" className="font-medium text-slate-600">
              :
            </span>
            <select
              id="treatment-start-minute"
              aria-label="Starttid minut"
              value={startMinute}
              aria-invalid={!startTimeValidation.isValid}
              onChange={(event) =>
                setStartTime(`${startHour}:${event.target.value}`)
              }
              className={`rounded border px-3 py-2 ${
                startTimeValidation.isValid
                  ? "border-slate-300 bg-white"
                  : "border-red-500 bg-red-50"
              }`}
            >
              {MINUTE_OPTIONS.map((minute) => (
                <option key={minute} value={minute}>
                  {minute}
                </option>
              ))}
            </select>
          </div>
          {!startTimeValidation.isValid && (
            <p role="alert" className="mt-1 text-sm text-red-700">
              {startTimeValidation.error}
            </p>
          )}
        </div>
        <TreatmentSelector
          selectedTreatmentId={selectedTreatment?.id ?? ""}
          onSelect={handleSelectTreatment}
          startTime={startTime}
        />
      </section>
    </main>
  );
}

export default App;
