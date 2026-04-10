import React, { useEffect, useState } from 'react'
import dp from "../assets/dp.webp"
import { Plus } from "lucide-react"
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import axios from 'axios'
import { serverUrl } from '../App'
import { motion } from "framer-motion"
import { cn } from '../lib/utils'

function StoryDp({ ProfileImage, userName, story }) {
    const navigate = useNavigate()
    const { userData } = useSelector(state => state.user)
    const { storyData, storyList } = useSelector(state => state.story)
    const [viewed, setViewed] = useState(false)

    useEffect(() => {
        if (story?.viewers?.some(v =>
            v?._id?.toString() === userData._id.toString() || v?.toString() === userData._id.toString()
        )) {
            setViewed(true)
        } else {
            setViewed(false)
        }
    }, [story, userData, storyData, storyList])

    const handleViewers = async () => {
        try {
            if (story?._id) await axios.get(`${serverUrl}/api/story/view/${story._id}`, { withCredentials: true })
        } catch (error) {
            console.error("Error viewing story:", error)
        }
    }

    const handleClick = () => {
        if (!story && userName === "Your Story") {
            navigate("/upload")
        } else if (story) {
            handleViewers()
            navigate(`/story/${userName === "Your Story" ? userData?.userName : userName}`)
        }
    }

    const isYou = userName === "Your Story"

    return (
        <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleClick}
            className='flex flex-col items-center gap-2 shrink-0 cursor-pointer group'
        >
            <div className={cn(
                'p-[2px] rounded-full',
                !story ? 'bg-white/10' : viewed ? 'story-ring-viewed' : 'story-ring'
            )}>
                <div className='w-[60px] h-[60px] rounded-full border-2 border-background overflow-hidden bg-surface relative'>
                    <img
                        src={ProfileImage || dp}
                        alt={userName}
                        className={cn(
                            'w-full h-full object-cover transition-transform duration-300 group-hover:scale-110',
                            viewed && 'opacity-60'
                        )}
                    />
                    {isYou && !story && (
                        <div className='absolute inset-0 flex items-center justify-center bg-black/30'>
                            <div className='w-6 h-6 rounded-full bg-primary flex items-center justify-center'>
                                <Plus size={14} strokeWidth={3} className='text-white' />
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <span className={cn(
                'text-[11px] font-medium text-center truncate w-16 transition-colors',
                viewed ? 'text-gray-600' : 'text-gray-400 group-hover:text-white'
            )}>
                {isYou ? 'Your Story' : userName}
            </span>
        </motion.div>
    )
}

export default StoryDp
