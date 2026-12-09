import { Routes, Route, Link } from "react-router-dom";
import { Header, Footer } from "./components/Common";
import { Toast } from "./components/Toast";
import { Guard } from "./context/Auth";
import { Catalog } from "./pages/Catalog";
import { Details } from "./pages/Details";
import { SignIn } from "./pages/SignIn";
import { Booking, TicketPage, History } from "./pages/Booking";
import { Admin } from "./pages/Admin";
export default function App() {
  const customer = (page) => <Guard role="customer">{page}</Guard>;
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Catalog home />} />
        <Route path="/movies" element={<Catalog />} />
        <Route path="/movies/:id" element={<Details />} />
        <Route path="/login" element={<SignIn key="login" />} />
        <Route path="/register" element={<SignIn key="register" register />} />
        <Route path="/seats/:id" element={customer(<Booking />)} />
        <Route path="/summary/:id" element={customer(<Booking summary />)} />
        <Route path="/ticket/:id" element={customer(<TicketPage />)} />
        <Route path="/bookings" element={customer(<History />)} />
        <Route
          path="/admin/:section?"
          element={
            <Guard role="admin">
              <Admin />
            </Guard>
          }
        />
        <Route
          path="*"
          element={
            <main className="shell workflow">
              <h1>Page not found</h1>
              <Link to="/">Back to home</Link>
            </main>
          }
        />
      </Routes>
      <Footer />
      <Toast />
    </>
  );
}
