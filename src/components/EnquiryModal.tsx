'use client';

import React, { useState } from 'react';
import { useHotel } from '@/context/HotelContext';
import { CONTACT, whatsappUrl } from '@/lib/site';
import OmLoader from '@/components/OmLoader';
import TurnstileWidget from '@/components/TurnstileWidget';

interface EnquiryModalProps {
  onClose: () => void;
  prefilledRoomName?: string;
}

export default function EnquiryModal({ onClose, prefilledRoomName }: EnquiryModalProps) {
  const { addEnquiry } = useHotel();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dates, setDates] = useState('');
  const [guests, setGuests] = useState('2-4 Guests');
  const [service, setService] = useState(prefilledRoomName ? `Inquiry regarding ${prefilledRoomName}` : 'Temple Darshan & Room Accommodation');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [website, setWebsite] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [storedOnServer, setStoredOnServer] = useState(true);

  // Free direct WhatsApp query message generator
  const getWhatsAppMessage = () => {
    return `🙏 *Namaste Jageshwar Stays!*
I have an inquiry regarding a stay / service at Jageshwar Dham:
👤 *Name:* ${name || 'Prospective Guest'}
📱 *Phone:* ${phone || 'Not provided'}
${email ? `✉️ *Email:* ${email}\n` : ''}📅 *Tentative Dates:* ${dates || 'Flexible'}
👥 *Number of Guests:* ${guests}
🛎️ *Service Requested:* ${service}
${message ? `📝 *Message:* ${message}\n` : ''}
Kindly let me know the room availability and assistance with temple darshan. Thank you!`;
  };

  const handleOpenDirectWhatsApp = () => {
    window.open(whatsappUrl(getWhatsAppMessage()), '_blank');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      alert('Please provide your name and WhatsApp phone number.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (website) { setSubmitted(true); return; }
      const payload = { name, email, phone, dates, guests, serviceRequested: service, message, website, turnstileToken: captchaToken };
      let reachedServer = false;
      try {
        const res = await fetch('/api/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(payload),
        });
        reachedServer = res.ok;
      } catch { /* offline: fall back to the WhatsApp handoff below */ }
      setStoredOnServer(reachedServer);
      await addEnquiry({ name, email, phone, dates, guests, serviceRequested: service, message });
      setSubmitted(true);
    } catch {
      alert('Could not submit enquiry. Please use direct WhatsApp chat below.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-stone-200 my-6">
        
        {/* HEADER */}
        <div className="bg-gradient-to-r from-[#0B2B20] to-[#144837] text-white p-5 flex justify-between items-center">
          <div>
            <h3 className="font-serif font-bold text-lg flex items-center gap-2">
              <span>🕉️</span>
              <span>Contact Hotel Owner Directly</span>
            </h3>
            <p className="text-xs text-emerald-300">
              Free Instant WhatsApp Chat • Custom Tour & Puja Inquiries
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-xs font-bold transition"
          >
            ✕
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-800 text-3xl rounded-full flex items-center justify-center mx-auto">
              ✓
            </div>
            <h4 className="font-serif font-bold text-xl text-[#0B2B20]">Enquiry Received!</h4>
            <p className="text-xs text-stone-600 max-w-sm mx-auto leading-relaxed">
              {storedOnServer
                ? 'Our front desk manager has received your message. You can also connect with the owner instantly on WhatsApp right now:'
                : 'We could not reach our booking system just now. Please send the same details on WhatsApp so the owner receives them immediately:'}
            </p>

            <button
              onClick={handleOpenDirectWhatsApp}
              className="w-full py-3 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold rounded-xl text-xs shadow-md transition flex items-center justify-center gap-2"
            >
              <span>💬 Open WhatsApp Chat with Owner Now</span>
            </button>

            <button
              onClick={onClose}
              className="mt-2 text-stone-500 hover:text-stone-800 text-xs font-semibold"
            >
              Close Window
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-3.5 text-xs">
            
            {/* Quick Free WhatsApp Prompt Banner */}
            <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center justify-between gap-3">
              <div>
                <span className="font-bold text-emerald-900 block text-xs">Want an instant answer?</span>
                <span className="text-[11px] text-emerald-700">Chat directly with the owner on WhatsApp (100% Free):</span>
              </div>
              <button
                type="button"
                onClick={handleOpenDirectWhatsApp}
                className="bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-[11px] px-3 py-1.5 rounded-lg shadow-2xs whitespace-nowrap flex items-center gap-1"
              >
                <span>💬 WhatsApp</span>
              </button>
            </div>

            {/* Honeypot: hidden from humans, catches basic bots */}
            <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="enquiry-name" className="block font-bold text-stone-700 mb-1">Your Full Name *</label>
                <input
                  id="enquiry-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Chandra"
                  className="w-full p-2.5 border rounded-lg bg-stone-50 focus:outline-emerald-800"
                />
              </div>

              <div>
                <label htmlFor="enquiry-phone" className="block font-bold text-stone-700 mb-1">WhatsApp / Phone *</label>
                <input
                  id="enquiry-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 XXXXX"
                  className="w-full p-2.5 border rounded-lg bg-stone-50 focus:outline-emerald-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="enquiry-email" className="block font-bold text-stone-700 mb-1">Email Address</label>
                <input
                  id="enquiry-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full p-2.5 border rounded-lg bg-stone-50 focus:outline-emerald-800"
                />
              </div>

              <div>
                <label htmlFor="enquiry-dates" className="block font-bold text-stone-700 mb-1">Tentative Dates</label>
                <input
                  id="enquiry-dates"
                  type="text"
                  value={dates}
                  onChange={(e) => setDates(e.target.value)}
                  placeholder="e.g. 25-28 Nov 2026"
                  className="w-full p-2.5 border rounded-lg bg-stone-50 focus:outline-emerald-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="enquiry-guests" className="block font-bold text-stone-700 mb-1">Number of People</label>
                <select
                  id="enquiry-guests"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-full p-2.5 border rounded-lg bg-stone-50 focus:outline-emerald-800 font-medium"
                >
                  <option>1-2 Guests</option>
                  <option>3-5 Guests</option>
                  <option>6-10 Guests (Family / Pilgrims)</option>
                  <option>10+ Guests (Tour Group)</option>
                </select>
              </div>

              <div>
                <label htmlFor="enquiry-service" className="block font-bold text-stone-700 mb-1">Primary Interest</label>
                <select
                  id="enquiry-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full p-2.5 border rounded-lg bg-stone-50 focus:outline-emerald-800 font-medium"
                >
                  <option>Temple Darshan & Room Accommodation</option>
                  <option>Special Rudrabhishek & Mahamrityunjaya Puja</option>
                  <option>Kathgodam / Pantnagar Mountain Cab Transfer</option>
                  <option>Vridh Jageshwar Trekking Guide</option>
                  <option>Pure Satvik / Pahadi Meal Arrangements</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="enquiry-message" className="block font-bold text-stone-700 mb-1">Specific Query / Notes</label>
              <textarea
                id="enquiry-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask about heater availability, ground floor rooms for elderly, driver stay, aarti timings..."
                className="w-full p-2.5 border rounded-lg bg-stone-50 focus:outline-emerald-800"
              ></textarea>
            </div>

            {/* Direct Phone Call & Owner Contact Details */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 pt-1">
              <span>Direct phone: <a href={`tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`} className="text-emerald-800 font-bold hover:underline">{CONTACT.phone}</a></span>
              <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer" className="font-bold text-pink-700 hover:underline">
                Instagram {CONTACT.instagramHandle}
              </a>
              <span>Available 24x7</span>
            </div>

            <TurnstileWidget onToken={setCaptchaToken} className="flex justify-center" />

            <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-end">
              <button
                type="button"
                onClick={handleOpenDirectWhatsApp}
                className="w-full sm:w-auto px-4 py-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
              >
                <span>💬 Send via WhatsApp</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-5 py-2.5 bg-[#0B2B20] hover:bg-[#164E3D] text-white font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <OmLoader size="xs" />
                    <span>Saving…</span>
                  </>
                ) : (
                  'Submit to Reception Desk'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
