"use client"

import { useRef, useState } from "react"
import PropTypes from "prop-types"
import { toPng } from "html-to-image"
import { saveAs } from "file-saver"
import Vlogo from '../../assets/vbuilderlogo.png';
import { Button } from "../../components/ui/button"
import { Loader2, Download, Share, Award } from "lucide-react"
import { toast } from "sonner"

const Certificate = ({ userName, courseTitle, date, admins, logo, organizationName }) => {
    const certificateRef = useRef(null)
    const [isGenerating, setIsGenerating] = useState(false)

    // Use a default organization name if none is provided
    const orgName = organizationName || "Learning Platform"

    const handleDownload = async () => {
        if (certificateRef.current === null) {
            toast.error("Certificate element not found")
            return
        }

        setIsGenerating(true)
        try {
            // Fixed dimensions for better quality
            const dataUrl = await toPng(certificateRef.current, {
                cacheBust: true,
                width: 1000,
                height: 847,
                quality: 1.0,
                pixelRatio: 2,
            })

            saveAs(dataUrl, `${userName}-${courseTitle.replace(/\s+/g, "-")}-certificate.png`)

            toast.success("Certificate downloaded successfully!")
        } catch (err) {
            console.error("Could not generate image", err)
            toast.error("Failed to generate certificate image. Please try again.")
        } finally {
            setIsGenerating(false)
        }
    }

    const handleShare = async () => {
        if (!navigator.share) {
            toast.warning("Share functionality not supported on this browser")
            return
        }

        setIsGenerating(true)
        try {
            const dataUrl = await toPng(certificateRef.current, {
                cacheBust: true,
                width: 1000,
                height: 847,
                quality: 1.0,
                pixelRatio: 2,
            })

            // Convert base64 to blob
            const blob = await (await fetch(dataUrl)).blob()
            const file = new File([blob], `${userName}-certificate.png`, { type: "image/png" })

            await navigator.share({
                title: `${userName}'s Certificate of Achievement`,
                text: `${userName} has successfully completed ${courseTitle}!`,
                files: [file],
            })

            toast.success("Certificate shared successfully!")
        } catch (err) {
            console.error("Could not share", err)
            if (err.name !== "AbortError") {
                toast.error("Failed to share certificate. Please try downloading instead.")
            }
        } finally {
            setIsGenerating(false)
        }
    }

    return (
        <div className="flex flex-col items-center justify-center py-8 px-4">
            {/* Certificate Preview Container - maintains aspect ratio while allowing responsive scaling */}
            <div className="w-full max-w-[1000px] overflow-hidden">
                <div
                    ref={certificateRef}
                    className="relative bg-white border rounded-lg overflow-hidden"
                    style={{
                        width: "100%",
                        height: "847px",
                        transform: "scale(var(--certificate-scale))",
                        transformOrigin: "top left",
                        backgroundColor: "#FAFCFF",
                        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)",
                    }}
                >
                    {/* Decorative Elements */}
                    <div className="absolute top-0 left-0 w-full h-full">
                        {/* Top left corner decoration */}
                        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-gradient-to-br from-indigo-500/5 to-purple-500/10 rounded-br-full"></div>

                        {/* Bottom right corner decoration */}
                        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-gradient-to-tl from-amber-500/5 to-rose-500/10 rounded-tl-full"></div>

                        {/* Subtle pattern overlay */}
                        <div
                            className="absolute inset-0 opacity-[0.03]"
                            style={{
                                backgroundImage: "radial-gradient(circle, #6366F1 1px, transparent 1px)",
                                backgroundSize: "30px 30px",
                            }}
                        ></div>
                    </div>

                    {/* Border Pattern */}
                    <div className="absolute inset-[20px] border-[6px] border-indigo-50 rounded-lg pointer-events-none"></div>
                    <div className="absolute inset-[30px] border-[1px] border-indigo-100 rounded-lg pointer-events-none"></div>

                    {/* Watermark */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] z-0">
                        <div className="text-[180px] font-extrabold tracking-widest text-gray-900 rotate-[-20deg]">CERTIFIED</div>
                    </div>

                    {/* Main Content Container */}
                    <div className="relative z-10 flex flex-col h-full pt-16 pb-14 px-24">
                        {/* Header with logos */}
                        <div className="flex justify-between items-center mb-12">
                            <div className="flex items-center">
                                {logo ? (
                                    <img
                                        src={logo || "/placeholder.svg"}
                                        alt="Organization logo"
                                        className="h-24 w-24 object-contain rounded-md mr-6 border border-gray-200 shadow-sm"
                                        onError={(e) => {
                                            e.target.onerror = null
                                            e.target.src = Vlogo
                                        }}
                                    />
                                ) : (
                                    <img
                                        src={Vlogo || "/placeholder.svg"}
                                        alt="Default logo"
                                        className="h-24 w-24 object-contain rounded-md mr-6 border border-gray-200 shadow-sm"
                                    />
                                )}
                                <div>
                                    <h3 className="text-base font-medium text-gray-500">Issued by</h3>
                                    <h2 className="text-2xl font-bold text-gray-800">{orgName}</h2>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-base font-medium text-gray-500">Issue Date</p>
                                <p className="text-xl font-semibold text-gray-800">{date}</p>
                            </div>
                        </div>

                        {/* Certificate Title */}
                        <div className="mb-10 text-center">
                            <h1 className="text-5xl font-extrabold bg-gradient-to-r from-indigo-700 to-purple-700 bg-clip-text text-transparent">
                                Certificate of Achievement
                            </h1>
                            <div className="w-full max-w-md mx-auto mt-4 mb-6 flex items-center">
                                <div className="h-[2px] bg-gradient-to-r from-transparent via-indigo-300 to-transparent flex-1"></div>
                                <div className="px-6">
                                    <Award className="h-12 w-12 text-indigo-400" />
                                </div>
                                <div className="h-[2px] bg-gradient-to-r from-indigo-300 via-indigo-300 to-transparent flex-1"></div>
                            </div>
                        </div>

                        {/* Certificate Content */}
                        <div className="flex-1 flex flex-col justify-center items-center text-center px-16 mb-6">
                            <p className="text-2xl text-gray-600 mb-4">This certifies that</p>
                            <h2 className="text-5xl font-bold text-gray-900 mb-6 relative inline-block px-4">
                                {userName}
                                <span className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-300 to-amber-500 transform translate-y-3 rounded-full"></span>
                            </h2>
                            <p className="text-2xl text-gray-600 my-6">has successfully completed the course</p>
                            <h3 className="text-4xl font-bold text-indigo-700 mb-6">{courseTitle}</h3>
                            <p className="text-xl text-gray-500 max-w-2xl">
                                Demonstrating exceptional knowledge, skills, and dedication in meeting all the requirements and
                                standards set forth by {orgName}.
                            </p>
                        </div>

                        {/* Signature Section */}
                        {/* <div className="flex justify-around mt-auto">
              {admins.map((admin, index) => (
                <div key={index} className="text-center px-8 flex-1">
                  <div className="mb-3">
                    <svg viewBox="0 0 100 30" className="h-16 w-full opacity-80">
                      <path
                        d="M0,15 Q25,5 50,15 T100,15"
                        fill="none"
                        stroke="currentColor"
                        className="text-gray-400"
                        strokeWidth="1"
                      ></path>
                      <text x="50%" y="25" textAnchor="middle" className="fill-gray-500 text-sm">
                        Digital Signature
                      </text>
                    </svg>
                  </div>
                  <p className="text-lg font-semibold text-gray-800 border-t border-gray-200 pt-2">{admin.name}</p>
                  <p className="text-base text-gray-500">Authorized Signatory</p>
                </div>
              ))}
            </div> */}

                        {/* Certificate ID & Verification */}
                        <div className="text-center text-sm text-gray-500">
                            <p>Certificate ID: {Math.random().toString(36).substring(2, 12).toUpperCase()}</p>
                            <p className="mt-1">
                                Verify authenticity at <span className="text-indigo-600">{window.location.hostname}/verify</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mt-8">
                <Button variant="default" onClick={handleDownload} disabled={isGenerating} className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-md px-6 py-5 text-lg" size="lg">
                    {isGenerating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Download className="mr-2 h-5 w-5" />}
                    Download Certificate
                </Button>
                {navigator.share && (
                    <Button
                        variant="outline"
                        onClick={handleShare}
                        disabled={isGenerating}
                        className="border-indigo-200 hover:bg-indigo-50 text-indigo-700 px-6 py-5 text-lg"
                        size="lg"
                    >
                        {isGenerating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Share className="mr-2 h-5 w-5" />}
                        Share
                    </Button>
                )}
            </div>
        </div>
    )
}

Certificate.propTypes = {
    userName: PropTypes.string.isRequired,
    courseTitle: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    admins: PropTypes.arrayOf(PropTypes.string).isRequired,
    logo: PropTypes.string,
    organizationName: PropTypes.string,
}

export default Certificate
