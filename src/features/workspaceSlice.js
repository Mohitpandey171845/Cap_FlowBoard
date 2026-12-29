
import { createSlice } from '@reduxjs/toolkit'
import { dummyWorkspaces } from '../assets/assets'

// Load saved workspace data when the application starts
const loadWorkspaceState = () => {
    try {
        const savedData = localStorage.getItem('flowboardWorkspace')

        if (savedData) {
            const parsedData = JSON.parse(savedData)
            const workspaces = parsedData.workspaces || dummyWorkspaces

            return {
                workspaces,
                currentWorkspace:
                    workspaces.find(
                        w => w.id === parsedData.currentWorkspaceId
                    ) || workspaces[1] || workspaces[0] || null,
                loading: false
            }
        }
    } catch (error) {
        console.error('Error loading workspace data:', error)
    }

    return {
        workspaces: dummyWorkspaces,
        currentWorkspace: dummyWorkspaces[1] || dummyWorkspaces[0] || null,
        loading: false
    }
}

const initialState = loadWorkspaceState()

const workspaceSlice = createSlice({
    name: 'workspace',
    initialState,

    reducers: {
        setWorkspaces: (state, action) => {
            state.workspaces = action.payload

            state.currentWorkspace =
                action.payload.find(
                    w => w.id === state.currentWorkspace?.id
                ) || action.payload[0] || null
        },

        setCurrentWorkspace: (state, action) => {
            state.currentWorkspace =
                state.workspaces.find(
                    w => w.id === action.payload
                ) || state.currentWorkspace
        },

        addWorkspace: (state, action) => {
            state.workspaces.push(action.payload)
            state.currentWorkspace = action.payload
        },

        updateWorkspace: (state, action) => {
            const index = state.workspaces.findIndex(
                w => w.id === action.payload.id
            )

            if (index !== -1) {
                state.workspaces[index] = action.payload
            }

            if (state.currentWorkspace?.id === action.payload.id) {
                state.currentWorkspace = action.payload
            }
        },

        deleteWorkspace: (state, action) => {
            state.workspaces = state.workspaces.filter(
                w => w.id !== action.payload
            )

            if (state.currentWorkspace?.id === action.payload) {
                state.currentWorkspace = state.workspaces[0] || null
            }
        },

        // Add a new project
        addProject: (state, action) => {
            if (!state.currentWorkspace) return

            const workspace = state.workspaces.find(
                w => w.id === state.currentWorkspace.id
            )

            if (!workspace) return

            workspace.projects.push(action.payload)
            state.currentWorkspace = workspace
        },

        // Update existing project details
        updateProject: (state, action) => {
            const updatedProject = action.payload

            const workspace = state.workspaces.find(
                w => w.id === state.currentWorkspace?.id
            )

            if (!workspace) return

            const projectIndex = workspace.projects.findIndex(
                project => project.id === updatedProject.id
            )

            if (projectIndex !== -1) {
                workspace.projects[projectIndex] = {
                    ...workspace.projects[projectIndex],
                    ...updatedProject
                }
            }

            state.currentWorkspace = workspace
        },

        // Add an existing workspace member to a project
        addProjectMember: (state, action) => {
            const { projectId, member } = action.payload

            const workspace = state.workspaces.find(
                w => w.id === state.currentWorkspace?.id
            )

            if (!workspace) return

            const project = workspace.projects.find(
                p => p.id === projectId
            )

            if (!project) return

            if (!project.members) {
                project.members = []
            }

            const memberId = member?.user?.id || member?.id

            if (!memberId) return

            const alreadyExists = project.members.some(
                existing =>
                    (existing?.user?.id || existing?.id) === memberId
            )

            if (alreadyExists) return

            project.members.push(member)

            state.currentWorkspace = workspace
        },

        // Add a task to a project
        addTask: (state, action) => {
            const workspace = state.workspaces.find(
                w => w.id === state.currentWorkspace?.id
            )

            if (!workspace) return

            const project = workspace.projects.find(
                p => p.id === action.payload.projectId
            )

            if (project) {
                project.tasks.push(action.payload)
            }

            state.currentWorkspace = workspace
        },

        // Update an existing task
        updateTask: (state, action) => {
            const updatedTask = action.payload

            const workspace = state.workspaces.find(
                w => w.id === state.currentWorkspace?.id
            )

            if (!workspace) return

            const project = workspace.projects.find(
                p => p.id === updatedTask.projectId
            )

            if (project) {
                const taskIndex = project.tasks.findIndex(
                    t => t.id === updatedTask.id
                )

                if (taskIndex !== -1) {
                    project.tasks[taskIndex] = {
                        ...project.tasks[taskIndex],
                        ...updatedTask
                    }
                }
            }

            state.currentWorkspace = workspace
        },

        // Delete tasks from a project
        deleteTask: (state, action) => {
            const { projectId, taskIds } = action.payload

            const workspace = state.workspaces.find(
                w => w.id === state.currentWorkspace?.id
            )

            if (!workspace) return

            const project = workspace.projects.find(
                p => p.id === projectId
            )

            if (project) {
                project.tasks = project.tasks.filter(
                    task => !taskIds.includes(task.id)
                )
            }

            state.currentWorkspace = workspace
        }
    }
})

export const {
    setWorkspaces,
    setCurrentWorkspace,
    addWorkspace,
    updateWorkspace,
    deleteWorkspace,
    addProject,
    updateProject,
    addProjectMember,
    addTask,
    updateTask,
    deleteTask
} = workspaceSlice.actions

export default workspaceSlice.reducer
