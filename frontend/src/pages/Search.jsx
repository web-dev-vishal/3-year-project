import React, { useEffect, useState } from 'react'
import { ArrowLeft, Search as SearchIcon, SearchX } from "lucide-react"
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { serverUrl } from '../App'
import { useSelector } from 'react-redux'
import dp from "../assets/dp.webp"
import { motion, AnimatePresence } from 'framer-motion'
import OtherUser from '../components/OtherUser'

function Search() {
    const navigate = useNavigate()
    const [input, setInput] = useState("")
    const [searchData, setSearchData] = useState([])
    const [loading, setLoading] = useState(false)
    const { userData } = useSelector(state => state.user)

    const handleSearch = async () => {
        if (!input.trim()) return;
        setLoading(true)
        try {
            const result = await axios.get(`${serverUrl}/api/user/search`, {
                params: { keyWord: input },
                withCredentials: true
            })
            setSearchData(result.data)
        } catch (error) {
            console.error("Search error:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (input.trim()) {
                handleSearch()
            } else {
                setSearchData([])
            }
        }, 300)

        return () => clearTimeout(timeoutId)
    }, [input])

    return (
        <div className='w-full min-h-screen bg-black flex flex-col items-center overflow-hidden pb-24 lg:pb-0'>
            {/* Header */}
            <div className='w-full h-20 flex items-center gap-4 px-6 fixed top-0 bg-black/50 backdrop-blur-xl z-50 border-b border-white/5'>
                <button 
                    onClick={() => navigate(-1)}
                    className='p-2 hover:bg-white/5 rounded-full text-gray-500 hover:text-white transition-all lg:hidden'
                >
                    <ArrowLeft size={24} />
                </button>
                <div className='flex-1 max-w-[800px] mx-auto relative'>
                    <div className='absolute inset-y-0 left-6 flex items-center pointer-events-none'>
                        <SearchIcon size={18} className='text-gray-500' />
                    </div>
                    <input 
                        type="text" 
                        placeholder='Search for creators or vybes...' 
                        className='w-full bg-white/5 border border-white/10 rounded-full h-12 pl-14 pr-6 text-base text-white placeholder:text-gray-600 focus:outline-none focus:border-primary/50 transition-all font-medium'
                        onChange={(e) => setInput(e.target.value)} 
                        value={input}
                        autoFocus
                    />
                    {loading && (
                        <div className='absolute inset-y-0 right-6 flex items-center'>
                             <div className='w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin' />
                        </div>
                    )}
                </div>
            </div>

            {/* Results Body */}
            <div className='w-full flex-1 mt-20 px-6 py-10 max-w-[800px] flex flex-col gap-8 scrollbar-hide overflow-y-auto'>
                <AnimatePresence mode="wait">
                    {!input ? (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className='flex-1 h-[60vh] flex flex-col items-center justify-center text-center gap-6 opacity-30 px-10'
                        >
                            <SearchIcon size={80} strokeWidth={1} className='text-gray-500' />
                            <h2 className='text-2xl font-black uppercase tracking-[5px] text-gray-500'>Explore the vybe</h2>
                            <p className='text-sm italic font-medium max-w-[300px]'>Find new people to follow and discover amazing content.</p>
                        </motion.div>
                    ) : searchData?.length === 0 && !loading ? (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className='flex-1 h-[60vh] flex flex-col items-center justify-center text-center gap-6 opacity-30'
                        >
                            <SearchX size={80} strokeWidth={1} className='text-red-500' />
                            <h2 className='text-xl font-black uppercase tracking-[3px] text-gray-400'>No vybes found</h2>
                            <p className='text-sm italic font-medium'>Try searching for something else.</p>
                        </motion.div>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className='space-y-4'
                        >
                            <h3 className='text-[10px] font-black uppercase tracking-[3px] text-gray-600 mb-6'>Social Results</h3>
                            <div className='flex flex-col gap-2'>
                                {searchData.map((user, idx) => (
                                    <OtherUser key={user._id || idx} user={user} className="bg-white/5 border border-white/5 p-4 rounded-[28px] hover:border-primary/20" />
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}

export default Search
