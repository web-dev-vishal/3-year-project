import { createSlice } from "@reduxjs/toolkit"

const loopSlice = createSlice({
    name: "loop",
    initialState: {
        loops: [],
        page: 1,
        totalPages: 1,
        hasMore: true,
        loading: false
    },
    reducers: {
        setLoops: (state, action) => {
            state.loops = action.payload
        },
        appendLoops: (state, action) => {
            const newLoops = action.payload.filter(
                newLoop => !state.loops.some(existingLoop => existingLoop._id === newLoop._id)
            );
            state.loops = [...state.loops, ...newLoops];
        },
        setPagination: (state, action) => {
            const { page, totalPages, hasMore } = action.payload;
            if (page !== undefined) state.page = page;
            if (totalPages !== undefined) state.totalPages = totalPages;
            if (hasMore !== undefined) state.hasMore = hasMore;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        updateLoop: (state, action) => {
            const updatedData = action.payload;
            state.loops = state.loops.map(loop => 
                loop._id === updatedData._id ? { ...loop, ...updatedData } : loop
            );
        },
        removeLoop: (state, action) => {
            state.loops = state.loops.filter(loop => loop._id !== action.payload);
        },
        toggleLoopLikeOptimistic: (state, action) => {
            const { loopId, userId } = action.payload;
            state.loops = state.loops.map(loop => {
                if (loop._id === loopId) {
                    const isLiked = loop.likes.includes(userId);
                    const newLikes = isLiked 
                        ? loop.likes.filter(id => id !== userId) 
                        : [...loop.likes, userId];
                    return { ...loop, likes: newLikes };
                }
                return loop;
            });
        }
    }
})

export const { 
    setLoops, 
    appendLoops, 
    setPagination, 
    setLoading, 
    updateLoop, 
    removeLoop,
    toggleLoopLikeOptimistic 
} = loopSlice.actions
export default loopSlice.reducer