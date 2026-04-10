import React, { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { serverUrl } from '../App'
import { setStoryData } from '../redux/storySlice'
import StoryCard from '../components/StoryCard'
import { motion, AnimatePresence } from 'framer-motion'
import { Skeleton } from '../components/ui/Skeleton'

function Story() {
    const { userName } = useParams()
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { storyData } = useSelector(state => state.story)

    const handleStory = async () => {
        // Reset current story data to show loading
        dispatch(setStoryData(null))
        try {
            const result = await axios.get(`${serverUrl}/api/story/getByUserName/${userName}`, { withCredentials: true })
            // The API returns an array of stories, we take the first one (most recent)
            if (result.data && result.data.length > 0) {
                dispatch(setStoryData(result.data[0]))
            } else {
                navigate("/")
            }
        } catch (error) {
            console.error("Story fetch error:", error)
            navigate("/")
        }
    }

    useEffect(() => {
        if (userName) {
            handleStory()
        }
    }, [userName])

    return (
        <div className='w-full h-screen bg-black flex justify-center items-center overflow-hidden'>
            <AnimatePresence mode="wait">
                {!storyData ? (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className='w-full max-w-[500px] h-full flex flex-col items-center justify-center p-10 gap-6'
                    >
                        <Skeleton className="w-full aspect-[9/16] rounded-3xl" />
                        <div className="flex items-center gap-3 w-full">
                            <Skeleton className="w-10 h-10 rounded-full" />
                            <Skeleton className="h-4 w-32" />
                        </div>
                    </motion.div>
                ) : (
                    <motion.div 
                        key={storyData._id}
                        initial={{ scale: 1.1, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className='w-full h-full flex justify-center items-center'
                    >
                        <StoryCard storyData={storyData} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export default Story
