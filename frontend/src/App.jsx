import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { RedirectAuthenticated, RequireAuth } from "./components/RouteGuards.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ToolPreviewPage from "./pages/ToolPreviewPage.jsx";

const ExpenseManagerPage = lazy(() => import("./pages/ExpenseManagerPage.jsx"));
const TaskManagerPage = lazy(() => import("./pages/TaskManagerPage.jsx"));
const NotesManagerPage = lazy(() => import("./pages/NotesManagerPage.jsx"));

export default function App() {
  return (
    <Routes>
      <Route element={<RedirectAuthenticated />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/expenses"
          element={(
            <Suspense fallback={<div className="expense-route-loading" role="status">Loading Expense Manager…</div>}>
              <ExpenseManagerPage />
            </Suspense>
          )}
        />
        <Route
          path="/tasks"
          element={(
            <Suspense fallback={<div className="task-route-loading" role="status">Loading Task Manager…</div>}>
              <TaskManagerPage />
            </Suspense>
          )}
        />
        <Route
          path="/notes"
          element={(
            <Suspense fallback={<div className="notes-route-loading" role="status">Loading Notes Manager…</div>}>
              <NotesManagerPage />
            </Suspense>
          )}
        />
        <Route path="/tools/:toolId" element={<ToolPreviewPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
