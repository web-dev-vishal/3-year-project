import React, { useState, useEffect, useRef } from 'react'
import { Volume2, VolumeX, Play, Pause } from "lucide-react"
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../lib/utils'

function VideoPlayer({ media, className }) {
    const videoRef = useRef()
    const [isMute, setIsMute] = useState(false)
    const [isPlaying, setIsPlaying] = useState(true)
    const [showIndicator, setShowIndicator] = useState(false)

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause()
                setIsPlaying(false)
            } else {
                videoRef.current.play()
                setIsPlaying(true)
            }
            setShowIndicator(true)
            setTimeout(() => setShowIndicator(false), 800)
        }
    }

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (videoRef.current) {
                if (entry.isIntersecting) {
                    videoRef.current.play().catch(() => {})
                    setIsPlaying(true)
                } else {
                    videoRef.current.pause()
                    setIsPlaying(false)
                }
            }
        }, { threshold: 0.6 })

        if (videoRef.current) {
            observer.observe(videoRef.current)
        }

        return () => observer.disconnect()
    }, [])

    return (
        <div className={cn('relative w-full h-full rounded-2xl overflow-hidden bg-black group', className)}>
            <video 
                ref={videoRef} 
                src={media} 
                autoPlay 
                loop 
                muted={isMute} 
                playsInline
                className='w-full h-full object-cover cursor-pointer' 
                onClick={togglePlay}
            />

            {/* Play/Pause Indicator Overlay */}
            <AnimatePresence>
                {showIndicator && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className='absolute inset-0 flex items-center justify-center pointer-events-none z-10'
                    >
                        <div className='bg-black/20 backdrop-blur-md p-6 rounded-full'>
                            {isPlaying ? (
                                <Play size={40} className='text-white fill-white' />
                            ) : (
                                <Pause size={40} className='text-white fill-white' />
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mute Toggle */}
            <button 
                onClick={(e) => {
                    e.stopPropagation()
                    setIsMute(!isMute)
                }}
                className='absolute bottom-4 right-4 z-20 p-2 bg-black/20 backdrop-blur-md rounded-full border border-white/10 text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-white/10'
            >
                {isMute ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
        </div>
    )
}

export default VideoPlayer
