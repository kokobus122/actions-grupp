export const HAIRDRESSERS = [
  {
    id: "britt-marie",
    name: "Britt-Marie",
    role: "Ägare",
  },
  {
    id: "ronny",
    name: "Ronny",
    role: "Frisör",
  },
  {
    id: "kim",
    name: "Kim",
    role: "Frisör",
  },
  {
    id: "laila",
    name: "Laila",
    role: "Frisör",
  },
];

export function getHairdresserById(hairdresserId) {
  return (
    HAIRDRESSERS.find((hairdresser) => hairdresser.id === hairdresserId) ?? null
  );
}
