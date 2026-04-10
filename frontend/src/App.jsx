import React, { useEffect, Suspense, lazy } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Toaster } from "react-hot-toast"
import { io } from "socket.io-client"

// Hooks
import useGetCurrentUser from './hooks/getCurrentUser'
import useGetSuggestedUsers from './hooks/getSuggestedUsers'
import useGetAllPost from './hooks/getAllPost'
import useGetAllLoops from './hooks/getAllLoops'
import useGetAllStories from './hooks/getAllStories'
import useGetFollowingList from './hooks/getFollowingList'
import useGetPrevChatUsers from './hooks/getPrevChatUsers'
import useGetAllNotifications from './hooks/getAllNotifications'

// Redux
import { setOnlineUsers, setSocket } from './redux/socketSlice'
import { addNotification } from './redux/userSlice'
import { updatePost } from './redux/postSlice'
import { updateLoop } from './redux/loopSlice'

// UI Components
import { Skeleton } from "./components/ui/Skeleton"
import Nav from './components/Nav'

// Lazy Loading
const Home = lazy(() => import('./pages/Home'))
const SignIn = lazy(() => import('./pages/SignIn'))
const SignUp = lazy(() => import('./pages/SignUp'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const Profile = lazy(() => import('./pages/Profile'))
const EditProfile = lazy(() => import('./pages/EditProfile'))
const Upload = lazy(() => import('./pages/Upload'))
const Loops = lazy(() => import('./pages/Loops'))
const Story = lazy(() => import('./pages/Story'))
const Messages = lazy(() => import('./pages/Messages'))
const MessageArea = lazy(() => import('./pages/MessageArea'))
const Search = lazy(() => import('./pages/Search'))
const Notifications = lazy(() => import('./pages/Notifications'))

export const serverUrl = import.meta.env.VITE_SERVER_URL || "http://localhost:5000"

const LoadingFallback = () => (
    <div className="min-h-screen w-full bg-black flex items-center justify-center p-10">
        <div className="w-full max-w-4xl space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-[400px] w-full" />
        </div>
    </div>
)

function App() {
    useGetCurrentUser()
    useGetSuggestedUsers()
    useGetAllPost()
    useGetAllLoops()
    useGetAllStories()
    useGetFollowingList()
    useGetPrevChatUsers()
    useGetAllNotifications()

    const { userData } = useSelector(state => state.user)
    const { socket } = useSelector(state => state.socket)
    const dispatch = useDispatch()
    const location = useLocation()

    useEffect(() => {
        if (userData) {
            const socketIo = io(`${serverUrl}`, {
                query: { userId: userData._id }
            })
            dispatch(setSocket(socketIo))

            socketIo.on('getOnlineUsers', (users) => {
                dispatch(setOnlineUsers(users))
            })

            return () => {
                socketIo.close()
                dispatch(setSocket(null))
            }
        }
    }, [userData, dispatch])

    useEffect(() => {
        if (!socket) return;

        const handleNotification = (noti) => dispatch(addNotification(noti))
        const handleLikedPost = (data) => dispatch(updatePost({ _id: data.postId, likes: data.likes }))
        const handleCommentedPost = (data) => dispatch(updatePost({ _id: data.postId, comments: data.comments }))
        const handleLikedLoop = (data) => dispatch(updateLoop({ _id: data.loopId, likes: data.likes }))
        const handleCommentedLoop = (data) => dispatch(updateLoop({ _id: data.loopId, comments: data.comments }))

        socket.on("newNotification", handleNotification)
        socket.on("likedPost", handleLikedPost)
        socket.on("commentedPost", handleCommentedPost)
        socket.on("likedLoop", handleLikedLoop)
        socket.on("commentedLoop", handleCommentedLoop)

        return () => {
            socket.off("newNotification", handleNotification)
            socket.off("likedPost", handleLikedPost)
            socket.off("commentedPost", handleCommentedPost)
            socket.off("likedLoop", handleLikedLoop)
            socket.off("commentedLoop", handleCommentedLoop)
        }
    }, [socket, dispatch])

    const isAuthPage = ['/signin', '/signup', '/forgot-password'].includes(location.pathname)
    const isMessageArea = location.pathname === '/messageArea'
    const shouldShowNav = userData && !isAuthPage && !isMessageArea

    return (
        <div className="flex flex-col min-h-screen bg-black overflow-x-hidden">
            <Toaster 
                position="top-right" 
                toastOptions={{
                    style: {
                        background: '#1a1a1a',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '16px',
                        padding: '12px 18px',
                    },
                }}
            />
            <Suspense fallback={<LoadingFallback />}>
                <Routes>
                    <Route path='/signup' element={!userData ? <SignUp /> : <Navigate to={"/"} />} />
                    <Route path='/signin' element={!userData ? <SignIn /> : <Navigate to={"/"} />} />
                    <Route path='/' element={userData ? <Home /> : <Navigate to={"/signin"} />} />
                    <Route path='/forgot-password' element={!userData ? <ForgotPassword /> : <Navigate to={"/"} />} />
                    <Route path='/profile/:userName' element={userData ? <Profile /> : <Navigate to={"/signin"} />} />
                    <Route path='/story/:userName' element={userData ? <Story /> : <Navigate to={"/signin"} />} />
                    <Route path='/upload' element={userData ? <Upload /> : <Navigate to={"/signin"} />} />
                    <Route path='/search' element={userData ? <Search /> : <Navigate to={"/signin"} />} />
                    <Route path='/editprofile' element={userData ? <EditProfile /> : <Navigate to={"/signin"} />} />
                    <Route path='/messages' element={userData ? <Messages /> : <Navigate to={"/signin"} />} />
                    <Route path='/messageArea' element={userData ? <MessageArea /> : <Navigate to={"/signin"} />} />
                    <Route path='/notifications' element={userData ? <Notifications /> : <Navigate to={"/signin"} />} />
                    <Route path='/loops' element={userData ? <Loops /> : <Navigate to={"/signin"} />} />
                </Routes>
            </Suspense>
            {shouldShowNav && userData && <Nav />}
        </div>
    )
}

export default App
