import React, { useEffect, useState } from 'react'
import dp from "../assets/dp.webp"
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, X, MoreVertical } from "lucide-react"
import VideoPlayer from './VideoPlayer'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../lib/utils'

function StoryCard({ storyData }) {
    const { userData } = useSelector(state => state.user)
    const [showViewers, setShowViewers] = useState(false)
    const navigate = useNavigate()
    const [progress, setProgress] = useState(0)

    useEffect(() => {
        const duration = 10000 // 10 seconds per story
        const intervalTime = 100
        const stepSize = (intervalTime / duration) * 100

        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval)
                    navigate("/")
                    return 100
                }
                return prev + stepSize
            })
        }, intervalTime)

        return () => clearInterval(interval)
    }, [navigate])

    if (!storyData) return null

    return (
        <div className='w-full max-w-[500px] h-screen bg-black relative flex flex-col items-center justify-center overflow-hidden border-x border-white/5'>
            
            {/* Top Navigation & Info */}
            <div className='absolute top-0 left-0 w-full z-30 pt-6 px-4 bg-gradient-to-b from-black/80 to-transparent pb-10'>
                {/* Progress Bar */}
                <div className='w-full h-1 bg-white/10 rounded-full mb-6 overflow-hidden'>
                    <motion.div 
                        className='h-full bg-white shadow-[0_0_10px_white]' 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ ease: "linear" }}
                    />
                </div>

                <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-3'>
                        <button 
                            onClick={() => navigate("/")}
                            className='p-2 hover:bg-white/10 rounded-full text-white transition-all'
                        >
                            <ArrowLeft size={24} />
                        </button>
                        <div 
                            className='flex items-center gap-3 cursor-pointer'
                            onClick={() => navigate(`/profile/${storyData?.author?.userName}`)}
                        >
                            <div className='w-10 h-10 rounded-full border-2 border-white/20 overflow-hidden shrink-0'>
                                <img src={storyData?.author?.profileImage || dp} alt="" className='w-full h-full object-cover' />
                            </div>
                            <div className='flex flex-col'>
                                <span className='text-sm font-black text-white leading-none tracking-tight'>
                                    {storyData?.author?.userName}
                                </span>
                                <span className='text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest'>
                                    {new Date(storyData.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </div>
                    </div>
                    <button className='p-2 text-white hover:bg-white/10 rounded-full transition-all'>
                         <MoreVertical size={20} />
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className='w-full h-full flex items-center justify-center'>
                <AnimatePresence mode="wait">
                    {storyData.mediaType === "image" ? (
                        <motion.img 
                            key="image"
                            initial={{ scale: 1.1, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            src={storyData.media} 
                            alt="" 
                            className='max-w-full max-h-full object-contain' 
                        />
                    ) : (
                        <motion.div 
                            key="video"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className='w-full h-full flex flex-col items-center justify-center p-0'
                        >
                            <VideoPlayer media={storyData.media} className="rounded-none h-full" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Viewer Stats (If Owner) */}
            {storyData?.author?.userName === userData?.userName && !showViewers && (
                <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className='absolute bottom-10 left-1/2 -translate-x-1/2 z-30 cursor-pointer'
                    onClick={() => setShowViewers(true)}
                >
                    <div className='bg-black/20 backdrop-blur-md border border-white/10 px-6 py-3 rounded-2xl flex items-center gap-4 hover:bg-white/10 transition-all group'>
                        <div className='flex items-center gap-2'>
                            <Eye size={18} className='text-white' />
                            <span className='text-sm font-black text-white'>{storyData.viewers?.length || 0}</span>
                        </div>
                        <div className='flex -space-x-3'>
                            {storyData?.viewers?.slice(0, 3).map((viewer, idx) => (
                                <div key={idx} className='w-8 h-8 rounded-full border-2 border-black overflow-hidden ring-1 ring-white/10'>
                                    <img src={viewer?.profileImage || dp} alt="" className='w-full h-full object-cover' />
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Viewers Drawer */}
            <AnimatePresence>
                {showViewers && (
                    <motion.div 
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className='absolute inset-0 z-50 bg-black/60 backdrop-blur-2xl flex flex-col'
                    >
                        <div className='p-8 flex items-center justify-between border-b border-white/5'>
                            <div className='flex items-center gap-3'>
                                <Eye size={24} className='text-primary' />
                                <h2 className='text-xl font-black tracking-tight'>Story Views ({storyData.viewers?.length})</h2>
                            </div>
                            <button 
                                onClick={() => setShowViewers(false)}
                                className='p-2 bg-white/5 hover:bg-white/10 rounded-full transition-all'
                            >
                                <X size={20} />
                            </button>
                        </div>
                        
                        <div className='flex-1 overflow-y-auto px-8 py-6 space-y-6 scrollbar-hide'>
                            {storyData?.viewers?.length === 0 ? (
                                <div className='h-full flex flex-col items-center justify-center opacity-30 gap-4'>
                                     <Eye size={64} strokeWidth={1} />
                                     <p className='text-sm italic font-medium'>No views yet</p>
                                </div>
                            ) : (
                                storyData.viewers.map((viewer, idx) => (
                                    <motion.div 
                                        key={idx}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className='flex items-center justify-between'
                                    >
                                        <div className='flex items-center gap-4'>
                                            <div className='w-12 h-12 rounded-full border border-white/10 overflow-hidden'>
                                                <img src={viewer?.profileImage || dp} alt="" className='w-full h-full object-cover' />
                                            </div>
                                            <div className='flex flex-col'>
                                                <span className='text-sm font-black text-white hover:underline cursor-pointer' onClick={() => navigate(`/profile/${viewer.userName}`)}>
                                                    @{viewer.userName}
                                                </span>
                                                <span className='text-[11px] font-bold text-gray-500 uppercase tracking-widest'>{viewer.name}</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export default StoryCard
