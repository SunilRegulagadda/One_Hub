import { Navigate, useParams } from "react-router-dom";

function ToolPreviewPage() {
  const { toolId } = useParams();
  const destinations = {
    expenses: "/expenses",
    tasks: "/tasks",
    notes: "/notes",
    shopping: "/shopping",
    learning: "/learning"
  };
  return <Navigate to={destinations[toolId] || "/"} replace />;
}

export default ToolPreviewPage;
