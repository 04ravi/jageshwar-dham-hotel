'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Booking, getOwnerWhatsAppAlertUrl, getOwnerEmailAlertUrl } from '@/data/mockData';
import { CONTACT } from '@/lib/site';

interface BookingSummaryModalProps {
  booking: Booking;
  onClose: () => void;
}

export default function BookingSummaryModal({ booking, onClose }: BookingSummaryModalProps) {
  const [emailStatus, setEmailStatus] = useState<string | null>(null);

  const handlePrint = () => {
    window.print();
  };

  // WhatsApp Alert URL for Owner (+91 7351748836)
  const ownerWhatsAppUrl = getOwnerWhatsAppAlertUrl(booking);

  // Email Alert URL for Owner (jageshwarstays@gmail.com)
  const ownerEmailUrl = getOwnerEmailAlertUrl(booking);

  // Guest WhatsApp Voucher URL
  const cleanPhone = booking.guestPhone.replace(/\D/g, '');
  const guestWhatsAppText = `🙏 *Namaste ${booking.guestName}!*\nYour stay request at *Jageshwar Dham Retreat* has been received.\n\n📌 *Booking Ref:* ${booking.bookingNumber}\n📅 *Dates:* ${booking.checkIn} to ${booking.checkOut} (${booking.nights} Nights)\n🛏️ *Room:* ${booking.room.name}\n💰 *Estimated Stay Amount:* ₹${booking.totalAmount.toLocaleString('en-IN')}\n\n📍 *Location:* Main Temple Road, Jageshwar Dham (Near Shiva Temple Complex)\n📞 Reception / Owner: ${CONTACT.phone}\n✉️ Email: ${CONTACT.email}\n\nOur reception team will contact you to confirm availability and final charges. No online payment has been collected on this website.`;
  const guestWhatsAppUrl = `https://wa.me/${cleanPhone.length === 10 ? '91' + cleanPhone : cleanPhone}?text=${encodeURIComponent(guestWhatsAppText)}`;

  // Guest Gmail link
  const emailSubject = `Booking Confirmation: ${booking.bookingNumber} - Jageshwar Dham Retreat`;
  const emailBody = `Dear ${booking.guestName},\n\nThank you for choosing Jageshwar Dham Retreat for your sacred pilgrimage and mountain stay.\n\n--- BOOKING DETAILS ---\nBooking Number: ${booking.bookingNumber}\nCheck-in Date: ${booking.checkIn} (12:00 PM)\nCheck-out Date: ${booking.checkOut} (10:00 AM)\nRoom: ${booking.room.name} (${booking.room.category})\nTemple Distance: ${booking.room.distanceFromTemple}\nGuests: ${booking.adults} Adults, ${booking.children} Children\n\n--- ESTIMATED STAY AMOUNT ---\nEstimated Total: ₹${booking.totalAmount.toLocaleString('en-IN')}\n\nNo online payment has been collected on this website. Our reception team will contact you to confirm availability and final charges.\n\n--- HOTEL AMENITIES ---\n- Free High-Speed Wi-Fi\n- 24/7 Hot Water Geyser\n- Electric Kettle with Kumaoni Teas\n- Room Heaters & Woolen Quilts\n- Temple Darshan Assistance\n\nHotel Address: ${`${CONTACT.address.streetAddress}, ${CONTACT.address.addressLocality}, ${CONTACT.address.addressRegion} ${CONTACT.address.postalCode}`}\nOwner/Reception Phone: ${CONTACT.phone}\nOwner Email: ${CONTACT.email}\n\nHar Har Mahadev!`;

  const gmailWebComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(booking.guestEmail)}&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

  const handleSendGmail = () => {
    setEmailStatus('Opening Gmail confirmation...');
    window.open(gmailWebComposeUrl, '_blank');
    setTimeout(() => {
      setEmailStatus('✓ Booking details sent to Gmail!');
    }, 1500);
  };

  // QR code for quick check-in verification
  const checkinQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(`JAG-CHECKIN:${booking.bookingNumber}:${booking.guestName}:${booking.room.name}`)}&bgcolor=FFFFFF&color=0B2B20&margin=1`;

  const modal = (
    <div className="booking-print-root fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="booking-print-card bg-white rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl border border-[#EAE5DE] my-6 flex flex-col max-h-[92vh]">

        {/* MODAL ACTION BAR */}
        <div className="bg-[#0B2B20] text-white px-4 sm:px-6 py-3 flex flex-wrap justify-between items-center gap-2 print:hidden border-b border-emerald-900">
          <div className="flex items-center gap-2">
            <span className="text-amber-300 text-lg">📄</span>
            <span className="font-bold text-xs sm:text-sm">Booking Confirmation & Check-In Folio</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="bg-[#C59B27] hover:bg-[#d6a933] text-stone-950 font-bold text-xs px-3 py-1.5 rounded-lg shadow-xs transition flex items-center gap-1"
            >
              <span>🖨️ Print / Download PDF</span>
            </button>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-xs font-bold transition"
            >
              ✕
            </button>
          </div>
        </div>

        {/* NOTIFICATION QUICK ACTIONS BAR (PRINT HIDDEN) */}
        <div className="bg-emerald-50 px-4 sm:px-6 py-2.5 border-b border-emerald-200 text-xs print:hidden">
          <div className="mb-2 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-amber-900">
            <span aria-hidden="true" className="text-base leading-none">👉</span>
            <p className="text-[11px] font-medium leading-relaxed">
              <strong>Please send this booking alert to the owner</strong> using the WhatsApp or
              Email button below, so he can arrange your room, meals, cab and trek services before
              you arrive.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-emerald-900">Instant Notifications:</span>
              {emailStatus && (
                <span className="text-emerald-700 font-medium text-[11px]">{emailStatus}</span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {/* Owner WhatsApp alert */}
              <a
                href={ownerWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-[11px] px-3 py-1 rounded-md shadow-2xs transition flex items-center gap-1"
                title="Alert Hotel Owner via WhatsApp (+91 7351748836)"
              >
                <span>📱 Alert Owner (WhatsApp: +91 7351748836)</span>
              </a>

              {/* Owner Email alert */}
              <a
                href={ownerEmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-amber-700 hover:bg-amber-800 text-white font-bold text-[11px] px-2.5 py-1 rounded-md shadow-2xs transition flex items-center gap-1"
                title="Send Alert to Owner Email (jageshwarstays@gmail.com)"
              >
                <span>✉️ Email Alert to Owner</span>
              </a>

              {/* Guest Gmail receipt */}
              <button
                onClick={handleSendGmail}
                className="bg-white hover:bg-stone-50 border border-stone-300 text-stone-800 font-bold text-[11px] px-2.5 py-1 rounded-md shadow-2xs transition flex items-center gap-1"
                title="Send confirmation to guest Gmail"
              >
                <span>✉️ Send to Guest Gmail</span>
              </button>

              {/* Guest WhatsApp voucher */}
              <a
                href={guestWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-stone-800 hover:bg-stone-900 text-white font-bold text-[11px] px-2.5 py-1 rounded-md shadow-2xs transition flex items-center gap-1"
                title="Send confirmation to guest WhatsApp"
              >
                <span>💬 Send Confirmation to Guest</span>
              </a>
            </div>
          </div>
        </div>

        {/* PRINTABLE BOOKING SUMMARY BODY */}
        <div id="printable-booking-summary" className="p-6 sm:p-8 overflow-y-auto space-y-6 text-stone-900 bg-white">

          {/* HEADER */}
          <div className="flex flex-col sm:flex-row justify-between items-start border-b border-stone-200 pb-5 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">🌲</span>
                <span className="font-serif text-2xl font-bold text-[#0B2B20]">Jageshwar Dham Retreat</span>
              </div>
              <p className="text-xs text-stone-600 mt-1 max-w-sm leading-relaxed">
                {`${CONTACT.address.streetAddress}, ${CONTACT.address.addressLocality}, ${CONTACT.address.addressRegion} ${CONTACT.address.postalCode}`}
              </p>
              <p className="text-xs text-stone-500 mt-0.5">Owner/Reception: {CONTACT.phone}</p>
              <p className="text-xs text-stone-500">Email: {CONTACT.email} • WhatsApp: {CONTACT.phone}</p>
            </div>

            <div className="text-left sm:text-right flex sm:flex-col justify-between items-start sm:items-end w-full sm:w-auto">
              <div>
                <span className="text-xs uppercase tracking-widest font-black text-[#C59B27] block">BOOKING CONFIRMATION</span>
                <span className="text-lg font-black text-[#0B2B20] block mt-0.5">{booking.bookingNumber}</span>
                <span className="text-xs text-stone-500 block mt-0.5">
                  Issued: {new Date(booking.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>

              {/* QR Code */}
              <div className="mt-2 flex items-center gap-2">
                <div className="text-right hidden sm:block">
                  <span className="text-[10px] text-stone-400 block">Scan at Reception</span>
                  <span className="text-[11px] font-bold text-emerald-800 block">Express Check-In</span>
                </div>
                <img src={checkinQrUrl} alt="Check-in QR" className="w-16 h-16 border rounded p-0.5" />
              </div>
            </div>
          </div>

          {/* GUEST & STAY METADATA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F5] p-4 rounded-xl border border-[#EAE5DE] text-xs">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-stone-400 tracking-wider block">Guest Details</span>
              <p className="font-bold text-stone-900 text-sm">{booking.guestName}</p>
              <p className="text-stone-700">📱 {booking.guestPhone}</p>
              <p className="text-stone-700">✉️ {booking.guestEmail}</p>

              {/* ID Proof Display */}
              <div className="mt-2 pt-2 border-t border-stone-200">
                <span className="text-[10px] uppercase font-bold text-stone-500 block">Identity Verification:</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-emerald-700 font-bold">✓ ID Document on File:</span>
                  <span className="font-mono text-stone-800">{booking.idProofName || 'aadhaar_doc.pdf'}</span>
                  {booking.aadhaarLast4 && (
                    <span className="bg-stone-200 text-stone-800 px-1.5 py-0.5 rounded text-[10px] font-bold">
                      Aadhaar: •••• {booking.aadhaarLast4}
                    </span>
                  )}
                </div>

                {/* If ID proof data URL exists, show direct view link */}
                {booking.idProofData && (
                  <a
                    href={booking.idProofData}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-1 text-[11px] text-blue-700 hover:underline font-semibold"
                  >
                    🔍 View Uploaded ID Document →
                  </a>
                )}
              </div>
            </div>

            <div className="space-y-1 sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-stone-200">
              <span className="text-[10px] font-bold uppercase text-stone-400 tracking-wider block">Stay Details</span>
              <p className="text-stone-800">Check-In: <strong>{booking.checkIn}</strong> (12:00 PM)</p>
              <p className="text-stone-800">Check-Out: <strong>{booking.checkOut}</strong> (10:00 AM)</p>
              <p className="text-stone-700">Duration: <strong>{booking.nights} Night(s)</strong></p>
              <p className="text-stone-700">Occupancy: {booking.adults} Adults, {booking.children} Children</p>
              <p className="text-stone-700">Booking Source: <strong>{booking.source === 'FRONT_DESK_ADMIN' ? 'Walk-In / On-Site' : 'Direct Website'}</strong></p>
              <span className="inline-block mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                Booking Status: {booking.bookingStatus}
              </span>
            </div>
          </div>

          {/* ITEMIZED SERVICES TABLE */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-[#0B2B20] uppercase tracking-wider block">Stay & Services Summary</span>
            <table className="w-full text-left text-xs border border-stone-200 rounded-lg overflow-hidden">
              <thead className="bg-stone-100 text-stone-700 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3">Item / Service Description</th>
                  <th className="p-3 text-center">Qty / Nights</th>
                  <th className="p-3 text-right">Unit Rate</th>
                  <th className="p-3 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {/* Room */}
                <tr>
                  <td className="p-3">
                    <strong className="text-stone-900 block">{booking.room.name}</strong>
                    <span className="text-[11px] text-stone-500">
                      Category: {booking.room.category} • Temple Distance: {booking.room.distanceFromTemple}
                    </span>
                  </td>
                  <td className="p-3 text-center">{booking.nights} Night(s)</td>
                  <td className="p-3 text-right">₹{booking.room.pricePerNight.toLocaleString('en-IN')}</td>
                  <td className="p-3 text-right font-bold text-stone-900">₹{booking.roomAmount.toLocaleString('en-IN')}</td>
                </tr>

                {/* Taxi */}
                {booking.taxi && (
                  <tr>
                    <td className="p-3">
                      <strong className="text-stone-900 block">
                        Mountain Cab Transfer ({booking.taxi.vehicle})
                      </strong>
                      <span className="text-[11px] text-stone-500">
                        Route: {booking.taxi.route.from} ➔ {booking.taxi.route.to} ({booking.taxi.route.distance})
                      </span>
                    </td>
                    <td className="p-3 text-center">1 Trip</td>
                    <td className="p-3 text-right">₹{booking.taxiAmount.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-bold text-stone-900">₹{booking.taxiAmount.toLocaleString('en-IN')}</td>
                  </tr>
                )}

                {/* Food Items */}
                {booking.foodItems && booking.foodItems.map((fi, idx) => (
                  <tr key={idx}>
                    <td className="p-3">
                      <strong className="text-stone-900 block">{fi.item.name}</strong>
                      <span className="text-[11px] text-stone-500">{fi.item.category} • 100% Satvik Veg</span>
                    </td>
                    <td className="p-3 text-center">{fi.quantity} Portions</td>
                    <td className="p-3 text-right">₹{fi.item.price}</td>
                    <td className="p-3 text-right font-bold text-stone-900">₹{(fi.item.price * fi.quantity).toLocaleString('en-IN')}</td>
                  </tr>
                ))}

                {/* Treks */}
                {booking.treks && booking.treks.map((tr, idx) => (
                  <tr key={idx}>
                    <td className="p-3">
                      <strong className="text-stone-900 block">{tr.trek.title}</strong>
                      <span className="text-[11px] text-stone-500">Certified Local Guide, Altitude: {tr.trek.altitude}</span>
                    </td>
                    <td className="p-3 text-center">{tr.participants} Person</td>
                    <td className="p-3 text-right">₹{tr.trek.pricePerPerson}</td>
                    <td className="p-3 text-right font-bold text-stone-900">₹{(tr.trek.pricePerPerson * tr.participants).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* FINANCIAL SUMMARY */}
          <div className="flex justify-end pt-2">
            <div className="w-full sm:w-80 space-y-2 text-xs">
              <div className="flex justify-between text-stone-900 font-bold text-sm">
                <span>Estimated Stay Amount:</span>
                <span className="text-[#0B2B20]">₹{booking.totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <p className="text-[11px] leading-relaxed text-stone-500 bg-stone-50 p-2.5 rounded-lg border border-stone-200">
                No online payment is collected on this website. The reception team will contact you to confirm final charges and check-in details.
              </p>
            </div>
          </div>

          {/* OWNER ARRANGEMENT INSTRUCTION */}
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">
            <strong className="block text-amber-950">Please alert the owner for arrangements</strong>
            Send this folio to the owner on WhatsApp ({CONTACT.phone}) or email ({CONTACT.email})
            so he can arrange your room, meals, cab and trek services before you arrive.
          </div>

          {/* INCLUDED AMENITIES HIGHLIGHT */}
          <div className="bg-[#FAF8F5] p-3 rounded-xl border border-stone-200 text-[11px] text-stone-700">
            <strong className="text-stone-900 block mb-1">Included Complimentary Room Amenities:</strong>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <span>📶 Free High-Speed Wi-Fi</span>
              <span>♨️ 24/7 Hot Water Geyser</span>
              <span>🫖 Electric Kettle with Teas</span>
              <span>🔥 Room Heater & Quilts</span>
            </div>
          </div>

          {/* TERMS & SIGNATURE */}
          <div className="border-t border-stone-200 pt-5 flex flex-col sm:flex-row justify-between items-start sm:items-end text-[11px] text-stone-500 gap-4">
            <div className="space-y-1 max-w-sm">
              <span className="font-bold text-stone-700 block">Important Guidelines & House Rules:</span>
              <p>• Check-in: 12:00 PM | Check-out: 10:00 AM.</p>
              <p>• Alcohol and non-vegetarian food are strictly prohibited in the holy temple periphery.</p>
              <p>• Please present Govt. Photo ID proof (Aadhaar/Passport/Voter ID) at reception check-in.</p>
            </div>
            <div className="text-center space-y-6 self-end sm:self-auto">
              <div className="w-36 border-b border-stone-400"></div>
              <span className="font-bold text-stone-700 block">Authorized Signatory</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Render above the app so the print stylesheet can show only the folio.
  if (typeof document === "undefined") return null;
  return createPortal(modal, document.body);
}
