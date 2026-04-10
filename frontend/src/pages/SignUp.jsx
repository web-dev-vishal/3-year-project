import React, { useState } from 'react'
import logo from "../assets/logo2.png"
import logo1 from "../assets/logo.png"
import { Eye, EyeOff, User, Lock, Mail, AtSign, ArrowRight } from "lucide-react"
import axios from 'axios'
import { serverUrl } from '../App'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setUserData } from '../redux/userSlice'
import { motion } from "framer-motion"
import { toast } from "react-hot-toast"
import { Button } from "../components/ui/Button"
import { Input } from "../components/ui/Input"

function SignUp() {
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [name, setName] = useState("")
    const [userName, setUserName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const navigate = useNavigate()
    const dispatch = useDispatch()

    const handleSignUp = async (e) => {
        e.preventDefault()
        if (!name || !userName || !email || !password) return toast.error("Please fill in all fields")
        if (password.length < 6) return toast.error("Password must be at least 6 characters")
        setLoading(true)
        try {
            const result = await axios.post(`${serverUrl}/api/auth/signup`, { name, userName, email, password }, { withCredentials: true })
            dispatch(setUserData(result.data))
            toast.success(`Welcome to VYBE, ${result.data.userName}!`)
            navigate("/")
        } catch (error) {
            toast.error(error.response?.data?.message || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='min-h-screen w-full bg-background flex items-center justify-center p-4 relative overflow-hidden'>
            <div className='absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-accent/10 blur-[140px] rounded-full pointer-events-none' />
            <div className='absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary/10 blur-[140px] rounded-full pointer-events-none' />

            <div className='w-full max-w-[960px] flex flex-col lg:flex-row overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.02] backdrop-blur-2xl shadow-[0_40px_80px_rgba(0,0,0,0.6)]'>
                {/* Left — Branding */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                    className='hidden lg:flex w-1/2 border-r border-white/[0.06] flex-col items-center justify-center p-12 text-center relative overflow-hidden'
                >
                    <div className='absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-primary/10' />
                    <div className='relative z-10 flex flex-col items-center gap-6'>
                        <div className='relative'>
                            <div className='absolute inset-0 bg-accent/20 blur-[60px] rounded-full' />
                            <img src={logo1} alt="VYBE" className='w-40 relative z-10 animate-float' />
                        </div>
                        <div className='space-y-3 max-w-[280px]'>
                            <h2 className='text-2xl font-black text-white tracking-tight'>
                                Unleash your
                                <br />
                                <span className='gradient-text'>creative VYBE.</span>
                            </h2>
                            <p className='text-gray-500 text-sm leading-relaxed'>
                                Share moments, build loops, and connect with people who match your frequency.
                            </p>
                        </div>
                        <div className='grid grid-cols-2 gap-3 mt-2 w-full max-w-[220px]'>
                            {[
                                { label: '10K+', sub: 'Creators' },
                                { label: '50K+', sub: 'Loops' },
                                { label: '100K+', sub: 'Stories' },
                                { label: '1M+', sub: 'Vybes' },
                            ].map((stat) => (
                                <div key={stat.label} className='bg-white/5 border border-white/10 rounded-xl p-3 text-center'>
                                    <div className='text-lg font-black gradient-text'>{stat.label}</div>
                                    <div className='text-[10px] text-gray-600 uppercase tracking-widest font-bold'>{stat.sub}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Right — Form */}
                <motion.div
                    initial={{ opacity: 0, x: 30 }}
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
                        <h1 className='text-3xl font-black text-white tracking-tight mb-2'>Join VYBE</h1>
                        <p className='text-gray-500 text-sm'>Create your account and start vybing</p>
                    </div>

                    <form onSubmit={handleSignUp} className='space-y-4'>
                        <div className='grid grid-cols-2 gap-3'>
                            <Input label="Full Name" placeholder="John Doe" icon={User} value={name} onChange={(e) => setName(e.target.value)} />
                            <Input label="Username" placeholder="johndoe" icon={AtSign} value={userName} onChange={(e) => setUserName(e.target.value)} />
                        </div>
                        <Input label="Email" type="email" placeholder="john@example.com" icon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} />
                        <div className='relative'>
                            <Input
                                label="Password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Min. 6 characters"
                                icon={Lock}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className='absolute right-4 bottom-3.5 text-gray-600 hover:text-white transition-colors'>
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        <Button type="submit" className='w-full h-12 rounded-xl text-sm font-bold mt-2' isLoading={loading}>
                            {!loading && <span className='flex items-center gap-2'>Create Account <ArrowRight size={16} /></span>}
                        </Button>
                    </form>

                    <p className='mt-6 text-center text-sm text-gray-600'>
                        Already have an account?{" "}
                        <button onClick={() => navigate("/signin")} className='text-primary font-semibold hover:underline underline-offset-4'>
                            Sign in
                        </button>
                    </p>
                </motion.div>
            </div>
        </div>
    )
}

export default SignUp
