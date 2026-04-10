import axios from 'axios'
import React, { useEffect } from 'react'
import { serverUrl } from '../App'
import { useDispatch, useSelector } from 'react-redux'
import { appendPosts, setLoading, setPagination, setPosts } from '../redux/postSlice'

function useGetAllPost(page = 1, limit = 10, shouldAppend = false) {
    const dispatch = useDispatch()
    const { userData } = useSelector(state => state.user)

    useEffect(() => {
        const fetchPost = async () => {
            if (!userData) return;
            
            try {
                dispatch(setLoading(true));
                const result = await axios.get(`${serverUrl}/api/post/getAll`, {
                    params: { page, limit },
                    withCredentials: true
                })
                
                const { posts, currentPage, totalPages } = result.data;
                
                if (shouldAppend) {
                    dispatch(appendPosts(posts));
                } else {
                    dispatch(setPosts(posts));
                }
                
                dispatch(setPagination({
                    page: currentPage,
                    totalPages,
                    hasMore: currentPage < totalPages
                }));
            } catch (error) {
                console.error("Error fetching posts:", error)
            } finally {
                dispatch(setLoading(false));
            }
        }
        fetchPost()
    }, [dispatch, userData, page, limit, shouldAppend])
}

export default useGetAllPost
