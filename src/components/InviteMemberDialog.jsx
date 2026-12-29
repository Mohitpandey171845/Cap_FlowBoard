
import { useState } from "react";
import { Mail, UserPlus, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { updateWorkspace } from "../features/workspaceSlice";

const InviteMemberDialog = ({ isDialogOpen, setIsDialogOpen }) => {
    const dispatch = useDispatch();

    const currentWorkspace = useSelector(
        (state) => state.workspace?.currentWorkspace
    );

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        role: "MEMBER",
    });

    const handleClose = () => {
        setFormData({ email: "", role: "MEMBER" });
        setIsDialogOpen(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!currentWorkspace) {
            toast.error("No workspace selected");
            return;
        }

        const email = formData.email.trim().toLowerCase();

        if (!email) {
            toast.error("Please enter an email address");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            toast.error("Please enter a valid email address");
            return;
        }

        const existingMember = currentWorkspace.members?.some(
            (member) =>
                member?.user?.email?.toLowerCase() === email
        );

        if (existingMember) {
            toast.error("This user is already a workspace member");
            return;
        }

        setIsSubmitting(true);

        try {
            const memberId = crypto.randomUUID();
            const memberName = email.split("@")[0]
                .replace(/[._-]/g, " ")
                .replace(/\b\w/g, (char) => char.toUpperCase());

            const newMember = {
                id: memberId,
                role: formData.role,
                user: {
                    id: memberId,
                    name: memberName,
                    email,
                    image: "",
                },
            };

            dispatch(
                updateWorkspace({
                    ...currentWorkspace,
                    members: [
                        ...(currentWorkspace.members || []),
                        newMember,
                    ],
                })
            );

            toast.success("Demo member added to workspace");
            handleClose();
        } catch (error) {
            console.error("Unable to add workspace member:", error);
            toast.error("Unable to add member");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isDialogOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-lg bg-white dark:bg-zinc-900 shadow-xl">

                <div className="flex items-center justify-between border-b border-gray-200 dark:border-zinc-800 p-5">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Invite Team Member
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
                            Add a member to your workspace
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        className="p-2 rounded-md text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800"
                    >
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-5">

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">
                            Email Address
                        </label>

                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />

                            <input
                                type="email"
                                required
                                value={formData.email}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        email: e.target.value,
                                    })
                                }
                                placeholder="member@example.com"
                                className="w-full pl-10 pr-3 py-2.5 text-sm rounded-md border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">
                            Workspace Role
                        </label>

                        <select
                            value={formData.role}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    role: e.target.value,
                                })
                            }
                            className="w-full px-3 py-2.5 text-sm rounded-md border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                        >
                            <option value="MEMBER">Member</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>

                    <p className="text-xs text-gray-500 dark:text-zinc-400">
                        Demo mode: this adds the member locally. No invitation email will be sent.
                    </p>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="px-4 py-2 text-sm rounded-md border border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-800"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex items-center gap-2 px-4 py-2 text-sm rounded-md bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                        >
                            <UserPlus size={16} />
                            {isSubmitting ? "Adding..." : "Add Member"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default InviteMemberDialog;
