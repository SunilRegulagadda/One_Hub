import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AuthenticatedLayout from "./components/AuthenticatedLayout.jsx";
import { RedirectAuthenticated, RequireAuth } from "./components/RouteGuards.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ToolPreviewPage from "./pages/ToolPreviewPage.jsx";
import AccountPage from "./pages/AccountPage.jsx";

const ExpenseManagerPage = lazy(() => import("./pages/ExpenseManagerPage.jsx"));
const TaskManagerPage = lazy(() => import("./pages/TaskManagerPage.jsx"));
const NotesManagerPage = lazy(() => import("./pages/NotesManagerPage.jsx"));
const ShoppingManagerPage = lazy(() => import("./pages/ShoppingManagerPage.jsx"));
const ShoppingListPage = lazy(() => import("./pages/ShoppingListPage.jsx"));
const LearningDashboardPage = lazy(() => import("./pages/LearningDashboardPage.jsx"));
const LearningCoursesPage = lazy(() => import("./pages/LearningCoursesPage.jsx"));
const LearningCoursePage = lazy(() => import("./pages/LearningCoursePage.jsx"));

export default function App() {
  return (
    <Routes>
      <Route element={<RedirectAuthenticated />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route element={<AuthenticatedLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/account" element={<AccountPage />} />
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
          <Route
            path="/shopping"
            element={(
              <Suspense fallback={<div className="shopping-route-loading" role="status">Loading Shopping Manager…</div>}>
                <ShoppingManagerPage />
              </Suspense>
            )}
          />
          <Route
            path="/shopping/lists/:id"
            element={(
              <Suspense fallback={<div className="shopping-route-loading" role="status">Loading shopping list…</div>}>
                <ShoppingListPage />
              </Suspense>
            )}
          />
          <Route
            path="/learning"
            element={(
              <Suspense fallback={<div className="shopping-route-loading" role="status">Loading Learning Manager…</div>}>
                <LearningDashboardPage />
              </Suspense>
            )}
          />
          <Route
            path="/learning/courses"
            element={(
              <Suspense fallback={<div className="shopping-route-loading" role="status">Loading courses…</div>}>
                <LearningCoursesPage />
              </Suspense>
            )}
          />
          <Route
            path="/learning/courses/:id"
            element={(
              <Suspense fallback={<div className="shopping-route-loading" role="status">Loading course…</div>}>
                <LearningCoursePage />
              </Suspense>
            )}
          />
          <Route path="/tools/:toolId" element={<ToolPreviewPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
