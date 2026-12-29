import { ArrowRight, Clock, AlertTriangle, User } from "lucide-react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { format, isValid, parseISO, startOfDay } from "date-fns";

export default function TasksSummary() {
    const navigate = useNavigate();

    const currentWorkspace = useSelector(
        (state) => state.workspace.currentWorkspace
    );

    const profile = useSelector((state) => state.profile.profile);

    // Find the current user's ID from the workspace members.
    const currentMember = currentWorkspace?.members?.find(
        (member) => member.user?.email === profile?.email
    );

    const currentUserId = currentMember?.user?.id;

    // Collect tasks from all projects and retain project information.
    const tasks = (currentWorkspace?.projects || []).flatMap((project) =>
        (project.tasks || []).map((task) => ({
            ...task,
            projectId: project.id,
            projectName: project.name,
        }))
    );

    const today = startOfDay(new Date());

    // Safely convert a task due date into a valid Date object.
    const getDueDate = (dueDate) => {
        if (!dueDate) return null;

        const date =
            typeof dueDate === "string"
                ? parseISO(dueDate)
                : new Date(dueDate);

        return isValid(date) ? date : null;
    };

    const myTasks = tasks.filter(
        (task) => currentUserId && task.assigneeId === currentUserId
    );

    const overdueTasks = tasks.filter((task) => {
        const dueDate = getDueDate(task.due_date);

        return (
            dueDate &&
            startOfDay(dueDate) < today &&
            task.status !== "DONE"
        );
    });

    const inProgressTasks = tasks.filter(
        (task) => task.status === "IN_PROGRESS"
    );

    const summaryCards = [
        {
            title: "My Tasks",
            count: myTasks.length,
            icon: User,
            color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400",
            items: myTasks.slice(0, 3),
        },
        {
            title: "Overdue",
            count: overdueTasks.length,
            icon: AlertTriangle,
            color: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400",
            items: overdueTasks.slice(0, 3),
        },
        {
            title: "In Progress",
            count: inProgressTasks.length,
            icon: Clock,
            color: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400",
            items: inProgressTasks.slice(0, 3),
        },
    ];

    const openTask = (task) => {
        navigate(
            `/taskDetails?projectId=${task.projectId}&taskId=${task.id}`
        );
    };

    return (
        <div className="space-y-6">
            {summaryCards.map((card) => (
                <div
                    key={card.title}
                    className="bg-white dark:bg-zinc-950 dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 rounded-lg overflow-hidden"
                >
                    <div className="border-b border-zinc-200 dark:border-zinc-800 p-4 pb-3">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
                                <card.icon className="w-4 h-4 text-gray-500 dark:text-zinc-400" />
                            </div>

                            <div className="flex items-center justify-between flex-1">
                                <h3 className="text-sm font-medium text-gray-800 dark:text-white">
                                    {card.title}
                                </h3>

                                <span
                                    className={`inline-block mt-1 px-2 py-1 rounded text-xs font-semibold ${card.color}`}
                                >
                                    {card.count}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="p-4">
                        {card.items.length === 0 ? (
                            <p className="text-sm text-gray-500 dark:text-zinc-400 text-center py-4">
                                No {card.title.toLowerCase()}
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {card.items.map((task) => {
                                    const dueDate = getDueDate(task.due_date);

                                    return (
                                        <button
                                            key={`${task.projectId}-${task.id}`}
                                            type="button"
                                            onClick={() => openTask(task)}
                                            className="w-full text-left p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                                        >
                                            <h4 className="text-sm font-medium text-gray-800 dark:text-white truncate">
                                                {task.title}
                                            </h4>

                                            <p className="text-xs text-gray-600 dark:text-zinc-400 capitalize mt-1">
                                                {task.projectName} •{" "}
                                                {task.priority || "Normal"} priority
                                            </p>

                                            {dueDate && (
                                                <p className="text-xs text-gray-500 dark:text-zinc-500 mt-1">
                                                    Due: {format(dueDate, "dd MMM yyyy")}
                                                </p>
                                            )}
                                        </button>
                                    );
                                })}

                                {card.count > 3 && (
                                    <button
                                        type="button"
                                        onClick={() => navigate("/my-tasks")}
                                        className="flex items-center justify-center w-full text-sm text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-white mt-2"
                                    >
                                        View {card.count - 3} more
                                        <ArrowRight className="w-3 h-3 ml-2" />
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}