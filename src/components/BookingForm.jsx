import { useId, useMemo, useState } from "react";
import { HAIRDRESSERS, getHairdresserById } from "../data/hairdressers.js";
import {
  OPENING_HOURS,
  getHourOptions,
  getMinuteOptions,
  validateStartTime,
  validateTreatmentTime,
} from "../data/treatments.js";
import {
  findConflictingBooking,
  findCustomerConflictingBooking,
} from "../utils/bookingAvailability.js";
import TreatmentSelector from "./TreatmentSelector.jsx";

const HOUR_OPTIONS = getHourOptions();
const MINUTE_OPTIONS = getMinuteOptions();

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function BookingForm({ customers, bookings = [], onCreateBooking }) {
  const customerSelectId = useId();
  const hairdresserSelectId = useId();
  const dateInputId = useId();
  const hourSelectId = useId();
  const minuteSelectId = useId();

  const [customerId, setCustomerId] = useState("");
  const [hairdresserId, setHairdresserId] = useState("");
  const [date, setDate] = useState(getTodayDateString);
  const [startTime, setStartTime] = useState("10:00");
  const [selectedTreatment, setSelectedTreatment] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [lastCreatedSummary, setLastCreatedSummary] = useState(null);

  const [startHour = "10", startMinute = "00"] = startTime.split(":");
  const startTimeValidation = validateStartTime(startTime);
  const selectedCustomer = useMemo(
    () => customers.find((item) => item.id === customerId) ?? null,
    [customers, customerId],
  );
  const selectedHairdresser = useMemo(
    () => getHairdresserById(hairdresserId),
    [hairdresserId],
  );
  const hairdresserConflict = useMemo(() => {
    if (!hairdresserId || !date || !selectedTreatment) {
      return null;
    }

    return findConflictingBooking(bookings, {
      hairdresserId,
      date,
      startTime,
      durationMinutes: selectedTreatment.durationMinutes,
    });
  }, [bookings, date, hairdresserId, selectedTreatment, startTime]);

  const customerConflict = useMemo(() => {
    if (!customerId || !date || !selectedTreatment) {
      return null;
    }

    return findCustomerConflictingBooking(bookings, {
      customerId,
      date,
      startTime,
      durationMinutes: selectedTreatment.durationMinutes,
    });
  }, [bookings, customerId, date, selectedTreatment, startTime]);

  const conflictMessages = useMemo(() => {
    const messages = [];

    if (hairdresserConflict) {
      messages.push(
        `${selectedHairdresser?.name ?? "Vald frisör"} är redan upptagen ${hairdresserConflict.date} kl. ${hairdresserConflict.startTime}–${hairdresserConflict.endTime}. Välj en annan tid eller frisör.`,
      );
    }

    if (customerConflict) {
      const existingHairdresser = getHairdresserById(
        customerConflict.hairdresserId,
      );
      const hairdresserText = existingHairdresser
        ? ` hos ${existingHairdresser.name}`
        : "";
      messages.push(
        `${selectedCustomer?.name ?? "Vald kund"} har redan en bokning ${customerConflict.date} kl. ${customerConflict.startTime}–${customerConflict.endTime}${hairdresserText}. Välj en annan tid eller kund.`,
      );
    }

    return messages;
  }, [
    customerConflict,
    hairdresserConflict,
    selectedCustomer,
    selectedHairdresser,
  ]);
  const hasConflict = conflictMessages.length > 0;

  const handleSelectTreatment = (treatment) => {
    if (!startTimeValidation.isValid) {
      return;
    }

    if (!validateTreatmentTime(startTime, treatment.durationMinutes).isValid) {
      return;
    }

    setSelectedTreatment(treatment);
    setErrorMessage("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const customer = customers.find((item) => item.id === customerId) ?? null;
    const hairdresser = getHairdresserById(hairdresserId);

    if (!customer) {
      setErrorMessage("Välj en kund innan du skapar bokningen.");
      return;
    }

    if (!hairdresser) {
      setErrorMessage("Välj en frisör innan du skapar bokningen.");
      return;
    }

    if (!date) {
      setErrorMessage("Välj ett datum för bokningen.");
      return;
    }

    if (!selectedTreatment) {
      setErrorMessage("Välj en behandling innan du skapar bokningen.");
      return;
    }

    const timeValidation = validateTreatmentTime(
      startTime,
      selectedTreatment.durationMinutes,
    );
    if (!timeValidation.isValid) {
      setErrorMessage(timeValidation.error);
      return;
    }

    const conflict = findConflictingBooking(bookings, {
      hairdresserId: hairdresser.id,
      date,
      startTime,
      durationMinutes: selectedTreatment.durationMinutes,
    });
    if (conflict) {
      setErrorMessage(
        `${hairdresser.name} är redan upptagen ${conflict.date} kl. ${conflict.startTime}–${conflict.endTime}. Välj en annan tid eller frisör.`,
      );
      return;
    }

    const existingCustomerBooking = findCustomerConflictingBooking(bookings, {
      customerId: customer.id,
      date,
      startTime,
      durationMinutes: selectedTreatment.durationMinutes,
    });
    if (existingCustomerBooking) {
      const bookedHairdresser = getHairdresserById(
        existingCustomerBooking.hairdresserId,
      );
      const hairdresserText = bookedHairdresser
        ? ` hos ${bookedHairdresser.name}`
        : "";
      setErrorMessage(
        `${customer.name} har redan en bokning ${existingCustomerBooking.date} kl. ${existingCustomerBooking.startTime}–${existingCustomerBooking.endTime}${hairdresserText}. Välj en annan tid eller kund.`,
      );
      return;
    }

    const booking = {
      id: crypto.randomUUID(),
      customerId: customer.id,
      hairdresserId: hairdresser.id,
      treatmentId: selectedTreatment.id,
      date,
      startTime,
      endTime: timeValidation.endTime,
      durationMinutes: selectedTreatment.durationMinutes,
      priceSek: selectedTreatment.priceSek,
    };

    onCreateBooking?.(booking);
    setErrorMessage("");
    setLastCreatedSummary({
      customerName: customer.name,
      hairdresserName: hairdresser.name,
      treatmentName: selectedTreatment.name,
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime,
      priceSek: booking.priceSek,
    });
    setSelectedTreatment(null);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label
          htmlFor={customerSelectId}
          className="mb-1 block text-sm font-medium"
        >
          Kund
        </label>
        <select
          id={customerSelectId}
          value={customerId}
          onChange={(event) => {
            setCustomerId(event.target.value);
            setErrorMessage("");
          }}
          className="w-full rounded border border-slate-300 bg-white px-3 py-2"
        >
          <option value="">Välj kund</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name} ({customer.phone})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor={hairdresserSelectId}
          className="mb-1 block text-sm font-medium"
        >
          Frisör
        </label>
        <select
          id={hairdresserSelectId}
          value={hairdresserId}
          onChange={(event) => {
            setHairdresserId(event.target.value);
            setErrorMessage("");
          }}
          className="w-full rounded border border-slate-300 bg-white px-3 py-2"
        >
          <option value="">Välj frisör</option>
          {HAIRDRESSERS.map((hairdresser) => (
            <option key={hairdresser.id} value={hairdresser.id}>
              {hairdresser.name} ({hairdresser.role})
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={dateInputId}
            className="mb-1 block text-sm font-medium"
          >
            Datum
          </label>
          <input
            id={dateInputId}
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setErrorMessage("");
            }}
            className="w-full rounded border border-slate-300 bg-white px-3 py-2"
          />
        </div>

        <div>
          <label
            htmlFor={hourSelectId}
            className="mb-1 block text-sm font-medium"
          >
            Starttid (öppettider {OPENING_HOURS.start}–{OPENING_HOURS.end})
          </label>
          <div className="flex items-center gap-2">
            <select
              id={hourSelectId}
              aria-label="Starttid timme"
              value={startHour}
              aria-invalid={!startTimeValidation.isValid}
              onChange={(event) => {
                setStartTime(`${event.target.value}:${startMinute}`);
                setErrorMessage("");
              }}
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
              id={minuteSelectId}
              aria-label="Starttid minut"
              value={startMinute}
              aria-invalid={!startTimeValidation.isValid}
              onChange={(event) => {
                setStartTime(`${startHour}:${event.target.value}`);
                setErrorMessage("");
              }}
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
      </div>

      <TreatmentSelector
        selectedTreatmentId={selectedTreatment?.id ?? ""}
        onSelect={handleSelectTreatment}
        startTime={startTime}
      />

      {hasConflict && (
        <div
          role="alert"
          className="space-y-1 rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <p className="font-medium">Dubbelbokning blockerad</p>
          {conflictMessages.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}

      {errorMessage && !hasConflict && (
        <p
          role="alert"
          className="rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMessage}
        </p>
      )}

      {lastCreatedSummary && (
        <div
          aria-live="polite"
          className="rounded border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <p className="font-medium">Bokning skapad</p>
          <p>
            {lastCreatedSummary.customerName} hos{" "}
            {lastCreatedSummary.hairdresserName} ·{" "}
            {lastCreatedSummary.treatmentName} ({lastCreatedSummary.date}{" "}
            {lastCreatedSummary.startTime}–{lastCreatedSummary.endTime},{" "}
            {lastCreatedSummary.priceSek} kr)
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={hasConflict}
        className="cursor-pointer rounded bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        Skapa bokning
      </button>
    </form>
  );
}

export default BookingForm;
