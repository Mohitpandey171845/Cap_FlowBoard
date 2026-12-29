
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import toast from "react-hot-toast";

import {
    CalendarIcon,
    MessageCircle,
    PenIcon,
    Pencil,
    X,
    Save,
    Trash2
} from "lucide-react";

import { assets } from "../assets/assets";
import {
    updateTask,
    deleteTask
} from "../features/workspaceSlice";

const TaskDetails = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [searchParams] = useSearchParams();

    const projectId = searchParams.get("projectId");
    const taskId = searchParams.get("taskId");

    const profile = useSelector(state => state.profile.profile);

    const currentWorkspace = useSelector(
        state => state.workspace.currentWorkspace
    );

    const [newComment, setNewComment] = useState("");
    const [isEditing, setIsEditing] = useState(false);

    const [editForm, setEditForm] = useState({
        title: "",
        description: "",
        status: "TODO",
        priority: "MEDIUM",
        due_date: ""
    });

    // Find project and task directly from Redux
    const project = currentWorkspace?.projects?.find(
        p => p.id === projectId
    );

    const task = project?.tasks?.find(
        t => t.id === taskId
    );

    // Get comments from Redux
    const comments = task?.comments || [];

    // Populate edit form
    useEffect(() => {
        if (task) {
            setEditForm({
                title: task.title || "",
                description: task.description || "",
                status: task.status || "TODO",
                priority: task.priority || "MEDIUM",
                due_date: task.due_date
                    ? format(new Date(task.due_date), "yyyy-MM-dd")
                    : ""
            });
        }
    }, [task]);

    // Handle edit form changes
    const handleEditChange = e => {
        const { name, value } = e.target;

        setEditForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Save task changes
    const handleSaveTask = () => {
        if (!editForm.title.trim()) {
            toast.error("Task title is required.");
            return;
        }

        dispatch(updateTask({
            ...task,
            title: editForm.title.trim(),
            description: editForm.description,
            status: editForm.status,
            priority: editForm.priority,
            due_date: editForm.due_date || null,
            updatedAt: new Date().toISOString()
        }));

        setIsEditing(false);
        toast.success("Task updated successfully!");
    };

    // Cancel editing
    const handleCancelEdit = () => {
        setEditForm({
            title: task.title || "",
            description: task.description || "",
            status: task.status || "TODO",
            priority: task.priority || "MEDIUM",
            due_date: task.due_date
                ? format(new Date(task.due_date), "yyyy-MM-dd")
                : ""
        });

        setIsEditing(false);
    };

    // Delete task
    const handleDeleteTask = () => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${task.title}"?`
        );

        if (!confirmed) return;

        dispatch(deleteTask({
            projectId: project.id,
            taskIds: [task.id]
        }));

        toast.success("Task deleted successfully!");

        navigate("/projects");
    };

    // Add comment
    const handleAddComment = () => {
        if (!newComment.trim()) {
            toast.error("Please write a comment first.");
            return;
        }

        const newCommentData = {
            id: crypto.randomUUID(),
            user: {
                id: profile.email,
                name: profile.name,
                image: profile.image || assets.profile_img_a
            },
            content: newComment.trim(),
            createdAt: new Date().toISOString()
        };

        dispatch(updateTask({
            ...task,
            comments: [
                ...(task.comments || []),
                newCommentData
            ],
            updatedAt: new Date().toISOString()
        }));

        setNewComment("");

        toast.success("Comment added successfully!");
    };

    // Format dates safely
    const formatTaskDate = date => {
        if (!date) return "No due date";

        return format(new Date(date), "dd MMM yyyy");
    };

    if (!currentWorkspace) {
        return (
            <div className="px-4 py-6 text-gray-500">
                Workspace not found.
            </div>
        );
    }

    if (!project || !task) {
        return (
            <div className="px-4 py-6 text-red-500">
                Task not found.
            </div>
        );
    }

    return (
        <div className="flex flex-col-reverse lg:flex-row gap-6 p-4 text-gray-900 dark:text-zinc-100 max-w-6xl mx-auto">

            {/* Task Discussion */}
            <div className="w-full lg:w-2/3">
                <div className="p-5 rounded-md border border-gray-300 dark:border-zinc-800 flex flex-col lg:h-[80vh]">

                    <h2 className="text-base font-semibold flex items-center gap-2 mb-4">
                        <MessageCircle className="size-5" />
                        Task Discussion ({comments.length})
                    </h2>

                    <div className="flex-1 md:overflow-y-auto no-scrollbar">
                        {comments.length > 0 ? (
                            <div className="flex flex-col gap-4 mb-6 mr-2">
                                {comments.map(comment => (
                                    <div
                                        key={comment.id}
                                        className={`sm:max-w-4/5 border border-gray-300 dark:border-zinc-700 p-3 rounded-md dark:bg-zinc-800 ${
                                            comment.user.id === profile.email
                                                ? "ml-auto"
                                                : "mr-auto"
                                        }`}
                                    >
                                        <div className="flex items-center gap-2 mb-1 text-sm text-gray-500">

                                            <img
                                                src={comment.user.image}
                                                alt="avatar"
                                                className="size-5 rounded-full"
                                            />

                                            <span className="font-medium text-gray-900 dark:text-white">
                                                {comment.user.name}
                                            </span>

                                            <span className="text-xs text-gray-400">
                                                • {format(
                                                    new Date(comment.createdAt),
                                                    "dd MMM yyyy, HH:mm"
                                                )}
                                            </span>
                                        </div>

                                        <p className="text-sm">
                                            {comment.content}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-600 dark:text-zinc-500 mb-4 text-sm">
                                No comments yet. Be the first!
                            </p>
                        )}
                    </div>

                    {/* Comment Input */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">

                        <textarea
                            value={newComment}
                            onChange={e => setNewComment(e.target.value)}
                            placeholder="Write a comment..."
                            className="w-full dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-md p-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-blue-600"
                            rows={3}
                        />

                        <button
                            onClick={handleAddComment}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-5 py-2 rounded"
                        >
                            Post
                        </button>
                    </div>
                </div>
            </div>

            {/* Task and Project Details */}
            <div className="w-full lg:w-1/2 flex flex-col gap-6">

                {/* Task Information */}
                <div className="p-5 rounded-md bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-800">

                    <div className="flex items-center justify-between mb-3">

                        <h2 className="text-lg font-semibold">
                            Task Details
                        </h2>

                        {!isEditing && (
                            <div className="flex gap-2">

                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm"
                                >
                                    <Pencil size={15} />
                                    Edit
                                </button>

                                <button
                                    onClick={handleDeleteTask}
                                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm"
                                >
                                    <Trash2 size={15} />
                                    Delete
                                </button>

                            </div>
                        )}
                    </div>

                    {isEditing ? (
                        <div className="space-y-4">

                            {/* Title */}
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Task Title
                                </label>

                                <input
                                    name="title"
                                    value={editForm.title}
                                    onChange={handleEditChange}
                                    className="w-full border border-gray-300 dark:border-zinc-700 dark:bg-zinc-800 rounded-lg p-2 text-sm outline-none"
                                    placeholder="Enter task title"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={editForm.description}
                                    onChange={handleEditChange}
                                    rows={4}
                                    className="w-full border border-gray-300 dark:border-zinc-700 dark:bg-zinc-800 rounded-lg p-2 text-sm outline-none resize-none"
                                    placeholder="Enter task description"
                                />
                            </div>

                            {/* Status */}
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Status
                                </label>

                                <select
                                    name="status"
                                    value={editForm.status}
                                    onChange={handleEditChange}
                                    className="w-full border border-gray-300 dark:border-zinc-700 dark:bg-zinc-800 rounded-lg p-2 text-sm"
                                >
                                    <option value="TODO">To Do</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="DONE">Done</option>
                                </select>
                            </div>

                            {/* Priority */}
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Priority
                                </label>

                                <select
                                    name="priority"
                                    value={editForm.priority}
                                    onChange={handleEditChange}
                                    className="w-full border border-gray-300 dark:border-zinc-700 dark:bg-zinc-800 rounded-lg p-2 text-sm"
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                </select>
                            </div>

                            {/* Due Date */}
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Due Date
                                </label>

                                <input
                                    type="date"
                                    name="due_date"
                                    value={editForm.due_date}
                                    onChange={handleEditChange}
                                    className="w-full border border-gray-300 dark:border-zinc-700 dark:bg-zinc-800 rounded-lg p-2 text-sm"
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex flex-wrap gap-3 pt-2">

                                <button
                                    onClick={handleSaveTask}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
                                >
                                    <Save size={15} />
                                    Save Changes
                                </button>

                                <button
                                    onClick={handleCancelEdit}
                                    className="flex items-center gap-2 border border-gray-300 dark:border-zinc-700 px-4 py-2 rounded-lg text-sm"
                                >
                                    <X size={15} />
                                    Cancel
                                </button>

                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-wrap gap-2 mt-2">

                                <span className="px-2 py-1 rounded bg-zinc-200 dark:bg-zinc-700 text-xs">
                                    {task.status}
                                </span>

                                <span className="px-2 py-1 rounded bg-green-200 dark:bg-emerald-900 text-xs">
                                    {task.priority}
                                </span>

                            </div>

                            {task.description && (
                                <p className="text-sm text-gray-600 dark:text-zinc-400 leading-relaxed mt-4 mb-4">
                                    {task.description}
                                </p>
                            )}

                            <hr className="border-zinc-200 dark:border-zinc-700 my-3" />

                            <div className="flex flex-col gap-3 text-sm text-gray-700 dark:text-zinc-300">

                                <div className="flex items-center gap-2">
                                    <CalendarIcon className="size-4 text-gray-500" />
                                    Due: {formatTaskDate(task.due_date)}
                                </div>

                            </div>
                        </>
                    )}
                </div>

                {/* Project Information */}
                <div className="p-4 rounded-md bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-800">

                    <p className="text-xl font-medium mb-4">
                        Project Details
                    </p>

                    <h2 className="text-gray-900 dark:text-zinc-100 flex items-center gap-2">
                        <PenIcon className="size-4" />
                        {project.name}
                    </h2>

                    <p className="text-xs mt-3">
                        Project Start Date: {formatTaskDate(project.start_date)}
                    </p>

                    <div className="flex flex-wrap gap-4 text-sm text-gray-500 mt-3">
                        <span>Status: {project.status}</span>
                        <span>Priority: {project.priority}</span>
                        <span>Progress: {project.progress}%</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaskDetails;
