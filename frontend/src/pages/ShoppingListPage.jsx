import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, CalendarDays, CheckCircle2, Plus, Search, ShoppingBasket } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import ShoppingItemForm from "../components/shopping/ShoppingItemForm";
import ShoppingItemList from "../components/shopping/ShoppingItemList";
import ShoppingListForm from "../components/shopping/ShoppingListForm";
import getApiErrorMessage from "../lib/apiError";
import formatAmount from "../lib/formatAmount";
import {
  createShoppingItem,
  deleteShoppingItem,
  getShoppingList,
  setShoppingItemPurchased,
  updateShoppingItem,
  updateShoppingList
} from "../services/shoppingApi";

function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC"
    })
    : "No shopping date set";
}

function ShoppingListPage() {
  const { id } = useParams();
  const [list, setList] = useState(null);
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [itemLoading, setItemLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [itemSearch, setItemSearch] = useState("");
  const [itemStatus, setItemStatus] = useState("");
  const [itemEditor, setItemEditor] = useState(null);
  const [listEditorOpen, setListEditorOpen] = useState(false);
  const [requestNumber, setRequestNumber] = useState(0);

  const loadList = useCallback(async (initial = false) => {
    if (initial) setLoading(true);
    else setItemLoading(true);
    setError("");
    try {
      const result = await getShoppingList(id);
      setList(result.list);
      setItems(result.items);
      setSummary(result.summary);
      return true;
    } catch (loadError) {
      setError(getApiErrorMessage(loadError, "Unable to load this shopping list."));
      return false;
    } finally {
      setLoading(false);
      setItemLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadList(true);
  }, [loadList, requestNumber]);

  const visibleItems = useMemo(() => {
    const searchTerm = itemSearch.trim().toLowerCase();
    return items.filter((item) => {
      if (itemStatus === "purchased" && !item.purchased) return false;
      if (itemStatus === "pending" && item.purchased) return false;
      return !searchTerm ||
        item.name.toLowerCase().includes(searchTerm) ||
        item.category.toLowerCase().includes(searchTerm);
    });
  }, [items, itemSearch, itemStatus]);

  async function saveItem(values) {
    setActionError("");
    setSuccessMessage("");
    try {
      const editing = Boolean(itemEditor?.item);
      if (editing) {
        await updateShoppingItem(itemEditor.item._id, values);
      } else {
        await createShoppingItem(id, values);
      }
      setItemEditor(null);
      setSuccessMessage(editing ? "Shopping item updated." : "Shopping item added.");
      await loadList();
    } catch (saveError) {
      throw new Error(getApiErrorMessage(saveError, "Unable to save this shopping item."));
    }
  }

  async function saveList(values) {
    setActionError("");
    setSuccessMessage("");
    try {
      const updatedList = await updateShoppingList(id, values);
      setList(updatedList);
      setListEditorOpen(false);
      setSuccessMessage("Shopping list updated.");
    } catch (saveError) {
      throw new Error(getApiErrorMessage(saveError, "Unable to update this shopping list."));
    }
  }

  async function togglePurchased(item, purchased) {
    setActionError("");
    setSuccessMessage("");
    try {
      await setShoppingItemPurchased(item._id, purchased);
      setSuccessMessage(purchased ? `${item.name} marked as purchased.` : `${item.name} marked as pending.`);
      await loadList();
    } catch (toggleError) {
      setActionError(getApiErrorMessage(toggleError, "Unable to update purchase status."));
    }
  }

  async function removeItem(item) {
    if (!window.confirm(`Remove "${item.name}" from this list?`)) {
      return;
    }
    setActionError("");
    setSuccessMessage("");
    try {
      await deleteShoppingItem(item._id);
      setSuccessMessage(`${item.name} removed.`);
      await loadList();
    } catch (deleteError) {
      setActionError(getApiErrorMessage(deleteError, "Unable to delete this item."));
    }
  }

  const progress = summary?.progress || 0;
  return (
    <div className="shopping-app">
      <header className="shopping-topbar">
        <Link className="shopping-back-link" to="/shopping"><ArrowLeft size={16} /> All shopping lists</Link>
        <span className="shopping-topbar-brand"><span className="shopping-brand-mark"><ShoppingBasket size={15} /></span> OneHub</span>
      </header>

      <main className="shopping-main shopping-detail-main">
        {loading && !list ? (
          <div className="shopping-panel shopping-loading-panel"><span className="shopping-spinner" /> Loading your list…</div>
        ) : error && !list ? (
          <div className="shopping-alert shopping-alert-error" role="alert">
            <span>{error}</span>
            <Link to="/shopping">Back to lists</Link>
          </div>
        ) : list && (
          <>
            <section className="shopping-detail-heading">
              <div>
                <Link className="shopping-back-small" to="/shopping"><ArrowLeft size={13} /> Shopping lists</Link>
                <p className="shopping-eyebrow">YOUR SHOPPING PLAN</p>
                <div className="shopping-detail-title-row">
                  <h1>{list.name}</h1>
                  <span className={`shopping-status-badge shopping-status-${list.status.toLowerCase()}`}>{list.status}</span>
                </div>
                <p className="shopping-detail-description">{list.description || "Keep track of everything for this shopping trip."}</p>
                <span className="shopping-detail-date"><CalendarDays size={14} /> {formatDate(list.shoppingDate)}</span>
              </div>
              <div className="shopping-heading-actions">
                <button className="shopping-button shopping-button-quiet" type="button" onClick={() => setListEditorOpen(true)}>Edit list</button>
                <button className="shopping-button shopping-button-primary" type="button" onClick={() => setItemEditor({ item: null })}>
                  <Plus size={16} /> Add item
                </button>
              </div>
            </section>

            {successMessage && <p className="shopping-alert shopping-alert-success" role="status">{successMessage}</p>}
            {actionError && <p className="shopping-alert shopping-alert-error" role="alert">{actionError}</p>}
            {error && <div className="shopping-alert shopping-alert-error" role="alert"><span>{error}</span><button type="button" onClick={() => setRequestNumber((current) => current + 1)}>Retry</button></div>}

            <section className="shopping-detail-overview">
              <div className="shopping-detail-stats">
                <article><span>Total items</span><strong>{summary?.totalItems || 0}</strong></article>
                <article><span>Purchased</span><strong className="shopping-stat-purchased">{summary?.purchasedItems || 0}</strong></article>
                <article><span>Pending</span><strong className="shopping-stat-pending">{summary?.pendingItems || 0}</strong></article>
                <article><span>Estimated cost</span><strong>{formatAmount(summary?.estimatedCost)}</strong></article>
                <article><span>Purchased cost</span><strong>{formatAmount(summary?.actualCost)}</strong></article>
                <article><span>Pending cost</span><strong>{formatAmount(summary?.pendingCost)}</strong></article>
              </div>
              <div className="shopping-detail-progress">
                <div className="shopping-progress-label">
                  <span><CheckCircle2 size={14} /> Shopping progress</span>
                  <strong>{progress}%</strong>
                </div>
                <div className="shopping-progress-track" role="progressbar" aria-label="Shopping progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                  <span style={{ width: `${progress}%` }} />
                </div>
                <p>{summary?.purchasedItems || 0} of {summary?.totalItems || 0} items completed</p>
              </div>
            </section>

            <section className="shopping-panel shopping-items-panel">
              <div className="shopping-section-heading">
                <div>
                  <p className="shopping-eyebrow">YOUR PRODUCTS</p>
                  <h2>Items</h2>
                  <p>{visibleItems.length} shown · {items.length} total</p>
                </div>
                <button className="shopping-button shopping-button-primary shopping-mobile-new" type="button" onClick={() => setItemEditor({ item: null })}>
                  <Plus size={15} /> Add item
                </button>
              </div>
              <div className="shopping-item-filters">
                <label className="shopping-search">
                  <Search size={16} aria-hidden="true" />
                  <input type="search" value={itemSearch} onChange={(event) => setItemSearch(event.target.value)} placeholder="Search items or categories" aria-label="Search shopping items" />
                </label>
                <select value={itemStatus} onChange={(event) => setItemStatus(event.target.value)} aria-label="Filter items by purchase status">
                  <option value="">All items</option>
                  <option value="pending">Pending</option>
                  <option value="purchased">Purchased</option>
                </select>
              </div>
              <ShoppingItemList
                items={visibleItems}
                loading={itemLoading}
                onToggle={togglePurchased}
                onEdit={(item) => setItemEditor({ item })}
                onDelete={removeItem}
              />
            </section>
          </>
        )}
        <footer className="shopping-footer">
          <Link to="/shopping"><ArrowLeft size={13} /> All shopping lists</Link>
          <span>Plan it. Shop it. Check it off.</span>
        </footer>
      </main>

      {itemEditor && (
        <ShoppingItemForm
          key={itemEditor.item?._id || "new"}
          item={itemEditor.item}
          onSubmit={saveItem}
          onCancel={() => setItemEditor(null)}
        />
      )}
      {listEditorOpen && (
        <ShoppingListForm list={list} onSubmit={saveList} onCancel={() => setListEditorOpen(false)} />
      )}
    </div>
  );
}

export default ShoppingListPage;
