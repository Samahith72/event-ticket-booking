/**
 * Application shell. Routing, auth and pages are added in later features.
 */
function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
      <div className="space-y-3 px-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Event Ticket Booking</h1>
        <p className="text-slate-400">Find upcoming events and book your seats.</p>
      </div>
    </main>
  );
}

export default App;