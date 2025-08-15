import React, { useEffect, useRef } from 'react';

const CustomModal = ({ open, onClose, children }) => {
    if (!open) return null;

    const modalRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            // Check if the click is on any MUI Select dropdown or menu items
            const isMuiSelect = 
                event.target.closest('.MuiPopover-root') || 
                event.target.closest('.MuiMenu-root') || 
                event.target.closest('[role="listbox"]') ||
                event.target.getAttribute('role') === 'option';
                
            if (isMuiSelect) {
                // Don't close modal for Select interactions
                return;
            }
            
            if (modalRef.current && !modalRef.current.contains(event.target)) {
                onClose();
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [onClose]);

    return (
        <div className="fixed inset-0 bg-[#2222224b] bg-opacity-10 flex items-center justify-center z-50 h-full w-full">
            <div ref={modalRef}>
                {children}
            </div>
        </div>
    );
};

export default CustomModal;
