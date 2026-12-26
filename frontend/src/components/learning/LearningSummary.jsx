import {
  BookOpen,
  CheckCircle2,
  CircleDashed,
  GraduationCap,
  ListChecks,
  TrendingUp
} from "lucide-react";

const cards = [
  { key: "totalCourses", label: "Total courses", icon: GraduationCap, tone: "mint" },
  { key: "notStartedCourses", label: "Not started", icon: CircleDashed, tone: "amber" },
  { key: "inProgressCourses", label: "In progress", icon: TrendingUp, tone: "violet" },
  { key: "completedCourses", label: "Completed courses", icon: CheckCircle2, tone: "green" },
  { key: "totalTopics", label: "Total topics", icon: ListChecks, tone: "blue" },
  { key: "completedTopics", label: "Topics completed", icon: CheckCircle2, tone: "green" },
  { key: "pendingTopics", label: "Topics pending", icon: BookOpen, tone: "peach" },
  { key: "overallLearningProgress", label: "Overall progress", icon: TrendingUp, tone: "mint", percent: true }
];

function LearningSummary({ dashboard }) {
  return (
    <div className="learning-summary-grid">
      {cards.map(({ key, label, icon: Icon, tone, percent }) => (
        <article className="shopping-summary-card" key={key}>
          <div className="shopping-summary-top">
            <span>{label}</span>
            <span className={`shopping-summary-icon shopping-icon-${tone}`}><Icon size={15} /></span>
          </div>
          <strong>{percent ? `${dashboard[key]}%` : dashboard[key]}</strong>
        </article>
      ))}
    </div>
  );
}

export default LearningSummary;
