import toastService from './toastService';
import { jsPDF } from 'jspdf';

// Utility debounce function
export const debounce = (func, delay) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => func(...args), delay);
  };
};
export const RequiredLabel = () => {
  return <span className="text-red-500 ml-1">*</span>;
};
export const isValidUrl = (url) => {
  if (!url) return true; // allow empty

  // Basic URL regex allowing optional http:// or https://
  const basicUrlRegex = /^(https?:\/\/)?([\w-]+\.)+([a-z]{2,})(\/[\w-./?%&=]*)?$/i;
  return basicUrlRegex.test(url);
};
const linkedInDomains = ['linkedin.com', 'linkedin.in'];
const instagramDomains = ['instagram.com', 'instagram.in'];

export const isLinkedInUrl = (url) => {
  if (!url) return true;

  return isValidUrl(url) && linkedInDomains.some((domain) => url.includes(domain));
};

export const isInstagramUrl = (url) => {
  if (!url) return true;

  return isValidUrl(url) && instagramDomains.some((domain) => url.includes(domain));
};

/**
 * Generates and downloads a booking receipt as a PDF file.
 * @param {Object} booking - Booking details object.
 */
export const downloadReceipt = (booking) => {
  if (!booking) return console.error('Booking data is missing.');

  const doc = new jsPDF();
  let y = 15; // Initial Y position

  // Add Logo
  const img = new Image();
  img.src = '/shared-image.png'; // Path to your logo in the public folder
  doc.addImage(img, 'PNG', 15, y, 40, 20); // x, y, width, height
  y += 25; // Adjust y position after logo

  // Title
  doc.setFontSize(24);
  doc.setTextColor(40, 40, 40); // Dark gray color
  doc.text('Booking Receipt', 105, y, null, null, 'center');
  y += 15;

  // Booking Details Section
  doc.setFontSize(14);
  doc.setTextColor(60, 60, 60);
  doc.text('Booking Details', 20, y);
  doc.setDrawColor(200, 200, 200); // Light gray line
  doc.setLineWidth(0.5);
  doc.line(20, y + 2, 190, y + 2);
  y += 10;

  const addDetailRow = (label, value) => {
    doc.setFontSize(11);
    doc.setTextColor(80, 80, 80);
    doc.text(`${label}:`, 25, y);
    doc.setTextColor(40, 40, 40);
    doc.text(String(value), 100, y);
    y += 6;
  };

  addDetailRow('Booking ID', booking._id || 'N/A');
  addDetailRow('Entity', booking.entity_id?.name || 'N/A');
  addDetailRow('Location', booking.entity_id?.address?.formattedAddress || 'N/A');
  addDetailRow('Start Date', new Date(booking.starts_at).toLocaleDateString() || 'N/A');
  addDetailRow(
    'Start Time',
    new Date(booking.starts_at).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }) || 'N/A',
  );
  addDetailRow('End Date', new Date(booking.ends_at).toLocaleDateString() || 'N/A');
  addDetailRow(
    'End Time',
    new Date(booking.ends_at).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }) || 'N/A',
  );
  addDetailRow('Duration', booking.booking_type || 'N/A');
  addDetailRow('Booking Type', booking.booking_name || 'N/A');
  addDetailRow('Guests', booking.no_of_guests || 'N/A');
  addDetailRow('Status', booking.booking_status || 'N/A');
  y += 10;

  // User Information Section
  doc.setFontSize(14);
  doc.setTextColor(60, 60, 60);
  doc.text('User Information', 20, y);
  doc.line(20, y + 2, 190, y + 2);
  y += 10;
  addDetailRow('Name', booking.user_id?.name || 'N/A');
  addDetailRow('Email', booking.user_id?.email || 'N/A');
  addDetailRow('Contact', booking.user_id?.contact_no || 'N/A');
  y += 10;

  // Payment Details Section
  doc.setFontSize(14);
  doc.setTextColor(60, 60, 60);
  doc.text('Payment Details', 20, y);
  doc.line(20, y + 2, 190, y + 2);
  y += 10;
  addDetailRow('Total Price', `₹${booking.total_price || 0}`);
  addDetailRow('Payment Status', booking.payment_status || 'N/A');
  const paymentMethod =
    booking.payment_status === 'paid_with_credits' || booking.payment_id === 'CREDITS'
      ? 'Credits'
      : booking.payment_status === 'waiver_by_promo' || booking.payment_id === 'PROMO_FREE'
        ? 'Promo Code (Waived)'
        : booking.payment_id?.startsWith('SUBSCRIPTION_')
          ? 'Subscription'
          : booking.payment_id
            ? 'Razorpay'
            : 'N/A';
  addDetailRow('Payment Method', paymentMethod);
  addDetailRow('Transaction ID', booking.payment_id || 'N/A');
  y += 20;

  // Footer
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(
    'Thank you for booking with us! Visit our website at www.workleisure.com',
    105,
    doc.internal.pageSize.height - 15,
    null,
    null,
    'center',
  );

  // Save file — handle WebView vs browser
  const fileName = `Booking_Receipt_${booking._id || 'N/A'}.pdf`;
  const base64Data = doc.output('datauristring').split(',')[1];

  downloadBase64File(`data:application/pdf;base64,${base64Data}`, fileName);
};

/**
 * Helper to download base64 data as a file, handling both browser and Flutter WebViews.
 * @param {string} dataUri - Data URI or Full Base64 String (e.g. data:image/png;base64,iVBORw...)
 * @param {string} fileName - File name with extension
 */
export const downloadBase64File = (dataUri, fileName) => {
  // Extract pure base64 data if it's a data URI
  const base64Data = dataUri.includes(',') ? dataUri.split(',')[1] : dataUri;

  // Prefer native Flutter API bridge if available, over browser fallbacks
  if (window.FlutterDownload && window.FlutterDownload.postMessage) {
    // Bridge data to Flutter via JS channel
    window.FlutterDownload.postMessage(JSON.stringify({ data: base64Data, fileName }));
  } else if (window.flutter_inappwebview && window.flutter_inappwebview.callHandler) {
    // Fallback for alternate flutter webview plugin
    window.flutter_inappwebview.callHandler(
      'FlutterDownload',
      JSON.stringify({ data: base64Data, fileName }),
    );
  } else {
    // Standard browser download
    const link = document.createElement('a');
    link.href = dataUri;
    link.download = fileName;
    link.click();
  }
};

export const getCurrentDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const toLocalISODate = (dateInput) => {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getOneWeekAgoDate = () => {
  const date = new Date();
  date.setDate(date.getDate() - 7);
  return toLocalISODate(date);
};

export const handleTimeOut = () => {
  toastService.error('Your session has timed out. Please login again.', {
    position: 'top-center',
    autoClose: 5000,
    // hideProgressBar: true,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
  });

  localStorage.removeItem('User_Data');
  localStorage.removeItem('auth');
  localStorage.removeItem('role');
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};
