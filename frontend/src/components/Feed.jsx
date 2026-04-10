import React, { useState } from 'react'
import logo from "../assets/logo2.png"
import { Bell, MessageSquare } from "lucide-react"
import StoryDp from './StoryDp'
import { useSelector } from 'react-redux'
import Post from './Post'
import Nav from './Nav'
import { useNavigate } from 'react-router-dom'
import useGetAllPost from '../hooks/getAllPost'
import { motion, AnimatePresence } from 'framer-motion'
import { Skeleton } from './ui/Skeleton'
import { Button } from './ui/Button'
import { cn } from '../lib/utils'

function Feed() {
    const { posts, hasMore, loading } = useSelector(state => state.post)
    const { userData, notificationData } = useSelector(state => state.user)
    const { storyList, currentUserStory } = useSelector(state => state.story)
    const navigate = useNavigate()
    const [currentPage, setCurrentPage] = useState(1)

    useGetAllPost(currentPage, 10, currentPage > 1)

    const hasUnread = notificationData?.some(n => !n.isRead)
    const unreadCount = notificationData?.filter(n => !n.isRead).length || 0

    return (
        <div className='lg:w-[580px] xl:w-[620px] w-full bg-background min-h-screen lg:h-screen relative lg:overflow-y-auto border-x border-white/[0.06] scrollbar-hide'>
            {/* Mobile header */}
            <div className='sticky top-0 z-40 w-full glass-nav lg:hidden px-5 py-3.5 flex items-center justify-between'>
                <img src={logo} alt="VYBE" className='w-10' />
                <div className='flex items-center gap-2'>
                    <button
                        onClick={() => navigate("/notifications")}
                        className='relative p-2.5 hover:bg-white/5 rounded-xl transition-colors'
                    >
                        <Bell size={20} className={hasUnread ? 'text-primary' : 'text-gray-400'} />
                        {hasUnread && (
                            <span className='absolute top-2 right-2 w-2 h-2 bg-accent rounded-full' />
                        )}
                    </button>
                    <button onClick={() => navigate("/messages")} className='p-2.5 hover:bg-white/5 rounded-xl transition-colors'>
                        <MessageSquare size={20} className='text-gray-400' />
                    </button>
                </div>
            </div>

            {/* Stories */}
            <div className='px-4 py-4 border-b border-white/[0.06]'>
                <div className='flex items-center gap-3 overflow-x-auto scrollbar-hide'>
                    <StoryDp userName="Your Story" ProfileImage={userData?.profileImage} story={currentUserStory} />
                    {storyList?.map((story, idx) => (
                        <StoryDp
                            key={story._id || idx}
                            userName={story.author.userName}
                            ProfileImage={story.author.profileImage}
                            story={story}
                        />
                    ))}
                </div>
            </div>

            {/* Posts */}
            <div className='pb-28 lg:pb-10'>
                <AnimatePresence mode='popLayout'>
                    {posts.map((post, idx) => (
                        <motion.div
                            key={post._id || idx}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.3) }}
                            className='border-b border-white/[0.05]'
                        >
                            <Post post={post} />
                        </motion.div>
                    ))}
                </AnimatePresence>

                {/* Skeletons */}
                {loading && (
                    <div className='space-y-0'>
                        {[1, 2].map((i) => (
                            <div key={i} className='p-4 border-b border-white/[0.05] space-y-3'>
                                <div className='flex items-center gap-3'>
                                    <Skeleton className="w-10 h-10 rounded-full" />
                                    <div className='space-y-2'>
                                        <Skeleton className="h-3 w-28" />
                                        <Skeleton className="h-2.5 w-16" />
                                    </div>
                                </div>
                                <Skeleton className="h-[360px] w-full rounded-xl" />
                                <div className='flex gap-4'>
                                    <Skeleton className="h-3 w-16" />
                                    <Skeleton className="h-3 w-16" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {hasMore && !loading && (
                    <div className='flex justify-center py-8'>
                        <Button variant="secondary" size="sm" onClick={() => setCurrentPage(p => p + 1)}>
                            Load more
                        </Button>
                    </div>
                )}

                {!hasMore && posts.length > 0 && (
                    <p className='text-center text-gray-700 text-xs py-10 font-medium'>
                        You're all caught up ✦
                    </p>
                )}
            </div>

            <Nav />
        </div>
    )
}

export default Feed
