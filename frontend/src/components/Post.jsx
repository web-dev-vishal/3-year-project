import React, { useState } from 'react'
import dp from "../assets/dp.webp"
import VideoPlayer from './VideoPlayer'
import { Heart, MessageCircle, Send, Bookmark, Trash2, MoreHorizontal, X } from "lucide-react"
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { serverUrl } from '../App'
import { updatePost, removePost, toggleLikeOptimistic } from '../redux/postSlice'
import { setUserData } from '../redux/userSlice'
import FollowButton from './FollowButton'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { cn } from '../lib/utils'

function Post({ post }) {
    const { userData } = useSelector(state => state.user)
    const [showComments, setShowComments] = useState(false)
    const [commentText, setCommentText] = useState("")
    const [isLiking, setIsLiking] = useState(false)
    const [showHeart, setShowHeart] = useState(false)
    const navigate = useNavigate()
    const dispatch = useDispatch()

    const isLiked = post.likes.includes(userData?._id)
    const isSaved = userData?.saved?.includes(post?._id)

    const handleLike = async () => {
        if (isLiking) return
        setIsLiking(true)
        if (!isLiked) { setShowHeart(true); setTimeout(() => setShowHeart(false), 700) }
        dispatch(toggleLikeOptimistic({ postId: post._id, userId: userData._id }))
        try {
            const result = await axios.get(`${serverUrl}/api/post/like/${post._id}`, { withCredentials: true })
            dispatch(updatePost(result.data))
        } catch (error) {
            dispatch(toggleLikeOptimistic({ postId: post._id, userId: userData._id }))
            toast.error("Failed to update like")
        } finally {
            setIsLiking(false)
        }
    }

    const handleDoubleTap = () => { if (!isLiked) handleLike() }

    const handleComment = async (e) => {
        e.preventDefault()
        if (!commentText.trim()) return
        try {
            const result = await axios.post(`${serverUrl}/api/post/comment/${post._id}`, { message: commentText }, { withCredentials: true })
            dispatch(updatePost(result.data))
            setCommentText("")
        } catch (error) {
            toast.error("Could not add comment")
        }
    }

    const handleSave = async () => {
        try {
            const result = await axios.get(`${serverUrl}/api/post/saved/${post._id}`, { withCredentials: true })
            dispatch(setUserData(result.data))
            toast.success(isSaved ? "Removed from saved" : "Saved!")
        } catch (error) {
            toast.error("Could not update")
        }
    }

    const handleDelete = async () => {
        toast((t) => (
            <div className="flex flex-col gap-3">
                <p className="font-semibold text-sm text-white">Delete this post?</p>
                <div className="flex gap-2">
                    <button
                        className="px-3 py-1.5 text-xs rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 font-bold"
                        onClick={async () => {
                            toast.dismiss(t.id)
                            try {
                                await axios.delete(`${serverUrl}/api/post/delete/${post._id}`, { withCredentials: true })
                                dispatch(removePost(post._id))
                                toast.success("Post deleted")
                            } catch { toast.error("Failed to delete") }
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

    return (
        <div className='w-full bg-white/[0.03] border border-white/[0.07] rounded-2xl overflow-hidden'>
            {/* Header */}
            <div className='flex items-center justify-between px-4 py-3.5'>
                <div
                    className='flex items-center gap-3 cursor-pointer group'
                    onClick={() => navigate(`/profile/${post.author?.userName}`)}
                >
                    <div className='relative w-10 h-10 shrink-0'>
                        <img
                            src={post.author?.profileImage || dp}
                            alt={post.author?.userName}
                            className='w-full h-full rounded-full object-cover border border-white/10'
                        />
                        <span className='absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-background' />
                    </div>
                    <div>
                        <p className='text-sm font-bold text-white group-hover:text-primary transition-colors leading-tight'>
                            {post.author?.userName}
                        </p>
                        <p className='text-[11px] text-gray-600'>Just now</p>
                    </div>
                </div>

                <div className='flex items-center gap-2'>
                    {userData?._id !== post.author?._id && (
                        <FollowButton targetUserId={post.author?._id} className="h-8 px-4 text-xs rounded-lg" />
                    )}
                    {userData?._id === post.author?._id && (
                        <button onClick={handleDelete} className='p-2 text-gray-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all'>
                            <Trash2 size={16} />
                        </button>
                    )}
                    <button className='p-2 text-gray-600 hover:text-white rounded-lg transition-all'>
                        <MoreHorizontal size={16} />
                    </button>
                </div>
            </div>

            {/* Media */}
            <div className='relative bg-black/30 overflow-hidden' onDoubleClick={handleDoubleTap}>
                {post.mediaType === "image" ? (
                    <img src={post.media} alt="Post" className='w-full max-h-[600px] object-contain' />
                ) : (
                    <VideoPlayer media={post.media} className="w-full aspect-video" />
                )}

                {/* Double-tap heart */}
                <AnimatePresence>
                    {showHeart && (
                        <motion.div
                            initial={{ scale: 0, opacity: 1 }}
                            animate={{ scale: 1.3, opacity: 1 }}
                            exit={{ scale: 1.8, opacity: 0 }}
                            transition={{ duration: 0.5 }}
                            className='absolute inset-0 flex items-center justify-center pointer-events-none'
                        >
                            <Heart className='w-24 h-24 fill-white text-white drop-shadow-2xl' />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Actions */}
            <div className='px-4 py-3 space-y-3'>
                <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-4'>
                        <motion.button whileTap={{ scale: 1.3 }} onClick={handleLike} className='flex items-center gap-1.5 group'>
                            <Heart
                                size={24}
                                className={cn('transition-all duration-200', isLiked ? 'fill-red-500 text-red-500' : 'text-gray-500 group-hover:text-white')}
                            />
                            <span className={cn('text-sm font-semibold tabular-nums', isLiked ? 'text-white' : 'text-gray-500')}>
                                {post.likes.length}
                            </span>
                        </motion.button>

                        <button onClick={() => setShowComments(!showComments)} className='flex items-center gap-1.5 group'>
                            <MessageCircle size={24} className='text-gray-500 group-hover:text-white transition-colors' />
                            <span className='text-sm font-semibold text-gray-500 group-hover:text-white tabular-nums'>
                                {post.comments.length}
                            </span>
                        </button>

                        <button className='group'>
                            <Send size={22} className='text-gray-500 group-hover:text-white transition-colors' />
                        </button>
                    </div>

                    <motion.button whileTap={{ scale: 1.2 }} onClick={handleSave}>
                        <Bookmark
                            size={24}
                            className={cn('transition-all duration-200', isSaved ? 'fill-primary text-primary' : 'text-gray-500 hover:text-white')}
                        />
                    </motion.button>
                </div>

                {/* Caption */}
                {post.caption && (
                    <p className='text-sm text-gray-300 leading-relaxed'>
                        <span
                            className='font-bold text-white mr-2 cursor-pointer hover:underline'
                            onClick={() => navigate(`/profile/${post.author?.userName}`)}
                        >
                            {post.author?.userName}
                        </span>
                        {post.caption}
                    </p>
                )}

                {/* Comments toggle */}
                {post.comments.length > 0 && !showComments && (
                    <button onClick={() => setShowComments(true)} className='text-xs text-gray-600 hover:text-gray-400 transition-colors'>
                        View all {post.comments.length} comments
                    </button>
                )}

                {/* Comments section */}
                <AnimatePresence>
                    {showComments && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className='overflow-hidden'
                        >
                            <div className='pt-3 border-t border-white/[0.06] space-y-3 max-h-48 overflow-y-auto'>
                                {post.comments.map((com, idx) => (
                                    <div key={idx} className='flex items-start gap-2.5'>
                                        <img src={com.author?.profileImage || dp} alt="" className='w-7 h-7 rounded-full object-cover shrink-0 border border-white/10' />
                                        <div className='bg-white/[0.04] rounded-xl px-3 py-2 flex-1'>
                                            <span className='text-xs font-bold text-white'>{com.author?.userName} </span>
                                            <span className='text-xs text-gray-400'>{com.message}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Comment input */}
                <form onSubmit={handleComment} className='flex items-center gap-2.5 pt-1'>
                    <img src={userData?.profileImage || dp} alt="" className='w-7 h-7 rounded-full object-cover shrink-0 border border-white/10' />
                    <div className='flex-1 flex items-center bg-white/[0.04] border border-white/[0.07] rounded-xl px-3 py-2 focus-within:border-white/20 transition-all'>
                        <input
                            type="text"
                            className='flex-1 bg-transparent text-sm text-white placeholder:text-gray-700 outline-none'
                            placeholder='Add a comment...'
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                        />
                        {commentText && (
                            <button type="submit" className='text-primary text-xs font-bold ml-2 hover:text-accent transition-colors'>
                                Post
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    )
}

export default Post
