'use strict';

async function enquiryRequest(url, options) {
  const response = await fetch(url, { ...options, credentials: 'omit', redirect: 'follow' });
  if (!response.ok) throw new Error('The enquiry service is unavailable.');
  return response.json();
}

async function loadEnquiryConfig() {
  const url = new URL(EXEC_URL);
  url.searchParams.set('config', '1');
  const result = await enquiryRequest(url, { method: 'GET' });
  if (result.paused) {
    const paused = new Error(result.error || 'Online enquiries are paused at the moment.');
    paused.paused = true;
    paused.whatsapp = /^https:\/\/wa\.me\/\d+$/.test(result.whatsapp || '') ? result.whatsapp : '';
    throw paused;
  }
  if (!result.ok || !result.config) throw new Error('The enquiry form is unavailable.');
  return result.config;
}

async function sendEnquiry(payload) {
  const result = await enquiryRequest(EXEC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });
  return result.ok ? { ok: true, ...result.offer } : result;
}
