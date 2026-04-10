import React, { useState } from 'react'
import { ArrowLeft } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import LoopCard from '../components/LoopCard';
import { useSelector } from 'react-redux';
import useGetAllLoops from '../hooks/getAllLoops';
import { Skeleton } from '../components/ui/Skeleton';

function Loops() {
    const navigate = useNavigate()
    const { loops, hasMore, loading } = useSelector(state => state.loop)
    const [currentPage, setCurrentPage] = useState(1)

    // Hook for loops pagination
    useGetAllLoops(currentPage, 10, currentPage > 1)

    const handleScroll = (e) => {
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        if (scrollHeight - scrollTop <= clientHeight + 50 && hasMore && !loading) {
            setCurrentPage(prev => prev + 1);
        }
    }

    return (
        <div className='w-screen h-screen bg-black overflow-hidden flex flex-col'>
            {/* Header */}
            <div className='w-full h-20 flex items-center gap-4 px-6 fixed top-0 left-0 z-[100] bg-gradient-to-b from-black/80 to-transparent pointer-events-none'>
                <button 
                  onClick={() => navigate(`/`)}
                  className='p-2 hover:bg-white/10 rounded-full text-white transition-all pointer-events-auto'
                >
                    <ArrowLeft size={24} />
                </button>
                <h1 className='text-white text-xl font-black tracking-tight pointer-events-auto'>Loops</h1>
            </div>
            
            <div 
                className='h-[100vh] w-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide flex flex-col items-center'
                onScroll={handleScroll}
            >
                {loops.map((loop, index) => (
                    <div className='h-screen snap-start w-full flex justify-center' key={loop._id || index}>
                        <LoopCard loop={loop} />
                    </div>
                ))}
                
                {loading && (
                    <div className='h-screen snap-start w-full flex items-center justify-center p-6'>
                        <Skeleton className="w-full h-[80%] rounded-[32px]" />
                    </div>
                )}

                {!hasMore && loops.length > 0 && (
                    <div className='h-[20vh] flex items-center justify-center text-gray-600 text-sm italic'>
                        You've seen all the loops!
                    </div>
                )}
            </div>
        </div>
    )
}

export default Loops
