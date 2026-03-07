import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import Landing from "./pages/Landing";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { AccessDenied } from "./pages/AccessDenied";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import "./index.css";

// Lazy load dashboard routes
import { lazy, Suspense } from "react";

const Dashboard = lazy(() =>
  import("./pages/Dashboard").then((m) => ({ default: m.Dashboard }))
);
const Patients = lazy(() =>
  import("./pages/Patients").then((m) => ({ default: m.Patients }))
);
const Appointments = lazy(() =>
  import("./pages/Appointments").then((m) => ({ default: m.Appointments }))
);
const Treatments = lazy(() =>
  import("./pages/Treatments").then((m) => ({ default: m.Treatments }))
);
const Prescriptions = lazy(() =>
  import("./pages/Prescriptions").then((m) => ({ default: m.Prescriptions }))
);
const Medicines = lazy(() =>
  import("./pages/Medicines").then((m) => ({ default: m.Medicines }))
);
const Invoices = lazy(() =>
  import("./pages/Invoices").then((m) => ({ default: m.Invoices }))
);
const Staff = lazy(() =>
  import("./pages/Staff").then((m) => ({ default: m.Staff }))
);
const Departments = lazy(() =>
  import("./pages/Departments").then((m) => ({ default: m.Departments }))
);
const Reports = lazy(() =>
  import("./pages/Reports").then((m) => ({ default: m.Reports }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

// Loading component for Suspense fallback
const PageLoader = () => (
  <div className="min-h-screen bg-cream-50 flex items-center justify-center">
    <div className="text-center">
      <div className="w-8 h-8 border-4 border-sage-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <p className="text-sage-600">Loading...</p>
    </div>
  </div>
);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/access-denied" element={<AccessDenied />} />

          {/* Protected routes with role-based access */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/dashboard"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Dashboard />
                </Suspense>
              }
            />
            <Route
              path="/patients"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Patients />
                </Suspense>
              }
            />
            <Route
              path="/appointments"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Appointments />
                </Suspense>
              }
            />
            <Route
              path="/treatments"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Treatments />
                </Suspense>
              }
            />
            <Route
              path="/prescriptions"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Prescriptions />
                </Suspense>
              }
            />
            <Route
              path="/medicines"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Medicines />
                </Suspense>
              }
            />
            <Route
              path="/invoices"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Invoices />
                </Suspense>
              }
            />
            <Route
              path="/staff"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Staff />
                </Suspense>
              }
            />
            <Route
              path="/departments"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Departments />
                </Suspense>
              }
            />
            <Route
              path="/reports"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Reports />
                </Suspense>
              }
            />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}

export default App;
