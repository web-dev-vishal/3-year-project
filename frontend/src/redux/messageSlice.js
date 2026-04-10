import { createSlice } from "@reduxjs/toolkit"

const messageSlice = createSlice({
    name: "message",
    initialState: {
        selectedUser: null,
        messages: [],
        prevChatUsers: [],
        page: 1,
        totalPages: 1,
        hasMore: true,
        loading: false
    },
    reducers: {
        setSelectedUser: (state, action) => {
            state.selectedUser = action.payload;
            // Reset pagination when user changes
            state.messages = [];
            state.page = 1;
            state.hasMore = true;
        },
        setMessages: (state, action) => {
            state.messages = action.payload;
        },
        prependMessages: (state, action) => {
            // Filter out duplicates
            const newMessages = action.payload.filter(
                newMsg => !state.messages.some(existingMsg => existingMsg._id === newMsg._id)
            );
            state.messages = [...newMessages, ...state.messages];
        },
        appendMessage: (state, action) => {
            state.messages = [...state.messages, action.payload];
        },
        setPrevChatUsers: (state, action) => {
            state.prevChatUsers = action.payload;
        },
        setPagination: (state, action) => {
            const { page, totalPages, hasMore } = action.payload;
            if (page !== undefined) state.page = page;
            if (totalPages !== undefined) state.totalPages = totalPages;
            if (hasMore !== undefined) state.hasMore = hasMore;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        }
    }
})

export const { setSelectedUser, setMessages, prependMessages, appendMessage, setPrevChatUsers, setPagination, setLoading } = messageSlice.actions
export default messageSlice.reducer