// import html2pdf from 'html2pdf.js';
// import InvoiceDownload from './InvoiceDownload';
const packages = [
    {
        "id": "prod_Rb0uFwNlKUJe7h",
        "object": "product",
        "active": true,
        "attributes": [],
        "created": 1737017823,
        "default_price": "price_1QhosuH7FDLt4u3eUBZlbQGl",
        "description": "Unlimited Uploads, Unlimited Assignments on VBuilder, Advanced Analytics + Insights, Advanced customization, Advanced tools, Advanced marketing tools",
        "features": [],
        "images": [],
        "livemode": true,
        "marketing_features": [],
        "metadata": {},
        "name": "Premium",
        "package_dimensions": null,
        "shippable": null,
        "statement_descriptor": null,
        "tax_code": null,
        "type": "service",
        "unit_label": null,
        "updated": 1737017825,
        "url": null,
        "price": {
            "currency": "usd",
            "unit_amount": 100,
            "interval": "month"
        }
    },
    {
        "id": "prod_Rb0tQdqABJ4SmO",
        "object": "product",
        "active": true,
        "attributes": [],
        "created": 1737017733,
        "default_price": "price_1QhorSH7FDLt4u3ecXWm6iZc",
        "description": "Publisher upto 500 uploads/month, Create unlimited Assignments on VBuilder, Advanced Analytics + Insights, Avanced customization, Advanced tools, No Advanced marketing tool",
        "features": [],
        "images": [],
        "livemode": true,
        "marketing_features": [],
        "metadata": {},
        "name": "Pro",
        "package_dimensions": null,
        "shippable": null,
        "statement_descriptor": null,
        "tax_code": null,
        "type": "service",
        "unit_label": null,
        "updated": 1744367084,
        "url": null,
        "price": {
            "currency": "usd",
            "unit_amount": 50,
            "interval": "month"
        }
    },
    {
        "id": "prod_Rb0rLlp6E1ji0x",
        "object": "product",
        "active": true,
        "attributes": [],
        "created": 1737017633,
        "default_price": "price_1QhoppH7FDLt4u3eZEd9i3yK",
        "description": "Publish up to 200 Uploads/Month, Create up to 200 Assignments/Month on VBuilder, Analytics, Limited Advanced customization and integrations",
        "features": [],
        "images": [],
        "livemode": true,
        "marketing_features": [],
        "metadata": {},
        "name": "Starter",
        "package_dimensions": null,
        "shippable": null,
        "statement_descriptor": null,
        "tax_code": null,
        "type": "service",
        "unit_label": null,
        "updated": 1737017634,
        "url": null,
        "price": {
            "currency": "usd",
            "unit_amount": 20,
            "interval": "month"
        }
    },
    {
        "id": "prod_Rb0k6rapdNsjPA",
        "object": "product",
        "active": true,
        "attributes": [],
        "created": 1737017225,
        "default_price": "price_1QhojFH7FDLt4u3ex218qJXP",
        "description": "Publish up to 50 Uploads/Month, Create up to 50 Assignments/Month on VBuilder, PDFs and basic media (no interactive media), No Premium Analytics, No advanced tools (premium content format, branding)",
        "features": [],
        "images": [],
        "livemode": true,
        "marketing_features": [],
        "metadata": {},
        "name": "Free Forever",
        "package_dimensions": null,
        "shippable": null,
        "statement_descriptor": null,
        "tax_code": null,
        "type": "service",
        "unit_label": null,
        "updated": 1737017293,
        "url": null,
        "price": {
            "currency": "usd",
            "unit_amount": 0,
            "interval": "year"
        }
    }
]

const Invoice = ({ details }) => {
    const packageData = packages.find(p => p.id === details.package_id);
    const price = `${packageData?.price.currency} ${packageData.price.unit_amount}`
    const packageName = packageData?.name || "Unknown Package";

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="bg-white p-6 rounded shadow max-w-3xl mx-auto">
            {/* <InvoiceDownload details={details} packages={packages} /> */}
            <button onClick={handlePrint} className="bg-blue-500 text-white px-4 py-2 rounded mb-4">
                Screenshot Invoice
            </button>

            <div id="invoice-pdf" className="bg-white p-6 rounded">
                <div className="text-center mb-4">
                    <img src="https://vlearned.com/wp-content/uploads/2024/08/AISL-Logo_Vlearned-01-e1723623802613.png" alt="Logo" className="mx-auto w-16" />
                    <h4 className="text-orange-500 text-lg font-bold mt-2">Invoice for Package Subscription</h4>
                    <hr className="my-2 border-gray-300" />
                </div>

                <div className="text-sm space-y-1">
                    <p><strong>Invoice Number:</strong> {details.invoice_number}</p>
                    <p><strong>Date:</strong> {new Date(details.createdAt).toLocaleDateString()}</p>
                    <p><strong>Organization:</strong> {details.organization?.title}</p>
                    <p><strong>Email:</strong> {details.organization?.email}</p>
                </div>

                <table className="w-full mt-4 border text-sm">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border p-2 text-left">Package</th>
                            <th className="border p-2 text-left">Period</th>
                            <th className="border p-2 text-left">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className="border p-2">{packageName}</td>
                            <td className="border p-2">1 month</td>
                            <td className="border p-2">{price}</td>
                        </tr>
                    </tbody>
                </table>

                <div className="text-right mt-4 text-sm">
                    <strong>Total: {price}</strong>
                </div>

                <div className="mt-6 text-sm">
                    <p><strong>Payment Instructions:</strong></p>
                    <p>Please make payment to our CAA Account to activate your subscription:</p>
                    <ul className="list-disc list-inside">
                        <li><strong>Bank:</strong> AI Smartual Learning Sdn Bhd</li>
                        <li><strong>Swift code:</strong> RHBBMYKL</li>
                        <li><strong>Account Number:</strong> 20103500118417</li>
                    </ul>
                    <p>Bank Address: 4 & 5, Taman Seraya, Kulai Besar, 81000 Kulai, Johor, Malaysia.</p>
                </div>
            </div>
        </div>
    )
};

export default Invoice;
