
import { useState, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import {
    UserRound,
    Mail,
    ShieldCheck,
    Camera,
    Save,
    X
} from 'lucide-react'

import { updateProfile } from '../features/profileSlice'

const Profile = () => {
    const dispatch = useDispatch()
    const profile = useSelector(state => state.profile.profile)

    const [isEditing, setIsEditing] = useState(false)
    const [draft, setDraft] = useState(profile)

    const fileInputRef = useRef(null)

    // Keep draft synchronized with Redux profile
    useEffect(() => {
        setDraft(profile)
    }, [profile])

    // Handle text input changes
    const handleChange = (e) => {
        const { name, value } = e.target

        setDraft(prev => ({
            ...prev,
            [name]: value
        }))
    }

    // Handle profile photo upload
    const handleImageChange = (e) => {
        const file = e.target.files?.[0]

        if (!file) return

        if (!file.type.startsWith('image/')) {
            toast.error('Please select a valid image.')
            return
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error('Image size must be below 2 MB.')
            return
        }

        const reader = new FileReader()

        reader.onload = () => {
            setDraft(prev => ({
                ...prev,
                image: reader.result
            }))
        }

        reader.readAsDataURL(file)
        e.target.value = ''
    }

    // Save profile changes
    const handleSave = () => {
        if (!draft.name.trim() || !draft.email.trim()) {
            toast.error('Name and email are required.')
            return
        }

        dispatch(updateProfile({
            ...draft,
            name: draft.name.trim(),
            email: draft.email.trim()
        }))

        setIsEditing(false)
        toast.success('Profile updated successfully!')
    }

    // Discard unsaved changes
    const handleCancel = () => {
        setDraft(profile)
        setIsEditing(false)
        toast('Changes discarded.')
    }

    return (
        <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-zinc-950 p-5 sm:p-8">
            <div className="max-w-4xl mx-auto">

                {/* Page Heading */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        My Profile
                    </h1>

                    <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
                        Manage your personal information and account details.
                    </p>
                </div>

                {/* Profile Card */}
                <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl overflow-hidden">

                    {/* Profile Banner */}
                    <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-500" />

                    <div className="px-6 sm:px-8 pb-8">

                        {/* Profile Header */}
                        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-12 mb-8">

                            <div className="flex items-end gap-4">

                                {/* Profile Image */}
                                <div className="relative">
                                    <img
                                        src={draft.image}
                                        alt="Profile"
                                        className="size-24 rounded-2xl object-cover border-4 border-white dark:border-zinc-900 shadow-md"
                                    />

                                    {isEditing && (
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="absolute bottom-1 right-1 size-8 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-md"
                                            title="Change profile photo"
                                        >
                                            <Camera size={16} />
                                        </button>
                                    )}

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                </div>

                                <div className="pb-1">
                                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                        {draft.name}
                                    </h2>

                                    <p className="text-sm text-gray-500 dark:text-zinc-400">
                                        {draft.role}
                                    </p>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2">

                                {isEditing && (
                                    <button
                                        onClick={handleCancel}
                                        className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-200 text-sm hover:bg-gray-100 dark:hover:bg-zinc-800 transition"
                                    >
                                        <X size={16} />
                                        Cancel
                                    </button>
                                )}

                                <button
                                    onClick={() => {
                                        if (isEditing) {
                                            handleSave()
                                        } else {
                                            setDraft(profile)
                                            setIsEditing(true)
                                        }
                                    }}
                                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition"
                                >
                                    {isEditing ? (
                                        <Save size={16} />
                                    ) : (
                                        <UserRound size={16} />
                                    )}

                                    {isEditing ? 'Save Changes' : 'Edit Profile'}
                                </button>
                            </div>
                        </div>

                        {/* Personal Information */}
                        <div className="border-t border-gray-100 dark:border-zinc-800 pt-7">

                            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-5">
                                Personal Information
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

                                {/* Full Name */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">
                                        Full Name
                                    </label>

                                    <div className="relative">
                                        <UserRound className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />

                                        <input
                                            name="name"
                                            value={draft.name}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white text-sm disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">
                                        Email Address
                                    </label>

                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />

                                        <input
                                            name="email"
                                            type="email"
                                            value={draft.email}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white text-sm disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>

                                {/* About */}
                                <div className="sm:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">
                                        About
                                    </label>

                                    <textarea
                                        name="bio"
                                        rows="3"
                                        value={draft.bio}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                        className="w-full px-3 py-2.5 rounded-lg border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white text-sm disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Account Details */}
                        <div className="border-t border-gray-100 dark:border-zinc-800 mt-8 pt-7">

                            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-5">
                                Account Details
                            </h3>

                            <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 dark:bg-zinc-800/70">

                                <div className="size-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                    <ShieldCheck className="size-5 text-blue-600 dark:text-blue-400" />
                                </div>

                                <div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                        Workspace Role
                                    </p>

                                    <p className="text-xs text-gray-500 dark:text-zinc-400 mt-1">
                                        {profile.role}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <p className="text-xs text-gray-400 dark:text-zinc-500 mt-6">
                            Profile changes are currently stored in Redux state. Backend persistence will be added later.
                        </p>

                    </div>
                </div>
            </div>
        </div>
    )
}

export default Profile
