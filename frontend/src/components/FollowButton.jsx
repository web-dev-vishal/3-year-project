import React, { useState } from 'react'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { serverUrl } from '../App'
import { toggleFollow } from '../redux/userSlice'
import { Button } from './ui/Button'
import { toast } from 'react-hot-toast'
import { cn } from '../lib/utils'

function FollowButton({ targetUserId, className, onFollowChange }) {
    const { following } = useSelector(state => state.user)
    const [loading, setLoading] = useState(false)
    const isFollowing = following?.includes(targetUserId)
    const dispatch = useDispatch()

    if (!targetUserId) return null

    const handleFollow = async (e) => {
        e.stopPropagation()
        setLoading(true)
        try {
            await axios.get(`${serverUrl}/api/user/follow/${targetUserId}`, { withCredentials: true })
            dispatch(toggleFollow(targetUserId))
            if (onFollowChange) onFollowChange()
            toast.success(isFollowing ? "Unfollowed" : "Following!")
        } catch (error) {
            toast.error("Failed to update follow status")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Button
            variant={isFollowing ? "secondary" : "primary"}
            size="sm"
            isLoading={loading}
            onClick={handleFollow}
            className={cn("font-bold", className)}
        >
            {isFollowing ? "Following" : "Follow"}
        </Button>
    )
}

export default FollowButton
