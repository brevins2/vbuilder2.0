// InvoiceDownload.js
import React from 'react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import InvoicePDF from './InvoicePDF';

const InvoiceDownload = ({ details, packages }) => {
    const packageData = packages.find(p => p.id === details.package_id);

    return (
        <div className="text-right mb-4">
            <PDFDownloadLink
                document={<InvoicePDF details={details} packageData={packageData} />}
                fileName={`${details.invoice_number}.pdf`}
            >
                {({ loading }) =>
                    <button className="bg-orange-500 text-white px-4 py-2 rounded shadow hover:bg-orange-600">
                        {loading ? 'Generating PDF...' : 'Download Invoice'}
                    </button>
                }
            </PDFDownloadLink>
        </div>
    );
};

export default InvoiceDownload;
