import React from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { setSelectedUser } from '../redux/messageSlice'
import dp from "../assets/dp.webp"
import { motion } from 'framer-motion'
import { cn } from '../lib/utils'

function OnlineUser({ user, size = "md", showName = false }) {
    const navigate = useNavigate()
    const dispatch = useDispatch()

    const sizes = {
        sm: "w-10 h-10",
        md: "w-12 h-12",
        lg: "w-16 h-16"
    }

    const handleClick = () => {
        dispatch(setSelectedUser(user))
        navigate(`/messageArea`)
    }

    if (!user) return null

    return (
        <div className='flex flex-col items-center gap-2 shrink-0'>
            <motion.div 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={cn('relative cursor-pointer group', sizes[size])}
                onClick={handleClick}
            >
                <div className='w-full h-full rounded-full border-2 border-white/10 p-0.5 group-hover:border-primary transition-colors'>
                    <img 
                        src={user.profileImage || dp} 
                        alt={user.userName} 
                        className='w-full h-full rounded-full object-cover bg-surface' 
                    />
                </div>
                <span className='absolute top-0 right-0 w-3 h-3 bg-primary rounded-full border-2 border-black shadow-[0_0_10px_rgba(14,165,233,0.5)]' />
                <span className='absolute top-0 right-0 w-3 h-3 bg-primary rounded-full animate-ping opacity-75' />
            </motion.div>
            {showName && (
                <span className='text-[10px] font-bold text-gray-400 group-hover:text-white transition-colors truncate w-16 text-center'>
                    {user.userName}
                </span>
            )}
        </div>
    )
}

export default OnlineUser
