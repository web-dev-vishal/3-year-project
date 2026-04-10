import React, { useState } from 'react'
import { ArrowLeft, Mail, KeyRound, Lock, CheckCircle2, ChevronRight } from "lucide-react"
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { serverUrl } from '../App'
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "react-hot-toast"
import { Button } from "../components/ui/Button"
import { Input } from "../components/ui/Input"
import { GlassCard } from "../components/ui/GlassCard"
import logo from "../assets/logo2.png"

function ForgotPassword() {
    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [email, setEmail] = useState("")
    const [otp, setOtp] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [confirmNewPassword, setConfirmNewPassword] = useState("")
    const navigate = useNavigate()

    const handleStep1 = async (e) => {
        e?.preventDefault()
        if (!email) return toast.error("Please enter your email")
        
        setLoading(true)
        try {
            await axios.post(`${serverUrl}/api/auth/sendOtp`, { email }, { withCredentials: true })
            toast.success("OTP sent to your email!")
            setStep(2)
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to send OTP")
        } finally {
            setLoading(false)
        }
    }

    const handleStep2 = async (e) => {
        e?.preventDefault()
        if (!otp) return toast.error("Please enter the OTP")
        
        setLoading(true)
        try {
            await axios.post(`${serverUrl}/api/auth/verifyOtp`, { email, otp }, { withCredentials: true })
            toast.success("OTP verified!")
            setStep(3)
        } catch (error) {
            toast.error(error.response?.data?.message || "Invalid or expired OTP")
        } finally {
            setLoading(false)
        }
    }

    const handleStep3 = async (e) => {
        e?.preventDefault()
        if (!newPassword || !confirmNewPassword) return toast.error("Please fill all fields")
        if (newPassword !== confirmNewPassword) return toast.error("Passwords do not match")
        if (newPassword.length < 6) return toast.error("Password must be at least 6 characters")

        setLoading(true)
        try {
            await axios.post(`${serverUrl}/api/auth/resetPassword`, { email, password: newPassword }, { withCredentials: true })
            toast.success("Password reset successful!")
            setTimeout(() => navigate("/signin"), 1500)
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to reset password")
        } finally {
            setLoading(false)
        }
    }

    const containerVariants = {
        initial: { opacity: 0, x: 20 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -20 }
    }

    return (
        <div className='min-h-screen w-full bg-black flex items-center justify-center p-4 relative overflow-hidden'>
            {/* Background Decor */}
            <div className='absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full' />
            <div className='absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 blur-[120px] rounded-full' />

            <div className='w-full max-w-[500px] z-10'>
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className='flex flex-col items-center mb-8'
                >
                    <img src={logo} alt="Logo" className='w-16 mb-4' />
                    <h1 className='text-3xl font-black text-white tracking-tight'>Reset Access</h1>
                    <p className='text-gray-500 text-sm font-medium mt-2'>Securely restore your account</p>
                </motion.div>

                <GlassCard className="p-8 md:p-10">
                    <AnimatePresence mode='wait'>
                        {step === 1 && (
                            <motion.form 
                                key="step1"
                                variants={containerVariants}
                                initial="initial"
                                animate="animate"
                                exit="exit"
                                onSubmit={handleStep1}
                                className='space-y-6'
                            >
                                <div className='space-y-2'>
                                    <h2 className='text-xl font-bold text-white'>Recovery Email</h2>
                                    <p className='text-xs text-gray-500 leading-relaxed font-medium uppercase tracking-[1px]'>
                                        We'll send a one-time verification code
                                    </p>
                                </div>

                                <Input 
                                    label="Email Address"
                                    placeholder="your@email.com"
                                    type="email"
                                    icon={Mail}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoFocus
                                />

                                <Button 
                                    type="submit" 
                                    className="w-full h-14 text-sm uppercase tracking-widest"
                                    isLoading={loading}
                                >
                                    Get Verification Code <ChevronRight className='ml-2' size={18} />
                                </Button>
                            </motion.form>
                        )}

                        {step === 2 && (
                            <motion.form 
                                key="step2"
                                variants={containerVariants}
                                initial="initial"
                                animate="animate"
                                exit="exit"
                                onSubmit={handleStep2}
                                className='space-y-6'
                            >
                                <div className='space-y-2'>
                                    <h2 className='text-xl font-bold text-white'>Verify OTP</h2>
                                    <p className='text-xs text-gray-500 leading-relaxed font-medium'>
                                        Enter the 4-digit code sent to <span className='text-primary font-bold'>{email}</span>
                                    </p>
                                </div>

                                <Input 
                                    label="Enter Code"
                                    placeholder="••••"
                                    type="text"
                                    icon={KeyRound}
                                    maxLength={4}
                                    className="text-center text-xl tracking-[12px] font-black"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    autoFocus
                                />

                                <div className='flex flex-col gap-3'>
                                    <Button 
                                        type="submit" 
                                        className="w-full h-14"
                                        isLoading={loading}
                                    >
                                        Verify Code
                                    </Button>
                                    <button 
                                        type="button"
                                        onClick={handleStep1}
                                        className='text-xs text-gray-500 hover:text-white transition-colors underline-offset-4 hover:underline'
                                    >
                                        Didn't receive code? Resend
                                    </button>
                                </div>
                            </motion.form>
                        )}

                        {step === 3 && (
                            <motion.form 
                                key="step3"
                                variants={containerVariants}
                                initial="initial"
                                animate="animate"
                                exit="exit"
                                onSubmit={handleStep3}
                                className='space-y-6'
                            >
                                <div className='space-y-2'>
                                    <h2 className='text-xl font-bold text-white'>New Password</h2>
                                    <p className='text-xs text-gray-500 leading-relaxed font-medium uppercase tracking-[1px]'>
                                        Choose a strong, unique password
                                    </p>
                                </div>

                                <div className='space-y-4'>
                                    <Input 
                                        label="New Password"
                                        type="password"
                                        placeholder="••••••••"
                                        icon={Lock}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        autoFocus
                                    />
                                    <Input 
                                        label="Confirm Password"
                                        type="password"
                                        placeholder="••••••••"
                                        icon={CheckCircle2}
                                        value={confirmNewPassword}
                                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                                    />
                                </div>

                                <Button 
                                    type="submit" 
                                    className="w-full h-14"
                                    isLoading={loading}
                                >
                                    Reset Password
                                </Button>
                            </motion.form>
                        )}
                    </AnimatePresence>
                </GlassCard>

                <motion.button 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    onClick={() => navigate("/signin")}
                    className='mt-8 w-full flex items-center justify-center gap-2 text-gray-500 hover:text-white transition-all group'
                >
                    <ArrowLeft size={16} className='group-hover:-translate-x-1 transition-transform' />
                    <span className='text-sm font-bold uppercase tracking-widest'>Back to Sign In</span>
                </motion.button>
            </div>
        </div>
    )
}

export default ForgotPassword
