import React from 'react'
import dp from "../assets/dp.webp"
import { motion } from 'framer-motion'
import { Heart, MessageCircle, UserPlus } from 'lucide-react'
import { cn } from '../lib/utils'

const typeConfig = {
    like: { icon: Heart, color: 'text-red-400', bg: 'bg-red-500/10' },
    comment: { icon: MessageCircle, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    follow: { icon: UserPlus, color: 'text-green-400', bg: 'bg-green-500/10' },
}

function NotificationCard({ noti }) {
    if (!noti || !noti.sender) return null

    const config = typeConfig[noti.type] || typeConfig.like
    const Icon = config.icon

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                'w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group cursor-pointer',
                !noti.isRead ? 'bg-white/[0.05] border border-white/[0.08]' : 'hover:bg-white/[0.03]'
            )}
        >
            {/* Avatar + type icon */}
            <div className='relative shrink-0'>
                <div className='w-11 h-11 rounded-full overflow-hidden border border-white/10'>
                    <img src={noti.sender.profileImage || dp} alt="" className='w-full h-full object-cover' />
                </div>
                <div className={cn('absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border-2 border-background', config.bg)}>
                    <Icon size={10} className={config.color} />
                </div>
            </div>

            {/* Text */}
            <div className='flex-1 min-w-0'>
                <p className='text-sm text-white leading-snug'>
                    <span className='font-bold'>{noti.sender.userName}</span>
                    <span className='text-gray-400 ml-1'>{noti.message}</span>
                </p>
                {!noti.isRead && (
                    <span className='text-[10px] text-primary font-semibold'>New</span>
                )}
            </div>

            {/* Media thumbnail */}
            {(noti.post || noti.loop) && (
                <div className='w-11 h-11 rounded-lg overflow-hidden border border-white/10 shrink-0'>
                    {noti.loop ? (
                        <video src={noti.loop.media} muted className='w-full h-full object-cover' />
                    ) : noti.post?.mediaType === "image" ? (
                        <img src={noti.post.media} alt="" className='w-full h-full object-cover' />
                    ) : (
                        <video src={noti.post?.media} muted className='w-full h-full object-cover' />
                    )}
                </div>
            )}
        </motion.div>
    )
}

export default NotificationCard
