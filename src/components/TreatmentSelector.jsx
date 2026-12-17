import { useId, useMemo, useState } from "react";
import {
  OPENING_HOURS,
  TREATMENTS,
  getLatestStartTime,
  getTreatmentById,
  validateStartTime,
  validateTreatmentTime,
} from "../data/treatments.js";

const SHORTEST_TREATMENT_MINUTES = Math.min(
  ...TREATMENTS.map(({ durationMinutes }) => durationMinutes),
);

function TreatmentSelector({ selectedTreatmentId, onSelect, startTime }) {
  const [internalSelectedId, setInternalSelectedId] = useState("");
  const legendId = useId();
  const statusId = useId();

  const isControlled = selectedTreatmentId !== undefined;
  const activeTreatmentId = isControlled
    ? selectedTreatmentId
    : internalSelectedId;
  const hasStartTimeProp = startTime !== undefined;

  const startTimeValidation = useMemo(
    () =>
      hasStartTimeProp
        ? validateStartTime(startTime)
        : { isValid: true, error: "" },
    [hasStartTimeProp, startTime],
  );

  const treatmentOptions = useMemo(
    () =>
      TREATMENTS.map((treatment) => {
        const validation = hasStartTimeProp
          ? validateTreatmentTime(startTime, treatment.durationMinutes)
          : { isValid: true, endTime: "", error: "" };

        return {
          treatment,
          validation,
          isDisabled: !validation.isValid,
          latestStartTime: getLatestStartTime(treatment.durationMinutes),
        };
      }),
    [hasStartTimeProp, startTime],
  );

  const selectedTreatment = useMemo(
    () => getTreatmentById(activeTreatmentId),
    [activeTreatmentId],
  );

  const selectedValidation = useMemo(
    () =>
      selectedTreatment && hasStartTimeProp
        ? validateTreatmentTime(startTime, selectedTreatment.durationMinutes)
        : { isValid: true, endTime: "", error: "" },
    [selectedTreatment, hasStartTimeProp, startTime],
  );

  const hasAnyAvailableTreatment = treatmentOptions.some(
    ({ isDisabled }) => !isDisabled,
  );

  const handleSelect = (treatment, isDisabled) => {
    if (isDisabled) {
      return;
    }

    if (!isControlled) {
      setInternalSelectedId(treatment.id);
    }

    onSelect?.(treatment);
  };

  return (
    <fieldset
      className="space-y-3"
      aria-labelledby={legendId}
      aria-describedby={selectedTreatment ? statusId : undefined}
    >
      <legend id={legendId} className="text-sm font-medium text-slate-900">
        Välj behandling
      </legend>

      <div className="grid gap-3 sm:grid-cols-2">
        {treatmentOptions.map(({ treatment, isDisabled, latestStartTime }) => {
          const isSelected = treatment.id === activeTreatmentId;
          const spillsPastClosing =
            hasStartTimeProp && startTimeValidation.isValid && isDisabled;

          return (
            <button
              key={treatment.id}
              type="button"
              disabled={isDisabled}
              aria-pressed={isSelected}
              onClick={() => handleSelect(treatment, isDisabled)}
              className={`flex cursor-pointer items-center justify-between rounded border px-4 py-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 ${
                isSelected && !isDisabled
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-300 bg-white text-slate-900 hover:border-slate-500"
              }`}
            >
              <span>
                <span className="block font-medium">{treatment.name}</span>
                {spillsPastClosing && (
                  <span className="block text-xs text-red-700">
                    Kräver {treatment.durationMinutes} min (senast{" "}
                    {latestStartTime})
                  </span>
                )}
              </span>
              <span
                className={`text-sm ${
                  isDisabled
                    ? "text-slate-400"
                    : isSelected
                      ? "text-slate-200"
                      : "text-slate-600"
                }`}
              >
                {treatment.durationMinutes} min · {treatment.priceSek} kr
              </span>
            </button>
          );
        })}
      </div>

      {hasStartTimeProp &&
        startTimeValidation.isValid &&
        !hasAnyAvailableTreatment && (
          <div
            role="alert"
            className="rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            Inga behandlingar kan bokas kl. {startTime} — det krävs minst{" "}
            {SHORTEST_TREATMENT_MINUTES} min kvar till stängning (
            {OPENING_HOURS.end}).
          </div>
        )}

      {selectedTreatment && !selectedValidation.isValid && (
        <div
          id={statusId}
          role="alert"
          className="rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <p className="font-medium">
            {selectedTreatment.name} kan inte bokas kl. {startTime}
          </p>
          <p>{selectedValidation.error}</p>
        </div>
      )}

      {selectedTreatment && selectedValidation.isValid && (
        <div
          id={statusId}
          aria-live="polite"
          className="rounded border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
        >
          <p className="font-medium text-slate-900">{selectedTreatment.name}</p>
          <p>
            Fast tid: {selectedTreatment.durationMinutes} min
            {selectedValidation.endTime
              ? ` (${startTime}–${selectedValidation.endTime})`
              : ""}{" "}
            · Pris: {selectedTreatment.priceSek} kr
          </p>
        </div>
      )}
    </fieldset>
  );
}

export default TreatmentSelector;
