import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { invoiceAPI } from '../utils/api';
import { formatCurrency, formatDate, getStatusBadge } from '../utils/formatters';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  ArrowLeftIcon,
  PrinterIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';

const InvoiceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const printRef = useRef();
  
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
  });

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      const response = await invoiceAPI.getById(id);
      setInvoice(response.data);
    } catch (error) {
      console.error('Error fetching invoice:', error);
      toast.error('Failed to fetch invoice');
      navigate('/invoices');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        await invoiceAPI.delete(id);
        toast.success('Invoice deleted successfully');
        navigate('/invoices');
      } catch (error) {
        console.error('Error deleting invoice:', error);
        toast.error('Failed to delete invoice');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Invoice not found</p>
        <Link to="/invoices" className="btn-primary mt-4">
          Back to Invoices
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => navigate('/invoices')}
              className="mr-4 p-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeftIcon className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Invoice {invoice.invoice_number}
              </h1>
              <p className="text-sm text-gray-600">
                Created {formatDate(invoice.created_at)}
              </p>
            </div>
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={handlePrint}
              className="btn-secondary inline-flex items-center"
            >
              <PrinterIcon className="w-4 h-4 mr-2" />
              Print
            </button>
            <Link
              to={`/invoices/${id}/edit`}
              className="btn-primary inline-flex items-center"
            >
              <PencilIcon className="w-4 h-4 mr-2" />
              Edit
            </Link>
            <button
              onClick={handleDelete}
              className="btn-danger inline-flex items-center"
            >
              <TrashIcon className="w-4 h-4 mr-2" />
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Invoice Content */}
      <div ref={printRef} className="bg-white">
        <div className="card print:shadow-none print:border-none">
          {/* Invoice Header */}
          <div className="border-b border-gray-200 pb-6 mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-3xl font-bold text-primary-600">Invoice Pro</h2>
                <p className="text-gray-600 mt-2">
                  Your Business Address<br />
                  City, State, ZIP<br />
                  Phone: (555) 123-4567<br />
                  Email: info@invoicepro.com
                </p>
              </div>
              
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900 mb-2">
                  INVOICE
                </div>
                <div className="space-y-1">
                  <p><span className="font-medium">Invoice #:</span> {invoice.invoice_number}</p>
                  <p><span className="font-medium">Date:</span> {formatDate(invoice.invoice_date)}</p>
                  {invoice.due_date && (
                    <p><span className="font-medium">Due Date:</span> {formatDate(invoice.due_date)}</p>
                  )}
                  <div className="mt-2">
                    <span className={getStatusBadge(invoice.status)}>
                      {invoice.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Info */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Bill To:</h3>
            <div className="text-gray-700">
              <p className="font-medium text-lg">{invoice.customer?.name}</p>
              {invoice.customer?.email && (
                <p>{invoice.customer.email}</p>
              )}
              {invoice.customer?.phone && (
                <p>{invoice.customer.phone}</p>
              )}
              {invoice.customer?.address && (
                <p className="whitespace-pre-line">{invoice.customer.address}</p>
              )}
            </div>
          </div>

          {/* Invoice Items */}
          <div className="mb-8">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="table-header text-left">Description</th>
                    <th className="table-header text-center">Quantity</th>
                    <th className="table-header text-right">Unit Price</th>
                    <th className="table-header text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {invoice.items.map((item, index) => (
                    <tr key={index}>
                      <td className="table-cell">
                        <div>
                          <p className="font-medium">{item.product?.name}</p>
                          {item.product?.description && (
                            <p className="text-sm text-gray-500">{item.product.description}</p>
                          )}
                        </div>
                      </td>
                      <td className="table-cell text-center">{item.quantity}</td>
                      <td className="table-cell text-right">{formatCurrency(item.unit_price)}</td>
                      <td className="table-cell text-right font-medium">
                        {formatCurrency(item.total_price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Invoice Totals */}
          <div className="border-t border-gray-200 pt-6">
            <div className="flex justify-end">
              <div className="w-64 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">{formatCurrency(invoice.subtotal)}</span>
                </div>
                
                {invoice.tax_rate > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax ({invoice.tax_rate}%):</span>
                    <span className="font-medium">{formatCurrency(invoice.tax_amount)}</span>
                  </div>
                )}
                
                <div className="border-t pt-2">
                  <div className="flex justify-between">
                    <span className="text-xl font-bold">Total:</span>
                    <span className="text-xl font-bold text-primary-600">
                      {formatCurrency(invoice.total_amount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div className="border-t border-gray-200 pt-6 mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Notes:</h3>
              <p className="text-gray-700 whitespace-pre-line">{invoice.notes}</p>
            </div>
          )}

          {/* Footer */}
          <div className="border-t border-gray-200 pt-6 mt-8 text-center text-sm text-gray-500">
            <p>Thank you for your business!</p>
            <p className="mt-2">
              Please remit payment within 30 days of invoice date.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetail;