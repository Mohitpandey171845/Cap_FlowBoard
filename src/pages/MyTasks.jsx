
import { useDispatch, useSelector } from 'react-redux'
import { updateTask } from '../features/workspaceSlice'
import { useMemo, useState } from 'react'
import {
    Search,
    ListTodo,
    CalendarDays,
    Flag,
    FolderKanban
} from 'lucide-react'

const MyTasks = () => {
    const dispatch = useDispatch()

    const profile = useSelector(state => state.profile.profile)
    const workspace = useSelector(
        state => state.workspace.currentWorkspace
    )

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('ALL')
    const [priorityFilter, setPriorityFilter] = useState('ALL')

    const currentUser = workspace?.members?.find(
        member =>
            member.user.email.toLowerCase() ===
            profile.email.toLowerCase()
    )?.user

    const allTasks = useMemo(() => {
        if (!workspace?.projects) return []

        return workspace.projects.flatMap(project =>
            project.tasks.map(task => ({
                ...task,
                projectName: project.name,
                projectId: project.id
            }))
        )
    }, [workspace])

    const myTasks = allTasks.filter(
        task => task.assigneeId === currentUser?.id
    )

    const filteredTasks = myTasks.filter(task => {
        const matchesSearch =
            task.title.toLowerCase().includes(search.toLowerCase()) ||
            task.projectName.toLowerCase().includes(search.toLowerCase())

        const matchesStatus =
            statusFilter === 'ALL' || task.status === statusFilter

        const matchesPriority =
            priorityFilter === 'ALL' || task.priority === priorityFilter

        return matchesSearch && matchesStatus && matchesPriority
    })

    const updateStatus = (task, newStatus) => {
        dispatch(updateTask({
            ...task,
            status: newStatus,
            updatedAt: new Date().toISOString()
        }))
    }

    const formatDate = date => {
        if (!date) return 'No due date'

        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        })
    }

    const getPriorityStyle = priority => {
        switch (priority) {
            case 'HIGH':
                return 'bg-red-100 text-red-700'
            case 'MEDIUM':
                return 'bg-yellow-100 text-yellow-700'
            case 'LOW':
                return 'bg-green-100 text-green-700'
            default:
                return 'bg-gray-100 text-gray-600'
        }
    }

    const getStatusStyle = status => {
        switch (status) {
            case 'IN_PROGRESS':
                return 'bg-blue-100 text-blue-700'
            case 'COMPLETED':
                return 'bg-green-100 text-green-700'
            default:
                return 'bg-gray-100 text-gray-700'
        }
    }

    return (
        <div className="flex-1 p-4 md:p-8">
            <div className="max-w-6xl mx-auto space-y-6">

                <div>
                    <h1 className="text-2xl font-semibold">My Tasks</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Manage and track all your assigned tasks.
                    </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        {
                            label: 'Total Tasks',
                            count: myTasks.length,
                            color: 'text-gray-700'
                        },
                        {
                            label: 'To Do',
                            count: myTasks.filter(t => t.status === 'TODO').length,
                            color: 'text-orange-700'
                        },
                        {
                            label: 'In Progress',
                            count: myTasks.filter(t => t.status === 'IN_PROGRESS').length,
                            color: 'text-blue-700'
                        },
                        {
                            label: 'Completed',
                            count: myTasks.filter(t => t.status === 'COMPLETED').length,
                            color: 'text-green-700'
                        }
                    ].map(item => (
                        <div
                            key={item.label}
                            className="bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 rounded-xl p-4"
                        >
                            <p className="text-sm text-gray-500">{item.label}</p>
                            <p className={`text-2xl font-semibold mt-2 ${item.color}`}>
                                {item.count}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="flex flex-col md:flex-row gap-3">
                    <div className="flex items-center gap-2 border border-gray-300 dark:border-gray-600 rounded-lg px-3 flex-1">
                        <Search size={18} className="text-gray-400" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search tasks or projects..."
                            className="w-full py-2.5 outline-none bg-transparent text-sm"
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                        className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2.5 bg-transparent text-sm"
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="TODO">To Do</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                    </select>

                    <select
                        value={priorityFilter}
                        onChange={e => setPriorityFilter(e.target.value)}
                        className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2.5 bg-transparent text-sm"
                    >
                        <option value="ALL">All Priorities</option>
                        <option value="HIGH">High</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="LOW">Low</option>
                    </select>
                </div>

                <div className="space-y-3">
                    {filteredTasks.length > 0 ? (
                        filteredTasks.map(task => (
                            <div
                                key={task.id}
                                className="bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 rounded-xl p-4 md:p-5"
                            >
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                                    <div className="space-y-2">
                                        <h3 className="font-semibold">
                                            {task.title}
                                        </h3>

                                        <p className="text-sm text-gray-500">
                                            {task.description}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                                            <span className="flex items-center gap-1">
                                                <FolderKanban size={14} />
                                                {task.projectName}
                                            </span>

                                            <span className="flex items-center gap-1">
                                                <CalendarDays size={14} />
                                                {formatDate(task.due_date)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityStyle(task.priority)}`}>
                                            <Flag size={12} className="inline mr-1" />
                                            {task.priority}
                                        </span>

                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(task.status)}`}>
                                            {task.status.replace('_', ' ')}
                                        </span>

                                        <select
                                            value={task.status}
                                            onChange={e => updateStatus(task, e.target.value)}
                                            className="border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-2 text-xs bg-transparent"
                                            aria-label={`Update status for ${task.title}`}
                                        >
                                            <option value="TODO">To Do</option>
                                            <option value="IN_PROGRESS">In Progress</option>
                                            <option value="COMPLETED">Completed</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-12 bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 rounded-xl">
                            <ListTodo size={35} className="mx-auto text-gray-400 mb-3" />
                            <h3 className="font-medium">No tasks found</h3>
                            <p className="text-sm text-gray-500 mt-1">
                                Try changing your search or filters.
                            </p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    )
}

export default MyTasks
