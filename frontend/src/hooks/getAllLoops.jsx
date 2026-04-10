import axios from 'axios'
import React, { useEffect } from 'react'
import { serverUrl } from '../App'
import { useDispatch, useSelector } from 'react-redux'
import { setLoops, appendLoops, setPagination, setLoading } from '../redux/loopSlice'

function useGetAllLoops(page = 1, limit = 10, shouldAppend = false) {
    const dispatch = useDispatch()
    const { userData } = useSelector(state => state.user)

    useEffect(() => {
        const fetchLoops = async () => {
            if (!userData) return;
            
            try {
                dispatch(setLoading(true));
                const result = await axios.get(`${serverUrl}/api/loop/getAll`, {
                    params: { page, limit },
                    withCredentials: true
                })
                
                const { loops, currentPage, totalPages } = result.data;
                
                if (shouldAppend) {
                    dispatch(appendLoops(loops));
                } else {
                    dispatch(setLoops(loops));
                }
                
                dispatch(setPagination({
                    page: currentPage,
                    totalPages,
                    hasMore: currentPage < totalPages
                }));
            } catch (error) {
                console.error("Error fetching loops:", error)
            } finally {
                dispatch(setLoading(false));
            }
        }
        fetchLoops()
    }, [dispatch, userData, page, limit, shouldAppend])
}

export default useGetAllLoops
