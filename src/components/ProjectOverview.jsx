
import { useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    Calendar,
    UsersIcon,
    FolderOpen,
} from "lucide-react";
import { format, isValid } from "date-fns";
import { useSelector } from "react-redux";
import CreateProjectDialog from "./CreateProjectDialog";

const ProjectOverview = () => {
    const currentWorkspace = useSelector(
        (state) => state.workspace.currentWorkspace
    );

    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const statusColors = {
        PLANNING:
            "bg-zinc-200 text-zinc-800 dark:bg-zinc-600 dark:text-zinc-200",
        ACTIVE:
            "bg-emerald-200 text-emerald-800 dark:bg-emerald-500 dark:text-emerald-900",
        ON_HOLD:
            "bg-amber-200 text-amber-800 dark:bg-amber-500 dark:text-amber-900",
        COMPLETED:
            "bg-blue-200 text-blue-800 dark:bg-blue-500 dark:text-blue-900",
        CANCELLED:
            "bg-red-200 text-red-800 dark:bg-red-500 dark:text-red-900",
    };

    const priorityColors = {
        LOW:
            "border-zinc-300 text-zinc-600 dark:border-zinc-600 dark:text-zinc-400",
        MEDIUM:
            "border-amber-300 text-amber-700 dark:border-amber-500 dark:text-amber-400",
        HIGH:
            "border-green-300 text-green-700 dark:border-green-500 dark:text-green-400",
    };

    // Get projects from Redux
    const projects = currentWorkspace?.projects || [];

    // Calculate progress using task completion
    const getProjectProgress = (project) => {
        const tasks = project.tasks || [];

        if (tasks.length === 0) {
            return 0;
        }

        const completedTasks = tasks.filter(
            (task) => task.status === "DONE"
        ).length;

        return Math.round(
            (completedTasks / tasks.length) * 100
        );
    };

    // Show recently updated projects first
    const sortedProjects = [...projects].sort((a, b) => {
        const dateA = new Date(
            a.updatedAt || a.createdAt || 0
        ).getTime();

        const dateB = new Date(
            b.updatedAt || b.createdAt || 0
        ).getTime();

        return dateB - dateA;
    });

    const formatProjectDate = (date) => {
        if (!date) return null;

        const parsedDate = new Date(date);

        return isValid(parsedDate)
            ? format(parsedDate, "MMM d, yyyy")
            : null;
    };

    if (!currentWorkspace) {
        return null;
    }

    return (
        <div className="bg-white dark:bg-zinc-950 dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 rounded-lg overflow-hidden">

            {/* Header */}
            <div className="border-b border-zinc-200 dark:border-zinc-800 p-4 flex items-center justify-between">
                <h2 className="text-md text-zinc-800 dark:text-zinc-300">
                    Project Overview
                </h2>

                <Link
                    to="/projects"
                    className="text-sm text-zinc-600 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300 flex items-center"
                >
                    View all
                    <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
            </div>

            {/* Project List */}
            <div className="p-0">

                {projects.length === 0 ? (
                    <div className="p-12 text-center">

                        <div className="w-16 h-16 mx-auto mb-4 bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-500 rounded-full flex items-center justify-center">
                            <FolderOpen size={32} />
                        </div>

                        <p className="text-zinc-600 dark:text-zinc-400">
                            No projects yet
                        </p>

                        <button
                            onClick={() => setIsDialogOpen(true)}
                            className="mt-4 px-4 py-2 text-sm bg-gradient-to-br from-blue-500 to-blue-600 text-white dark:text-zinc-200 rounded hover:opacity-90 transition"
                        >
                            Create your First Project
                        </button>

                        <CreateProjectDialog
                            isDialogOpen={isDialogOpen}
                            setIsDialogOpen={setIsDialogOpen}
                        />
                    </div>
                ) : (
                    <div className="divide-y divide-zinc-200 dark:divide-zinc-800">

                        {sortedProjects.slice(0, 5).map((project) => {
                            const progress = getProjectProgress(project);

                            const endDate = formatProjectDate(
                                project.end_date
                            );

                            const status =
                                project.status || "PLANNING";

                            const priority =
                                project.priority || "MEDIUM";

                            return (
                                <Link
                                    key={project.id}
                                    to={`/projectsDetail?id=${project.id}&tab=tasks`}
                                    className="block p-6 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
                                >

                                    {/* Project Name and Status */}
                                    <div className="flex items-start justify-between mb-3">

                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-semibold text-zinc-800 dark:text-zinc-300 mb-1">
                                                {project.name}
                                            </h3>

                                            <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                                                {project.description || "No description"}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2 ml-4 shrink-0">

                                            <span
                                                className={`text-xs px-2 py-1 rounded ${
                                                    statusColors[status] ||
                                                    statusColors.PLANNING
                                                }`}
                                            >
                                                {status
                                                    .replaceAll("_", " ")
                                                    .toLowerCase()
                                                    .replace(/\b\w/g, (c) =>
                                                        c.toUpperCase()
                                                    )}
                                            </span>

                                            <div
                                                title={`${priority} priority`}
                                                className={`w-2 h-2 rounded-full border-2 ${
                                                    priorityColors[priority] ||
                                                    priorityColors.MEDIUM
                                                }`}
                                            />
                                        </div>
                                    </div>

                                    {/* Project Information */}
                                    <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-500 mb-3">

                                        <div className="flex items-center gap-4">

                                            {project.members?.length > 0 && (
                                                <div className="flex items-center gap-1">
                                                    <UsersIcon className="w-3 h-3" />
                                                    {project.members.length} members
                                                </div>
                                            )}

                                            {endDate && (
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    {endDate}
                                                </div>
                                            )}

                                        </div>
                                    </div>

                                    {/* Project Progress */}
                                    <div className="space-y-2">

                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-zinc-500 dark:text-zinc-500">
                                                Progress
                                            </span>

                                            <span className="text-zinc-600 dark:text-zinc-400">
                                                {progress}%
                                            </span>
                                        </div>

                                        <div className="w-full bg-zinc-200 dark:bg-zinc-800 rounded h-1.5">
                                            <div
                                                className="h-1.5 bg-blue-500 rounded transition-all duration-300"
                                                style={{
                                                    width: `${progress}%`,
                                                }}
                                            />
                                        </div>

                                    </div>

                                </Link>
                            );
                        })}

                    </div>
                )}

            </div>
        </div>
    );
};

export default ProjectOverview;
