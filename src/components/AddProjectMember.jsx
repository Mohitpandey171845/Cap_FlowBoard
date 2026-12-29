
import { useEffect, useState } from "react";
import { Mail, UserPlus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

import { addProjectMember } from "../features/workspaceSlice";

const AddProjectMember = ({ isDialogOpen, setIsDialogOpen }) => {
    const dispatch = useDispatch();
    const [searchParams] = useSearchParams();

    const projectId = searchParams.get("id");

    const currentWorkspace = useSelector(
        state => state.workspace?.currentWorkspace
    );

    const project = currentWorkspace?.projects?.find(
        p => p.id === projectId
    );

    const [email, setEmail] = useState("");
    const [isAdding, setIsAdding] = useState(false);

    const projectMembers = project?.members || [];

    // Get IDs of existing project members
    const projectMemberIds = projectMembers.map(
        member => member?.user?.id || member?.id
    );

    // Only show workspace members who are not already in this project
    const availableMembers = (currentWorkspace?.members || []).filter(
        member => {
            const memberId = member?.user?.id || member?.id;

            return memberId && !projectMemberIds.includes(memberId);
        }
    );

    // Reset selection when dialog opens
    useEffect(() => {
        if (isDialogOpen) {
            setEmail("");
            setIsAdding(false);
        }
    }, [isDialogOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!project || !currentWorkspace) {
            toast.error("Project or workspace not found.");
            return;
        }

        if (!email) {
            toast.error("Please select a member.");
            return;
        }

        const selectedMember = availableMembers.find(
            member => member?.user?.email === email
        );

        if (!selectedMember) {
            toast.error("Selected member is unavailable.");
            return;
        }

        setIsAdding(true);

        try {
            dispatch(addProjectMember({
                projectId: project.id,
                member: selectedMember
            }));

            toast.success("Member added to project successfully!");

            setEmail("");
            setIsDialogOpen(false);
        } catch (error) {
            console.error("Unable to add project member:", error);
            toast.error("Unable to add member.");
        } finally {
            setIsAdding(false);
        }
    };

    if (!isDialogOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/20 dark:bg-black/50 backdrop-blur flex items-center justify-center z-50"
            onClick={() => setIsDialogOpen(false)}
        >
            <div
                className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl p-6 w-full max-w-md mx-4 text-zinc-900 dark:text-zinc-200"
                onClick={e => e.stopPropagation()}
            >

                {/* Header */}
                <div className="mb-5">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <UserPlus className="size-5" />
                        Add Member to Project
                    </h2>

                    <p className="text-sm text-zinc-700 dark:text-zinc-400 mt-2">
                        Adding to Project:{" "}
                        <span className="text-blue-600 dark:text-blue-400">
                            {project?.name || "Unknown Project"}
                        </span>
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">

                    <div className="space-y-2">
                        <label
                            htmlFor="project-member-email"
                            className="text-sm font-medium"
                        >
                            Email Address
                        </label>

                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />

                            <select
                                id="project-member-email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="pl-10 mt-1 w-full rounded border border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200 text-sm py-2 focus:outline-none focus:border-blue-500"
                                required
                            >
                                <option value="">
                                    Select a member
                                </option>

                                {availableMembers.map(member => (
                                    <option
                                        key={member.user?.id || member.id}
                                        value={member.user?.email || ""}
                                    >
                                        {member.user?.email || member.email || "Unknown"}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {availableMembers.length === 0 && (
                            <p className="text-xs text-zinc-500">
                                All workspace members are already in this project.
                            </p>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 pt-2">

                        <button
                            type="button"
                            onClick={() => setIsDialogOpen(false)}
                            className="px-5 py-2 text-sm rounded border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={
                                isAdding ||
                                !email ||
                                !project ||
                                availableMembers.length === 0
                            }
                            className="px-5 py-2 text-sm rounded bg-gradient-to-br from-blue-500 to-blue-600 hover:opacity-90 text-white disabled:opacity-50 transition"
                        >
                            {isAdding ? "Adding..." : "Add Member"}
                        </button>

                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddProjectMember;
