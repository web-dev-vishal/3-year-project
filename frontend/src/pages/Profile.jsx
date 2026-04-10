import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { serverUrl } from '../App'
import { setProfileData, setUserData } from '../redux/userSlice'
import { setSelectedUser } from '../redux/messageSlice'
import { ArrowLeft, LogOut, Settings, MessageCircle, Grid3X3, Bookmark, Play } from "lucide-react"
import dp from "../assets/dp.webp"
import Nav from '../components/Nav'
import FollowButton from '../components/FollowButton'
import Post from '../components/Post'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { cn } from '../lib/utils'
import { toast } from 'react-hot-toast'

function Profile() {
    const { userName } = useParams()
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [postType, setPostType] = useState("posts")
    const [profileLoading, setProfileLoading] = useState(true)
    const { profileData, userData } = useSelector(state => state.user)
    const { posts } = useSelector(state => state.post)

    const isOwnProfile = profileData?._id?.toString() === userData?._id?.toString()

    const handleProfile = async () => {
        setProfileLoading(true)
        try {
            const result = await axios.get(`${serverUrl}/api/user/getProfile/${userName}`, { withCredentials: true })
            dispatch(setProfileData(result.data))
        } catch (error) {
            console.error("Profile fetch error:", error)
        } finally {
            setProfileLoading(false)
        }
    }

    const handleLogOut = async () => {
        try {
            await axios.get(`${serverUrl}/api/auth/signout`, { withCredentials: true })
            dispatch(setUserData(null))
            navigate("/signin")
            toast.success("Signed out")
        } catch {
            toast.error("Logout failed")
        }
    }

    useEffect(() => { handleProfile() }, [userName])

    const filteredPosts = posts.filter(post => {
        if (postType === "posts") return post.author?._id?.toString() === profileData?._id?.toString()
        if (postType === "saved") return userData?.saved?.some(id => id?.toString() === post._id?.toString())
        return false
    })

    const tabs = [
        { id: "posts", icon: Grid3X3, label: "Posts" },
        ...(isOwnProfile ? [{ id: "saved", icon: Bookmark, label: "Saved" }] : []),
        { id: "loops", icon: Play, label: "Loops", disabled: true },
    ]

    return (
        <div className='w-full min-h-screen bg-background pb-24'>
            {/* Header */}
            <div className='w-full h-16 flex justify-between items-center px-5 sticky top-0 bg-background/80 backdrop-blur-xl z-50 border-b border-white/[0.06]'>
                <div className='flex items-center gap-3'>
                    <button onClick={() => navigate(-1)} className='p-2 hover:bg-white/5 rounded-xl text-gray-500 hover:text-white transition-all'>
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <p className='font-bold text-white text-sm leading-tight'>{profileData?.userName || userName}</p>
                        <p className='text-[11px] text-gray-600'>{profileData?.posts?.length || 0} posts</p>
                    </div>
                </div>
                {isOwnProfile && (
                    <button onClick={handleLogOut} className='flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10 rounded-xl transition-all'>
                        <LogOut size={15} />
                        Sign out
                    </button>
                )}
            </div>

            {profileLoading ? (                <div className='px-5 py-8 space-y-6'>
                    <div className='flex items-center gap-6'>
                        <Skeleton className="w-24 h-24 rounded-full" />
                        <div className='flex-1 space-y-3'>
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-48" />
                            <div className='flex gap-6'>
                                <Skeleton className="h-8 w-16" />
                                <Skeleton className="h-8 w-16" />
                                <Skeleton className="h-8 w-16" />
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className='px-5 py-6'>
                    <div className='flex items-start gap-6'>
                        {/* Avatar */}
                        <div className='relative shrink-0'>
                            <div className='w-24 h-24 rounded-full overflow-hidden border-2 border-white/10 bg-surface'>
                                <img src={profileData?.profileImage || dp} alt="" className='w-full h-full object-cover' />
                            </div>
                        </div>

                        {/* Info */}
                        <div className='flex-1 min-w-0'>
                            <h1 className='text-xl font-black text-white tracking-tight'>{profileData?.name}</h1>
                            <p className='text-sm text-primary font-semibold mt-0.5'>@{profileData?.userName}</p>
                            {profileData?.profession && (
                                <p className='text-xs text-gray-500 mt-1'>{profileData.profession}</p>
                            )}
                            {profileData?.bio && (
                                <p className='text-sm text-gray-400 mt-2 leading-relaxed'>{profileData.bio}</p>
                            )}

                            {/* Stats */}
                            <div className='flex items-center gap-6 mt-4'>
                                {[
                                    { label: 'Posts', value: profileData?.posts?.length || 0 },
                                    { label: 'Followers', value: profileData?.followers?.length || 0 },
                                    { label: 'Following', value: profileData?.following?.length || 0 },
                                ].map((stat) => (
                                    <div key={stat.label} className='text-center'>
                                        <p className='text-lg font-black text-white'>{stat.value}</p>
                                        <p className='text-[10px] text-gray-600 uppercase tracking-wider font-semibold'>{stat.label}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Actions */}
                            <div className='flex items-center gap-2 mt-4'>
                                {isOwnProfile ? (
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => navigate("/editprofile")}
                                        className="rounded-xl"
                                    >
                                        <Settings size={14} className="mr-1.5" />
                                        Edit Profile
                                    </Button>
                                ) : (
                                    <>
                                        <FollowButton targetUserId={profileData?._id} onFollowChange={handleProfile} className="rounded-xl h-9 px-5 text-xs" />
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => { dispatch(setSelectedUser(profileData)); navigate("/messageArea") }}
                                            className="rounded-xl h-9"
                                        >
                                            <MessageCircle size={14} className="mr-1.5" />
                                            Message
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Tabs */}
            <div className='border-t border-white/[0.06] sticky top-16 bg-background/80 backdrop-blur-xl z-40'>
                <div className='flex'>
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => !tab.disabled && setPostType(tab.id)}
                            className={cn(
                                'flex-1 flex items-center justify-center gap-2 py-3.5 text-xs font-bold uppercase tracking-widest border-t-2 transition-all',
                                postType === tab.id
                                    ? 'border-primary text-white'
                                    : 'border-transparent text-gray-600 hover:text-gray-400',
                                tab.disabled && 'opacity-30 cursor-not-allowed'
                            )}
                        >
                            <tab.icon size={16} />
                            <span className='hidden sm:inline'>{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Posts grid */}
            <div className='max-w-2xl mx-auto'>
                <AnimatePresence mode="wait">
                    {filteredPosts.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className='flex flex-col items-center justify-center py-20 text-gray-700 gap-3'
                        >
                            <Grid3X3 size={40} strokeWidth={1} />
                            <p className='text-sm font-medium'>No posts yet</p>
                        </motion.div>
                    ) : (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            {filteredPosts.map((post, idx) => (
                                <div key={post._id || idx} className='border-b border-white/[0.05]'>
                                    <Post post={post} />
                                </div>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <Nav />
        </div>
    )
}

export default Profile
