import { Archive, CheckCircle2, CircleDollarSign, ClipboardList, ShoppingBasket, ShoppingCart } from "lucide-react";
import formatAmount from "../../lib/formatAmount";

const cards = [
  { key: "totalLists", label: "Shopping lists", icon: ClipboardList, tone: "mint" },
  { key: "purchasedItems", label: "Items purchased", icon: CheckCircle2, tone: "green" },
  { key: "pendingItems", label: "Items to buy", icon: ShoppingBasket, tone: "amber" },
  { key: "estimatedCost", label: "Estimated spend", icon: CircleDollarSign, tone: "violet", amount: true },
  { key: "actualCost", label: "Purchased total", icon: ShoppingCart, tone: "peach", amount: true },
  { key: "archivedLists", label: "Archived lists", icon: Archive, tone: "blue" }
];

function ShoppingSummary({ dashboard, loading }) {
  return (
    <div className="shopping-summary-grid">
      {cards.map(({ key, label, icon: Icon, tone, amount }) => (
        <article className="shopping-summary-card" key={key}>
          <div className="shopping-summary-top">
            <span>{label}</span>
            <span className={`shopping-summary-icon shopping-icon-${tone}`}><Icon size={15} /></span>
          </div>
          <strong>{loading && !dashboard ? "—" : amount ? formatAmount(dashboard?.[key]) : dashboard?.[key] || 0}</strong>
        </article>
      ))}
    </div>
  );
}

export default ShoppingSummary;
