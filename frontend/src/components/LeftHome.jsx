import React, { useState } from 'react'
import logo from "../assets/logo2.png"
import dp from "../assets/dp.webp"
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { serverUrl } from '../App'
import { setUserData } from '../redux/userSlice'
import OtherUser from './OtherUser'
import Notifications from '../pages/Notifications'
import { motion, AnimatePresence } from 'framer-motion'
import { LogOut, Home, Play, MessageCircle, Search, Bell, Settings, PlusSquare, User } from "lucide-react"
import { useNavigate, useLocation } from 'react-router-dom'
import { cn } from '../lib/utils'

function LeftHome() {
    const { userData, suggestedUsers, notificationData } = useSelector(state => state.user)
    const [showNotification, setShowNotification] = useState(false)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const location = useLocation()

    const handleLogOut = async () => {
        try {
            await axios.get(`${serverUrl}/api/auth/signout`, { withCredentials: true })
            dispatch(setUserData(null))
            navigate("/signin")
        } catch (error) {
            console.error("Logout error:", error)
        }
    }

    const navItems = [
        { icon: Home, label: "Home", path: "/" },
        { icon: Search, label: "Explore", path: "/search" },
        { icon: PlusSquare, label: "Create", path: "/upload" },
        { icon: Play, label: "Loops", path: "/loops" },
        { icon: MessageCircle, label: "Messages", path: "/messages" },
        { icon: User, label: "Profile", path: `/profile/${userData?.userName}` },
        { icon: Settings, label: "Settings", path: "/editprofile" },
    ]

    const hasUnread = notificationData?.some(noti => !noti.isRead)
    const unreadCount = notificationData?.filter(n => !n.isRead).length || 0

    return (
        <div className={cn(
            "w-[260px] xl:w-[280px] hidden lg:flex flex-col h-screen sticky top-0 bg-background border-r border-white/[0.06]",
            showNotification ? "overflow-hidden" : "overflow-auto scrollbar-hide"
        )}>
            {/* Logo */}
            <div className='px-6 py-6 flex items-center justify-between'>
                <img
                    src={logo}
                    alt="VYBE"
                    className='w-14 cursor-pointer hover:opacity-80 transition-opacity'
                    onClick={() => navigate("/")}
                />
                <button
                    onClick={() => setShowNotification(!showNotification)}
                    className={cn(
                        'relative p-2.5 rounded-xl transition-all duration-200',
                        showNotification
                            ? 'bg-primary/20 text-primary'
                            : 'text-gray-500 hover:bg-white/5 hover:text-white'
                    )}
                >
                    <Bell size={20} />
                    {hasUnread && (
                        <>
                            <span className='absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full' />
                            <span className='absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full animate-pulse-ring' />
                        </>
                    )}
                </button>
            </div>

            <div className='flex-1 flex flex-col justify-between px-4 pb-6'>
                {/* Nav */}
                {!showNotification && (
                    <motion.nav initial={{ opacity: 0 }} animate={{ opacity: 1 }} className='space-y-1'>
                        {navItems.map((item, idx) => {
                            const isActive = location.pathname === item.path
                            return (
                                <button
                                    key={idx}
                                    onClick={() => navigate(item.path)}
                                    className={cn(
                                        "w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 group text-left",
                                        isActive
                                            ? "bg-white/[0.08] text-white"
                                            : "text-gray-500 hover:bg-white/[0.04] hover:text-gray-200"
                                    )}
                                >
                                    <item.icon
                                        size={20}
                                        className={cn(
                                            "transition-colors shrink-0",
                                            isActive ? "text-primary" : "group-hover:text-gray-200"
                                        )}
                                        strokeWidth={isActive ? 2.5 : 2}
                                    />
                                    <span className={cn('text-sm font-semibold', isActive ? 'text-white' : '')}>
                                        {item.label}
                                    </span>
                                    {item.label === "Messages" && unreadCount > 0 && (
                                        <span className='ml-auto text-[10px] font-black bg-accent text-white px-1.5 py-0.5 rounded-full'>
                                            {unreadCount}
                                        </span>
                                    )}
                                </button>
                            )
                        })}
                    </motion.nav>
                )}

                {/* Notifications panel */}
                <AnimatePresence>
                    {showNotification && (
                        <motion.div
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            className='flex-1 h-full overflow-hidden'
                        >
                            <Notifications />
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Bottom user card + suggestions */}
                {!showNotification && (
                    <div className='space-y-6 pt-6 border-t border-white/[0.06]'>
                        {/* Suggestions */}
                        {suggestedUsers && suggestedUsers.length > 0 && (
                            <div className='space-y-3'>
                                <div className='flex items-center justify-between px-1'>
                                    <span className='text-[10px] font-black uppercase tracking-[3px] text-gray-600'>Suggested</span>
                                    <button onClick={() => navigate("/search")} className='text-[10px] font-bold text-primary hover:underline underline-offset-2'>
                                        See all
                                    </button>
                                </div>
                                <div className='space-y-1'>
                                    {suggestedUsers.slice(0, 3).map((user, idx) => (
                                        <OtherUser key={idx} user={user} className="p-2 hover:bg-white/[0.04] rounded-xl" />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* User card */}
                        <div className='flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] group'>
                            <div
                                className='flex items-center gap-3 cursor-pointer min-w-0'
                                onClick={() => navigate(`/profile/${userData.userName}`)}
                            >
                                <div className='relative shrink-0'>
                                    <div className='w-9 h-9 rounded-full overflow-hidden border border-white/10'>
                                        <img src={userData.profileImage || dp} alt="" className='w-full h-full object-cover' />
                                    </div>
                                    <span className='absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-background' />
                                </div>
                                <div className='flex flex-col min-w-0'>
                                    <span className='text-sm font-bold text-white truncate group-hover:text-primary transition-colors'>{userData.userName}</span>
                                    <span className='text-[11px] text-gray-600 truncate'>{userData.name}</span>
                                </div>
                            </div>
                            <button
                                onClick={handleLogOut}
                                className='p-2 text-gray-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all shrink-0'
                                title="Sign out"
                            >
                                <LogOut size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default LeftHome
