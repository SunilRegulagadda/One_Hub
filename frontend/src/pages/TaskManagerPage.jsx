import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Plus, RefreshCw, Search } from "lucide-react";
import { Link } from "react-router-dom";
import TaskDetails from "../components/tasks/TaskDetails";
import TaskForm from "../components/tasks/TaskForm";
import TaskList from "../components/tasks/TaskList";
import TaskSummary from "../components/tasks/TaskSummary";
import UpcomingTasks from "../components/tasks/UpcomingTasks";
import { taskCategories, taskPriorities, taskStatuses } from "../data/taskOptions";
import getApiErrorMessage from "../lib/apiError";
import {
  createTask,
  deleteTask,
  getTask,
  getTaskDashboard,
  getTasks,
  updateTask
} from "../services/taskApi";

const initialFilters = {
  search: "",
  status: "",
  priority: "",
  category: "",
  overdue: false,
  sortBy: "dueDate",
  sortOrder: "asc"
};
const pageSize = 10;

function TaskManagerPage() {
  const [dashboard, setDashboard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: pageSize, total: 0, pages: 0 });
  const [filters, setFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [tasksError, setTasksError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [taskEditor, setTaskEditor] = useState(null);
  const [taskDetails, setTaskDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadDashboard = useCallback(async () => {
    setDashboardLoading(true);
    setDashboardError("");
    try {
      setDashboard(await getTaskDashboard());
    } catch (error) {
      setDashboardError(getApiErrorMessage(error, "Unable to load your task summary."));
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  const loadTasks = useCallback(async (requestedPage = page) => {
    setTasksLoading(true);
    setTasksError("");
    const params = {
      page: requestedPage,
      limit: pageSize,
      sortBy: appliedFilters.sortBy,
      sortOrder: appliedFilters.sortOrder
    };
    for (const key of ["search", "status", "priority", "category"]) {
      if (appliedFilters[key]) {
        params[key] = appliedFilters[key];
      }
    }
    if (appliedFilters.overdue) {
      params.overdue = "true";
    }

    try {
      const result = await getTasks(params);
      setTasks(result.tasks);
      setPagination(result.pagination);
      return result.pagination;
    } catch (error) {
      setTasksError(getApiErrorMessage(error, "Unable to load your tasks."));
      return null;
    } finally {
      setTasksLoading(false);
    }
  }, [appliedFilters, page]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setAppliedFilters(filters);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [filters]);

  async function saveTask(values) {
    setActionError("");
    setSuccessMessage("");
    try {
      const editing = Boolean(taskEditor?.task);
      if (editing) {
        await updateTask(taskEditor.task._id, values);
      } else {
        await createTask(values);
      }
      setTaskEditor(null);
      setSuccessMessage(editing ? "Task updated." : "Task created.");
      const [, updatedPagination] = await Promise.all([
        loadDashboard(),
        loadTasks(editing ? page : 1)
      ]);
      if (!editing) {
        setPage(1);
      } else if (updatedPagination && page > updatedPagination.pages) {
        setPage(Math.max(updatedPagination.pages, 1));
      }
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Unable to save this task."));
    }
  }

  async function removeTask(task) {
    setActionError("");
    setSuccessMessage("");
    try {
      await deleteTask(task._id);
      setSuccessMessage("Task deleted.");
      const requestedPage = page;
      const [, updatedPagination] = await Promise.all([
        loadDashboard(),
        loadTasks(requestedPage)
      ]);
      if (updatedPagination && requestedPage > updatedPagination.pages) {
        setPage(Math.max(updatedPagination.pages, 1));
      }
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Unable to delete this task."));
    }
  }

  async function changeTaskStatus(task, status) {
    setActionError("");
    setSuccessMessage("");
    try {
      await updateTask(task._id, { status });
      setSuccessMessage(status === "Completed" ? "Task completed." : "Task reopened.");
      await Promise.all([loadDashboard(), loadTasks()]);
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Unable to update this task."));
    }
  }

  async function openTaskDetails(task) {
    setTaskDetails(task);
    setDetailsLoading(true);
    try {
      setTaskDetails(await getTask(task._id));
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Unable to load task details."));
    } finally {
      setDetailsLoading(false);
    }
  }

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function updateSortBy(sortBy) {
    updateFilter("sortBy", sortBy);
    updateFilter("sortOrder", sortBy === "dueDate" ? "asc" : "desc");
  }

  function showTaskEditor(task = null) {
    setTaskDetails(null);
    setTaskEditor({ task });
  }

  return (
    <div className="task-app">
      <header className="task-topbar">
        <Link className="task-back-link" to="/">
          <ArrowLeft size={16} /> Back to workspace
        </Link>
        <span className="task-topbar-brand"><span className="task-brand-mark">O</span> OneHub</span>
      </header>

      <main className="task-main">
        <section className="task-page-heading">
          <div>
            <p className="task-eyebrow">YOUR DAY, ORGANIZED</p>
            <h1>Task Manager</h1>
            <p>Keep priorities clear and make steady progress on what matters.</p>
          </div>
          <div className="task-heading-actions">
            <button
              className="task-button task-button-quiet"
              type="button"
              onClick={() => Promise.all([loadDashboard(), loadTasks()])}
              disabled={dashboardLoading || tasksLoading}
            >
              <RefreshCw size={15} /> Refresh
            </button>
            <button
              className="task-button task-button-primary"
              type="button"
              onClick={() => showTaskEditor()}
            >
              <Plus size={16} /> Add task
            </button>
          </div>
        </section>

        {successMessage && <p className="task-alert task-alert-success" role="status">{successMessage}</p>}
        {actionError && <p className="task-alert task-alert-error" role="alert">{actionError}</p>}

        {dashboardError && (
          <div className="task-alert task-alert-error" role="alert">
            <span>{dashboardError}</span>
            <button type="button" onClick={loadDashboard}>Retry</button>
          </div>
        )}
        {dashboardLoading && !dashboard ? (
          <div className="task-panel task-loading-panel">
            <span className="task-spinner" /> Loading your task overview…
          </div>
        ) : dashboard && (
          <>
            <TaskSummary dashboard={dashboard} />
            <UpcomingTasks tasks={dashboard.upcomingTasks} />
          </>
        )}

        {tasksError && (
          <div className="task-alert task-alert-error" role="alert">
            <span>{tasksError}</span>
            <button type="button" onClick={() => loadTasks()}>Retry</button>
          </div>
        )}

        <section className="task-panel task-list-panel" id="tasks">
          <div className="task-section-heading">
            <div>
              <p className="task-eyebrow">YOUR WORK</p>
              <h2>Tasks</h2>
              <p className="task-section-description">
                {pagination.total} {pagination.total === 1 ? "task" : "tasks"} in your workspace
              </p>
            </div>
            <button className="task-button task-button-primary task-mobile-add" type="button" onClick={() => showTaskEditor()}>
              <Plus size={16} /> Add task
            </button>
          </div>

          <div className="task-filters">
            <label className="task-search">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                value={filters.search}
                onChange={(event) => updateFilter("search", event.target.value)}
                placeholder="Search task titles"
                aria-label="Search task titles"
              />
            </label>
            <select value={filters.status} onChange={(event) => updateFilter("status", event.target.value)} aria-label="Filter by status">
              <option value="">All statuses</option>
              {taskStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
            </select>
            <select value={filters.priority} onChange={(event) => updateFilter("priority", event.target.value)} aria-label="Filter by priority">
              <option value="">All priorities</option>
              {taskPriorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
            </select>
            <select value={filters.category} onChange={(event) => updateFilter("category", event.target.value)} aria-label="Filter by category">
              <option value="">All categories</option>
              {taskCategories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            <select value={filters.sortBy} onChange={(event) => updateSortBy(event.target.value)} aria-label="Sort tasks">
              <option value="dueDate">Sort by due date</option>
              <option value="priority">Sort by priority</option>
              <option value="createdAt">Sort by created date</option>
            </select>
            <label className="task-overdue-filter">
              <input
                type="checkbox"
                checked={filters.overdue}
                onChange={(event) => updateFilter("overdue", event.target.checked)}
              />
              <span>Overdue only</span>
            </label>
          </div>

          {tasksLoading ? (
            <div className="task-loading-panel task-list-loading">
              <span className="task-spinner" /> Loading tasks…
            </div>
          ) : tasksError ? null : tasks.length === 0 ? (
            <div className="task-empty-state">
              <strong>{pagination.total === 0 ? "No tasks yet" : "No tasks match these filters"}</strong>
              <p>{pagination.total === 0 ? "Add a task to get your personal plan started." : "Try changing the search or filters."}</p>
              {pagination.total === 0 && (
                <button className="task-button task-button-primary" type="button" onClick={() => showTaskEditor()}>
                  <Plus size={15} /> Create your first task
                </button>
              )}
            </div>
          ) : (
            <TaskList
              tasks={tasks}
              onDetails={openTaskDetails}
              onEdit={showTaskEditor}
              onDelete={removeTask}
              onStatusChange={changeTaskStatus}
            />
          )}

          {pagination.pages > 1 && (
            <div className="task-pagination">
              <span>Page {pagination.page} of {pagination.pages}</span>
              <div>
                <button className="task-button task-button-quiet" type="button" disabled={page <= 1 || tasksLoading} onClick={() => setPage(page - 1)}>
                  Previous
                </button>
                <button className="task-button task-button-quiet" type="button" disabled={page >= pagination.pages || tasksLoading} onClick={() => setPage(page + 1)}>
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {taskEditor && (
        <TaskForm
          key={taskEditor.task?._id || "new"}
          task={taskEditor.task}
          onSubmit={saveTask}
          onCancel={() => setTaskEditor(null)}
        />
      )}
      {taskDetails && (
        <TaskDetails
          task={taskDetails}
          loading={detailsLoading}
          onClose={() => setTaskDetails(null)}
          onEdit={() => showTaskEditor(taskDetails)}
        />
      )}
    </div>
  );
}

export default TaskManagerPage;
