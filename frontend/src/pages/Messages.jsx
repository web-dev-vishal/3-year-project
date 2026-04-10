import React from 'react'
import { ArrowLeft, Search, MessageSquare, Plus } from "lucide-react"
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import OnlineUser from '../components/OnlineUser'
import { setSelectedUser } from '../redux/messageSlice'
import dp from "../assets/dp.webp"
import { motion } from 'framer-motion'
import { cn } from '../lib/utils'

function Messages() {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { userData } = useSelector(state => state.user)
    const { onlineUsers } = useSelector(state => state.socket)
    const { prevChatUsers } = useSelector(state => state.message)

    const handleSelectUser = (user) => {
        dispatch(setSelectedUser(user))
        navigate("/messageArea")
    }

    return (
        <div className='w-full min-h-screen bg-black flex flex-col overflow-hidden'>
            {/* Header */}
            <div className='w-full h-20 flex items-center justify-between px-6 border-b border-white/5 bg-black/50 backdrop-blur-xl sticky top-0 z-30'>
                <div className='flex items-center gap-4'>
                    <button 
                        onClick={() => navigate("/")}
                        className='p-2 hover:bg-white/5 rounded-full text-gray-500 hover:text-white transition-all lg:hidden'
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className='text-xl font-black tracking-tight text-white'>Messages</h1>
                </div>
                <button className='p-2.5 bg-primary/10 text-primary rounded-xl hover:bg-primary hover:text-black transition-all'>
                    <Plus size={20} />
                </button>
            </div>

            {/* Active Now Section */}
            <div className='w-full px-6 py-6 border-b border-white/5 bg-surface/30'>
                <h2 className='text-[10px] font-black uppercase tracking-[3px] text-gray-600 mb-6'>Active Now</h2>
                <div className='flex gap-6 overflow-x-auto scrollbar-hide pb-2'>
                    {!prevChatUsers || prevChatUsers.length === 0 ? (
                        <p className='text-xs text-gray-600 italic'>No friends active right now</p>
                    ) : (
                        prevChatUsers.filter(u => onlineUsers?.includes(u._id)).map((user, idx) => (
                            <OnlineUser key={user._id || idx} user={user} size="md" showName={true} />
                        ))
                    )}
                </div>
            </div>

            {/* Chat List */}
            <div className='flex-1 overflow-y-auto px-6 py-4 space-y-4'>
                <div className='flex items-center gap-3 bg-white/5 border border-white/5 rounded-2xl px-4 py-3 mb-6 focus-within:border-primary/50 transition-all'>
                    <Search size={18} className='text-gray-600' />
                    <input 
                        type="text" 
                        placeholder="Search conversations..." 
                        className='bg-transparent border-none outline-none text-sm text-white placeholder:text-gray-600 w-full'
                    />
                </div>

                <h2 className='text-[10px] font-black uppercase tracking-[3px] text-gray-600 mb-4'>Recent Chats</h2>
                
                <div className='flex flex-col gap-2'>
                    {!prevChatUsers || prevChatUsers.length === 0 ? (
                        <div className='h-[40vh] flex flex-col items-center justify-center text-gray-600 gap-4 opacity-50'>
                            <MessageSquare size={48} strokeWidth={1} />
                            <p className='text-sm italic font-medium'>No messages yet</p>
                        </div>
                    ) : (
                        prevChatUsers?.map((user, idx) => (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                key={idx}
                                onClick={() => handleSelectUser(user)}
                                className='w-full flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 cursor-pointer transition-all border border-transparent hover:border-white/5 group'
                            >
                                <div className='flex items-center gap-4 min-w-0'>
                                    <div className='relative shrink-0'>
                                        <div className='w-14 h-14 rounded-full border border-white/10 overflow-hidden'>
                                            <img src={user.profileImage || dp} alt="" className='w-full h-full object-cover bg-surface' />
                                        </div>
                                        {onlineUsers?.includes(user._id) && (
                                            <span className='absolute bottom-0 right-0 w-3.5 h-3.5 bg-primary rounded-full border-4 border-black' />
                                        )}
                                    </div>
                                    <div className='flex flex-col min-w-0'>
                                        <span className='text-sm font-black text-white group-hover:text-primary transition-colors truncate'>
                                            {user.userName}
                                        </span>
                                        <span className={cn(
                                            'text-xs truncate max-w-[180px]',
                                            onlineUsers?.includes(user._id) ? 'text-primary font-bold' : 'text-gray-500'
                                        )}>
                                            {onlineUsers?.includes(user._id) ? 'Active now' : 'Offline'}
                                        </span>
                                    </div>
                                </div>
                                <div className='hidden group-hover:block'>
                                    <div className='w-2 h-2 bg-primary rounded-full drop-shadow-neon' />
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}

export default Messages
