
import { useState, useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
    ChevronRightIcon,
    SettingsIcon,
    KanbanIcon,
    ChartColumnIcon,
    CalendarIcon,
    ArrowRightIcon
} from 'lucide-react';
import { useSelector } from 'react-redux';

const ProjectSidebar = () => {
    const location = useLocation();
    const [searchParams] = useSearchParams();

    const projects = useSelector(
        state => state.workspace.currentWorkspace?.projects || []
    );

    const [expandedProjects, setExpandedProjects] = useState(new Set());

    const selectedProjectId = searchParams.get('id');

    // Automatically expand the project currently being viewed
    useEffect(() => {
        if (
            location.pathname === '/projectsDetail' &&
            selectedProjectId &&
            projects.some(project => project.id === selectedProjectId)
        ) {
            setExpandedProjects(prev => {
                const next = new Set(prev);
                next.add(selectedProjectId);
                return next;
            });
        }
    }, [selectedProjectId, location.pathname, projects]);

    const getProjectSubItems = (projectId) => [
        {
            title: 'Tasks',
            icon: KanbanIcon,
            url: `/projectsDetail?id=${projectId}&tab=tasks`
        },
        {
            title: 'Analytics',
            icon: ChartColumnIcon,
            url: `/projectsDetail?id=${projectId}&tab=analytics`
        },
        {
            title: 'Calendar',
            icon: CalendarIcon,
            url: `/projectsDetail?id=${projectId}&tab=calendar`
        },
        {
            title: 'Settings',
            icon: SettingsIcon,
            url: `/projectsDetail?id=${projectId}&tab=settings`
        }
    ];

    const toggleProject = (id) => {
        setExpandedProjects(prev => {
            const next = new Set(prev);

            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }

            return next;
        });
    };

    return (
        <div className="mt-6 px-3">

            {/* Projects heading */}
            <div className="flex items-center justify-between px-3 py-2">
                <h3 className="text-xs font-medium text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                    Projects
                </h3>

                <Link
                    to="/projects"
                    aria-label="View all projects"
                    className="size-5 text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-zinc-800 rounded flex items-center justify-center transition-colors duration-200"
                >
                    <ArrowRightIcon className="size-3" />
                </Link>
            </div>

            {/* Project list */}
            <div className="space-y-1 px-3">

                {projects.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-gray-500 dark:text-zinc-500">
                        No projects available
                    </p>
                ) : (
                    projects.map(project => {
                        const isExpanded = expandedProjects.has(project.id);
                        const isSelected = selectedProjectId === project.id;

                        return (
                            <div key={project.id}>

                                {/* Project name */}
                                <button
                                    type="button"
                                    onClick={() => toggleProject(project.id)}
                                    aria-expanded={isExpanded}
                                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors duration-200 text-gray-700 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-white ${
                                        isSelected ? 'bg-gray-100 dark:bg-zinc-800' : ''
                                    }`}
                                >
                                    <ChevronRightIcon
                                        className={`size-3 text-gray-500 dark:text-zinc-400 transition-transform duration-200 ${
                                            isExpanded ? 'rotate-90' : ''
                                        }`}
                                    />

                                    <div className="size-2 rounded-full bg-blue-500 flex-shrink-0" />

                                    <span className="truncate flex-1 text-left text-sm">
                                        {project.name}
                                    </span>
                                </button>

                                {/* Project sections */}
                                {isExpanded && (
                                    <div className="ml-5 mt-1 space-y-1">

                                        {getProjectSubItems(project.id).map(subItem => {
                                            const isActive =
                                                location.pathname === '/projectsDetail' &&
                                                selectedProjectId === project.id &&
                                                searchParams.get('tab') === subItem.title.toLowerCase();

                                            const Icon = subItem.icon;

                                            return (
                                                <Link
                                                    key={subItem.title}
                                                    to={subItem.url}
                                                    className={`flex items-center gap-3 px-3 py-1.5 rounded-lg transition-colors duration-200 text-xs ${
                                                        isActive
                                                            ? 'bg-blue-100 text-blue-600 hover:bg-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:hover:bg-blue-500/20'
                                                            : 'text-gray-600 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-zinc-800'
                                                    }`}
                                                >
                                                    <Icon className="size-3" />
                                                    {subItem.title}
                                                </Link>
                                            );
                                        })}

                                    </div>
                                )}
                            </div>
                        );
                    })
                )}

            </div>
        </div>
    );
};

export default ProjectSidebar;
