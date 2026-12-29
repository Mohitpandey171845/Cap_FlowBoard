
import { useState } from "react";
import { XIcon } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { addProject } from "../features/workspaceSlice";

const initialFormData = {
    name: "",
    description: "",
    status: "PLANNING",
    priority: "MEDIUM",
    start_date: "",
    end_date: "",
    team_members: [],
    team_lead: "",
    progress: 0,
};

const CreateProjectDialog = ({ isDialogOpen, setIsDialogOpen }) => {
    const dispatch = useDispatch();

    const { currentWorkspace } = useSelector(
        (state) => state.workspace
    );

    const [formData, setFormData] = useState(initialFormData);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!currentWorkspace) {
            toast.error("No workspace selected.");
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
            const selectedEmails = [
                ...new Set([
                    ...formData.team_members,
                    ...(formData.team_lead ? [formData.team_lead] : []),
                ]),
            ];

            const selectedMembers = (currentWorkspace.members || [])
                .filter((member) =>
                    selectedEmails.includes(member.user?.email)
                )
                .map((member) => member.user);

            const newProject = {
                id: `project_${Date.now()}`,
                name: formData.name.trim(),
                description: formData.description.trim(),
                status: formData.status,
                priority: formData.priority,
                start_date: formData.start_date || null,
                end_date: formData.end_date || null,
                team_lead: formData.team_lead,
                team_members: formData.team_members,
                members: selectedMembers,
                tasks: [],
                progress: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };

            dispatch(addProject(newProject));

            toast.success("Project created successfully!");

            setFormData(initialFormData);
            setIsDialogOpen(false);
        } catch (error) {
            console.error("Error creating project:", error);
            toast.error("Unable to create project.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const removeTeamMember = (email) => {
        setFormData((prev) => ({
            ...prev,
            team_members: prev.team_members.filter(
                (memberEmail) => memberEmail !== email
            ),
            team_lead:
                prev.team_lead === email ? "" : prev.team_lead,
        }));
    };

    const closeDialog = () => {
        setFormData(initialFormData);
        setIsDialogOpen(false);
    };

    if (!isDialogOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/20 dark:bg-black/60 backdrop-blur flex items-center justify-center text-left z-50 p-4">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto text-zinc-900 dark:text-zinc-200 relative">

                <button
                    type="button"
                    className="absolute top-3 right-3 text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    onClick={closeDialog}
                >
                    <XIcon className="size-5" />
                </button>

                <h2 className="text-xl font-medium mb-1">
                    Create New Project
                </h2>

                {currentWorkspace && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                        In workspace:{" "}
                        <span className="text-blue-600 dark:text-blue-400">
                            {currentWorkspace.name}
                        </span>
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">

                    {/* Project Name */}
                    <div>
                        <label className="block text-sm mb-1">
                            Project Name
                        </label>

                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter project name"
                            className="w-full px-3 py-2 rounded dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 mt-1 text-zinc-900 dark:text-zinc-200 text-sm"
                            required
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm mb-1">
                            Description
                        </label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe your project"
                            className="w-full px-3 py-2 rounded dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 mt-1 text-zinc-900 dark:text-zinc-200 text-sm h-20"
                        />
                    </div>

                    {/* Status and Priority */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm mb-1">
                                Status
                            </label>

                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full px-3 py-2 rounded dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 mt-1 text-zinc-900 dark:text-zinc-200 text-sm"
                            >
                                <option value="PLANNING">Planning</option>
                                <option value="ACTIVE">Active</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="ON_HOLD">On Hold</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm mb-1">
                                Priority
                            </label>

                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                className="w-full px-3 py-2 rounded dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 mt-1 text-zinc-900 dark:text-zinc-200 text-sm"
                            >
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                            </select>
                        </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm mb-1">
                                Start Date
                            </label>

                            <input
                                type="date"
                                name="start_date"
                                value={formData.start_date}
                                onChange={handleChange}
                                className="w-full px-3 py-2 rounded dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 mt-1 text-zinc-900 dark:text-zinc-200 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm mb-1">
                                End Date
                            </label>

                            <input
                                type="date"
                                name="end_date"
                                value={formData.end_date}
                                onChange={handleChange}
                                min={formData.start_date || undefined}
                                className="w-full px-3 py-2 rounded dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 mt-1 text-zinc-900 dark:text-zinc-200 text-sm"
                            />
                        </div>
                    </div>

                    {/* Project Lead */}
                    <div>
                        <label className="block text-sm mb-1">
                            Project Lead
                        </label>

                        <select
                            value={formData.team_lead}
                            onChange={(e) => {
                                const email = e.target.value;

                                setFormData((prev) => ({
                                    ...prev,
                                    team_lead: email,
                                    team_members: email
                                        ? [
                                            ...new Set([
                                                ...prev.team_members,
                                                email,
                                            ]),
                                        ]
                                        : prev.team_members,
                                }));
                            }}
                            className="w-full px-3 py-2 rounded dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 mt-1 text-zinc-900 dark:text-zinc-200 text-sm"
                        >
                            <option value="">No lead</option>

                            {currentWorkspace?.members?.map((member) => (
                                <option
                                    key={member.user.email}
                                    value={member.user.email}
                                >
                                    {member.user.name || member.user.email}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Team Members */}
                    <div>
                        <label className="block text-sm mb-1">
                            Team Members
                        </label>

                        <select
                            value=""
                            onChange={(e) => {
                                const email = e.target.value;

                                if (
                                    email &&
                                    !formData.team_members.includes(email)
                                ) {
                                    setFormData((prev) => ({
                                        ...prev,
                                        team_members: [
                                            ...prev.team_members,
                                            email,
                                        ],
                                    }));
                                }
                            }}
                            className="w-full px-3 py-2 rounded dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 mt-1 text-zinc-900 dark:text-zinc-200 text-sm"
                        >
                            <option value="">
                                Add team members
                            </option>

                            {currentWorkspace?.members
                                ?.filter(
                                    (member) =>
                                        !formData.team_members.includes(
                                            member.user.email
                                        )
                                )
                                .map((member) => (
                                    <option
                                        key={member.user.email}
                                        value={member.user.email}
                                    >
                                        {member.user.name || member.user.email}
                                    </option>
                                ))}
                        </select>

                        {formData.team_members.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                                {formData.team_members.map((email) => (
                                    <div
                                        key={email}
                                        className="flex items-center gap-1 bg-blue-200/50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 px-2 py-1 rounded-md text-sm"
                                    >
                                        {email}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeTeamMember(email)
                                            }
                                            className="ml-1 hover:bg-blue-300/30 dark:hover:bg-blue-500/30 rounded"
                                        >
                                            <XIcon className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 pt-2 text-sm">
                        <button
                            type="button"
                            onClick={closeDialog}
                            className="px-4 py-2 rounded border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting || !currentWorkspace}
                            className="px-4 py-2 rounded bg-gradient-to-br from-blue-500 to-blue-600 text-white dark:text-zinc-200 disabled:opacity-50"
                        >
                            {isSubmitting
                                ? "Creating..."
                                : "Create Project"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateProjectDialog;
