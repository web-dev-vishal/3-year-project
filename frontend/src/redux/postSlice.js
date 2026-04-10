import { createSlice } from "@reduxjs/toolkit"

const postSlice = createSlice({
    name: "post",
    initialState: {
        posts: [],
        page: 1,
        totalPages: 1,
        hasMore: true,
        loading: false
    },
    reducers: {
        setPosts: (state, action) => {
            state.posts = action.payload
        },
        appendPosts: (state, action) => {
            const newPosts = action.payload.filter(
                newPost => !state.posts.some(existingPost => existingPost._id === newPost._id)
            );
            state.posts = [...state.posts, ...newPosts];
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
        updatePost: (state, action) => {
            const updatedData = action.payload;
            state.posts = state.posts.map(post => 
                post._id === updatedData._id ? { ...post, ...updatedData } : post
            );
        },
        removePost: (state, action) => {
            state.posts = state.posts.filter(post => post._id !== action.payload);
        },
        toggleLikeOptimistic: (state, action) => {
            const { postId, userId } = action.payload;
            state.posts = state.posts.map(post => {
                if (post._id === postId) {
                    const isLiked = post.likes.includes(userId);
                    const newLikes = isLiked 
                        ? post.likes.filter(id => id !== userId) 
                        : [...post.likes, userId];
                    return { ...post, likes: newLikes };
                }
                return post;
            });
        }
    }
})

export const { 
    setPosts, 
    appendPosts, 
    setPagination, 
    setLoading, 
    updatePost, 
    removePost,
    toggleLikeOptimistic 
} = postSlice.actions
export default postSlice.reducer