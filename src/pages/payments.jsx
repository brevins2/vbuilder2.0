import { useAuth } from "@/utils/AuthContext";
import axiosInstance from "@/utils/axiosInstance";
import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography, TablePagination, Button } from "@mui/material";
import dayjs from "dayjs";
import { Trash } from "lucide-react";
import CustomModal from "@/components/modal/CustomModal";
import CustomDialog from "@/components/modal/Dialog";
import CloseButton from "@/components/Buttons/closeButton";
import Invoice from "@/components/Invoice";
import { toast, ToastContainer } from "react-toastify";
import { DialogFooter } from "@/components/ui/dialog";

const Payments = ({ currentRole }) => {
    const { user } = useAuth();
    const [payments, setPayments] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [openSubmit, setOpenSubmit] = useState(false)
    const [openDialog, setOpenDialog] = useState(false)
    const [category, setCategory] = useState('')
    const [selectedId, setSelectedId] = useState('')
    const [selectedPayment, setSelectedPayment] = useState(null)
    const [openView, setOpenView] = useState(false);

    const getSubscriptions = async () => {
        try {
            const url =
                currentRole === "superAdmin"
                    ? `payments`
                    : `payments/organization/${user.organizationId}`;
            const response = await axiosInstance.get(url);
            setPayments(response.data.data);
            console.log(response.data.data);
        } catch (err) {
            setPayments([]);
            console.log(err?.response || err);
        }
    };

    useEffect(() => {
        getSubscriptions();
    }, []);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(+event.target.value);
        setPage(0);
    };

    const statusResponse = (status) => {
        switch (status) {
            case "pending":
                return <span className="text-amber-600 border border-amber-600 p-2 px-4 rounded capitalize">{status}</span>
            case "active":
                return <span className="text-green-600 border border-green-600 p-2 px-4 rounded capitalize">{status}</span>
            case "inactive":
                return <span className="text-red-600 border border-red-600 p-2 px-4 rounded capitalize">{status}</span>
            default:
                break
        }
    }

    const invoiceStatusResponse = (status) => {
        switch (status) {
            case "open":
                return <span className="text-red-600 border border-red-600 p-2 px-4 rounded capitalize">{status}</span>
            case "close":
                return <span className="text-green-600 border border-green-600 p-2 px-4 rounded capitalize">{status}</span>
            default:
                break
        }
    }

    const handleConfirm = (category, id) => {
        setCategory(category)
        setSelectedId(id)
        setOpenDialog(true);
    }

    const [receiptFile, setReceiptFile] = useState(null);
    const [invoiceFile, setInvoiceFile] = useState(null);

    const handleReceiptChange = (e) => {
        setReceiptFile(e.target.files[0]);
    };

    const handleInvoiceChange = (e) => {
        setInvoiceFile(e.target.files[0]);
    };

    const handleSubmit = async () => {
        const formData = new FormData();
        formData.append('receipt', receiptFile);
        formData.append('invoice', invoiceFile);
        formData.append('payment_id', selectedPayment.payment_id);

        try {
            await axiosInstance.post('/payments/upload_documents', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            toast.success('Files submitted successfully!');
            handleClose();
        } catch (error) {
            console.error('Upload error:', error.response.data);
            toast.error(error.response.data.errror || error.response.data.message || 'Failed to upload. Please try again.');
        }
    };

    const handleAction = async () => {
        try {
            let response;

            const normalizedCategory = category?.toLowerCase();

            if (normalizedCategory === "close") {
                response = await axiosInstance.post(`payments/update/${selectedId}`, {
                    invoice_status: 'close'
                });
                toast.success("Closed successfully");
            } else if (normalizedCategory === "delete") {
                response = await axiosInstance.post(`payments/remove/${selectedId}`);
                toast.success("Deleted successfully");
            } else if (normalizedCategory === "activate") {
                response = await axiosInstance.post(`payments/update/${selectedId}`, {
                    invoice_status: 'close',
                    status: 'active'
                });
                toast.success("Activated successfully");
            } else {
                toast.warning("Unknown action selected.");
                return;
            }

            setTimeout(() => {
                handleClose();
            }, 1000);
        } catch (e) {
            console.error(e);
            toast.error(e?.response?.data?.message || e?.response?.data?.error || "Something went wrong");
        }
    };

    const handleClose = () => {
        setOpenSubmit(false)
        setOpenDialog(false)
        getSubscriptions()
        setOpenView();
    }

    const handleView = (payment) => {
        setOpenView(true)
        setSelectedPayment(payment)
        console.log(payment)
    }

    const handleSend = (payment) => {
        console.log(payment)
        setSelectedPayment(payment);
        setOpenSubmit(true);
    }

    return (
        <div className="p-4">
            <Typography variant="h5" gutterBottom>
                Payment Records
            </Typography>

            <Paper elevation={3} sx={{ p: 2, borderRadius: 2 }}>
                <TableContainer>
                    <Table>
                        <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                            <TableRow>
                                <TableCell>Invoice #</TableCell>
                                <TableCell>Organization</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Invoice Status</TableCell>
                                <TableCell>Created At</TableCell>
                                <TableCell>Ends At</TableCell>
                                {currentRole === 'superAdmin' && <TableCell align="center">Actions</TableCell>}
                                {currentRole === 'Administrator' && <TableCell>Clear</TableCell>}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {payments.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        No payments found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                payments && payments
                                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                    .map((payment) => (
                                        <TableRow key={payment.payment_id}>
                                            <TableCell>{payment.invoice_number}</TableCell>
                                            <TableCell>{payment.organization?.title || "-"}</TableCell>
                                            <TableCell>{statusResponse(payment.status)}</TableCell>
                                            <TableCell>{invoiceStatusResponse(payment.invoice_status)}</TableCell>
                                            <TableCell>{dayjs(payment.createdAt).format("YYYY-MM-DD HH:mm:ss")}</TableCell>
                                            <TableCell>{dayjs(payment.end_at).format("YYYY-MM-DD HH:mm:ss")}</TableCell>
                                            {currentRole === 'superAdmin' && <TableCell className="flex gap-2 flex-wrap">
                                                <Button variant="outlined" color="success" onClick={() => handleConfirm("activate", payment.payment_id)}>Activate</Button>
                                                <Button color="error" onClick={() => handleConfirm("delete", payment.payment_id)}><Trash /></Button>
                                                <Button color="warning" variant="outlined" onClick={() => handleConfirm("close", payment.payment_id)}>Close invoice</Button>
                                                <Button variant="outlined" color="primary" sx={{ ml: 2 }} onClick={() => handleView(payment)}>View payment</Button>
                                            </TableCell>}
                                            {(currentRole === "Administrator" && payment.invoice_status === "open") && <TableCell sx={{ display: 'flex', gap: 2 }}>
                                                <Button variant="outlined" color="success" onClick={() => handleSend(payment)}>Send Receipt</Button>
                                                <Button variant="outlined" onClick={() => handleView(payment)}>View invoice</Button>
                                            </TableCell>}
                                            {(currentRole === "Administrator" && payment.invoice_status === "close") && <TableCell>
                                                <Button variant="outlined" onClick={() => handleView(payment)}>View invoice</Button>
                                            </TableCell>}
                                        </TableRow>
                                    ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <TablePagination
                    component="div"
                    count={payments.length}
                    page={page}
                    onPageChange={handleChangePage}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    rowsPerPageOptions={[5, 10, 25]}
                />
            </Paper>

            <CustomModal open={openSubmit} onClose={handleClose}>
                <div className="bg-white max-w-4xl p-6 rounded-lg shadow-md">
                    <div className="flex items-start justify-between mb-6">
                        <div>
                            <h5 className="text-lg font-semibold text-gray-800">Send Invoice and Receipt</h5>
                            <p className="text-sm italic text-gray-500 mt-2">
                                Get an image/screenshot of your invoice and receipt and share them here
                            </p>
                        </div>
                        <CloseButton close={handleClose} />
                    </div>

                    {/* File input for receipt */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="receipt">
                            Upload Receipt
                        </label>
                        <input id="receipt" type="file" accept="image/*,application/pdf" className="block w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:ring-orange-500 focus:border-orange-500" onChange={handleReceiptChange} />
                    </div>

                    {/* File input for invoice */}
                    {/* <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="invoice">
                            Upload Invoice
                        </label>
                        <input id="invoice" type="file" accept="image/*,application/pdf" className="block w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:ring-orange-500 focus:border-orange-500" onChange={handleInvoiceChange} />
                    </div> */}

                    {/* Submit button */}
                    <div className="text-right">
                        <button onClick={handleSubmit} className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-2 rounded-md shadow">
                            Submit Files
                        </button>
                    </div>
                </div>
            </CustomModal>

            <CustomDialog open={openDialog} onClose={handleClose}>
                <div className="max-w-4xl bg-white">
                    <div className="flex justify-between">
                        <h5 className="capitalize">Confirm {category}</h5>

                        <CloseButton close={handleClose} />
                    </div>

                    <div className="mt-4 px-3">
                        <div className="my-4">
                            Are you sure you want to {category} this payment?
                        </div>
                        <DialogFooter className="flex items-center justify-end space-x-2">
                            <Button variant="outline" onClick={() => handleClose}>Cancel</Button>
                            <Button variant="outlined" color={category === 'delete' || category === "close" ? 'error' : 'success'} onClick={handleAction}>{category}</Button>
                        </DialogFooter>
                    </div>
                </div>
            </CustomDialog>



            <CustomDialog open={openView} onClose={handleClose}>
                <div className="w-full">
                    <div className="w-full bg-white p-3">
                        <div className="flex justify-between">
                            <h5 className="capitalize mb-4">Invoice {selectedPayment?.invoice_number}</h5>
                            <CloseButton close={handleClose} />
                        </div>
                    </div>

                    {user.role === 'Administrator' && <Invoice details={selectedPayment} />}

                    {user.role === 'superAdmin' && (
                        <div className="flex gap-4 flex-col px-3 pb-4 w-full">
                            {selectedPayment?.file_urls?.map((file, index) => {
                                const isPDF = file.toLowerCase().endsWith('.pdf');

                                return isPDF ? (
                                    <a key={index} href={file} target="_blank" rel="noopener noreferrer" className="px-3 py-2 border border-blue-500 text-blue-600 rounded hover:bg-blue-50">
                                        Open PDF #{index + 1}
                                    </a>
                                ) : (
                                    <img key={index} src={file} alt={`Uploaded file ${index + 1}`} className="w-full h-40 object-cover border" />
                                );
                            })}
                            {selectedPayment?.file_urls.length === 0 && <span className="text-center italic text-gray-500">No receipts yet</span>}
                        </div>
                    )}
                </div>
            </CustomDialog>

            <ToastContainer />
        </div>
    );
};

export default Payments;
