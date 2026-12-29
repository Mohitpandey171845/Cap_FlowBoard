
import {
    FolderOpen,
    CheckCircle,
    Users,
    AlertTriangle,
} from "lucide-react";

import { useSelector } from "react-redux";

export default function StatsGrid() {
    const currentWorkspace = useSelector(
        (state) => state.workspace.currentWorkspace
    );

    const profile = useSelector(
        (state) => state.profile.profile
    );

    // Find the current user's workspace member ID
    const currentMember = currentWorkspace?.members?.find(
        (member) => member.user?.email === profile?.email
    );

    const currentUserId = currentMember?.user?.id;

    // Get all projects safely
    const projects = currentWorkspace?.projects || [];

    // Calculate total tasks assigned to the current user
    const myTasks = projects.reduce((total, project) => {
        const tasks = project.tasks || [];

        return (
            total +
            tasks.filter(
                (task) => task.assigneeId === currentUserId
            ).length
        );
    }, 0);

    // Calculate overdue tasks excluding completed tasks
    const overdueIssues = projects.reduce((total, project) => {
        const tasks = project.tasks || [];

        return (
            total +
            tasks.filter((task) => {
                if (!task.due_date || task.status === "DONE") {
                    return false;
                }

                const dueDate = new Date(task.due_date);

                if (Number.isNaN(dueDate.getTime())) {
                    return false;
                }

                const today = new Date();
                today.setHours(0, 0, 0, 0);

                dueDate.setHours(0, 0, 0, 0);

                return dueDate < today;
            }).length
        );
    }, 0);

    const stats = {
        totalProjects: projects.length,

        completedProjects: projects.filter(
            (project) => project.status === "COMPLETED"
        ).length,

        myTasks,

        overdueIssues,
    };

    const statCards = [
        {
            icon: FolderOpen,
            title: "Total Projects",
            value: stats.totalProjects,
            subtitle: `projects in ${currentWorkspace?.name || "workspace"}`,
            bgColor: "bg-blue-500/10",
            textColor: "text-blue-500",
        },
        {
            icon: CheckCircle,
            title: "Completed Projects",
            value: stats.completedProjects,
            subtitle: `of ${stats.totalProjects} total`,
            bgColor: "bg-emerald-500/10",
            textColor: "text-emerald-500",
        },
        {
            icon: Users,
            title: "My Tasks",
            value: stats.myTasks,
            subtitle: "assigned to me",
            bgColor: "bg-purple-500/10",
            textColor: "text-purple-500",
        },
        {
            icon: AlertTriangle,
            title: "Overdue",
            value: stats.overdueIssues,
            subtitle: "need attention",
            bgColor: "bg-amber-500/10",
            textColor: "text-amber-500",
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 my-9">
            {statCards.map(
                ({
                    icon: Icon,
                    title,
                    value,
                    subtitle,
                    bgColor,
                    textColor,
                }) => (
                    <div
                        key={title}
                        className="bg-white dark:bg-zinc-950 dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition duration-200 rounded-md"
                    >
                        <div className="p-6 py-4">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">
                                        {title}
                                    </p>

                                    <p className="text-3xl font-bold text-zinc-800 dark:text-white">
                                        {value}
                                    </p>

                                    <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                                        {subtitle}
                                    </p>
                                </div>

                                <div
                                    className={`p-3 rounded-xl ${bgColor} bg-opacity-20`}
                                >
                                    <Icon
                                        size={20}
                                        className={textColor}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )
            )}
        </div>
    );
}
