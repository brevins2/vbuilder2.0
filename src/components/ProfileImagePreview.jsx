import React from 'react';
import PropTypes from 'prop-types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Loader2 } from 'lucide-react';

const ProfileImagePreview = ({ 
    open, 
    onClose, 
    previewUrl,
    onUpload,
    isUploading 
}) => {
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Update Profile Image</DialogTitle>
                    <DialogDescription>
                        Preview and confirm your new profile image.
                    </DialogDescription>
                </DialogHeader>
                
                <div className="flex justify-center py-6">
                    <div className="relative w-48 h-48 rounded-full overflow-hidden border-2 border-primary/20 shadow-md">
                        <img 
                            src={previewUrl} 
                            alt="Preview" 
                            className="w-full h-full object-cover" 
                        />
                    </div>
                </div>
                
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button 
                        onClick={onUpload} 
                        disabled={isUploading}
                    >
                        {isUploading ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...</>
                        ) : (
                            <>Save</>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

ProfileImagePreview.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    previewUrl: PropTypes.string.isRequired,
    onUpload: PropTypes.func.isRequired,
    isUploading: PropTypes.bool.isRequired
};

export default ProfileImagePreview; 