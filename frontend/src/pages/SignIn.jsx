import React, { useState } from 'react'
import logo from "../assets/logo2.png"
import logo1 from "../assets/logo.png"
import { Eye, EyeOff, User, Lock, ArrowRight } from "lucide-react"
import axios from 'axios'
import { serverUrl } from '../App'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setUserData } from '../redux/userSlice'
import { motion } from "framer-motion"
import { toast } from "react-hot-toast"
import { Button } from "../components/ui/Button"
import { Input } from "../components/ui/Input"

function SignIn() {
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [userName, setUserName] = useState("")
    const [password, setPassword] = useState("")
    const navigate = useNavigate()
    const dispatch = useDispatch()

    const handleSignIn = async (e) => {
        e.preventDefault()
        if (!userName || !password) return toast.error("Please fill in all fields")
        setLoading(true)
        try {
            const result = await axios.post(`${serverUrl}/api/auth/signin`, { userName, password }, { withCredentials: true })
            dispatch(setUserData(result.data))
            toast.success(`Welcome back, ${result.data.userName}!`)
            navigate("/")
        } catch (error) {
            toast.error(error.response?.data?.message || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='min-h-screen w-full bg-background flex items-center justify-center p-4 relative overflow-hidden'>
            {/* Ambient blobs */}
            <div className='absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary/10 blur-[140px] rounded-full pointer-events-none' />
            <div className='absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-accent/10 blur-[140px] rounded-full pointer-events-none' />
            <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 blur-[200px] rounded-full pointer-events-none' />

            <div className='w-full max-w-[960px] flex flex-col lg:flex-row overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.02] backdrop-blur-2xl shadow-[0_40px_80px_rgba(0,0,0,0.6)]'>
                {/* Left — Form */}
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className='w-full lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center'
                >
                    <motion.img
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        src={logo}
                        alt="VYBE"
                        className='w-16 mb-8'
                    />

                    <div className='mb-8'>
                        <h1 className='text-3xl font-black text-white tracking-tight mb-2'>Welcome back</h1>
                        <p className='text-gray-500 text-sm'>Sign in to continue your vybe</p>
                    </div>

                    <form onSubmit={handleSignIn} className='space-y-4'>
                        <Input
                            label="Username"
                            placeholder="johndoe"
                            icon={User}
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                        />

                        <div className='relative'>
                            <Input
                                label="Password"
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                icon={Lock}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className='absolute right-4 bottom-3.5 text-gray-600 hover:text-white transition-colors'
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        <div className='flex justify-end'>
                            <button
                                type="button"
                                onClick={() => navigate("/forgot-password")}
                                className='text-xs text-gray-500 hover:text-primary transition-colors'
                            >
                                Forgot password?
                            </button>
                        </div>

                        <Button type="submit" className='w-full h-12 rounded-xl text-sm font-bold' isLoading={loading}>
                            {!loading && <span className='flex items-center gap-2'>Sign In <ArrowRight size={16} /></span>}
                        </Button>
                    </form>

                    <p className='mt-8 text-center text-sm text-gray-600'>
                        No account?{" "}
                        <button onClick={() => navigate("/signup")} className='text-primary font-semibold hover:underline underline-offset-4'>
                            Create one
                        </button>
                    </p>
                </motion.div>

                {/* Right — Branding */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                    className='hidden lg:flex w-1/2 border-l border-white/[0.06] flex-col items-center justify-center p-12 text-center relative overflow-hidden'
                >
                    <div className='absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10' />
                    <div className='relative z-10 flex flex-col items-center gap-6'>
                        <div className='relative'>
                            <div className='absolute inset-0 bg-primary/20 blur-[60px] rounded-full' />
                            <img src={logo1} alt="VYBE" className='w-40 relative z-10 animate-float' />
                        </div>
                        <div className='space-y-3 max-w-[280px]'>
                            <h2 className='text-2xl font-black text-white tracking-tight'>
                                Not just a platform.
                                <br />
                                <span className='gradient-text'>It's a VYBE.</span>
                            </h2>
                            <p className='text-gray-500 text-sm leading-relaxed'>
                                Connect, share loops, and build real moments with people who match your frequency.
                            </p>
                        </div>
                        <div className='flex gap-3 mt-4'>
                            {['Loops', 'Stories', 'Messages'].map((tag) => (
                                <span key={tag} className='text-[10px] font-bold uppercase tracking-widest text-gray-600 px-3 py-1.5 rounded-full border border-white/10 bg-white/5'>
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    )
}

export default SignIn
