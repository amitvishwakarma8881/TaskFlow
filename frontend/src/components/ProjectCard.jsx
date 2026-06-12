import { useState } from "react";
import { Calendar, MessageSquare, Edit2, Trash2, Send, AlertTriangle } from "lucide-react";
import {
  statusStyles,
  statusLabels,
  priorityStyles,
  formatDate,
  isOverdue,
} from "../utils/badges";

const ProjectCard = ({
  project,
  isAdmin,
  onStatusChange,
  onEdit,
  onDelete,
  onAddComment,
}) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const overdue = isOverdue(project.deadline, project.status);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    await onAddComment(project._id, commentText.trim());
    setCommentText("");
    setSubmitting(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col gap-3 hover:shadow-md transition">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-800 text-lg leading-snug">{project.title}</h3>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${priorityStyles[project.priority]}`}>
          {project.priority?.toUpperCase()}
        </span>
      </div>

      {project.description && (
        <p className="text-sm text-gray-500 line-clamp-3">{project.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
        <Calendar size={15} />
        <span className={overdue ? "text-red-600 font-medium" : ""}>
          {formatDate(project.deadline)}
        </span>
        {overdue && (
          <span className="flex items-center gap-1 text-red-600 text-xs font-semibold">
            <AlertTriangle size={13} /> Overdue
          </span>
        )}
      </div>

      {isAdmin && project.assignedTo && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-semibold"
            style={{ backgroundColor: project.assignedTo.avatarColor || "#6366f1" }}
          >
            {project.assignedTo.name?.charAt(0).toUpperCase()}
          </div>
          {project.assignedTo.name}
        </div>
      )}

      <div className="flex items-center justify-between mt-1">
        {isAdmin ? (
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusStyles[project.status]}`}>
            {statusLabels[project.status]}
          </span>
        ) : (
          <select
            value={project.status}
            onChange={(e) => onStatusChange(project._id, e.target.value)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border-0 outline-none cursor-pointer ${statusStyles[project.status]}`}
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        )}

        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowComments((s) => !s)}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 relative"
            title="Comments"
          >
            <MessageSquare size={17} />
            {project.comments?.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                {project.comments.length}
              </span>
            )}
          </button>
          {isAdmin && (
            <>
              <button
                onClick={() => onEdit(project)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
                title="Edit"
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={() => onDelete(project._id)}
                className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
            </>
          )}
        </div>
      </div>

      {showComments && (
        <div className="border-t border-gray-100 pt-3 mt-1 space-y-2">
          <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
            {project.comments?.length ? (
              project.comments.map((c, i) => (
                <div key={c._id || i} className="bg-gray-50 rounded-lg px-3 py-2 text-sm">
                  <p className="font-semibold text-gray-700 text-xs mb-0.5">{c.authorName}</p>
                  <p className="text-gray-600">{c.text}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400 text-center py-2">No comments yet</p>
            )}
          </div>
          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-primary-600 hover:bg-primary-700 text-white p-2 rounded-lg disabled:opacity-50"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ProjectCard;
