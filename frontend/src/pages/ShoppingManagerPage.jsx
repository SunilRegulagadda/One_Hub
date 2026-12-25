import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Plus, RefreshCw, Search, ShoppingBasket } from "lucide-react";
import { Link } from "react-router-dom";
import ShoppingListCard from "../components/shopping/ShoppingListCard";
import ShoppingListForm from "../components/shopping/ShoppingListForm";
import ShoppingSummary from "../components/shopping/ShoppingSummary";
import getApiErrorMessage from "../lib/apiError";
import {
  createShoppingList,
  deleteShoppingList,
  getShoppingDashboard,
  getShoppingLists,
  updateShoppingList
} from "../services/shoppingApi";

function ShoppingManagerPage() {
  const [dashboard, setDashboard] = useState(null);
  const [lists, setLists] = useState([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [listsLoading, setListsLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [listsError, setListsError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [listEditor, setListEditor] = useState(null);

  const loadDashboard = useCallback(async () => {
    setDashboardLoading(true);
    setDashboardError("");
    try {
      setDashboard(await getShoppingDashboard());
    } catch (error) {
      setDashboardError(getApiErrorMessage(error, "Unable to load shopping statistics."));
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  const loadLists = useCallback(async () => {
    setListsLoading(true);
    setListsError("");
    try {
      const params = {};
      if (appliedSearch.trim()) params.search = appliedSearch.trim();
      if (status) params.status = status;
      setLists(await getShoppingLists(params));
    } catch (error) {
      setListsError(getApiErrorMessage(error, "Unable to load your shopping lists."));
    } finally {
      setListsLoading(false);
    }
  }, [appliedSearch, status]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    void loadLists();
  }, [loadLists]);

  useEffect(() => {
    const timeout = window.setTimeout(() => setAppliedSearch(search), 250);
    return () => window.clearTimeout(timeout);
  }, [search]);

  async function saveList(values) {
    setActionError("");
    setSuccessMessage("");
    try {
      const editing = Boolean(listEditor?.list);
      if (editing) {
        await updateShoppingList(listEditor.list._id, values);
      } else {
        await createShoppingList(values);
      }
      setListEditor(null);
      setSuccessMessage(editing ? "Shopping list updated." : "Shopping list created.");
      await Promise.all([loadDashboard(), loadLists()]);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Unable to save the shopping list."));
    }
  }

  async function removeList(list) {
    if (!window.confirm(`Delete "${list.name}" and all its items? This cannot be undone.`)) {
      return;
    }
    setActionError("");
    setSuccessMessage("");
    try {
      await deleteShoppingList(list._id);
      setSuccessMessage("Shopping list and its items deleted.");
      await Promise.all([loadDashboard(), loadLists()]);
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Unable to delete the shopping list."));
    }
  }

  return (
    <div className="shopping-app">
      <header className="shopping-topbar">
        <Link className="shopping-back-link" to="/"><ArrowLeft size={16} /> Back to workspace</Link>
        <span className="shopping-topbar-brand"><span className="shopping-brand-mark"><ShoppingBasket size={15} /></span> OneHub</span>
      </header>

      <main className="shopping-main">
        <section className="shopping-page-heading">
          <div>
            <p className="shopping-eyebrow">PLAN WHAT YOU NEED</p>
            <h1>Shopping Manager</h1>
            <p>Organize your lists, keep an eye on costs, and check off items as you shop.</p>
          </div>
          <div className="shopping-heading-actions">
            <button
              className="shopping-button shopping-button-quiet"
              type="button"
              onClick={() => Promise.all([loadDashboard(), loadLists()])}
              disabled={dashboardLoading || listsLoading}
            >
              <RefreshCw size={15} /> Refresh
            </button>
            <button className="shopping-button shopping-button-primary" type="button" onClick={() => setListEditor({ list: null })}>
              <Plus size={16} /> New list
            </button>
          </div>
        </section>

        {successMessage && <p className="shopping-alert shopping-alert-success" role="status">{successMessage}</p>}
        {actionError && <p className="shopping-alert shopping-alert-error" role="alert">{actionError}</p>}

        {dashboardError && (
          <div className="shopping-alert shopping-alert-error" role="alert">
            <span>{dashboardError}</span>
            <button type="button" onClick={loadDashboard}>Retry</button>
          </div>
        )}
        {dashboardLoading && !dashboard ? (
          <div className="shopping-panel shopping-loading-panel"><span className="shopping-spinner" /> Loading your shopping overview…</div>
        ) : dashboard && (
          <ShoppingSummary dashboard={dashboard} loading={dashboardLoading} />
        )}

        <section className="shopping-panel shopping-lists-panel">
          <div className="shopping-section-heading">
            <div>
              <p className="shopping-eyebrow">YOUR PLANS</p>
              <h2>Shopping lists</h2>
              <p>{lists.length} {lists.length === 1 ? "list shown" : "lists shown"}</p>
            </div>
            <button className="shopping-button shopping-button-primary shopping-mobile-new" type="button" onClick={() => setListEditor({ list: null })}>
              <Plus size={15} /> New list
            </button>
          </div>

          <div className="shopping-list-filters">
            <label className="shopping-search">
              <Search size={16} aria-hidden="true" />
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search lists by name" aria-label="Search shopping lists" />
            </label>
            <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter shopping lists by status">
              <option value="">All statuses</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Archived">Archived</option>
            </select>
          </div>

          {listsError && (
            <div className="shopping-alert shopping-alert-error" role="alert">
              <span>{listsError}</span>
              <button type="button" onClick={loadLists}>Retry</button>
            </div>
          )}
          {listsLoading ? (
            <div className="shopping-loading-panel"><span className="shopping-spinner" /> Loading shopping lists…</div>
          ) : listsError ? null : lists.length ? (
            <div className="shopping-list-grid">
              {lists.map((list) => (
                <ShoppingListCard key={list._id} list={list} onEdit={(selected) => setListEditor({ list: selected })} onDelete={removeList} />
              ))}
            </div>
          ) : (
            <div className="shopping-empty-state">
              <ShoppingBasket size={25} />
              <strong>{appliedSearch || status ? "No lists match these filters" : "No shopping lists yet"}</strong>
              <p>{appliedSearch || status ? "Try another search or status." : "Create your first list to start planning a shopping trip."}</p>
              {!appliedSearch && !status && (
                <button className="shopping-button shopping-button-primary" type="button" onClick={() => setListEditor({ list: null })}>
                  <Plus size={15} /> Create your first list
                </button>
              )}
            </div>
          )}
        </section>

        <footer className="shopping-footer">
          <Link to="/"><ArrowLeft size={13} /> OneHub workspace</Link>
          <span>Shopping plans, all in one place.</span>
        </footer>
      </main>

      {listEditor && (
        <ShoppingListForm
          key={listEditor.list?._id || "new"}
          list={listEditor.list}
          onSubmit={saveList}
          onCancel={() => setListEditor(null)}
        />
      )}
    </div>
  );
}

export default ShoppingManagerPage;
