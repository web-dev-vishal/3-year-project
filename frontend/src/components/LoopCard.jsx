import React, { useState, useEffect, useRef } from 'react'
import { Volume2, VolumeX, Heart, MessageSquare, Trash2, Send, X, MoreVertical } from "lucide-react"
import dp from "../assets/dp.webp"
import FollowButton from './FollowButton'
import { useDispatch, useSelector } from 'react-redux'
import { updateLoop, removeLoop, toggleLoopLikeOptimistic } from '../redux/loopSlice'
import axios from 'axios'
import { serverUrl } from '../App'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { cn } from '../lib/utils'
import { useNavigate } from 'react-router-dom'

function LoopCard({ loop }) {
    const videoRef = useRef()
    const [isPlaying, setIsPlaying] = useState(true)
    const [isMute, setIsMute] = useState(false)
    const [progress, setProgress] = useState(0)
    const { userData } = useSelector(state => state.user)
    const [showHeartPop, setShowHeartPop] = useState(false)
    const [showComments, setShowComments] = useState(false)
    const [commentText, setCommentText] = useState("")
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const isLiked = loop.likes?.includes(userData?._id)

    const handleTimeUpdate = () => {
        const video = videoRef.current
        if (video) setProgress((video.currentTime / video.duration) * 100)
    }

    const handleDoubleLike = () => {
        setShowHeartPop(true)
        setTimeout(() => setShowHeartPop(false), 800)
        if (!isLiked) handleLike()
    }

    const togglePlay = () => {
        if (videoRef.current?.paused) {
            videoRef.current.play()
            setIsPlaying(true)
        } else {
            videoRef.current?.pause()
            setIsPlaying(false)
        }
    }

    const handleLike = async () => {
        dispatch(toggleLoopLikeOptimistic({ loopId: loop._id, userId: userData._id }))
        try {
            const result = await axios.get(`${serverUrl}/api/loop/like/${loop._id}`, { withCredentials: true })
            dispatch(updateLoop(result.data))
        } catch (error) {
            dispatch(toggleLoopLikeOptimistic({ loopId: loop._id, userId: userData._id }))
            toast.error("Failed to update like")
        }
    }

    const handleComment = async (e) => {
        e.preventDefault()
        if (!commentText.trim()) return
        try {
            const result = await axios.post(`${serverUrl}/api/loop/comment/${loop._id}`, { message: commentText }, { withCredentials: true })
            dispatch(updateLoop(result.data))
            setCommentText("")
            toast.success("Comment added")
        } catch (error) {
            toast.error("Error posting comment")
        }
    }

    const handleDelete = async () => {
        toast((t) => (
            <div className="flex flex-col gap-2">
                <p className="font-bold text-sm">Delete this loop?</p>
                <div className="flex gap-2">
                    <button
                        className="px-3 py-1.5 text-xs rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 font-bold"
                        onClick={async () => {
                            toast.dismiss(t.id)
                            try {
                                await axios.delete(`${serverUrl}/api/loop/delete/${loop._id}`, { withCredentials: true })
                                dispatch(removeLoop(loop._id))
                                toast.success("Loop deleted")
                            } catch (error) {
                                toast.error("Failed to delete loop")
                            }
                        }}
                    >Delete</button>
                    <button
                        className="px-3 py-1.5 text-xs rounded-lg bg-white/5 text-white border border-white/10 hover:bg-white/10 font-bold"
                        onClick={() => toast.dismiss(t.id)}
                    >Cancel</button>
                </div>
            </div>
        ), { duration: 5000 })
    }

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                videoRef.current?.play().catch(() => {})
                setIsPlaying(true)
            } else {
                videoRef.current?.pause()
                setIsPlaying(false)
            }
        }, { threshold: 0.8 })

        if (videoRef.current) observer.observe(videoRef.current)
        return () => observer.disconnect()
    }, [])

    return (
        <div className='w-full lg:w-[450px] h-screen max-h-screen relative bg-black flex items-center justify-center overflow-hidden border-x border-white/5'>

            <AnimatePresence>
                {showHeartPop && (
                    <motion.div initial={{ scale: 0, opacity: 1 }} animate={{ scale: 2.5, opacity: 0 }} exit={{ opacity: 0 }} className='absolute z-50 pointer-events-none'>
                        <Heart className='w-20 h-20 text-white fill-white' />
                    </motion.div>
                )}
            </AnimatePresence>

            <video
                ref={videoRef}
                src={loop?.media}
                className='w-full h-full object-cover cursor-pointer'
                muted={isMute}
                loop
                onClick={togglePlay}
                onDoubleClick={handleDoubleLike}
                onTimeUpdate={handleTimeUpdate}
                playsInline
            />

            <div className='absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-black/60 to-transparent pointer-events-none' />

            <button onClick={() => setIsMute(!isMute)} className='absolute top-8 right-8 z-30 p-2 bg-black/20 backdrop-blur-md rounded-full border border-white/10 text-white hover:bg-white/10 transition-all'>
                {isMute ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>

            {!isPlaying && (
                <div className='absolute inset-0 flex items-center justify-center bg-black/10 z-20' onClick={togglePlay}>
                    <div className='bg-black/30 backdrop-blur-md rounded-full p-6'>
                        <div className='w-12 h-12 bg-white rounded-full flex items-center justify-center pl-1'>
                            <div className='border-l-[16px] border-l-black border-y-[10px] border-y-transparent w-0 h-0 ml-1' />
                        </div>
                    </div>
                </div>
            )}

            <div className='absolute right-4 bottom-32 flex flex-col items-center gap-8 z-30'>
                <motion.div whileTap={{ scale: 1.4 }} className='flex flex-col items-center gap-1 cursor-pointer group' onClick={handleLike}>
                    <Heart className={cn('w-9 h-9 transition-all drop-shadow-lg', isLiked ? 'fill-red-500 text-red-500' : 'text-white group-hover:text-gray-300')} />
                    <span className='text-xs font-black drop-shadow-md'>{loop.likes?.length}</span>
                </motion.div>

                <div className='flex flex-col items-center gap-1 cursor-pointer group' onClick={() => setShowComments(true)}>
                    <MessageSquare className='w-9 h-9 text-white group-hover:text-gray-300 transition-all drop-shadow-lg' />
                    <span className='text-xs font-black drop-shadow-md'>{loop.comments?.length}</span>
                </div>

                <div className='w-12 h-12 rounded-2xl overflow-hidden border-2 border-white/20 p-0.5 cursor-pointer hover:rotate-12 transition-transform shadow-xl' onClick={() => navigate(`/profile/${loop.author?.userName}`)}>
                    <img src={loop.author?.profileImage || dp} alt="" className='w-full h-full object-cover rounded-[14px]' />
                </div>
            </div>

            <div className='absolute bottom-0 left-0 w-full p-6 pb-12 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-20 flex flex-col gap-3 pointer-events-none'>
                <div className='flex items-center gap-3 pointer-events-auto'>
                    <span className='text-lg font-black text-white hover:underline cursor-pointer tracking-tight' onClick={() => navigate(`/profile/${loop.author?.userName}`)}>
                        @{loop.author?.userName}
                    </span>
                    {userData?._id !== loop.author?._id && (
                        <FollowButton targetUserId={loop.author?._id} className="bg-primary/90 text-black px-4 py-1 h-7 text-[10px] uppercase tracking-widest font-black rounded-lg" />
                    )}
                </div>
                <div className='max-w-[75%]'>
                    <p className='text-sm text-gray-100 line-clamp-2 leading-snug drop-shadow-sm'>{loop.caption}</p>
                </div>
                <div className='absolute bottom-0 left-0 w-full h-1 bg-white/10'>
                    <motion.div className='h-full bg-white' style={{ width: `${progress}%` }} transition={{ type: "spring", stiffness: 300, damping: 30 }} />
                </div>
            </div>

            <AnimatePresence>
                {showComments && (
                    <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className='absolute inset-x-0 bottom-0 z-[100] h-[75%] bg-surface backdrop-blur-2xl border-t border-white/5 rounded-t-[40px] flex flex-col shadow-2xl'>
                        <div className='p-6 flex items-center justify-between border-b border-white/5'>
                            <h2 className='text-lg font-black tracking-tight'>Comments ({loop.comments?.length})</h2>
                            <button onClick={() => setShowComments(false)} className='p-2 hover:bg-white/5 rounded-full'><X size={20} /></button>
                        </div>
                        <div className='flex-1 overflow-y-auto px-6 py-4 space-y-6 scrollbar-hide'>
                            {loop.comments?.length === 0 ? (
                                <div className='h-full flex flex-col items-center justify-center text-gray-500 gap-4 opacity-50'>
                                    <MessageSquare size={48} strokeWidth={1} />
                                    <p className='text-sm italic font-medium'>No comments yet...</p>
                                </div>
                            ) : (
                                loop.comments.map((com, idx) => (
                                    <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: idx * 0.05 }} key={idx} className='flex gap-4'>
                                        <div className='w-10 h-10 rounded-full border border-white/10 overflow-hidden shrink-0 cursor-pointer' onClick={() => navigate(`/profile/${com.author?.userName}`)}>
                                            <img src={com.author?.profileImage || dp} alt="" className='w-full h-full object-cover' />
                                        </div>
                                        <div className='flex flex-col gap-0.5 bg-white/5 rounded-2xl px-4 py-2 flex-1'>
                                            <span className='text-xs font-black text-white'>@{com.author?.userName}</span>
                                            <p className='text-sm text-gray-300 leading-normal'>{com.message}</p>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                        <form onSubmit={handleComment} className='p-6 bg-black/50 border-t border-white/10 flex items-center gap-3'>
                            <div className='w-10 h-10 rounded-full border border-white/10 overflow-hidden'>
                                <img src={userData?.profileImage || dp} alt="User" className='w-full h-full object-cover' />
                            </div>
                            <div className='flex-1 relative'>
                                <input type="text" className='w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-2.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-white/20 transition-all' placeholder='Add your vybe...' value={commentText} onChange={(e) => setCommentText(e.target.value)} />
                                <button type="submit" className='absolute right-2 top-1.5 p-1 text-primary hover:scale-110 transition-transform'>
                                    <Send size={20} fill="currentColor" className="text-primary" />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {userData?._id === loop.author?._id && (
                <button onClick={handleDelete} className='absolute top-8 left-8 z-30 p-2 bg-red-500/10 backdrop-blur-md rounded-full border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all'>
                    <Trash2 size={20} />
                </button>
            )}
        </div>
    )
}

export default LoopCard
