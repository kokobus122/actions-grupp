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

function getBookingRangeMinutes(booking) {
  const startMinutes = parseTimeToMinutes(booking?.startTime);
  if (startMinutes === null) {
    return null;
  }

  if (Number.isFinite(booking.durationMinutes) && booking.durationMinutes > 0) {
    return {
      startMinutes,
      endMinutes: startMinutes + booking.durationMinutes,
    };
  }

  const endMinutes = parseTimeToMinutes(booking.endTime);
  if (endMinutes === null || endMinutes <= startMinutes) {
    return null;
  }

  return { startMinutes, endMinutes };
}

function rangesOverlap(rangeA, rangeB) {
  return (
    rangeA.startMinutes < rangeB.endMinutes &&
    rangeA.endMinutes > rangeB.startMinutes
  );
}

export function findConflictingBooking(bookings, candidate) {
  if (
    !Array.isArray(bookings) ||
    !candidate?.hairdresserId ||
    !candidate?.date
  ) {
    return null;
  }

  const candidateRange = getBookingRangeMinutes(candidate);
  if (!candidateRange) {
    return null;
  }

  return (
    bookings.find((existing) => {
      if (
        existing.hairdresserId !== candidate.hairdresserId ||
        existing.date !== candidate.date
      ) {
        return false;
      }

      const existingRange = getBookingRangeMinutes(existing);
      if (!existingRange) {
        return false;
      }

      return rangesOverlap(candidateRange, existingRange);
    }) ?? null
  );
}

export function findCustomerConflictingBooking(bookings, candidate) {
  if (
    !Array.isArray(bookings) ||
    !candidate?.customerId ||
    !candidate?.date
  ) {
    return null;
  }

  const candidateRange = getBookingRangeMinutes(candidate);
  if (!candidateRange) {
    return null;
  }

  return (
    bookings.find((existing) => {
      if (
        existing.customerId !== candidate.customerId ||
        existing.date !== candidate.date
      ) {
        return false;
      }

      const existingRange = getBookingRangeMinutes(existing);
      if (!existingRange) {
        return false;
      }

      return rangesOverlap(candidateRange, existingRange);
    }) ?? null
  );
}

export function isHairdresserAvailable(bookings, candidate) {
  return findConflictingBooking(bookings, candidate) === null;
}

export function isCustomerAvailable(bookings, candidate) {
  return findCustomerConflictingBooking(bookings, candidate) === null;
}
