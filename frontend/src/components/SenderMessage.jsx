import React, { useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { cn } from '../lib/utils'

function SenderMessage({ message }) {
    const { userData } = useSelector(state => state.user)
    const scroll = useRef()

    useEffect(() => {
        scroll.current?.scrollIntoView({ behavior: "smooth" })
    }, [message.message, message.image])

    return (
        <motion.div 
            ref={scroll}
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            className='flex flex-col items-end gap-1 ml-auto max-w-[80%] lg:max-w-[70%]'
        >
            <div className={cn(
                "relative p-3.5 px-5 rounded-2xl rounded-tr-sm bg-primary text-black shadow-lg",
                message.image && "p-2"
            )}>
                {message.image && (
                    <img 
                        src={message.image} 
                        alt="Shared media" 
                        className='max-h-[300px] w-full object-cover rounded-xl mb-2 shadow-inner' 
                    />
                )}
                {message.message && (
                    <p className='text-sm font-medium leading-relaxed break-words'>
                        {message.message}
                    </p>
                )}
                
                {/* Micro-dot for status or time could go here */}
            </div>
            <span className='text-[10px] font-bold text-gray-600 px-1 uppercase tracking-tighter'>
                {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
        </motion.div>
    )
}

export default SenderMessage
