import React, { useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import dp from "../assets/dp.webp"
import { cn } from '../lib/utils'

function ReceiverMessage({ message }) {
    const { selectedUser } = useSelector(state => state.message)
    const scroll = useRef()

    useEffect(() => {
        scroll.current?.scrollIntoView({ behavior: "smooth" })
    }, [message.message, message.image])

    return (
        <motion.div 
            ref={scroll}
            initial={{ opacity: 0, x: -20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            className='flex gap-3 max-w-[80%] lg:max-w-[70%]'
        >
            <div className='w-8 h-8 rounded-full border border-white/10 shrink-0 mt-1 self-end overflow-hidden'>
                <img src={selectedUser?.profileImage || dp} alt="" className='w-full h-full object-cover' />
            </div>
            
            <div className='flex flex-col gap-1 items-start'>
                <div className={cn(
                    "relative p-3.5 px-5 rounded-2xl rounded-bl-sm bg-white/5 border border-white/10 text-white shadow-xl backdrop-blur-md",
                    message.image && "p-2"
                )}>
                    {message.image && (
                        <img 
                            src={message.image} 
                            alt="Shared media" 
                            className='max-h-[300px] w-full object-cover rounded-xl mb-2' 
                        />
                    )}
                    {message.message && (
                        <p className='text-sm leading-relaxed break-words'>
                            {message.message}
                        </p>
                    )}
                </div>
                <span className='text-[10px] font-bold text-gray-600 px-1 uppercase tracking-tighter'>
                    {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
            </div>
        </motion.div>
    )
}

export default ReceiverMessage
