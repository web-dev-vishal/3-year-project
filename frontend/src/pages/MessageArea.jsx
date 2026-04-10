import React, { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Image as ImageIcon, Send, Phone, Video, Info, X, MessageSquare, Smile, Camera } from "lucide-react"
import axios from 'axios'
import { serverUrl } from '../App'
import { setMessages, prependMessages, appendMessage, setPagination, setLoading } from '../redux/messageSlice'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { cn } from '../lib/utils'
import SenderMessage from '../components/SenderMessage'
import ReceiverMessage from '../components/ReceiverMessage'
import dp from "../assets/dp.webp"

function MessageArea() {
    const { selectedUser, messages, hasMore, page, loading } = useSelector(state => state.message)
    const { userData } = useSelector(state => state.user)
    const { socket, onlineUsers } = useSelector(state => state.socket)
    const navigate = useNavigate()
    const dispatch = useDispatch()
    
    const [input, setInput] = useState("")
    const imageInput = useRef()
    const scrollRef = useRef()
    const [frontendImage, setFrontendImage] = useState(null)
    const [backendImage, setBackendImage] = useState(null)
    const [isInitialLoad, setIsInitialLoad] = useState(true)

    const isOnline = onlineUsers?.includes(selectedUser?._id)

    const handleImage = (e) => {
        const file = e.target.files[0]
        if (file) {
            setBackendImage(file)
            setFrontendImage(URL.createObjectURL(file))
        }
    }

    const handleSendMessage = async (e) => {
        e.preventDefault()
        if (!input.trim() && !backendImage) return;

        const originalInput = input;
        const originalBackendImage = backendImage;
        const originalFrontendImage = frontendImage;

        // Optimistic reset
        setInput("")
        setBackendImage(null)
        setFrontendImage(null)

        try {
            const formData = new FormData()
            formData.append("message", originalInput)
            if (originalBackendImage) {
                formData.append("image", originalBackendImage)
            }
            const result = await axios.post(`${serverUrl}/api/message/send/${selectedUser._id}`, formData, {
                withCredentials: true,
                headers: { "Content-Type": "multipart/form-data" }
            })
            
            dispatch(appendMessage(result.data))
            scrollToBottom()
        } catch (error) {
            toast.error("Failed to send message")
            setInput(originalInput)
            setBackendImage(originalBackendImage)
            setFrontendImage(originalFrontendImage)
        }
    }

    const scrollToBottom = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: isInitialLoad ? 'auto' : 'smooth'
            })
        }
    }

    const fetchMessages = async (targetPage = 1, shouldPrepend = false) => {
        if (!selectedUser) return;
        try {
            dispatch(setLoading(true));
            const result = await axios.get(`${serverUrl}/api/message/getAll/${selectedUser._id}`, {
                params: { page: targetPage, limit: 20 },
                withCredentials: true
            })
            
            const newMessages = result.data;
            
            if (shouldPrepend) {
                dispatch(prependMessages(newMessages));
            } else {
                dispatch(setMessages(newMessages));
            }
            
            dispatch(setPagination({
                page: targetPage,
                hasMore: newMessages.length === 20
            }));
        } catch (error) {
            console.error("Error fetching messages:", error)
        } finally {
            dispatch(setLoading(false));
            if (isInitialLoad) {
                setIsInitialLoad(false);
                setTimeout(scrollToBottom, 50);
            }
        }
    }

    useEffect(() => {
        if (selectedUser?._id) {
            setIsInitialLoad(true);
            fetchMessages(1, false);
        }
    }, [selectedUser?._id])

    useEffect(() => {
        if (!socket) return;
        const handleNewMessage = (mess) => {
            if (selectedUser && (mess.sender === selectedUser._id || mess.receiver === selectedUser._id)) {
                dispatch(appendMessage(mess));
                scrollToBottom()
            }
        }
        socket.on("newMessage", handleNewMessage)
        return () => socket.off("newMessage")
    }, [socket, selectedUser?._id, dispatch])

    const handleScroll = (e) => {
        if (e.target.scrollTop === 0 && hasMore && !loading) {
            const currentScrollHeight = e.target.scrollHeight;
            fetchMessages(page + 1, true).then(() => {
                setTimeout(() => {
                    if (scrollRef.current) {
                        scrollRef.current.scrollTop = scrollRef.current.scrollHeight - currentScrollHeight;
                    }
                }, 50);
            });
        }
    }

    // Auto scroll on new messages if near bottom
    useEffect(() => {
        if (!isInitialLoad && scrollRef.current) {
            const isNearBottom = scrollRef.current.scrollHeight - scrollRef.current.scrollTop - scrollRef.current.clientHeight < 200;
            if (isNearBottom) {
                scrollToBottom();
            }
        }
    }, [messages]);

    if (!selectedUser) return (
        <div className='w-full h-screen bg-black flex flex-col items-center justify-center gap-6 p-10 text-center relative overflow-hidden'>
             <div className='absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/5 blur-[120px] rounded-full' />
             <div className='absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-accent/5 blur-[120px] rounded-full' />
             
             <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className='p-12 rounded-[48px] bg-white/[0.03] border border-white/10 backdrop-blur-3xl shadow-premium z-10'
             >
                  <div className='w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-8 ring-1 ring-primary/20'>
                    <MessageSquare size={42} strokeWidth={1.5} className='text-primary' />
                  </div>
                  <h2 className='text-3xl font-black tracking-tight text-white mb-2'>Your personal vybe-space</h2>
                  <p className='text-gray-500 text-sm font-medium italic opacity-70'>Choose a friend to start sharing your world</p>
             </motion.div>
        </div>
    );

    return (
        <div className='w-full h-[100dvh] bg-black relative flex flex-col overflow-hidden'>
            {/* Header */}
            <div className='w-full flex items-center justify-between px-6 py-4 bg-black/40 backdrop-blur-3xl border-b border-white/5 z-40 sticky top-0'>
                <div className='flex items-center gap-4'>
                    <button 
                        onClick={() => navigate(-1)}
                        className='p-2 hover:bg-white/5 rounded-full text-gray-500 hover:text-white transition-all'
                    >
                        <ArrowLeft size={24} />
                    </button>
                    
                    <div 
                        className='relative cursor-pointer group'
                        onClick={() => navigate(`/profile/${selectedUser.userName}`)}
                    >
                        <div className='w-11 h-11 rounded-full border-2 border-white/10 group-hover:border-primary/50 overflow-hidden transition-colors'>
                            <img src={selectedUser.profileImage || dp} alt="" className='w-full h-full object-cover bg-surface' />
                        </div>
                        {isOnline && (
                             <span className='absolute bottom-0.5 right-0.5 w-3 h-3 bg-primary rounded-full border-2 border-black animate-pulse' />
                        )}
                    </div>
                    
                    <div className='flex flex-col'>
                        <h2 className='text-sm font-black text-white leading-none hover:text-primary transition-colors cursor-pointer' onClick={() => navigate(`/profile/${selectedUser.userName}`)}>
                            {selectedUser.name || selectedUser.userName}
                        </h2>
                        <span className={cn('text-[10px] font-black uppercase tracking-widest mt-1.5 transition-colors', isOnline ? 'text-primary' : 'text-gray-600')}>
                            {isOnline ? 'Online' : 'Offline'}
                        </span>
                    </div>
                </div>

                <div className='flex items-center gap-1'>
                    <button onClick={() => toast("Calling feature coming soon", { icon: '📞' })} className='p-2.5 text-gray-500 hover:text-white hover:bg-white/5 rounded-xl transition-all'>
                         <Phone size={20} />
                    </button>
                    <button onClick={() => toast("Video chat coming soon", { icon: '🎥' })} className='p-2.5 text-gray-500 hover:text-white hover:bg-white/5 rounded-xl transition-all'>
                         <Video size={21} />
                    </button>
                    <button onClick={() => toast("User details feature coming soon", { icon: 'ℹ️' })} className='p-2.5 text-gray-500 hover:text-white hover:bg-white/5 rounded-xl transition-all'>
                         <Info size={21} />
                    </button>
                </div>
            </div>

            {/* Chat Body */}
            <div 
                ref={scrollRef}
                onScroll={handleScroll}
                className='flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-6 bg-gradient-to-b from-surface/10 via-black to-black scrollbar-hide'
            >
                {loading && hasMore && (
                     <div className='flex justify-center py-4'>
                         <div className='w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin shadow-neon shadow-primary/20' />
                     </div>
                )}
                
                <div className='flex-1 flex flex-col gap-8'>
                    <AnimatePresence initial={false}>
                        {messages?.map((mess, index) => (
                            <motion.div 
                                key={mess._id || index}
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ duration: 0.2 }}
                            >
                                {mess.sender === userData._id ? 
                                    <SenderMessage message={mess} /> : 
                                    <ReceiverMessage message={mess} />
                                }
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>

            {/* Preview Image Overlay */}
            <AnimatePresence>
                {frontendImage && (
                    <motion.div 
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.9 }}
                        className='absolute bottom-28 left-6 z-50 w-48 h-48 rounded-[32px] overflow-hidden border-2 border-primary shadow-premium p-1 bg-black/80 backdrop-blur-xl'
                    >
                        <img src={frontendImage} alt="" className='w-full h-full object-cover rounded-[28px]' />
                        <button 
                            onClick={() => {setFrontendImage(null); setBackendImage(null)}}
                            className='absolute top-3 right-3 bg-black/60 backdrop-blur-xl p-2 rounded-full text-white hover:bg-red-500 transition-colors'
                        >
                            <X size={14} strokeWidth={3} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Input Footer */}
            <div className='px-6 py-6 pb-28 lg:pb-8 border-t border-white/5 bg-black/60 backdrop-blur-3xl'>
                <form 
                    onSubmit={handleSendMessage}
                    className='max-w-[900px] mx-auto flex items-center gap-3 bg-white/[0.03] border border-white/10 rounded-[30px] p-2 focus-within:border-primary/40 focus-within:bg-white/[0.05] transition-all'
                >
                    <input type="file" ref={imageInput} onChange={handleImage} hidden accept="image/*" />
                    
                    <div className='flex items-center'>
                        <button 
                            type="button"
                            onClick={() => imageInput.current?.click()}
                            className='p-3 text-gray-500 hover:text-white transition-all transform hover:rotate-12'
                        >
                            <Camera size={22} strokeWidth={2} />
                        </button>
                        <button 
                            type="button"
                            className='p-3 text-gray-500 hover:text-white transition-all'
                        >
                            <Smile size={22} strokeWidth={2} />
                        </button>
                    </div>
                    
                    <input 
                        type="text" 
                        placeholder="Say something nice..." 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className='flex-1 bg-transparent border-none outline-none text-sm text-white placeholder:text-gray-700 font-medium px-2'
                    />

                    <button 
                        type="submit"
                        disabled={!input.trim() && !backendImage}
                        className={cn(
                            'w-12 h-12 rounded-full transition-all flex items-center justify-center',
                            (input.trim() || backendImage) 
                                ? 'bg-primary text-black shadow-premium shadow-primary/30 scale-100 hover:scale-105 active:scale-95' 
                                : 'bg-white/5 text-gray-800 scale-90 opacity-50 cursor-not-allowed'
                        )}
                    >
                        <Send size={18} fill="currentColor" strokeWidth={0} />
                    </button>
                </form>
            </div>
        </div>
    )
}

export default MessageArea
