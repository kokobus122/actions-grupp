export const OPENING_HOURS = {
  start: "07:00",
  end: "21:00",
  startMinutes: 7 * 60,
  endMinutes: 21 * 60,
};

export const TIME_SLOT_INTERVAL_MINUTES = 5;

export const TREATMENTS = [
  {
    id: "klippning",
    name: "Klippning",
    durationMinutes: 45,
    priceSek: 450,
  },
  {
    id: "fargning",
    name: "Färgning",
    durationMinutes: 90,
    priceSek: 1200,
  },
  {
    id: "slingor",
    name: "Slingor",
    durationMinutes: 120,
    priceSek: 1500,
  },
  {
    id: "permanent",
    name: "Permanent",
    durationMinutes: 120,
    priceSek: 1400,
  },
  {
    id: "skaggtrimning",
    name: "Skäggtrimning",
    durationMinutes: 30,
    priceSek: 250,
  },
];

export function getTreatmentById(treatmentId) {
  return TREATMENTS.find((treatment) => treatment.id === treatmentId) ?? null;
}

function parseTimeToMinutes(timeString) {
  if (typeof timeString !== "string") {
    return null;
  }

  const match = /^(\d{2}):(\d{2})$/.exec(timeString.trim());
  if (!match) {
    return null;
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) {
    return null;
  }

  return hours * 60 + minutes;
}

function formatMinutesToTime(totalMinutes) {
  const normalizedMinutes = totalMinutes % (24 * 60);
  const hours = String(Math.floor(normalizedMinutes / 60)).padStart(2, "0");
  const minutes = String(normalizedMinutes % 60).padStart(2, "0");

  return `${hours}:${minutes}`;
}

export function getHourOptions() {
  const startHour = Math.floor(OPENING_HOURS.startMinutes / 60);
  const endHour = Math.floor(OPENING_HOURS.endMinutes / 60);
  const hours = [];
  for (let hour = startHour; hour < endHour; hour += 1) {
    hours.push(String(hour).padStart(2, "0"));
  }
  return hours;
}

export function getMinuteOptions(intervalMinutes = TIME_SLOT_INTERVAL_MINUTES) {
  const minutes = [];
  for (let minute = 0; minute < 60; minute += intervalMinutes) {
    minutes.push(String(minute).padStart(2, "0"));
  }
  return minutes;
}

export function getLatestStartTime(durationMinutes) {
  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
    return "";
  }

  const latestMinutes = OPENING_HOURS.endMinutes - durationMinutes;
  if (latestMinutes < OPENING_HOURS.startMinutes) {
    return "";
  }

  return formatMinutesToTime(latestMinutes);
}

export function validateStartTime(startTime) {
  if (!startTime) {
    return {
      isValid: false,
      error: `Ange en starttid inom öppettiderna ${OPENING_HOURS.start}–${OPENING_HOURS.end}.`,
    };
  }

  const startMinutes = parseTimeToMinutes(startTime);
  if (startMinutes === null) {
    return {
      isValid: false,
      error: `Ogiltig tid. Öppettiderna är ${OPENING_HOURS.start}–${OPENING_HOURS.end}.`,
    };
  }

  if (
    startMinutes < OPENING_HOURS.startMinutes ||
    startMinutes >= OPENING_HOURS.endMinutes
  ) {
    return {
      isValid: false,
      error: `Starttiden måste vara inom öppettiderna ${OPENING_HOURS.start}–${OPENING_HOURS.end}.`,
    };
  }

  return { isValid: true, error: "" };
}

export function validateTreatmentTime(startTime, durationMinutes) {
  const startValidation = validateStartTime(startTime);
  if (!startValidation.isValid) {
    return { isValid: false, endTime: "", error: startValidation.error };
  }

  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
    return { isValid: false, endTime: "", error: "Ogiltig behandlingstid." };
  }

  const startMinutes = parseTimeToMinutes(startTime);
  const remainingMinutes = OPENING_HOURS.endMinutes - startMinutes;

  if (remainingMinutes < durationMinutes) {
    const latestStartTime = getLatestStartTime(durationMinutes);
    return {
      isValid: false,
      endTime: "",
      error: `Kräver ${durationMinutes} min, men det är bara ${remainingMinutes} min kvar till stängning (${OPENING_HOURS.end}). Senaste starttid är ${latestStartTime}.`,
    };
  }

  return {
    isValid: true,
    endTime: formatMinutesToTime(startMinutes + durationMinutes),
    error: "",
  };
}

export function calculateEndTime(startTime, durationMinutes) {
  return validateTreatmentTime(startTime, durationMinutes).endTime;
}
