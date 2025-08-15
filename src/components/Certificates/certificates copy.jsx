import React, { useRef, useState } from "react";
import PropTypes from "prop-types";
import { toPng } from "html-to-image";
import { saveAs } from "file-saver";
import Vlogo from '../../assets/vbuilderlogo.png';
import { Button } from "../ui/button";
import { Loader2, Download, Share } from "lucide-react";
import { toast } from "react-toastify";

const Certificate = ({ userName, courseTitle, date, admins, logo, organizationName }) => {
    const certificateRef = useRef(null);
    const [isGenerating, setIsGenerating] = useState(false);

    const handleDownload = async () => {
        if (certificateRef.current === null) {
            toast.error("Certificate element not found");
            return;
        }

        setIsGenerating(true);
        try {
            const isMobile = window.innerWidth < 640;
            const dataUrl = await toPng(certificateRef.current, {
                cacheBust: true,
                width: isMobile ? 800 : 1000,
                height: isMobile ? 560 : 700,
                quality: 0.95
            });

            saveAs(dataUrl, `${userName}-${courseTitle.replace(/\s+/g, '-')}-certificate.png`);

            toast.success("Certificate downloaded successfully!");
        } catch (err) {
            console.error("Could not generate image", err);
            toast.error("Failed to generate certificate image. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleShare = async () => {
        if (!navigator.share) {
            toast.warning("Share functionality not supported on this browser");
            return;
        }

        setIsGenerating(true);
        try {
            const isMobile = window.innerWidth < 640;
            const dataUrl = await toPng(certificateRef.current, {
                cacheBust: true,
                width: isMobile ? 800 : 1000,
                height: isMobile ? 560 : 700,
                quality: 0.95
            });

            // Convert base64 to blob
            const blob = await (await fetch(dataUrl)).blob();
            const file = new File([blob], `${userName}-certificate.png`, { type: "image/png" });

            await navigator.share({
                title: `${userName}'s Certificate of Achievement`,
                text: `${userName} has successfully completed ${courseTitle}!`,
                files: [file]
            });

            toast.success("Certificate shared successfully!");
        } catch (err) {
            console.error("Could not share", err);
            if (err.name !== "AbortError") {
                toast.error("Failed to share certificate. Please try downloading instead.");
            }
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center py-6 sm:py-10 px-4">
            <div ref={certificateRef} className="relative max-w-[1000px] w-full aspect-[10/7] bg-gradient-to-r from-white to-gray-50 border-[10px] sm:border-[15px] border-[#f2801e] shadow-2xl text-center rounded-xl overflow-hidden h-[420px] lg:h-auto">
                {/* Decorative Watermark */}
                <div className="absolute inset-0 flex items-center justify-center opacity-5" style={{ backgroundImage: `url(${Vlogo})`, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center" }}></div>

                {/* Logo in Circle */}
                {/* {logo && ( */}
                <div className="absolute top-6 sm:top-16 left-4 w-16 h-16 sm:w-24 sm:h-24 bg-white border-[3px] sm:border-[5px] border-[#7753a1] rounded-full flex items-center justify-center shadow-md">
                    <img
                        src={logo || Vlogo}
                        alt="Logo"
                        className="w-14 h-14 sm:w-20 sm:h-20 object-contain rounded-full"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = Vlogo;
                        }}
                    />
                </div>
                {/* )} */}

                {/* Header Section */}
                <div className="p-4 sm:p-6 bg-gradient-to-r from-[#7753a1] to-[#0d1321] text-white">
                    <h1 className="text-lg sm:text-2xl md:text-4xl font-bold uppercase tracking-wide">Certificate of Achievement</h1>
                    <p className="text-xs sm:text-sm italic mt-1 sm:mt-2">Presented by {organizationName}</p>
                </div>

                {/* Body Section */}
                <div className="p-4 sm:p-6 md:p-10">
                    <p className="text-sm sm:text-lg text-[#0d1321] font-medium">This is to certify that</p>
                    <p className="mt-4 sm:mt-6 text-lg sm:text-2xl md:text-4xl font-bold text-[#7753a1] underline">{userName.toUpperCase()}</p>
                    <p className="mt-4 text-sm sm:text-lg text-gray-600">has successfully completed the course</p>
                    <p className="mt-2 sm:mt-4 text-lg sm:text-2xl md:text-3xl font-semibold text-[#f2801e] italic">{courseTitle}</p>
                    <p className="mt-4 text-sm sm:text-lg text-gray-600">
                        with outstanding performance and dedication under the guidance of
                    </p>
                    <p className="mt-1 sm:mt-4 text-base sm:text-xl font-medium text-gray-800">{organizationName}</p>
                    <p className="mt-2 text-xs sm:text-lg text-gray-700">Date: {date}</p>
                </div>

                {/* Footer with Admin Signatures */}
                <div className="absolute bottom-0 w-full px-4 sm:px-8 py-4 sm:py-6 flex justify-around items-center text-xs sm:text-sm">
                    {admins.map((admin, index) => (
                        <div key={index} className="text-center">
                            <div className="w-24 sm:w-32 mx-auto border-t-2 border-[#0d1321]"></div>
                            <p className="mt-2 font-semibold text-lg">{admin.name}</p>
                            <p className="text-gray-500">Authorized Signatory</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mt-6">
                <Button
                    variant="default"
                    className="bg-gradient-to-r from-[#f2801e] to-[#7753a1] hover:from-[#c96e1b] hover:to-[#684493]"
                    onClick={handleDownload}
                    disabled={isGenerating}
                >
                    {isGenerating ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <Download className="mr-2 h-4 w-4" />
                    )}
                    Download Certificate
                </Button>
                {navigator.share && (
                    <Button
                        variant="outline"
                        onClick={handleShare}
                        disabled={isGenerating}
                    >
                        {isGenerating ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Share className="mr-2 h-4 w-4" />
                        )}
                        Share
                    </Button>
                )}
            </div>
        </div>
    );
};

Certificate.propTypes = {
    userName: PropTypes.string.isRequired,
    courseTitle: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    admins: PropTypes.arrayOf(PropTypes.string).isRequired,
    logo: PropTypes.string,
    organizationName: PropTypes.string.isRequired,
};

export default Certificate;
