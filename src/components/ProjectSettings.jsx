
import { Plus, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";

import AddProjectMember from "./AddProjectMember";
import { updateProject } from "../features/workspaceSlice";

export default function ProjectSettings({ project }) {
    const dispatch = useDispatch();

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        status: "PLANNING",
        priority: "MEDIUM",
        start_date: "",
        end_date: "",
        progress: 0,
    });

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Convert a date into the format required by input type="date"
    const getDateValue = (value) => {
        if (!value) return "";

        if (typeof value === "string") {
            return value.slice(0, 10);
        }

        if (value instanceof Date && !isNaN(value.getTime())) {
            const year = value.getFullYear();
            const month = String(value.getMonth() + 1).padStart(2, "0");
            const day = String(value.getDate()).padStart(2, "0");

            return `${year}-${month}-${day}`;
        }

        return "";
    };

    // Load the selected project's details
    useEffect(() => {
        if (!project) return;

        setFormData({
            name: project.name || "",
            description: project.description || "",
            status: project.status || "PLANNING",
            priority: project.priority || "MEDIUM",
            start_date: getDateValue(project.start_date),
            end_date: getDateValue(project.end_date),
            progress: Number(project.progress) || 0,
        });
    }, [project]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: name === "progress" ? Number(value) : value
        }));
    };

    // Save project changes
    const handleSubmit = (e) => {
        e.preventDefault();

        if (!project?.id) {
            toast.error("Project not found.");
            return;
        }

        if (!formData.name.trim()) {
            toast.error("Project name is required.");
            return;
        }

        if (
            formData.start_date &&
            formData.end_date &&
            formData.end_date < formData.start_date
        ) {
            toast.error("End date cannot be before start date.");
            return;
        }

        setIsSubmitting(true);

        try {
            dispatch(updateProject({
                ...project,
                ...formData,
                name: formData.name.trim(),
                description: formData.description.trim(),
                updatedAt: new Date().toISOString()
            }));

            toast.success("Project settings updated successfully!");
        } catch (error) {
            console.error("Error updating project:", error);
            toast.error("Unable to update project settings.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClasses =
        "w-full px-3 py-2 rounded mt-2 border text-sm dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-300";

    const cardClasses =
        "rounded-lg border p-6 not-dark:bg-white dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border-zinc-300 dark:border-zinc-800";

    const labelClasses =
        "text-sm text-zinc-600 dark:text-zinc-400";

    // Support both member.user and direct user object formats
    const members = (project?.members || []).map(member => ({
        user: member?.user || member
    }));

    return (
        <div className="grid lg:grid-cols-2 gap-8">

            {/* Project Details */}
            <div className={cardClasses}>
                <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-300 mb-4">
                    Project Details
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">

                    {/* Name */}
                    <div className="space-y-2">
                        <label className={labelClasses}>
                            Project Name
                        </label>

                        <input
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className={inputClasses}
                            required
                        />
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <label className={labelClasses}>
                            Description
                        </label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            className={inputClasses + " h-24"}
                        />
                    </div>

                    {/* Status and Priority */}
                    <div className="grid grid-cols-2 gap-4">

                        <div className="space-y-2">
                            <label className={labelClasses}>
                                Status
                            </label>

                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className={inputClasses}
                            >
                                <option value="PLANNING">Planning</option>
                                <option value="ACTIVE">Active</option>
                                <option value="ON_HOLD">On Hold</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className={labelClasses}>
                                Priority
                            </label>

                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                className={inputClasses}
                            >
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                            </select>
                        </div>

                    </div>

                    {/* Timeline */}
                    <div className="grid grid-cols-2 gap-4">

                        <div className="space-y-2">
                            <label className={labelClasses}>
                                Start Date
                            </label>

                            <input
                                type="date"
                                name="start_date"
                                value={formData.start_date}
                                onChange={handleChange}
                                className={inputClasses}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className={labelClasses}>
                                End Date
                            </label>

                            <input
                                type="date"
                                name="end_date"
                                value={formData.end_date}
                                onChange={handleChange}
                                min={formData.start_date || undefined}
                                className={inputClasses}
                            />
                        </div>

                    </div>

                    {/* Progress */}
                    <div className="space-y-2">
                        <label className={labelClasses}>
                            Progress: {formData.progress}%
                        </label>

                        <input
                            type="range"
                            name="progress"
                            min="0"
                            max="100"
                            step="5"
                            value={formData.progress}
                            onChange={handleChange}
                            className="w-full accent-blue-500 dark:accent-blue-400"
                        />
                    </div>

                    {/* Save Button */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="ml-auto flex items-center text-sm justify-center gap-2 bg-gradient-to-br from-blue-500 to-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
                    >
                        <Save className="size-4" />
                        {isSubmitting ? "Saving..." : "Save Changes"}
                    </button>

                </form>
            </div>

            {/* Team Members */}
            <div className="space-y-6">
                <div className={cardClasses}>

                    <div className="flex items-center justify-between gap-4">
                        <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-300">
                            Team Members
                            <span className="text-sm text-zinc-600 dark:text-zinc-400 ml-1">
                                ({members.length})
                            </span>
                        </h2>

                        <button
                            type="button"
                            onClick={() => setIsDialogOpen(true)}
                            className="p-2 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                            <Plus className="size-4 text-zinc-900 dark:text-zinc-300" />
                        </button>

                        <AddProjectMember
                            isDialogOpen={isDialogOpen}
                            setIsDialogOpen={setIsDialogOpen}
                        />
                    </div>

                    {/* Member List */}
                    {members.length > 0 ? (
                        <div className="space-y-2 mt-4 max-h-40 overflow-y-auto">

                            {members.map((member, index) => (
                                <div
                                    key={member.user?.id || index}
                                    className="flex items-center justify-between gap-3 px-3 py-2 rounded dark:bg-zinc-800 text-sm text-zinc-900 dark:text-zinc-300"
                                >
                                    <span className="truncate">
                                        {member.user?.email || member.user?.name || "Unknown"}
                                    </span>

                                    {project?.team_lead &&
                                        project.team_lead === member.user?.id && (
                                            <span className="shrink-0 px-2 py-0.5 rounded-xs ring ring-zinc-200 dark:ring-zinc-600">
                                                Team Lead
                                            </span>
                                        )}
                                </div>
                            ))}

                        </div>
                    ) : (
                        <p className="text-sm text-zinc-500 mt-4">
                            No team members added yet.
                        </p>
                    )}

                </div>
            </div>

        </div>
    );
}
