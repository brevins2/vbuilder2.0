import React, { useEffect, useRef } from 'react';

const CustomDialog = ({ open, onClose, children, fullWidth = false, maxWidth = "md", disableBackdropClick = false }) => {
    if (!open) return null;

    const dialogRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dialogRef.current && !dialogRef.current.contains(event.target) && !disableBackdropClick) {
                onClose();
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [onClose, disableBackdropClick]);

    // Define width classes like Material UI's maxWidth
    const widthClasses = {
        xs: "max-w-xs",
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-lg",
        xl: "max-w-xl",
    };

    return (
        <div className="fixed inset-0 bg-[#00000048] bg-opacity-50 flex items-center justify-center z-50 h-full">
            <div ref={dialogRef} className={`bg-white p-4 rounded-lg shadow-lg relative ${fullWidth ? "w-full mx-4" : widthClasses[maxWidth] || "max-w-md"} max-h-[90vh] overflow-y-auto`}>
                {children}
            </div>
        </div>
    );
};

export default CustomDialog;
