
import { format, isValid, parseISO } from "date-fns";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deleteTask, updateTask } from "../features/workspaceSlice";
import {
    Bug,
    CalendarIcon,
    GitCommit,
    MessageSquare,
    Square,
    Trash,
    XIcon,
    Zap,
} from "lucide-react";

const typeIcons = {
    BUG: { icon: Bug, color: "text-red-600 dark:text-red-400" },
    FEATURE: { icon: Zap, color: "text-blue-600 dark:text-blue-400" },
    TASK: { icon: Square, color: "text-green-600 dark:text-green-400" },
    IMPROVEMENT: { icon: GitCommit, color: "text-purple-600 dark:text-purple-400" },
    OTHER: { icon: MessageSquare, color: "text-amber-600 dark:text-amber-400" },
};

const priorityStyles = {
    LOW: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400",
    MEDIUM: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
    HIGH: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400",
};

const statusLabels = {
    TODO: "To Do",
    IN_PROGRESS: "In Progress",
    DONE: "Done",
};

const formatDueDate = (date) => {
    if (!date) return "No due date";

    const parsedDate = typeof date === "string" ? parseISO(date) : new Date(date);

    return isValid(parsedDate)
        ? format(parsedDate, "dd MMM yyyy")
        : "No due date";
};

const ProjectTasks = ({ tasks = [] }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const currentWorkspace = useSelector(
        (state) => state.workspace.currentWorkspace
    );

    const [selectedTasks, setSelectedTasks] = useState([]);

    const [filters, setFilters] = useState({
        status: "",
        type: "",
        priority: "",
        assignee: "",
    });

    // Find task assignees using their assigneeId.
    const members = currentWorkspace?.members || [];

    const getAssignee = (task) => {
        return members.find(
            (member) => member.user?.id === task.assigneeId
        )?.user || null;
    };

    // Find the project containing a task.
    const getProjectId = (task) => {
        return currentWorkspace?.projects?.find((project) =>
            project.tasks?.some((projectTask) => projectTask.id === task.id)
        )?.id || task.projectId;
    };

    const assigneeList = useMemo(() => {
        const uniqueAssignees = new Map();

        tasks.forEach((task) => {
            const member = members.find(
                (item) => item.user?.id === task.assigneeId
            )?.user;

            if (member) {
                uniqueAssignees.set(member.id, member.name);
            }
        });

        return Array.from(uniqueAssignees, ([id, name]) => ({
            id,
            name,
        }));
    }, [tasks, members]);

    // Apply all selected filters.
    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const taskType = task.type || "TASK";

            return (
                (!filters.status || task.status === filters.status) &&
                (!filters.type || taskType === filters.type) &&
                (!filters.priority || task.priority === filters.priority) &&
                (!filters.assignee || task.assigneeId === filters.assignee)
            );
        });
    }, [tasks, filters]);

    const handleFilterChange = (event) => {
        const { name, value } = event.target;

        setFilters((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSelectTask = (taskId) => {
        setSelectedTasks((previous) =>
            previous.includes(taskId)
                ? previous.filter((id) => id !== taskId)
                : [...previous, taskId]
        );
    };

    const handleSelectAll = () => {
        const visibleIds = filteredTasks.map((task) => task.id);
        const allSelected = visibleIds.every((id) =>
            selectedTasks.includes(id)
        );

        setSelectedTasks((previous) =>
            allSelected
                ? previous.filter((id) => !visibleIds.includes(id))
                : [...new Set([...previous, ...visibleIds])]
        );
    };

    const handleStatusChange = (task, newStatus) => {
        if (task.status === newStatus) return;

        try {
            dispatch(
                updateTask({
                    ...task,
                    status: newStatus,
                    updatedAt: new Date().toISOString(),
                })
            );

            toast.success("Task status updated successfully");
        } catch (error) {
            toast.error(error.message || "Unable to update task status");
        }
    };

    const handleDelete = () => {
        if (selectedTasks.length === 0) return;

        const confirmed = window.confirm(
            `Are you sure you want to delete ${selectedTasks.length} selected task(s)?`
        );

        if (!confirmed) return;

        try {
            dispatch(deleteTask(selectedTasks));
            setSelectedTasks([]);
            toast.success("Selected tasks deleted successfully");
        } catch (error) {
            toast.error(error.message || "Unable to delete tasks");
        }
    };

    const openTask = (task) => {
        const projectId = getProjectId(task);

        if (!projectId) {
            toast.error("Unable to find the task's project");
            return;
        }

        navigate(
            `/taskDetails?projectId=${projectId}&taskId=${task.id}`
        );
    };

    const renderTaskType = (task) => {
        const type = task.type || "TASK";
        const { icon: Icon, color } = typeIcons[type] || typeIcons.TASK;

        return (
            <div className="flex items-center gap-2">
                <Icon className={`size-4 ${color}`} />
                <span className={`uppercase text-xs ${color}`}>
                    {type}
                </span>
            </div>
        );
    };

    const renderPriority = (priority) => (
        <span
            className={`text-xs px-2 py-1 rounded ${
                priorityStyles[priority] ||
                "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
            }`}
        >
            {priority || "MEDIUM"}
        </span>
    );

    const renderAssignee = (task) => {
        const assignee = getAssignee(task);

        if (!assignee) {
            return <span className="text-zinc-500">Unassigned</span>;
        }

        return (
            <div className="flex items-center gap-2">
                {assignee.image ? (
                    <img
                        src={assignee.image}
                        className="size-5 rounded-full object-cover"
                        alt=""
                    />
                ) : (
                    <div className="size-5 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                )}
                <span>{assignee.name || "Unknown"}</span>
            </div>
        );
    };

    const renderStatusSelect = (task) => (
        <select
            aria-label={`Status for ${task.title}`}
            onClick={(event) => event.stopPropagation()}
            onChange={(event) =>
                handleStatusChange(task, event.target.value)
            }
            value={task.status || "TODO"}
            className="outline-none px-2 pr-4 py-1 rounded text-sm text-zinc-900 dark:text-zinc-200 cursor-pointer bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
        >
            {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                    {label}
                </option>
            ))}
        </select>
    );

    return (
        <div>
            {/* Filters and actions */}
            <div className="flex flex-wrap gap-4 mb-4">
                <select
                    name="status"
                    value={filters.status}
                    onChange={handleFilterChange}
                    className="border border-zinc-300 dark:border-zinc-800 outline-none px-3 py-1 rounded text-sm text-zinc-900 dark:text-zinc-200 bg-white dark:bg-zinc-900"
                >
                    <option value="">All Statuses</option>
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Done</option>
                </select>

                <select
                    name="type"
                    value={filters.type}
                    onChange={handleFilterChange}
                    className="border border-zinc-300 dark:border-zinc-800 outline-none px-3 py-1 rounded text-sm text-zinc-900 dark:text-zinc-200 bg-white dark:bg-zinc-900"
                >
                    <option value="">All Types</option>
                    <option value="TASK">Task</option>
                    <option value="BUG">Bug</option>
                    <option value="FEATURE">Feature</option>
                    <option value="IMPROVEMENT">Improvement</option>
                    <option value="OTHER">Other</option>
                </select>

                <select
                    name="priority"
                    value={filters.priority}
                    onChange={handleFilterChange}
                    className="border border-zinc-300 dark:border-zinc-800 outline-none px-3 py-1 rounded text-sm text-zinc-900 dark:text-zinc-200 bg-white dark:bg-zinc-900"
                >
                    <option value="">All Priorities</option>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                </select>

                <select
                    name="assignee"
                    value={filters.assignee}
                    onChange={handleFilterChange}
                    className="border border-zinc-300 dark:border-zinc-800 outline-none px-3 py-1 rounded text-sm text-zinc-900 dark:text-zinc-200 bg-white dark:bg-zinc-900"
                >
                    <option value="">All Assignees</option>
                    {assigneeList.map((assignee) => (
                        <option key={assignee.id} value={assignee.id}>
                            {assignee.name}
                        </option>
                    ))}
                </select>

                {(filters.status ||
                    filters.type ||
                    filters.priority ||
                    filters.assignee) && (
                    <button
                        type="button"
                        onClick={() =>
                            setFilters({
                                status: "",
                                type: "",
                                priority: "",
                                assignee: "",
                            })
                        }
                        className="px-3 py-1 flex items-center gap-2 rounded bg-purple-500 text-white text-sm"
                    >
                        <XIcon className="size-3" />
                        Reset
                    </button>
                )}

                {selectedTasks.length > 0 && (
                    <button
                        type="button"
                        onClick={handleDelete}
                        className="px-3 py-1 flex items-center gap-2 rounded bg-red-500 text-white text-sm"
                    >
                        <Trash className="size-3" />
                        Delete ({selectedTasks.length})
                    </button>
                )}
            </div>

            {/* Desktop table */}
            <div className="overflow-auto rounded-lg lg:border border-zinc-300 dark:border-zinc-800">
                <div className="hidden lg:block overflow-x-auto">
                    <table className="min-w-full text-sm text-left bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-300">
                        <thead className="text-xs uppercase bg-zinc-50 dark:bg-zinc-800/70 text-zinc-500 dark:text-zinc-400">
                            <tr>
                                <th className="pl-3 pr-2 py-3">
                                    <input
                                        type="checkbox"
                                        aria-label="Select all visible tasks"
                                        checked={
                                            filteredTasks.length > 0 &&
                                            filteredTasks.every((task) =>
                                                selectedTasks.includes(task.id)
                                            )
                                        }
                                        onChange={handleSelectAll}
                                        className="size-3 accent-zinc-600"
                                    />
                                </th>
                                <th className="px-4 py-3">Title</th>
                                <th className="px-4 py-3">Type</th>
                                <th className="px-4 py-3">Priority</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Assignee</th>
                                <th className="px-4 py-3">Due Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredTasks.length > 0 ? (
                                filteredTasks.map((task) => (
                                    <tr
                                        key={task.id}
                                        onClick={() => openTask(task)}
                                        className="border-t border-zinc-300 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                                    >
                                        <td
                                            className="pl-3 pr-2"
                                            onClick={(event) =>
                                                event.stopPropagation()
                                            }
                                        >
                                            <input
                                                type="checkbox"
                                                aria-label={`Select ${task.title}`}
                                                checked={selectedTasks.includes(
                                                    task.id
                                                )}
                                                onChange={() =>
                                                    handleSelectTask(task.id)
                                                }
                                                className="size-3 accent-zinc-600"
                                            />
                                        </td>

                                        <td className="px-4 py-3 font-medium">
                                            {task.title}
                                        </td>

                                        <td className="px-4 py-3">
                                            {renderTaskType(task)}
                                        </td>

                                        <td className="px-4 py-3">
                                            {renderPriority(task.priority)}
                                        </td>

                                        <td
                                            className="px-4 py-3"
                                            onClick={(event) =>
                                                event.stopPropagation()
                                            }
                                        >
                                            {renderStatusSelect(task)}
                                        </td>

                                        <td className="px-4 py-3">
                                            {renderAssignee(task)}
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1 text-zinc-600 dark:text-zinc-400">
                                                <CalendarIcon className="size-4" />
                                                {formatDueDate(task.due_date)}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="text-center text-zinc-500 dark:text-zinc-400 py-6"
                                    >
                                        No tasks found for the selected filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile cards */}
                <div className="lg:hidden flex flex-col gap-4">
                    {filteredTasks.length > 0 ? (
                        filteredTasks.map((task) => (
                            <div
                                key={task.id}
                                onClick={() => openTask(task)}
                                className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 rounded-lg p-4 flex flex-col gap-3 cursor-pointer"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <h3 className="text-zinc-900 dark:text-zinc-200 text-sm font-semibold">
                                        {task.title}
                                    </h3>

                                    <input
                                        type="checkbox"
                                        aria-label={`Select ${task.title}`}
                                        checked={selectedTasks.includes(
                                            task.id
                                        )}
                                        onClick={(event) =>
                                            event.stopPropagation()
                                        }
                                        onChange={() =>
                                            handleSelectTask(task.id)
                                        }
                                        className="size-4 accent-zinc-600"
                                    />
                                </div>

                                {renderTaskType(task)}

                                <div>{renderPriority(task.priority)}</div>

                                <div
                                    onClick={(event) =>
                                        event.stopPropagation()
                                    }
                                >
                                    <label className="text-zinc-600 dark:text-zinc-400 text-xs">
                                        Status
                                    </label>
                                    <div className="mt-1">
                                        {renderStatusSelect(task)}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                                    {renderAssignee(task)}
                                </div>

                                <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                                    <CalendarIcon className="size-4" />
                                    {formatDueDate(task.due_date)}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-zinc-500 dark:text-zinc-400 py-6">
                            No tasks found for the selected filters.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProjectTasks;
