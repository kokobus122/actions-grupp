let customerList = [
  {
    id: "TEST-001",
    name: "Anna Andersson",
    phone: "070-000 00 01",
    email: "anna1@example.test",
  },
  {
    id: "TEST-002",
    name: "Anna Andersson",
    phone: "070-000 00 02",
    email: "anna2@example.test",
  },
  {
    id: "TEST-003",
    name: "Kim Nilsson",
    phone: "070-000 00 03",
    email: "kim@example.test",
  },
];
const listeners = new Set();

export function getCustomerList() {
  return customerList;
}

export function subscribeToCustomerList(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function addCustomer(customer) {
  customerList = [...customerList, customer];
  listeners.forEach((listener) => listener());
}
