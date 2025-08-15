import React, { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { toPng } from "html-to-image";
import { saveAs } from "file-saver";
import vlogo from '../assets/vbuilderlogo.png';

const Certificate = ({ userName, courseTitle, date, admins, logo, organizationName }) => {
  const certificateRef = useRef(null);

  const handleDownload = () => {
    if (certificateRef.current === null) {
      return;
    }

    toPng(certificateRef.current, { cacheBust: true, width: 1000, height: 700 })
      .then((dataUrl) => {
        saveAs(dataUrl, `${userName}-certificate.png`);
      })
      .catch((err) => {
        console.error("Could not generate image", err);
      });
  };

  useEffect(() => {
    console.log({ userName, courseTitle, date, admins, logo, organizationName });
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-10">
      <div ref={certificateRef} className="relative w-[1000px] h-[700px] bg-gradient-to-r from-white to-gray-50 border-[15px] border-[#f2801e] shadow-2xl text-center rounded-xl overflow-hidden">
        {/* Decorative Watermark */}
        <div
          className="absolute inset-0 flex items-center justify-center opacity-5"
          style={{
            backgroundImage: `url(${vlogo})`,
            backgroundSize: "contain",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
          }}
        ></div>

        {/* Logo in Circle */}
        {logo && (
          <div className="absolute top-16 left-4 w-24 h-24 bg-white border-[5px] border-[#7753a1] rounded-full flex items-center justify-center shadow-md">
            <img src={logo} alt="Logo" className="w-20 h-20 object-contain rounded-full" />
          </div>
        )}

        {/* Header Section */}
        <div className="p-6 bg-gradient-to-r from-[#7753a1] to-[#0d1321] text-white" style={{ fontFamily: "'Cinzel', serif" }}>
          <h1 className="text-5xl font-bold uppercase tracking-wide">Certificate of Achievement</h1>
          <p className="text-lg italic mt-2">Presented by {organizationName}</p>
        </div>

        {/* Body Section */}
        <div className="p-10">
          <p className="text-lg text-[#0d1321] font-medium">This is to certify that</p>
          <p className="mt-6 text-4xl font-bold text-[#7753a1] underline">{userName.toUpperCase()}</p>
          <p className="mt-6 text-lg text-gray-600">
            has successfully completed the course
          </p>
          <p className="mt-4 text-3xl font-semibold text-[#f2801e] italic">{courseTitle}</p>
          <p className="mt-6 text-lg text-gray-600">
            with outstanding performance and dedication under the guidance of
          </p>
          <p className="mt-4 text-xl font-medium text-gray-800">{organizationName}</p>
          <p className="mt-8 text-lg text-gray-700">Date: {date}</p>
        </div>

        {/* Footer with Admin Signatures */}
        <div className="absolute bottom-0 w-full px-8 py-6 flex justify-between items-center">
          {admins.map((admin, index) => (
            <div key={index} className="text-center">
              <div className="w-32 mx-auto border-t-2 border-[#0d1321]"></div>
              <p className="mt-2 text-sm text-[#0d1321]">{admin}</p>
              <p className="text-xs text-gray-500">Authorized Signatory</p>
            </div>
          ))}
        </div>
      </div>

      {/* Download Button */}
      <button className="px-8 py-3 mt-6 text-lg font-medium text-white bg-gradient-to-r from-[#f2801e] to-[#7753a1] rounded-lg shadow hover:from-[#c96e1b] hover:to-[#684493]" onClick={handleDownload}>
        Download Certificate
      </button>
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
