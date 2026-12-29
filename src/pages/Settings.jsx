
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toggleTheme } from '../features/themeSlice'
import {
    Bell,
    User,
    Palette,
    ShieldCheck,
    Moon,
    Sun,
    Mail,
    Monitor
} from 'lucide-react'
import toast from 'react-hot-toast'

const Settings = () => {
    const dispatch = useDispatch()
    const { theme } = useSelector(state => state.theme)

    const [language, setLanguage] = useState('English')
    const [timezone, setTimezone] = useState('Asia/Kolkata')

    const [notifications, setNotifications] = useState({
        email: true,
        projectUpdates: true,
        taskReminders: true,
        teamActivity: false
    })

    const handleNotificationChange = (key) => {
        setNotifications(prev => ({
            ...prev,
            [key]: !prev[key]
        }))
    }

    const handleSavePreferences = () => {
        toast.success('Preferences updated for this session!')
    }

    const handleThemeChange = () => {
        dispatch(toggleTheme())
        toast.success('Appearance updated!')
    }

    return (
        <div className="flex-1 p-4 md:p-8">
            <div className="max-w-4xl mx-auto space-y-7">

                <div>
                    <h1 className="text-2xl font-semibold">Account Settings</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Manage your preferences and customize your FlowBoard experience.
                    </p>
                </div>

                {/* Account Preferences */}
                <section className="bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 rounded-xl p-5 md:p-6">
                    <div className="flex items-center gap-3 mb-5">
                        <User size={20} />
                        <div>
                            <h2 className="font-semibold">Account Preferences</h2>
                            <p className="text-sm text-gray-500">
                                Customize your language and regional settings.
                            </p>
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Language
                            </label>
                            <select
                                value={language}
                                onChange={e => setLanguage(e.target.value)}
                                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-2.5 bg-transparent outline-none"
                            >
                                <option value="English">English</option>
                                <option value="Hindi">Hindi</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Time Zone
                            </label>
                            <select
                                value={timezone}
                                onChange={e => setTimezone(e.target.value)}
                                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-2.5 bg-transparent outline-none"
                            >
                                <option value="Asia/Kolkata">India (IST)</option>
                                <option value="UTC">UTC</option>
                                <option value="America/New_York">New York</option>
                                <option value="Europe/London">London</option>
                            </select>
                        </div>
                    </div>

                    <button
                        onClick={handleSavePreferences}
                        className="mt-5 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm"
                    >
                        Save Preferences
                    </button>
                </section>

                {/* Notifications */}
                <section className="bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 rounded-xl p-5 md:p-6">
                    <div className="flex items-center gap-3 mb-5">
                        <Bell size={20} />
                        <div>
                            <h2 className="font-semibold">Notifications</h2>
                            <p className="text-sm text-gray-500">
                                Choose which updates you want to receive.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {[
                            { key: 'email', label: 'Email Notifications', description: 'Receive important updates through email.' },
                            { key: 'projectUpdates', label: 'Project Updates', description: 'Get notified about project progress.' },
                            { key: 'taskReminders', label: 'Task Reminders', description: 'Receive reminders about pending tasks.' },
                            { key: 'teamActivity', label: 'Team Activity', description: 'Get updates about team member activities.' }
                        ].map(item => (
                            <div key={item.key} className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-medium">{item.label}</p>
                                    <p className="text-xs text-gray-500 mt-1">{item.description}</p>
                                </div>

                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={notifications[item.key]}
                                    onClick={() => handleNotificationChange(item.key)}
                                    className={`w-11 h-6 rounded-full relative transition ${
                                        notifications[item.key] ? 'bg-blue-600' : 'bg-gray-300'
                                    }`}
                                >
                                    <span
                                        className={`absolute top-1 w-4 h-4 rounded-full bg-white transition ${
                                            notifications[item.key] ? 'left-6' : 'left-1'
                                        }`}
                                    />
                                </button>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Appearance */}
                <section className="bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 rounded-xl p-5 md:p-6">
                    <div className="flex items-center gap-3 mb-5">
                        <Palette size={20} />
                        <div>
                            <h2 className="font-semibold">Appearance</h2>
                            <p className="text-sm text-gray-500">
                                Choose how FlowBoard looks on your device.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
                            <div>
                                <p className="text-sm font-medium">
                                    {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    Switch between light and dark themes.
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleThemeChange}
                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            Switch Theme
                        </button>
                    </div>
                </section>

                {/* Security */}
                <section className="bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 rounded-xl p-5 md:p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <ShieldCheck size={20} />
                        <div>
                            <h2 className="font-semibold">Security</h2>
                            <p className="text-sm text-gray-500">
                                Account security information.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-800">
                        <Mail size={19} className="mt-0.5" />
                        <div>
                            <p className="text-sm font-medium">Authentication</p>
                            <p className="text-xs text-gray-500 mt-1">
                                FlowBoard is currently running in demo mode.
                                Password management and secure sign-in will be
                                available after backend authentication is integrated.
                            </p>
                        </div>
                    </div>
                </section>

                <p className="text-xs text-gray-500">
                    Demo note: Preferences and notification selections are currently
                    stored in component state and will reset after refreshing the page.
                </p>

            </div>
        </div>
    )
}

export default Settings
