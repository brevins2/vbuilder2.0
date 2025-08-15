import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import axiosInstance from '../utils/axiosInstance'
import { toast } from 'react-toastify'
import { ToastContainer } from 'react-toastify'
import { 
  User, 
  Mail, 
  Phone, 
  Calendar,
  Clock, 
  Shield,
  Camera,
  Building,
  Edit,
  Loader2
} from 'lucide-react'

// Shadcn UI components
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog"
import EditUserForm from '../components/editProfile'
import ProfileImagePreview from '../components/ProfileImagePreview'

const Profile = () => {
    const { USER_ID } = useParams();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [previewUrl, setPreviewUrl] = useState("");
    const [newImage, setNewImage] = useState(null);
    const [imageUploading, setImageUploading] = useState(false);

    const getUser = async () => {
        setLoading(true);
        try {
            const response = await axiosInstance.get(`auth/user/${USER_ID}`);
            setUserData(response.data.data);
        } catch (error) {
            console.error(error.response || error);
            toast.error("Failed to load user profile");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getUser();
    }, [USER_ID]);

    const handleClose = () => {
        setEditModalOpen(false);
        getUser();
    }

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setNewImage(file);
            // Create preview URL
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleImageUpload = async () => {
        if (!newImage) return;

        const formData = new FormData();
        formData.append('profile_image', newImage);
        
        setImageUploading(true);
        try {
            await axiosInstance.post(`auth/profile_image/${USER_ID}`, formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            toast.success("Image updated successfully!");
            setPreviewUrl("");
            setNewImage(null);
            setTimeout(() => getUser(), 1000);
        } catch (err) {
            console.error('Image upload failed', err.response || err);
            toast.error('Image upload failed');
        } finally {
            setImageUploading(false);
        }
    };

    const closeImagePreview = () => {
        setPreviewUrl("");
        setNewImage(null);
    };

    const getRoleBadgeVariant = (role) => {
        switch(role) {
            case 'Administrator':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'Teacher':
                return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'Student':
                return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'Super Administrator':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            default:
                return 'bg-slate-100 text-slate-800 border-slate-200';
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen w-full">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                    <p className="text-muted-foreground animate-pulse">Loading profile...</p>
                </div>
            </div>
        );
    }

    if (!userData) {
        return (
            <Card className="p-6 m-4 text-center border-red-200 bg-red-50 max-w-md mx-auto">
                <CardContent className="pt-6">
                    <p className="text-red-500 font-medium text-lg">Error: User profile could not be loaded</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="max-w-5xl mx-auto mt-8 px-4">
            <Card className="shadow-lg overflow-hidden">
                {/* Header with gradient background */}
                <div className="relative w-full h-56 bg-gradient-to-br from-[#0d1321] to-[#7e57a1]">
                    <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
                        <div className="relative">
                            <Avatar className="h-32 w-32 border-4 border-background shadow-lg">
                                <AvatarImage 
                                    src={userData.profile_image} 
                                    alt={userData.name}
                                    className="bg-white"
                                />
                                <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                                    {userData.name ? userData.name.charAt(0).toUpperCase() : "U"}
                                </AvatarFallback>
                            </Avatar>
                            
                            <Button
                                size="icon"
                                className="absolute bottom-0 right-0 h-9 w-9 rounded-full shadow-lg"
                                onClick={() => document.getElementById('image-upload').click()}
                            >
                                <Camera className="h-4 w-4" />
                                <input 
                                    id="image-upload" 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={handleImageChange} 
                                    className="hidden" 
                                />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* User Details */}
                <div className="mt-20 px-8 pb-8">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-8">
                        <div className="text-center md:text-left mb-4 md:mb-0">
                            <h2 className="text-3xl font-bold text-gray-800">{userData.name}</h2>
                            <div className="mt-2">
                                <Badge variant="outline" className={`font-medium ${getRoleBadgeVariant(userData.role)} px-3 py-1`}>
                                    {userData.role}
                                </Badge>
                            </div>
                        </div>

                        <Button 
                            variant="outline" 
                            className="gap-2" 
                            onClick={() => setEditModalOpen(true)}
                        >
                            <Edit className="h-4 w-4" />
                            Edit Profile
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <User className="h-5 w-5 text-primary" />
                                    Personal Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium">Email</p>
                                        <p className="text-sm text-muted-foreground break-words">{userData.email}</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium">Phone</p>
                                        <p className="text-sm text-muted-foreground">{userData.phone ? `+${userData.phone}` : 'Not provided'}</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <Building className="h-5 w-5 text-muted-foreground mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium">Organization</p>
                                        <p className="text-sm text-muted-foreground">{userData.organizationId || 'Not associated'}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Shield className="h-5 w-5 text-primary" />
                                    Account Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <Badge className="mt-0.5" variant="outline">{userData.status}</Badge>
                                    <div>
                                        <p className="text-sm font-medium">Account Status</p>
                                        <p className="text-sm text-muted-foreground">Current account status</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium">Login Status</p>
                                        <p className="text-sm text-muted-foreground">{userData.loggin_status}</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium">Last Login</p>
                                        <p className="text-sm text-muted-foreground">
                                            {userData.last_login || <span className="italic text-gray-400">Never</span>}
                                        </p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium">Created At</p>
                                        <p className="text-sm text-muted-foreground">{userData.created_at}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </Card>

            {/* Edit Profile Dialog */}
            <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Edit Profile</DialogTitle>
                        <DialogDescription>
                            Make changes to your profile information here.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <EditUserForm userData={userData} onClose={handleClose} />
                    </div>
                </DialogContent>
            </Dialog>

            {/* Image Preview Dialog - Using the new component */}
            <ProfileImagePreview 
                open={!!previewUrl}
                onClose={closeImagePreview}
                previewUrl={previewUrl}
                onUpload={handleImageUpload}
                isUploading={imageUploading}
            />
            
            <ToastContainer />
        </div>
    )
}

export default Profile;
