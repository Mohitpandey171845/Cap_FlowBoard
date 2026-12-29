
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
    SearchIcon,
    PanelLeft,
    MoonIcon,
    SunIcon,
    UserRound,
    Settings,
    LogOut,
    ChevronDown,
    Bell,
    CheckCheck,
    X,
    MessageCircle,
    ListTodo,
    FolderOpen
} from 'lucide-react'

import { useDispatch, useSelector } from 'react-redux'
import { toggleTheme } from '../features/themeSlice'

const Navbar = ({ setIsSidebarOpen }) => {
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const { theme } = useSelector(state => state.theme)
    const profile = useSelector(state => state.profile.profile)

    const currentWorkspace = useSelector(
        state => state.workspace.currentWorkspace
    )

    const [isProfileOpen, setIsProfileOpen] = useState(false)
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)

    const [searchQuery, setSearchQuery] = useState('')
    const [isSearchOpen, setIsSearchOpen] = useState(false)

    const [readNotifications, setReadNotifications] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem('flowboardReadNotifications') || '[]'
            )
        } catch {
            return []
        }
    })

    const [clearedNotifications, setClearedNotifications] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem('flowboardClearedNotifications') || '[]'
            )
        } catch {
            return []
        }
    })

    const profileRef = useRef(null)
    const notificationRef = useRef(null)
    const searchRef = useRef(null)

    useEffect(() => {
        localStorage.setItem(
            'flowboardReadNotifications',
            JSON.stringify(readNotifications)
        )
    }, [readNotifications])

    useEffect(() => {
        localStorage.setItem(
            'flowboardClearedNotifications',
            JSON.stringify(clearedNotifications)
        )
    }, [clearedNotifications])

    // Search projects and tasks
    const searchResults = useMemo(() => {
        const query = searchQuery.trim().toLowerCase()

        if (!query || !currentWorkspace) return []

        const results = []

        currentWorkspace.projects?.forEach(project => {
            const projectText = [
                project.name,
                project.description
            ].filter(Boolean).join(' ').toLowerCase()

            if (projectText.includes(query)) {
                results.push({
                    id: project.id,
                    title: project.name,
                    description: project.description || 'Project',
                    type: 'project',
                    projectId: project.id
                })
            }

            project.tasks?.forEach(task => {
                const taskText = [
                    task.title,
                    task.description
                ].filter(Boolean).join(' ').toLowerCase()

                if (taskText.includes(query)) {
                    results.push({
                        id: task.id,
                        title: task.title,
                        description: project.name,
                        type: 'task',
                        projectId: project.id,
                        taskId: task.id
                    })
                }
            })
        })

        return results.slice(0, 8)
    }, [searchQuery, currentWorkspace])

    const handleSearchResultClick = result => {
        setSearchQuery('')
        setIsSearchOpen(false)

        if (result.type === 'project') {
            navigate(`/projectsDetail?id=${result.projectId}&tab=tasks`)
        } else {
            navigate(
                `/taskDetails?projectId=${result.projectId}&taskId=${result.taskId}`
            )
        }
    }

    const notifications = useMemo(() => {
        const activity = []

        currentWorkspace?.projects?.forEach(project => {
            project.tasks?.forEach(task => {
                if (task.createdAt) {
                    activity.push({
                        id: `task-${task.id}`,
                        type: 'task',
                        title: 'Task created',
                        message: task.title,
                        date: task.createdAt,
                        projectName: project.name,
                        projectId: project.id,
                        taskId: task.id
                    })
                }

                task.comments?.forEach(comment => {
                    activity.push({
                        id: `comment-${comment.id}`,
                        type: 'comment',
                        title: `${comment.user?.name || 'Someone'} commented`,
                        message: comment.content,
                        date: comment.createdAt,
                        projectName: project.name,
                        projectId: project.id,
                        taskId: task.id
                    })
                })
            })
        })

        return activity
            .filter(item => !clearedNotifications.includes(item.id))
            .sort(
                (a, b) =>
                    new Date(b.date).getTime() -
                    new Date(a.date).getTime()
            )
    }, [currentWorkspace, clearedNotifications])

    const unreadCount = notifications.filter(
        notification => !readNotifications.includes(notification.id)
    ).length

    useEffect(() => {
        const handleClickOutside = event => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setIsProfileOpen(false)
            }

            if (
                notificationRef.current &&
                !notificationRef.current.contains(event.target)
            ) {
                setIsNotificationsOpen(false)
            }

            if (
                searchRef.current &&
                !searchRef.current.contains(event.target)
            ) {
                setIsSearchOpen(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)

        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [])

    const handleProfileClick = () => {
        setIsProfileOpen(false)
        navigate('/profile')
    }

    const handleSettingsClick = () => {
        setIsProfileOpen(false)
        navigate('/settings')
    }

    const handleMarkAllRead = () => {
        setReadNotifications(prev => [
            ...new Set([
                ...prev,
                ...notifications.map(item => item.id)
            ])
        ])
    }

    const handleClearNotifications = () => {
        setClearedNotifications(prev => [
            ...new Set([
                ...prev,
                ...notifications.map(item => item.id)
            ])
        ])
    }

    const handleNotificationClick = notification => {
        setReadNotifications(prev => [
            ...new Set([...prev, notification.id])
        ])

        setIsNotificationsOpen(false)

        navigate(
            `/taskDetails?projectId=${notification.projectId}&taskId=${notification.taskId}`
        )
    }

    const formatNotificationDate = date => {
        if (!date) return ''

        const notificationDate = new Date(date)

        if (Number.isNaN(notificationDate.getTime())) return ''

        return notificationDate.toLocaleString([], {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    return (
        <div className="w-full bg-white dark:bg-zinc-900 border-b border-gray-200 dark:border-zinc-800 px-6 xl:px-16 py-3 flex-shrink-0">

            <div className="flex items-center justify-between max-w-6xl mx-auto">

                {/* Left Section */}
                <div className="flex items-center gap-4 min-w-0 flex-1">

                    <button
                        onClick={() => setIsSidebarOpen(prev => !prev)}
                        aria-label="Toggle sidebar"
                        className="sm:hidden p-2 rounded-lg transition-colors text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-zinc-800"
                    >
                        <PanelLeft size={20} />
                    </button>

                    {/* Functional Search */}
                    <div className="relative flex-1 max-w-sm" ref={searchRef}>

                        <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-400 size-3.5" />

                        <input
                            type="text"
                            value={searchQuery}
                            onChange={event => {
                                setSearchQuery(event.target.value)
                                setIsSearchOpen(true)
                            }}
                            onFocus={() => setIsSearchOpen(true)}
                            onKeyDown={event => {
                                if (event.key === 'Escape') {
                                    setIsSearchOpen(false)
                                }

                                if (
                                    event.key === 'Enter' &&
                                    searchResults.length > 0
                                ) {
                                    handleSearchResultClick(searchResults[0])
                                }
                            }}
                            placeholder="Search projects, tasks..."
                            aria-label="Search projects and tasks"
                            className="pl-8 pr-4 py-2 w-full bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 rounded-md text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition"
                        />

                        {isSearchOpen && searchQuery.trim() && (
                            <div className="absolute top-full left-0 mt-2 w-full min-w-64 z-50 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-lg shadow-xl overflow-hidden">

                                <div className="px-3 py-2 border-b border-gray-100 dark:border-zinc-700">
                                    <p className="text-xs font-medium text-gray-500 dark:text-zinc-400">
                                        Search Results ({searchResults.length})
                                    </p>
                                </div>

                                {searchResults.length > 0 ? (
                                    <div className="max-h-80 overflow-y-auto">
                                        {searchResults.map(result => (
                                            <button
                                                key={`${result.type}-${result.id}`}
                                                onClick={() => handleSearchResultClick(result)}
                                                className="w-full flex items-center gap-3 px-3 py-3 text-left hover:bg-gray-50 dark:hover:bg-zinc-800 transition"
                                            >
                                                <div className="size-8 shrink-0 flex items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                                                    {result.type === 'project' ? (
                                                        <FolderOpen size={16} />
                                                    ) : (
                                                        <ListTodo size={16} />
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-medium text-gray-800 dark:text-white truncate">
                                                        {result.title}
                                                    </p>

                                                    <p className="text-xs text-gray-500 dark:text-zinc-400 truncate mt-1">
                                                        {result.description}
                                                    </p>
                                                </div>

                                                <span className="text-[10px] uppercase text-gray-400">
                                                    {result.type}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500 dark:text-zinc-400 text-center py-6">
                                        No matching projects or tasks
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Section */}
                <div className="flex items-center gap-3">

                    {/* Theme Toggle */}
                    <button
                        onClick={() => dispatch(toggleTheme())}
                        aria-label="Toggle theme"
                        className="size-8 flex items-center justify-center bg-white dark:bg-zinc-800 shadow rounded-lg transition hover:scale-105 active:scale-95"
                    >
                        {theme === 'light' ? (
                            <MoonIcon className="size-4 text-gray-800 dark:text-gray-200" />
                        ) : (
                            <SunIcon className="size-4 text-yellow-400" />
                        )}
                    </button>

                    {/* Notification Center */}
                    <div className="relative" ref={notificationRef}>

                        <button
                            onClick={() => {
                                setIsNotificationsOpen(prev => !prev)
                                setIsProfileOpen(false)
                                setIsSearchOpen(false)
                            }}
                            aria-label="Open notifications"
                            aria-expanded={isNotificationsOpen}
                            className="relative size-8 flex items-center justify-center rounded-lg bg-white dark:bg-zinc-800 shadow hover:bg-gray-100 dark:hover:bg-zinc-700 transition"
                        >
                            <Bell className="size-4 text-gray-700 dark:text-gray-200" />

                            {unreadCount > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-semibold">
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </span>
                            )}
                        </button>

                        {isNotificationsOpen && (
                            <div className="absolute right-0 top-12 z-50 w-[340px] sm:w-[390px] max-w-[90vw] bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-xl shadow-xl overflow-hidden">

                                <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-zinc-700">
                                    <div>
                                        <h3 className="font-semibold text-sm text-gray-900 dark:text-white">
                                            Notifications
                                        </h3>

                                        <p className="text-xs text-gray-500 dark:text-zinc-400 mt-1">
                                            {unreadCount} unread notifications
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => setIsNotificationsOpen(false)}
                                        aria-label="Close notifications"
                                        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-zinc-800"
                                    >
                                        <X size={17} />
                                    </button>
                                </div>

                                <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 dark:border-zinc-700">

                                    <button
                                        onClick={handleMarkAllRead}
                                        className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                                    >
                                        <CheckCheck size={14} />
                                        Mark all as read
                                    </button>

                                    <button
                                        onClick={handleClearNotifications}
                                        className="text-xs text-gray-500 hover:text-red-500"
                                    >
                                        Clear all
                                    </button>
                                </div>

                                <div className="max-h-[360px] overflow-y-auto">
                                    {notifications.length > 0 ? (
                                        notifications.map(notification => {
                                            const isRead = readNotifications.includes(
                                                notification.id
                                            )

                                            return (
                                                <button
                                                    key={notification.id}
                                                    onClick={() => handleNotificationClick(notification)}
                                                    className={`w-full text-left flex gap-3 p-4 border-b border-gray-100 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-800 transition ${
                                                        !isRead
                                                            ? 'bg-blue-50/50 dark:bg-blue-900/10'
                                                            : ''
                                                    }`}
                                                >
                                                    <div className="size-9 shrink-0 flex items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                                                        {notification.type === 'comment' ? (
                                                            <MessageCircle size={17} />
                                                        ) : (
                                                            <ListTodo size={17} />
                                                        )}
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                                {notification.title}
                                                            </p>

                                                            {!isRead && (
                                                                <span className="size-2 rounded-full bg-blue-600 shrink-0" />
                                                            )}
                                                        </div>

                                                        <p className="text-xs text-gray-600 dark:text-zinc-400 mt-1 line-clamp-2">
                                                            {notification.message}
                                                        </p>

                                                        <p className="text-[11px] text-gray-400 mt-2">
                                                            {notification.projectName}
                                                        </p>

                                                        <p className="text-[11px] text-gray-400 mt-1">
                                                            {formatNotificationDate(notification.date)}
                                                        </p>
                                                    </div>
                                                </button>
                                            )
                                        })
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                                            <Bell className="size-8 text-gray-300 dark:text-zinc-600 mb-3" />

                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                No notifications
                                            </p>

                                            <p className="text-xs text-gray-400 mt-1">
                                                You're all caught up!
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Profile Dropdown */}
                    <div className="relative" ref={profileRef}>

                        <button
                            onClick={() => {
                                setIsProfileOpen(prev => !prev)
                                setIsNotificationsOpen(false)
                                setIsSearchOpen(false)
                            }}
                            aria-label="Open profile menu"
                            aria-expanded={isProfileOpen}
                            className="flex items-center gap-2 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition"
                        >
                            <img
                                src={profile?.image}
                                alt="User Avatar"
                                className="size-8 rounded-full object-cover"
                            />

                            <ChevronDown
                                className={`size-4 text-gray-500 dark:text-gray-300 transition-transform ${
                                    isProfileOpen ? 'rotate-180' : ''
                                }`}
                            />
                        </button>

                        {isProfileOpen && (
                            <div className="absolute right-0 top-12 z-50 w-64 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-xl shadow-xl overflow-hidden">

                                <div className="p-4 border-b border-gray-100 dark:border-zinc-700">
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={profile?.image}
                                            alt="User Avatar"
                                            className="size-10 rounded-full object-cover"
                                        />

                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                                {profile?.name || 'User'}
                                            </p>

                                            <p className="text-xs text-gray-500 dark:text-zinc-400 mt-1 truncate">
                                                {profile?.email || ''}
                                            </p>
                                        </div>
                                    </div>

                                    <span className="inline-block mt-3 px-2 py-1 text-xs rounded-md bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                                        {profile?.role || 'Member'}
                                    </span>
                                </div>

                                <div className="p-2">
                                    <button
                                        onClick={handleProfileClick}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition"
                                    >
                                        <UserRound size={17} />
                                        My Profile
                                    </button>

                                    <button
                                        onClick={handleSettingsClick}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition"
                                    >
                                        <Settings size={17} />
                                        Account Settings
                                    </button>

                                    <div className="my-2 border-t border-gray-100 dark:border-zinc-700" />

                                    <button
                                        onClick={() => setIsProfileOpen(false)}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                                    >
                                        <LogOut size={17} />
                                        Sign Out (Demo)
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Navbar
