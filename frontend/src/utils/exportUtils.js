import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { formatCurrency, formatDate } from './formatters';

/**
 * Export subscription data to a CSV file (Excel compatible)
 * @param {Array} subscriptions - Array of subscription objects
 */
export const exportToCSV = (subscriptions) => {
  if (!subscriptions || subscriptions.length === 0) return;

  // Define headers
  const headers = ['Service Name', 'Category', 'Cost', 'Billing Cycle', 'Next Renewal'];

  // Map data to rows
  const rows = subscriptions.map(sub => [
    `"${sub.serviceName.replace(/"/g, '""')}"`, // Escape quotes
    `"${sub.category}"`,
    sub.cost,
    sub.billingCycle,
    formatDate(sub.renewalDate)
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  // Create Blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `sublytics_export_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Export subscription data to a PDF document
 * @param {Array} subscriptions - Array of subscription objects
 * @param {String} userName - Name of the user for the report header
 */
export const exportToPDF = (subscriptions, userName = 'User') => {
  if (!subscriptions || subscriptions.length === 0) return;

  const doc = new jsPDF();
  
  // Add Title and Header
  doc.setFontSize(20);
  doc.setTextColor(30, 64, 175); // Tailwind blue-800
  doc.text('Sublytics', 14, 22);
  
  doc.setFontSize(12);
  doc.setTextColor(71, 85, 105); // Tailwind slate-600
  doc.text(`Subscription Report for ${userName}`, 14, 32);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 38);

  // Define table data
  const tableColumn = ['Service Name', 'Category', 'Cost', 'Billing Cycle', 'Next Renewal'];
  const tableRows = subscriptions.map(sub => [
    sub.serviceName,
    sub.category,
    formatCurrency(sub.cost),
    sub.billingCycle.charAt(0).toUpperCase() + sub.billingCycle.slice(1),
    formatDate(sub.renewalDate)
  ]);

  // Calculate totals
  const totalMonthly = subscriptions.reduce((acc, sub) => {
    return acc + (sub.billingCycle === 'yearly' ? sub.cost / 12 : sub.cost);
  }, 0);

  // Generate Table
  doc.autoTable({
    head: [tableColumn],
    body: tableRows,
    startY: 45,
    theme: 'striped',
    headStyles: { fillColor: [59, 130, 246] }, // Tailwind blue-500
    styles: { fontSize: 10, cellPadding: 4 },
    columnStyles: {
      2: { halign: 'right' } // Align cost to right
    }
  });

  // Add Summary Footer
  const finalY = doc.lastAutoTable.finalY || 45;
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42); // Tailwind slate-900
  doc.setFont('helvetica', 'bold');
  doc.text(`Total Estimated Monthly Cost: ${formatCurrency(totalMonthly)}`, 14, finalY + 15);

  // Download the PDF
  doc.save(`sublytics_export_${new Date().toISOString().split('T')[0]}.pdf`);
};
