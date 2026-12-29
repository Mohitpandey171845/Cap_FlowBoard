
import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setCurrentWorkspace } from "../features/workspaceSlice";

function WorkspaceDropdown() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const dropdownRef = useRef(null);

    const workspaces = useSelector(
        state => state.workspace.workspaces || []
    );

    const currentWorkspace = useSelector(
        state => state.workspace.currentWorkspace
    );

    const [isOpen, setIsOpen] = useState(false);

    // Select a workspace
    const onSelectWorkspace = (workspaceId) => {
        if (workspaceId === currentWorkspace?.id) {
            setIsOpen(false);
            return;
        }

        dispatch(setCurrentWorkspace(workspaceId));
        setIsOpen(false);
        navigate("/");
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    return (
        <div className="relative m-4" ref={dropdownRef}>

            {/* Current workspace */}
            <button
                type="button"
                onClick={() => setIsOpen(prev => !prev)}
                aria-expanded={isOpen}
                aria-haspopup="true"
                className="w-full flex items-center justify-between p-3 h-auto text-left rounded hover:bg-gray-100 dark:hover:bg-zinc-800"
            >
                <div className="flex items-center gap-3 min-w-0">
                    <img
                        src={currentWorkspace?.image_url}
                        alt={currentWorkspace?.name || "Workspace"}
                        className="w-8 h-8 rounded shadow object-cover"
                    />

                    <div className="min-w-0 flex-1">
                        <p className="font-semibold text-gray-800 dark:text-white text-sm truncate">
                            {currentWorkspace?.name || "Select Workspace"}
                        </p>

                        <p className="text-xs text-gray-500 dark:text-zinc-400 truncate">
                            {workspaces.length} workspace
                            {workspaces.length !== 1 ? "s" : ""}
                        </p>
                    </div>
                </div>

                <ChevronDown
                    className={`w-4 h-4 text-gray-500 dark:text-zinc-400 flex-shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                    }`}
                />
            </button>

            {/* Workspace list */}
            {isOpen && (
                <div className="absolute z-50 w-64 max-w-[calc(100vw-2rem)] bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded shadow-lg top-full left-0">

                    <div className="p-2">
                        <p className="text-xs text-gray-500 dark:text-zinc-400 uppercase tracking-wider mb-2 px-2">
                            Workspaces
                        </p>

                        {workspaces.length > 0 ? (
                            workspaces.map((workspace) => {
                                const memberCount = Array.isArray(workspace.members)
                                    ? workspace.members.length
                                    : workspace.membersCount || 0;

                                const isSelected =
                                    currentWorkspace?.id === workspace.id;

                                return (
                                    <button
                                        type="button"
                                        key={workspace.id}
                                        onClick={() =>
                                            onSelectWorkspace(workspace.id)
                                        }
                                        className="w-full flex items-center gap-3 p-2 text-left rounded hover:bg-gray-100 dark:hover:bg-zinc-800"
                                    >
                                        <img
                                            src={workspace.image_url}
                                            alt={workspace.name}
                                            className="w-6 h-6 rounded object-cover"
                                        />

                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-800 dark:text-white truncate">
                                                {workspace.name}
                                            </p>

                                            <p className="text-xs text-gray-500 dark:text-zinc-400 truncate">
                                                {memberCount} members
                                            </p>
                                        </div>

                                        {isSelected && (
                                            <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                                        )}
                                    </button>
                                );
                            })
                        ) : (
                            <p className="text-sm text-gray-500 dark:text-zinc-400 px-2 py-3">
                                No workspaces available.
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default WorkspaceDropdown;
