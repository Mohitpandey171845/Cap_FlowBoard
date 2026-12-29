
import { useMemo, useState } from "react";
import {
    format,
    isSameDay,
    isBefore,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    addMonths,
    subMonths,
    parseISO,
    startOfDay,
} from "date-fns";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
    CalendarIcon,
    Clock,
    User,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

const typeColors = {
    BUG: "bg-red-200 text-red-800 dark:bg-red-500 dark:text-red-900",
    FEATURE: "bg-blue-200 text-blue-800 dark:bg-blue-500 dark:text-blue-900",
    TASK: "bg-green-200 text-green-800 dark:bg-green-500 dark:text-green-900",
    IMPROVEMENT: "bg-purple-200 text-purple-800 dark:bg-purple-500 dark:text-purple-900",
    OTHER: "bg-amber-200 text-amber-800 dark:bg-amber-500 dark:text-amber-900",
};

const priorityBorders = {
    LOW: "border-zinc-300 dark:border-zinc-600",
    MEDIUM: "border-amber-300 dark:border-amber-500",
    HIGH: "border-orange-300 dark:border-orange-500",
};

const parseTaskDate = (date) => {
    if (!date) return null;

    const parsed = typeof date === "string" ? parseISO(date) : new Date(date);

    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const ProjectCalendar = ({ tasks = [] }) => {
    const navigate = useNavigate();

    const currentWorkspace = useSelector(
        (state) => state.workspace.currentWorkspace
    );

    const [selectedDate, setSelectedDate] = useState(new Date());
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const today = startOfDay(new Date());

    // Convert tasks into safe date-based records.
    const calendarTasks = useMemo(() => {
        return tasks.map((task) => ({
            ...task,
            parsedDueDate: parseTaskDate(task.due_date),
        }));
    }, [tasks]);

    // Resolve task assignees using workspace members.
    const getAssignee = (task) => {
        return currentWorkspace?.members?.find(
            (member) => member.user?.id === task.assigneeId
        )?.user || null;
    };

    // Find the project containing a task.
    const getProjectId = (task) => {
        return currentWorkspace?.projects?.find((project) =>
            project.tasks?.some((projectTask) => projectTask.id === task.id)
        )?.id || task.projectId;
    };

    const openTask = (task) => {
        const projectId = getProjectId(task);

        if (!projectId) return;

        navigate(
            `/taskDetails?projectId=${projectId}&taskId=${task.id}`
        );
    };

    const getTasksForDate = (date) => {
        return calendarTasks.filter(
            (task) =>
                task.parsedDueDate &&
                isSameDay(task.parsedDueDate, date)
        );
    };

    // Show complete calendar weeks, including adjacent-month days.
    const daysInCalendar = eachDayOfInterval({
        start: startOfWeek(startOfMonth(currentMonth)),
        end: endOfWeek(endOfMonth(currentMonth)),
    });

    const upcomingTasks = calendarTasks
        .filter(
            (task) =>
                task.parsedDueDate &&
                !isBefore(startOfDay(task.parsedDueDate), today) &&
                task.status !== "DONE"
        )
        .sort(
            (a, b) =>
                a.parsedDueDate.getTime() - b.parsedDueDate.getTime()
        )
        .slice(0, 5);

    const overdueTasks = calendarTasks
        .filter(
            (task) =>
                task.parsedDueDate &&
                isBefore(startOfDay(task.parsedDueDate), today) &&
                task.status !== "DONE"
        )
        .sort(
            (a, b) =>
                a.parsedDueDate.getTime() - b.parsedDueDate.getTime()
        );

    const selectedDayTasks = getTasksForDate(selectedDate);

    const handleMonthChange = (direction) => {
        setCurrentMonth((previous) =>
            direction === "next"
                ? addMonths(previous, 1)
                : subMonths(previous, 1)
        );
    };

    const renderTaskType = (task) => {
        const type = task.type || "TASK";

        return (
            <span
                className={`px-2 py-0.5 rounded text-xs ${
                    typeColors[type] || typeColors.TASK
                }`}
            >
                {type}
            </span>
        );
    };

    const renderAssignee = (task) => {
        const assignee = getAssignee(task);

        return (
            <span className="flex items-center gap-1">
                <User className="w-3 h-3" />
                {assignee?.name || "Unassigned"}
            </span>
        );
    };

    return (
        <div className="grid lg:grid-cols-3 gap-6">

            {/* Calendar View */}
            <div className="lg:col-span-2">
                <div className="bg-white dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-300 dark:border-zinc-800 rounded-lg p-4">

                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-zinc-900 dark:text-white text-md flex gap-2 items-center max-sm:hidden">
                            <CalendarIcon className="size-5" />
                            Task Calendar
                        </h2>

                        <div className="flex gap-3 items-center">
                            <button
                                type="button"
                                aria-label="Previous month"
                                onClick={() => handleMonthChange("prev")}
                            >
                                <ChevronLeft className="size-5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white" />
                            </button>

                            <span className="text-zinc-900 dark:text-white">
                                {format(currentMonth, "MMMM yyyy")}
                            </span>

                            <button
                                type="button"
                                aria-label="Next month"
                                onClick={() => handleMonthChange("next")}
                            >
                                <ChevronRight className="size-5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white" />
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-7 text-xs text-zinc-600 dark:text-zinc-400 mb-2 text-center">
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                            (day) => (
                                <div key={day}>{day}</div>
                            )
                        )}
                    </div>

                    <div className="grid grid-cols-7 gap-2">
                        {daysInCalendar.map((day) => {
                            const dayTasks = getTasksForDate(day);
                            const isSelected = isSameDay(day, selectedDate);
                            const isCurrentMonth =
                                day.getMonth() === currentMonth.getMonth();

                            const hasOverdue = dayTasks.some(
                                (task) =>
                                    task.status !== "DONE" &&
                                    isBefore(
                                        startOfDay(task.parsedDueDate),
                                        today
                                    )
                            );

                            return (
                                <button
                                    type="button"
                                    key={day.toISOString()}
                                    onClick={() => setSelectedDate(day)}
                                    aria-label={`${format(day, "MMMM d, yyyy")}, ${dayTasks.length} tasks`}
                                    className={`min-h-12 sm:h-14 rounded-md flex flex-col items-center justify-center text-sm transition
                                        ${
                                            isSelected
                                                ? "bg-blue-200 text-blue-900 dark:bg-blue-600 dark:text-white"
                                                : "bg-zinc-50 text-zinc-900 dark:bg-zinc-800/40 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700"
                                        }
                                        ${
                                            !isCurrentMonth
                                                ? "opacity-40"
                                                : ""
                                        }
                                        ${
                                            hasOverdue
                                                ? "border border-red-300 dark:border-red-500"
                                                : ""
                                        }`}
                                >
                                    <span>{format(day, "d")}</span>

                                    {dayTasks.length > 0 && (
                                        <span className="text-[10px] text-blue-700 dark:text-blue-400">
                                            {dayTasks.length} tasks
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Tasks for Selected Day */}
                <div className="mt-6 bg-white dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-300 dark:border-zinc-800 rounded-lg p-4">
                    <h3 className="text-zinc-900 dark:text-white text-lg mb-3">
                        Tasks for {format(selectedDate, "MMM d, yyyy")}
                    </h3>

                    {selectedDayTasks.length === 0 ? (
                        <p className="text-sm text-center py-5 text-zinc-500 dark:text-zinc-400">
                            No tasks scheduled for this day.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {selectedDayTasks.map((task) => (
                                <button
                                    type="button"
                                    key={task.id}
                                    onClick={() => openTask(task)}
                                    className={`w-full text-left bg-zinc-50 dark:bg-zinc-800/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition p-4 rounded border-l-4 ${
                                        priorityBorders[task.priority] ||
                                        priorityBorders.LOW
                                    }`}
                                >
                                    <div className="flex justify-between gap-2 mb-2">
                                        <h4 className="text-zinc-900 dark:text-white font-medium">
                                            {task.title}
                                        </h4>
                                        {renderTaskType(task)}
                                    </div>

                                    <div className="flex flex-wrap justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                                        <span className="capitalize">
                                            {(task.priority || "MEDIUM").toLowerCase()} priority
                                        </span>
                                        {renderAssignee(task)}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">

                {/* Upcoming Tasks */}
                <div className="bg-white dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-300 dark:border-zinc-800 rounded-lg p-4">
                    <h3 className="text-zinc-900 dark:text-white text-sm flex items-center gap-2 mb-3">
                        <Clock className="w-4 h-4" />
                        Upcoming Tasks
                    </h3>

                    {upcomingTasks.length === 0 ? (
                        <p className="text-zinc-500 dark:text-zinc-400 text-sm text-center">
                            No upcoming tasks
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {upcomingTasks.map((task) => (
                                <button
                                    type="button"
                                    key={task.id}
                                    onClick={() => openTask(task)}
                                    className="w-full text-left bg-zinc-50 dark:bg-zinc-800/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 p-3 rounded-lg transition"
                                >
                                    <div className="flex justify-between items-start gap-2 text-sm">
                                        <span className="text-zinc-900 dark:text-white">
                                            {task.title}
                                        </span>
                                        {renderTaskType(task)}
                                    </div>

                                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                                        {format(task.parsedDueDate, "MMM d, yyyy")}
                                    </p>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Overdue Tasks */}
                {overdueTasks.length > 0 && (
                    <div className="bg-white dark:bg-zinc-950 border border-red-300 dark:border-red-500 border-l-4 rounded-lg p-4">
                        <h3 className="text-red-700 dark:text-red-400 text-sm flex items-center gap-2 mb-3">
                            <Clock className="w-4 h-4" />
                            Overdue Tasks ({overdueTasks.length})
                        </h3>

                        <div className="space-y-2">
                            {overdueTasks.slice(0, 5).map((task) => (
                                <button
                                    type="button"
                                    key={task.id}
                                    onClick={() => openTask(task)}
                                    className="w-full text-left bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 p-3 rounded-lg transition"
                                >
                                    <div className="flex justify-between gap-2 text-sm text-zinc-900 dark:text-white">
                                        <span>{task.title}</span>
                                        {renderTaskType(task)}
                                    </div>

                                    <p className="text-xs text-red-600 dark:text-red-300 mt-1">
                                        Due {format(task.parsedDueDate, "MMM d, yyyy")}
                                    </p>
                                </button>
                            ))}

                            {overdueTasks.length > 5 && (
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center">
                                    +{overdueTasks.length - 5} more
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectCalendar;
