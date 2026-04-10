import React from 'react'
import Messages from '../pages/Messages'
import { cn } from '../lib/utils'

function RightHome() {
    return (
        <div className={cn(
            "w-[25%] xl:w-[20%] hidden lg:flex flex-col h-screen fixed sticky top-0 bg-black border-l border-white/5",
            "overflow-hidden"
        )}>
            {/* The right-hand sidebar for messages on desktop */}
            <div className='h-full w-full overflow-hidden'>
                <Messages />
            </div>
        </div>
    )
}

export default RightHome
