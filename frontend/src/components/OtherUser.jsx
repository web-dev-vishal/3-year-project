import React from 'react'
import { useSelector } from 'react-redux'
import dp from "../assets/dp.webp"
import { useNavigate } from 'react-router-dom'
import FollowButton from './FollowButton'
import { motion } from 'framer-motion'
import { cn } from '../lib/utils'

function OtherUser({ user, className }) {
    const { userData } = useSelector(state => state.user)
    const navigate = useNavigate()

    if (!user) return null

    return (
        <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
                'w-full flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 transition-all group',
                className
            )}
        >
            <div className='flex items-center gap-3 shrink-0'>
                <div 
                    className='relative w-11 h-11 cursor-pointer overflow-hidden rounded-full border border-white/10 group-hover:border-primary/50 transition-colors' 
                    onClick={() => navigate(`/profile/${user.userName}`)}
                >
                    <img src={user.profileImage || dp} alt="" className='w-full h-full object-cover transition-transform group-hover:scale-110' />
                </div>
                <div className='flex flex-col min-w-0'>
                    <div className='text-sm font-bold text-white truncate leading-tight group-hover:text-primary transition-colors'>
                        {user.userName}
                    </div>
                    <div className='text-[11px] text-gray-500 font-medium truncate'>
                        {user.name}
                    </div>
                </div>
            </div>
            
            <FollowButton 
                targetUserId={user._id} 
                className="px-4 py-1.5 h-8 text-[11px] font-black uppercase tracking-wider rounded-lg"
            />
        </motion.div>
    )
}

export default OtherUser
