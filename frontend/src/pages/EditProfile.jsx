import React, { useEffect, useState, useRef } from 'react'
import { ArrowLeft, Camera, User, AtSign, FileText, Briefcase, Heart, Check } from "lucide-react"
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { serverUrl } from '../App'
import { setProfileData, setUserData } from '../redux/userSlice'
import { motion } from "framer-motion"
import { toast } from "react-hot-toast"
import { Button } from "../components/ui/Button"
import { Input } from "../components/ui/Input"
import { GlassCard } from "../components/ui/GlassCard"

function EditProfile() {
    const { profileData } = useSelector(state => state.user)
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: profileData?.name || "",
        userName: profileData?.userName || "",
        bio: profileData?.bio || "",
        profession: profileData?.profession || "",
        gender: profileData?.gender || ""
    })
    const [profilePic, setProfilePic] = useState(null)
    const [previewUrl, setPreviewUrl] = useState(profileData?.profileImage || "")
    const fileInputRef = useRef()

    const navigate = useNavigate()
    const dispatch = useDispatch()

    useEffect(() => {
        if (profileData) {
            setFormData({
                name: profileData.name || "",
                userName: profileData.userName || "",
                bio: profileData.bio || "",
                profession: profileData.profession || "",
                gender: profileData.gender || ""
            })
            setPreviewUrl(profileData.profileImage || "")
        }
    }, [profileData])

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleFileChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            setProfilePic(file)
            setPreviewUrl(URL.createObjectURL(file))
        }
    }

    const handleUpdate = async (e) => {
        e.preventDefault()
        if (!formData.name || !formData.userName) {
            return toast.error("Name and Username are required")
        }

        setLoading(true)
        const data = new FormData()
        data.append("name", formData.name)
        data.append("userName", formData.userName)
        data.append("bio", formData.bio)
        data.append("profession", formData.profession)
        data.append("gender", formData.gender)
        if (profilePic) {
            data.append("profileImage", profilePic)
        }

        try {
            const result = await axios.post(`${serverUrl}/api/user/editProfile`, data, {
                withCredentials: true,
                headers: { "Content-Type": "multipart/form-data" }
            })
            
            dispatch(setProfileData(result.data))
            dispatch(setUserData(result.data))
            
            toast.success("Profile updated successfully!")
            setTimeout(() => navigate(`/profile/${result.data.userName}`), 1000)
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update profile")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='min-h-screen bg-black text-white p-4 md:p-8 flex justify-center pb-24 lg:pb-8'>
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className='w-full max-w-2xl'
            >
                <div className='flex items-center gap-4 mb-8'>
                    <button 
                        onClick={() => navigate(-1)}
                        className='p-2 hover:bg-white/10 rounded-full transition-colors'
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className='text-3xl font-black tracking-tight'>Settings</h1>
                </div>

                <GlassCard className='p-6 md:p-10'>
                    <form onSubmit={handleUpdate} className='space-y-10'>
                        {/* Avatar Upload */}
                        <div className='flex flex-col items-center gap-6'>
                            <div className='relative group'>
                                <div className='absolute -inset-1 bg-gradient-to-tr from-primary to-accent rounded-full blur opacity-25 group-hover:opacity-75 transition-all duration-500' />
                                <div 
                                    className='relative w-32 h-32 rounded-full border-4 border-black overflow-hidden cursor-pointer bg-surface'
                                    onClick={() => fileInputRef.current.click()}
                                >
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Avatar" className='w-full h-full object-cover transition-transform group-hover:scale-110' />
                                    ) : (
                                        <div className='w-full h-full flex items-center justify-center text-gray-600'>
                                            <User size={64} />
                                        </div>
                                    )}
                                    <div className='absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity'>
                                        <Camera className='text-white' size={28} />
                                    </div>
                                </div>
                                <input 
                                    type="file" 
                                    className='hidden' 
                                    accept="image/*" 
                                    ref={fileInputRef}
                                    onChange={handleFileChange} 
                                />
                            </div>
                            <div className='text-center'>
                                <h2 className='text-lg font-black text-white leading-tight'>Avatar</h2>
                                <p className='text-xs text-gray-500 uppercase tracking-widest font-bold mt-1'>Click to upload new image</p>
                            </div>
                        </div>

                        {/* Form Fields */}
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                            <div className='space-y-2'>
                                <label className='text-[10px] font-black uppercase tracking-[2px] text-gray-500 ml-1'>Full Name</label>
                                <Input 
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    icon={User}
                                    placeholder="Your full name"
                                />
                            </div>
                            <div className='space-y-2'>
                                <label className='text-[10px] font-black uppercase tracking-[2px] text-gray-500 ml-1'>Username</label>
                                <Input 
                                    name="userName"
                                    value={formData.userName}
                                    onChange={handleChange}
                                    icon={AtSign}
                                    placeholder="unique_username"
                                />
                            </div>
                        </div>

                        <div className='space-y-6'>
                            <div className='space-y-2'>
                                <label className='text-[10px] font-black uppercase tracking-[2px] text-gray-500 ml-1'>Bio</label>
                                <div className='relative'>
                                    <textarea
                                        name="bio"
                                        value={formData.bio}
                                        onChange={handleChange}
                                        className='w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 min-h-[120px] outline-none focus:border-primary/50 focus:bg-white/10 transition-all text-sm resize-none'
                                        placeholder="Tell the world about yourself..."
                                    />
                                    <FileText className='absolute right-4 top-4 text-gray-600' size={18} />
                                </div>
                            </div>
                            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                <div className='space-y-2'>
                                    <label className='text-[10px] font-black uppercase tracking-[2px] text-gray-500 ml-1'>Profession</label>
                                    <Input name="profession" value={formData.profession} onChange={handleChange} icon={Briefcase} placeholder="Creator, Developer..." />
                                </div>
                                <div className='space-y-2'>
                                    <label className='text-[10px] font-black uppercase tracking-[2px] text-gray-500 ml-1'>Gender</label>
                                    <Input name="gender" value={formData.gender} onChange={handleChange} icon={Heart} placeholder="Male / Female / Other" />
                                </div>
                            </div>
                        </div>
                        <div className='flex gap-6 pt-6'>
                            <Button 
                                type="button" 
                                variant="ghost"
                                className='flex-1 h-14 rounded-2xl text-sm font-black uppercase tracking-widest text-gray-500 hover:text-white'
                                onClick={() => navigate(-1)}
                            >
                                Cancel
                            </Button>
                            <Button 
                                type="submit" 
                                className='flex-1 h-14 rounded-2xl text-sm font-black uppercase tracking-widest'
                                isLoading={loading}
                            >
                                {!loading && <Check className="mr-2" size={20} />}
                                {loading ? "Saving..." : "Save Changes"}
                            </Button>
                        </div>
                    </form>
                </GlassCard>
            </motion.div>
        </div>
    )
}

export default EditProfile
