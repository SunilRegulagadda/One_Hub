import {
  CircleDollarSign,
  GraduationCap,
  ListTodo,
  NotebookPen,
  ShoppingBasket
} from "lucide-react";

const tools = [
  {
    id: "expenses",
    name: "Expense Manager",
    description: "Track income and spending, plan budgets, and understand where your money goes.",
    icon: CircleDollarSign,
    tone: "mint"
  },
  {
    id: "tasks",
    name: "Task Manager",
    description: "Organize priorities and deadlines so your next steps stay clear.",
    icon: ListTodo,
    tone: "violet"
  },
  {
    id: "notes",
    name: "Notes Manager",
    description: "Keep ideas, plans, and useful details together in one easy-to-find place.",
    icon: NotebookPen,
    tone: "peach"
  },
  {
    id: "shopping",
    name: "Shopping Manager",
    description: "Plan shopping lists and keep quantities and prices at hand.",
    icon: ShoppingBasket,
    tone: "amber"
  },
  {
    id: "learning",
    name: "Learning Manager",
    description: "Organize courses, track topic progress, and keep your learning goals on course.",
    icon: GraduationCap,
    tone: "blue"
  }
];

export default tools;
