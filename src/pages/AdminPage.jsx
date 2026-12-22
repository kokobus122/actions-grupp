import { useState } from "react";
import DashboardPage from "./DashboardPage.jsx";

function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");

    if (password !== "123") {
      setErrorMessage("Fel lösenord.");
      return;
    }

    setErrorMessage("");
    setIsAuthenticated(true);
  }

  if (isAuthenticated) {
    return <DashboardPage />;
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 text-slate-900">
      <h1 className="mb-6 text-3xl font-semibold">Admin</h1>
      <p className="mb-4 text-sm text-slate-600">
        Lösenordet är 123 för att komma åt adminpanelen. (Detta är för demons skull.)
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="admin-password" className="mb-1 block text-sm font-medium">
            Lösenord
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </div>
        {errorMessage && (
          <p role="alert" className="text-sm text-red-700">
            {errorMessage}
          </p>
        )}
        <button
          type="submit"
          className="rounded bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700"
        >
          Öppna admin
        </button>
      </form>
    </main>
  );
}

export default AdminPage;
