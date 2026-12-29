
import { useMemo } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    CartesianGrid,
} from "recharts";
import {
    CheckCircle,
    Clock,
    AlertTriangle,
    Users,
    ArrowRightIcon,
} from "lucide-react";
import { parseISO, startOfDay, isValid, isBefore } from "date-fns";

const COLORS = [
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
];

const PRIORITY_COLORS = {
    LOW: {
        text: "text-green-600 dark:text-green-400",
        bar: "bg-green-500",
    },
    MEDIUM: {
        text: "text-blue-600 dark:text-blue-400",
        bar: "bg-blue-500",
    },
    HIGH: {
        text: "text-red-600 dark:text-red-400",
        bar: "bg-red-500",
    },
};

const parseTaskDate = (date) => {
    if (!date) return null;

    const parsed =
        typeof date === "string" ? parseISO(date) : new Date(date);

    return isValid(parsed) ? parsed : null;
};

const ProjectAnalytics = ({ project, tasks = [] }) => {
    const { stats, statusData, typeData, priorityData } = useMemo(() => {
        const today = startOfDay(new Date());
        const total = tasks.length;

        const stats = {
            total,
            completed: 0,
            inProgress: 0,
            todo: 0,
            overdue: 0,
        };

        const statusMap = {
            TODO: 0,
            IN_PROGRESS: 0,
            DONE: 0,
        };

        const typeMap = {
            TASK: 0,
            BUG: 0,
            FEATURE: 0,
            IMPROVEMENT: 0,
            OTHER: 0,
        };

        const priorityMap = {
            LOW: 0,
            MEDIUM: 0,
            HIGH: 0,
        };

        tasks.forEach((task) => {
            const status = task.status || "TODO";
            const type = task.type || "TASK";
            const priority = task.priority || "MEDIUM";

            if (status === "DONE") stats.completed++;
            if (status === "IN_PROGRESS") stats.inProgress++;
            if (status === "TODO") stats.todo++;

            const dueDate = parseTaskDate(task.due_date);

            if (
                dueDate &&
                isBefore(startOfDay(dueDate), today) &&
                status !== "DONE"
            ) {
                stats.overdue++;
            }

            if (statusMap[status] !== undefined) {
                statusMap[status]++;
            }

            if (typeMap[type] !== undefined) {
                typeMap[type]++;
            }

            if (priorityMap[priority] !== undefined) {
                priorityMap[priority]++;
            }
        });

        return {
            stats,

            statusData: Object.entries(statusMap).map(([key, value]) => ({
                name: key.replace("_", " "),
                value,
            })),

            typeData: Object.entries(typeMap)
                .filter(([_, value]) => value > 0)
                .map(([key, value]) => ({
                    name: key,
                    value,
                })),

            priorityData: Object.entries(priorityMap).map(
                ([key, value]) => ({
                    name: key,
                    value,
                    percentage:
                        total > 0
                            ? Math.round((value / total) * 100)
                            : 0,
                })
            ),
        };
    }, [tasks]);

    const completionRate =
        stats.total > 0
            ? Math.round((stats.completed / stats.total) * 100)
            : 0;

    const metrics = [
        {
            label: "Completion Rate",
            value: `${completionRate}%`,
            color: "text-emerald-600 dark:text-emerald-400",
            icon: (
                <CheckCircle className="size-5 text-emerald-600 dark:text-emerald-400" />
            ),
            bg: "bg-emerald-200 dark:bg-emerald-500/10",
        },
        {
            label: "Active Tasks",
            value: stats.inProgress,
            color: "text-blue-600 dark:text-blue-400",
            icon: (
                <Clock className="size-5 text-blue-600 dark:text-blue-400" />
            ),
            bg: "bg-blue-200 dark:bg-blue-500/10",
        },
        {
            label: "Overdue Tasks",
            value: stats.overdue,
            color: "text-red-600 dark:text-red-400",
            icon: (
                <AlertTriangle className="size-5 text-red-600 dark:text-red-400" />
            ),
            bg: "bg-red-200 dark:bg-red-500/10",
        },
        {
            label: "Team Size",
            value: project?.members?.length || 0,
            color: "text-purple-600 dark:text-purple-400",
            icon: (
                <Users className="size-5 text-purple-600 dark:text-purple-400" />
            ),
            bg: "bg-purple-200 dark:bg-purple-500/10",
        },
    ];

    const emptyChartMessage = (
        <div className="h-[300px] flex items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
            No task data available for this chart.
        </div>
    );

    return (
        <div className="space-y-6">

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {metrics.map((metric) => (
                    <div
                        key={metric.label}
                        className="bg-white dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-300 dark:border-zinc-800 rounded-lg p-6"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-zinc-600 dark:text-zinc-400 text-sm">
                                    {metric.label}
                                </p>
                                <p className={`text-xl font-bold ${metric.color}`}>
                                    {metric.value}
                                </p>
                            </div>

                            <div className={`p-2 rounded-md ${metric.bg}`}>
                                {metric.icon}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6">

                {/* Tasks by Status */}
                <div className="bg-white dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-300 dark:border-zinc-800 rounded-lg p-6">
                    <h2 className="text-zinc-900 dark:text-white mb-4 font-medium">
                        Tasks by Status
                    </h2>

                    {stats.total === 0 ? (
                        emptyChartMessage
                    ) : (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart
                                data={statusData}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: -20,
                                    bottom: 5,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="#a1a1aa"
                                    opacity={0.2}
                                />

                                <XAxis
                                    dataKey="name"
                                    tick={{
                                        fill: "#71717a",
                                        fontSize: 11,
                                    }}
                                    axisLine={{ stroke: "#a1a1aa" }}
                                />

                                <YAxis
                                    allowDecimals={false}
                                    tick={{
                                        fill: "#71717a",
                                        fontSize: 12,
                                    }}
                                    axisLine={{ stroke: "#a1a1aa" }}
                                />

                                <Tooltip />

                                <Bar
                                    dataKey="value"
                                    name="Tasks"
                                    fill="#3b82f6"
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Tasks by Type */}
                <div className="bg-white dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-300 dark:border-zinc-800 rounded-lg p-6">
                    <h2 className="text-zinc-900 dark:text-white mb-4 font-medium">
                        Tasks by Type
                    </h2>

                    {typeData.length === 0 ? (
                        emptyChartMessage
                    ) : (
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={typeData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={100}
                                    label={({ name, value }) =>
                                        `${name}: ${value}`
                                    }
                                >
                                    {typeData.map((item, index) => (
                                        <Cell
                                            key={item.name}
                                            fill={COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Pie>

                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            {/* Priority Breakdown */}
            <div className="bg-white dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-300 dark:border-zinc-800 rounded-lg p-6">
                <h2 className="text-zinc-900 dark:text-white mb-4 font-medium">
                    Tasks by Priority
                </h2>

                {stats.total === 0 ? (
                    <p className="text-sm text-center py-6 text-zinc-500 dark:text-zinc-400">
                        No tasks available to calculate priority distribution.
                    </p>
                ) : (
                    <div className="space-y-4">
                        {priorityData.map((priority) => (
                            <div key={priority.name} className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <ArrowRightIcon
                                            className={`size-3.5 ${
                                                PRIORITY_COLORS[priority.name]?.text ||
                                                "text-zinc-500"
                                            }`}
                                        />

                                        <span className="text-zinc-900 dark:text-zinc-200 capitalize">
                                            {priority.name.toLowerCase()}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <span className="text-zinc-600 dark:text-zinc-400 text-sm">
                                            {priority.value} tasks
                                        </span>

                                        <span className="px-2 py-0.5 border border-zinc-400 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 text-xs rounded">
                                            {priority.percentage}%
                                        </span>
                                    </div>
                                </div>

                                <div className="w-full bg-zinc-300 dark:bg-zinc-800 rounded-full h-1.5">
                                    <div
                                        className={`h-1.5 rounded-full ${
                                            PRIORITY_COLORS[priority.name]?.bar ||
                                            "bg-zinc-500"
                                        }`}
                                        style={{
                                            width: `${priority.percentage}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectAnalytics;
