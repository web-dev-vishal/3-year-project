import React from 'react'
import { Home, Search, PlusSquare, Play } from "lucide-react"
import dp from "../assets/dp.webp"
import { useNavigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { cn } from '../lib/utils'

function Nav() {
    const navigate = useNavigate()
    const location = useLocation()
    const { userData } = useSelector(state => state.user)

    const navItems = [
        { icon: Home, path: "/" },
        { icon: Search, path: "/search" },
        { icon: PlusSquare, path: "/upload" },
        { icon: Play, path: "/loops" },
    ]

    return (
        <div className='lg:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-[100]'>
            <div className='flex items-center gap-1 px-3 py-2.5 bg-surface/90 backdrop-blur-2xl border border-white/[0.08] rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.5)]'>
                {navItems.map((item, idx) => {
                    const isActive = location.pathname === item.path
                    return (
                        <motion.button
                            key={idx}
                            whileTap={{ scale: 0.88 }}
                            onClick={() => navigate(item.path)}
                            className={cn(
                                'relative p-3 rounded-xl transition-all duration-200',
                                isActive ? 'bg-white/10 text-white' : 'text-gray-600 hover:text-gray-300'
                            )}
                        >
                            <item.icon size={22} strokeWidth={isActive ? 2.5 : 1.8} />
                            {isActive && (
                                <motion.div
                                    layoutId="nav-indicator"
                                    className='absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full'
                                />
                            )}
                        </motion.button>
                    )
                })}

                <div className='w-px h-6 bg-white/10 mx-1' />

                <motion.button
                    whileTap={{ scale: 0.88 }}
                    onClick={() => navigate(`/profile/${userData?.userName}`)}
                    className={cn(
                        'p-1 rounded-xl transition-all',
                        location.pathname.includes('/profile/') ? 'ring-2 ring-primary' : 'ring-1 ring-white/10'
                    )}
                >
                    <img
                        src={userData?.profileImage || dp}
                        alt="Profile"
                        className='w-7 h-7 object-cover rounded-lg bg-surface'
                    />
                </motion.button>
            </div>
        </div>
    )
}

export default Nav
