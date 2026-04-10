import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, BellOff } from "lucide-react"
import { useDispatch, useSelector } from 'react-redux'
import NotificationCard from '../components/NotificationCard'
import axios from 'axios'
import { serverUrl } from '../App'
import { setNotificationData } from '../redux/userSlice'
import { motion, AnimatePresence } from 'framer-motion'

function Notifications() {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { notificationData } = useSelector(state => state.user)
    
    const fetchNotifications = async () => {
        try {
            const result = await axios.get(`${serverUrl}/api/user/getAllNotifications`, { withCredentials: true })
            dispatch(setNotificationData(result.data))
        } catch (error) {
            console.error("Error fetching notifications:", error)
        }
    }

    const markAsRead = async () => {
        const ids = notificationData?.filter(n => !n.isRead).map(n => n._id)
        if (!ids || ids.length === 0) return
        try {
            await axios.post(`${serverUrl}/api/user/markAsRead`, { notificationId: ids }, { withCredentials: true })
            fetchNotifications()
        } catch (error) {
            console.error("Error marking as read:", error)
        }
    }

    useEffect(() => {
        markAsRead()
    }, [])

    return (
        <div className='w-full min-h-screen bg-black flex flex-col overflow-hidden pb-24 lg:pb-0'>
            {/* Header */}
            <div className='w-full h-20 flex items-center gap-4 px-6 border-b border-white/5 bg-black/50 backdrop-blur-xl sticky top-0 z-30 lg:hidden'>
                <button 
                    onClick={() => navigate(-1)}
                    className='p-2 hover:bg-white/5 rounded-full text-gray-500 hover:text-white transition-all'
                >
                    <ArrowLeft size={24} />
                </button>
                <h1 className='text-xl font-black tracking-tight text-white'>Notifications</h1>
            </div>

            <div className='flex-1 overflow-y-auto px-6 py-8 space-y-8 scrollbar-hide'>
                <div className='flex items-center justify-between'>
                    <h2 className='text-[10px] font-black uppercase tracking-[3px] text-gray-600'>Latest Activity</h2>
                    <span className='text-[10px] font-black uppercase text-primary px-2 py-0.5 bg-primary/10 rounded-full'>
                        {notificationData?.length} Total
                    </span>
                </div>

                <div className='flex flex-col gap-4'>
                    <AnimatePresence initial={false}>
                        {notificationData?.length === 0 ? (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className='h-[40vh] flex flex-col items-center justify-center text-gray-600 gap-4 opacity-50'
                            >
                                <BellOff size={48} strokeWidth={1} />
                                <p className='text-sm italic font-medium text-center px-10'>No notifications yet</p>
                            </motion.div>
                        ) : (
                            notificationData.map((noti, index) => (
                                <NotificationCard noti={noti} key={noti._id || index} />
                            ))
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}

export default Notifications
