import React, { useState, useRef } from 'react'
import { ArrowLeft, PlusSquare, Image as ImageIcon, Video, Check, X, Upload as UploadIcon, Type } from "lucide-react"
import { useNavigate } from 'react-router-dom'
import VideoPlayer from '../components/VideoPlayer'
import axios from 'axios'
import { serverUrl } from '../App'
import { useDispatch, useSelector } from 'react-redux'
import { setPosts } from '../redux/postSlice'
import { setCurrentUserStory } from '../redux/storySlice'
import { setLoops } from '../redux/loopSlice'
import { motion, AnimatePresence } from 'framer-motion'
import { GlassCard } from '../components/ui/GlassCard'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { toast } from 'react-hot-toast'
import { cn } from '../lib/utils'

function Upload() {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const mediaInput = useRef()

    const [uploadType, setUploadType] = useState("post")
    const [frontendMedia, setFrontendMedia] = useState(null)
    const [backendMedia, setBackendMedia] = useState(null)
    const [mediaType, setMediaType] = useState("")
    const [caption, setCaption] = useState("")
    const [loading, setLoading] = useState(false)

    const { posts } = useSelector(state => state.post)
    const { loops } = useSelector(state => state.loop)

    const handleMedia = (e) => {
        const file = e.target.files[0]
        if (!file) return
        setMediaType(file.type.includes("image") ? "image" : "video")
        setBackendMedia(file)
        setFrontendMedia(URL.createObjectURL(file))
    }

    const resetUpload = () => {
        setFrontendMedia(null)
        setBackendMedia(null)
        setMediaType("")
        setCaption("")
    }

    const handleUpload = async () => {
        if (!backendMedia) return toast.error("Please select media to upload")

        setLoading(true)
        const toastId = toast.loading(`Uploading your ${uploadType}...`)

        try {
            const formData = new FormData()
            formData.append("mediaType", mediaType)
            formData.append("media", backendMedia)
            if (uploadType !== "story") formData.append("caption", caption)

            let endpoint = ""
            if (uploadType === "post") endpoint = "/api/post/upload"
            else if (uploadType === "story") endpoint = "/api/story/upload"
            else endpoint = "/api/loop/upload"

            const result = await axios.post(`${serverUrl}${endpoint}`, formData, { withCredentials: true })

            if (uploadType === "post") dispatch(setPosts([result.data, ...posts]))
            else if (uploadType === "story") dispatch(setCurrentUserStory(result.data))
            else dispatch(setLoops([result.data, ...loops]))

            toast.success(`${uploadType.charAt(0).toUpperCase() + uploadType.slice(1)} uploaded!`, { id: toastId })
            navigate("/")
        } catch (error) {
            toast.error(`Failed to upload ${uploadType}`, { id: toastId })
        } finally {
            setLoading(false)
        }
    }

    const types = [
        { id: "post", label: "Post", icon: ImageIcon },
        { id: "story", label: "Story", icon: PlusSquare },
        { id: "loop", label: "Loop", icon: Video },
    ]

    return (
        <div className='w-full min-h-screen bg-black flex flex-col items-center pb-20'>
            <div className='w-full h-20 flex items-center gap-4 px-6 fixed top-0 bg-black/50 backdrop-blur-xl z-50 border-b border-white/5'>
                <button onClick={() => navigate("/")} className='p-2 hover:bg-white/5 rounded-full text-gray-500 hover:text-white transition-all'>
                    <ArrowLeft size={24} />
                </button>
                <h1 className='text-xl font-black tracking-tight text-white'>Create Content</h1>
            </div>

            <div className='w-full max-w-2xl px-6 mt-24 flex flex-col items-center gap-10'>
                <div className='w-full p-1.5 bg-white/5 border border-white/5 rounded-[24px] flex items-center'>
                    {types.map((t) => (
                        <button
                            key={t.id}
                            onClick={() => { setUploadType(t.id); resetUpload() }}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 h-12 rounded-[20px] transition-all text-sm font-bold uppercase tracking-widest",
                                uploadType === t.id ? "bg-white text-black shadow-xl" : "text-gray-500 hover:text-white"
                            )}
                        >
                            <t.icon size={16} />
                            <span>{t.label}</span>
                        </button>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {!frontendMedia ? (
                        <motion.div key="select" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className='w-full'>
                            <div
                                onClick={() => mediaInput.current.click()}
                                className='w-full aspect-[4/3] max-h-[400px] bg-white/5 border-2 border-dashed border-white/10 rounded-[32px] flex flex-col items-center justify-center gap-6 cursor-pointer hover:bg-white/[0.08] hover:border-primary/50 group transition-all'
                            >
                                <input type="file" accept={uploadType === "loop" ? "video/*" : "image/*,video/*"} hidden ref={mediaInput} onChange={handleMedia} />
                                <div className='p-6 bg-white/5 rounded-3xl group-hover:bg-primary/20 group-hover:scale-110 transition-all'>
                                    <UploadIcon size={40} className='text-gray-400 group-hover:text-primary' />
                                </div>
                                <div className='text-center'>
                                    <h3 className='text-lg font-black text-white'>Select {uploadType} Media</h3>
                                    <p className='text-xs text-gray-500 font-bold uppercase tracking-[2px] mt-2'>Images or Videos up to 50MB</p>
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div key="preview" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className='w-full space-y-8'>
                            <GlassCard className="p-4 border-white/10 relative overflow-hidden">
                                <button onClick={resetUpload} className='absolute top-6 right-6 z-10 p-2 bg-black/50 backdrop-blur-md rounded-full text-white hover:bg-red-500 transition-colors'>
                                    <X size={20} />
                                </button>
                                <div className='w-full aspect-square md:aspect-video rounded-2xl overflow-hidden bg-black/40'>
                                    {mediaType === "image" ? (
                                        <img src={frontendMedia} alt="Preview" className='w-full h-full object-contain' />
                                    ) : (
                                        <VideoPlayer media={frontendMedia} className="h-full" />
                                    )}
                                </div>
                                {uploadType !== "story" && (
                                    <div className='mt-6 space-y-4'>
                                        <label className='text-[10px] font-black uppercase tracking-[2px] text-gray-600 ml-1'>Caption</label>
                                        <Input icon={Type} placeholder="Write something catchy..." value={caption} onChange={(e) => setCaption(e.target.value)} className="bg-transparent border-white/5" />
                                    </div>
                                )}
                            </GlassCard>
                            <Button onClick={handleUpload} isLoading={loading} className="w-full h-16 rounded-[24px] text-base font-black uppercase tracking-[4px] bg-white text-black hover:bg-gray-200">
                                {!loading && <Check className="mr-2" size={20} />}
                                {loading ? "Broadcasting..." : `Publish ${uploadType}`}
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}

export default Upload
