'use strict';

(() => {
  const $ = (id) => document.getElementById(id);
  const form = $('pairForm');
  const phoneField = $('phone');
  const submitButton = $('submitButton');
  const status = $('status');
  const codePanel = $('codePanel');
  const pairCode = $('pairCode');
  const countdown = $('countdown');
  const copyButton = $('copyButton');
  const qrForm = $('qrForm');
  const qrText = $('qrText');
  const qrStatus = $('qrStatus');
  const qrResult = $('qrResult');
  const qrImage = $('qrImage');
  const qrCaption = $('qrCaption');
  const qrDownload = $('qrDownload');
  const usePairCode = $('usePairCode');
  const languageButton = $('languageButton');
  const languageMenu = $('languageMenu');
  const themeButton = $('themeButton');
  const installButtons = [$('installButton'), $('installFooterButton')].filter(Boolean);
  const headers = { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' };

  let activeRequestId = null;
  let pollTimer = null;
  let secondsLeft = 0;
  let installPrompt = null;
  let language = localStorage.getItem('pairing-language') === 'ur' ? 'ur' : 'en';

  const translations = {
    en: {
      brandSubtitle: 'WHATSAPP PAIRING SYSTEM', navPair: 'PAIRING HOME', navGuide: 'PAIRING GUIDE', navCommands: 'BOT COMMANDS', install: 'INSTALL APP',
      secureLine: 'IRON · STEEL · SECURE', heroEyebrow: 'MULTI-DEVICE · WHATSAPP', heroDescription: 'Link WhatsApp to the bot with a short-lived pairing code.',
      statBackend: 'LIVE BACKEND', statLinked: 'LINKED ACCOUNTS', statValidity: 'CODE VALIDITY', sectionKicker: 'SECURE CONNECTION', pairingTitle: 'Connect WhatsApp', checking: 'Checking…',
      stepServer: 'SERVER', stepNumber: 'NUMBER', stepCode: 'CODE', selectedEndpoint: 'SELECTED SERVER', mainServer: 'MAIN PAIRING SERVER', singleBackend: 'One live WhatsApp backend process.', backendNode: 'BACKEND NODE', noPool: 'One real backend · no simulated server pool.', stepNumberCaps: 'STEP 02 · YOUR ACCOUNT', numberTitle: 'Enter your WhatsApp number', phoneLabel: 'PHONE NUMBER', numberHint: 'Add the country code. Local Pakistan (03…) and Bangladesh (01…) mobile numbers are recognized.', requestCode: 'GENERATE PAIRING CODE', waiting: 'WAITING FOR WHATSAPP…', privacyNote: 'Your number is sent only to this bot server to request a WhatsApp pairing code.',
      stepCodeCaps: 'STEP 03 · LINK DEVICE', yourCode: 'Your pairing code', copy: 'Copy', copied: 'Copied', waStep1: 'Open WhatsApp on the phone using the same number entered above.', waStep2: 'Open Settings → Linked devices → Link a device. WhatsApp may also show an “Enter code” prompt.', waStep3: 'Choose “Link with phone number instead” and enter the 8-character code shown here.', codeWarning: 'Keep this code private. Anyone with it may link a device to your WhatsApp account.',
      qrKicker: 'EXTRA TOOL', qrTitleText: 'QR TEXT UTILITY', qrOpen: 'OPEN TOOL', qrDescription: 'Create a scannable QR for any link or text, or place the current pairing code inside one.', notLogin: 'Not a WhatsApp login QR.', qrWarning: 'WhatsApp account linking still uses the pairing code above.', qrInputLabel: 'TEXT OR LINK TO ENCODE', makeQr: 'MAKE QR', useCurrentCode: 'Use current pairing code', qrReady: 'QR ready to scan', downloadQr: 'Download QR image', qrWorking: 'Generating QR…', qrError: 'Could not generate this QR. Try shorter text.', qrNeedCode: 'There is no active pairing code to use.', qrGenerated: 'QR code generated.',
      localStatus: 'LOCAL STATUS', telemetryTitle: 'Backend telemetry', backendState: 'Backend state', linkedAccount: 'Linked account', linkedAccounts: 'Linked accounts', pendingRequests: 'Pending pair requests', processUptime: 'Process uptime', telemetryNote: 'Counts are read from this bot process only. No visitor counts or remote server pool are reported.', online: 'Online', offline: 'Offline', unavailable: 'Unavailable',
      guideKicker: 'PAIRING GUIDE', guideTitleText: 'Link in three steps', guideOneTitle: 'Enter your number', guideOne: 'Use the WhatsApp number you own. Add the country code, or enter a recognized local mobile format.', guideTwoTitle: 'Request the code', guideTwo: 'Keep this page open; the temporary code appears here when ready. It is not sent by SMS or WhatsApp message.', guideThreeTitle: 'Link your device', guideThree: 'In WhatsApp, open Linked devices and choose “Link with phone number instead”. Enter the code before it expires.',
      afterPairing: 'AFTER PAIRING', commandsTitleText: 'Explore the bot menu', commandsDescription: 'Send .menu in WhatsApp to see the commands available to your connected account. The menu groups tools into categories such as:',
      helpKicker: 'HELP', faqTitleText: 'Pairing questions', faqCodeQuestion: 'My code did not arrive or has been rejected', faqCodeAnswer: 'The code appears on this page, not as an SMS or chat message. Use WhatsApp on the same account number entered above. If the “Enter code” prompt does not appear, open Linked devices → Link a device → Link with phone number instead. If the number matches and the code is rejected, check Render logs and WhatsApp account security prompts.', faqNumberQuestion: 'Which number format should I use?', faqNumberAnswer: 'Enter 10–15 digits with the country code. Local Pakistan numbers beginning 03 and Bangladesh mobile numbers beginning 01 are converted automatically.', faqPrivacyQuestion: 'Is the QR utility used to log in?', faqPrivacyAnswer: 'No. It encodes ordinary text or a link only. Account linking uses the temporary pairing code generated by WhatsApp.', footerText: 'Pairing codes are private and expire after two minutes. This page does not display or store your WhatsApp session credentials.', singleBackendFoot: 'ONE BACKEND',
      aboutKicker: 'ABOUT THIS PORTAL', aboutText: 'This website requests a WhatsApp pairing code from the bot’s own backend. It does not collect visitor analytics or provide bot customization.', aboutNote: 'Only pair a number you own or are authorized to link.',
      invalidPhone: 'Enter 10–15 digits, including your country code.', starting: 'Starting a secure pairing request…', waitingCode: 'Waiting for WhatsApp to generate your code…', codeReady: 'Code ready. Enter it in WhatsApp to link this device.', connected: 'WhatsApp is connected successfully. You can close this page.', expired: 'The pairing code expired. Request a new one.', pollError: 'Could not check pairing status.', startError: 'Could not start pairing.', copyManual: 'Select and copy the code manually.', expires: 'Expires in', backendError: 'Could not load backend status.', aboutTitle: 'About this portal', themeLight: 'Switch to light theme', themeDark: 'Switch to dark theme',
      installHelp: 'To install, use your browser menu and choose “Install app” or “Add to Home Screen”.'
    },
    ur: {
      brandSubtitle: 'WHATSAPP PAIRING SYSTEM', navPair: 'PAIRING HOME', navGuide: 'PAIRING GUIDE', navCommands: 'BOT COMMANDS', install: 'APP INSTALL',
      secureLine: 'MEHFOOZ · MUSTAHKAM · SECURE', heroEyebrow: 'MULTI-DEVICE · WHATSAPP', heroDescription: 'Temporary pairing code se apna WhatsApp account bot ke saath link karein.',
      statBackend: 'Live backend', statLinked: 'Linked accounts', statValidity: 'Code ki muddat', sectionKicker: 'MEHFOOZ CONNECTION', pairingTitle: 'Apna WhatsApp connect karein', checking: 'Backend check ho raha hai…',
      stepServer: 'Server', stepNumber: 'Number', stepCode: 'Code', selectedEndpoint: 'SELECTED ENDPOINT', mainServer: 'Main pairing server', singleBackend: 'Yeh bot aik Express + WhatsApp connection process use karta hai.', backendNode: 'Backend node', noPool: 'Koi fake server pool ya capacity numbers nahi dikhaye jate.', stepNumberCaps: 'STEP 02 · AAP KA ACCOUNT', numberTitle: 'Apna WhatsApp number likhein', phoneLabel: 'Phone number', numberHint: 'Country code shamil karein. Pakistan (03…) aur Bangladesh (01…) ke local mobile numbers pehchan liye jate hain.', requestCode: 'Pairing code banayein', waiting: 'WhatsApp ka intezar…', privacyNote: 'Number sirf pairing code ke liye is bot server ko bheja jata hai.',
      stepCodeCaps: 'STEP 03 · DEVICE LINK', yourCode: 'Aap ka pairing code', copy: 'Copy', copied: 'Copy ho gaya', waStep1: 'Us phone par WhatsApp kholein jismein upar wala hi number login hai.', waStep2: 'Settings → Linked devices → Link a device par jayein. WhatsApp “Enter code” prompt bhi dikha sakta hai.', waStep3: '“Link with phone number instead” chunein aur yahan dikhaya gaya 8-character code dalein.', codeWarning: 'Code private rakhein. Is code se koi aap ke WhatsApp par device link kar sakta hai.',
      qrKicker: 'IZAFI TOOL', qrTitleText: 'QR TEXT UTILITY', qrOpen: 'TOOL KHOLEN', qrDescription: 'Kisi link ya text ka scannable QR banayein, ya current pairing code ko QR mein rakhein.', notLogin: 'Yeh WhatsApp login QR nahi hai.', qrWarning: 'WhatsApp account link karne ke liye upar wala pairing code hi use hota hai.', qrInputLabel: 'QR mein dikhane ke liye text ya link', makeQr: 'QR BANAYEIN', useCurrentCode: 'Current pairing code use karein', qrReady: 'QR scan ke liye tayyar hai', downloadQr: 'QR image download karein', qrWorking: 'QR ban raha hai…', qrError: 'QR nahi ban saka. Chhota text azmayein.', qrNeedCode: 'Koi active pairing code mojood nahi.', qrGenerated: 'QR code ban gaya.',
      localStatus: 'LOCAL STATUS', telemetryTitle: 'Backend telemetry', backendState: 'Backend state', linkedAccount: 'Linked account', linkedAccounts: 'Linked accounts', pendingRequests: 'Pending pair requests', processUptime: 'Process uptime', telemetryNote: 'Counts sirf is bot process se hain. Visitor counts ya doosre servers report nahi hote.', online: 'Online', offline: 'Offline', unavailable: 'Dastyab nahi',
      guideKicker: 'PAIRING GUIDE', guideTitleText: 'Teen steps mein link karein', guideOneTitle: 'Number likhein', guideOne: 'Apna WhatsApp number dein. Country code shamil karein, ya pehchana gaya local mobile format likhein.', guideTwoTitle: 'Code mangwayein', guideTwo: 'Page khula rakhein; code tayyar hone par yahin dikhai dega. Yeh SMS ya WhatsApp message se nahi bheja jata.', guideThreeTitle: 'Device link karein', guideThree: 'WhatsApp mein Linked devices khol kar “Link with phone number instead” chunein. Expire hone se pehle code dalein.',
      afterPairing: 'PAIRING KE BAAD', commandsTitleText: 'Bot menu dekhein', commandsDescription: 'WhatsApp mein .menu bhej kar apne connected account ke available commands dekhein. Menu mein in jaisi categories hain:',
      helpKicker: 'MADAD', faqTitleText: 'Pairing ke sawal', faqCodeQuestion: 'Code nahi aya ya reject ho gaya', faqCodeAnswer: 'Code website par dikhai deta hai; SMS ya chat message mein nahi. Usi WhatsApp account par code use karein jiska number upar diya. “Enter code” prompt na aaye to Linked devices → Link a device → Link with phone number instead khol kar code dalein. Number match ho aur phir bhi reject ho to Render logs aur WhatsApp ki security prompts check karein.', faqNumberQuestion: 'Number kis format mein likhun?', faqNumberAnswer: 'Country code ke saath 10–15 digits likhein. Pakistan ke 03 aur Bangladesh ke 01 se shuru hone wale local mobile numbers khud convert ho jate hain.', faqPrivacyQuestion: 'Kya QR utility login ke liye hai?', faqPrivacyAnswer: 'Nahi. Yeh sirf aam text ya link ka QR banati hai. Account link karne ke liye WhatsApp ka temporary pairing code use karein.', footerText: 'Pairing code private rakhein; yeh do minute mein expire hota hai. Is page par WhatsApp session credentials dikhaye ya save nahi kiye jate.', singleBackendFoot: 'AIK BACKEND',
      aboutKicker: 'IS PORTAL KE BAARE MEIN', aboutText: 'Yeh website bot ke apne backend se WhatsApp pairing code mangti hai. Yeh visitor analytics jama ya bot customization provide nahi karti.', aboutNote: 'Sirf apna ya authorized number pair karein.',
      invalidPhone: 'Country code ke saath 10–15 digits likhein.', starting: 'Secure pairing request shuru ho rahi hai…', waitingCode: 'WhatsApp se code ka intezar…', codeReady: 'Code tayyar hai. Device link karne ke liye WhatsApp mein dalein.', connected: 'WhatsApp connect ho gaya. Ab aap yeh page band kar sakte hain.', expired: 'Pairing code expire ho gaya. Naya code mangwayein.', pollError: 'Pairing status check nahi ho saka.', startError: 'Pairing shuru nahi ho saki.', copyManual: 'Code select karke manually copy karein.', expires: 'Expire hoga', backendError: 'Backend status load nahi ho saka.', aboutTitle: 'Is portal ke baare mein', themeLight: 'Light theme par jayein', themeDark: 'Dark theme par jayein',
      installHelp: 'Install karne ke liye browser menu kholein aur “Install app” ya “Add to Home Screen” chunein.'
    }
  };

  const t = (key) => translations[language][key] || translations.en[key] || key;
  const setText = (id, value) => { const el = $(id); if (el) el.textContent = value; };
  const setStatus = (message, type = '') => { status.textContent = message; status.className = `status ${type}`.trim(); };
  const setQrStatus = (message, type = '') => { qrStatus.textContent = message; qrStatus.className = `qr-status ${type}`.trim(); };
  function setStep(activeIndex = 0) {
    document.querySelectorAll('.stepper .step').forEach((step, index) => {
      step.classList.toggle('active', index === activeIndex);
      step.classList.toggle('done', index < activeIndex);
    });
  }

  function applyLanguage() {
    document.documentElement.lang = language === 'ur' ? 'ur-Latn' : 'en';
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.dataset.i18n;
      if (translations[language][key]) element.textContent = translations[language][key];
    });
    languageButton.textContent = language === 'ur' ? 'UR' : 'EN';
    languageMenu.querySelectorAll('[data-language]').forEach((button) => {
      button.setAttribute('aria-checked', String(button.dataset.language === language));
    });
    themeButton.setAttribute('aria-label', document.documentElement.dataset.theme === 'dark' ? t('themeLight') : t('themeDark'));
    if (submitButton.firstElementChild) submitButton.firstElementChild.textContent = submitButton.disabled ? t('waiting') : t('requestCode');
    if (copyButton.textContent === translations.en.copied || copyButton.textContent === translations.ur.copied) copyButton.textContent = t('copy');
    if (secondsLeft > 0) updateCountdown(secondsLeft);
  }

  function setBusy(busy) {
    submitButton.disabled = busy;
    phoneField.disabled = busy;
    if (submitButton.firstElementChild) submitButton.firstElementChild.textContent = busy ? t('waiting') : t('requestCode');
  }

  function stopPolling() {
    if (pollTimer) window.clearTimeout(pollTimer);
    pollTimer = null;
    activeRequestId = null;
  }

  function updateCountdown(remaining) {
    secondsLeft = Math.max(0, Number(remaining) || 0);
    const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const seconds = String(secondsLeft % 60).padStart(2, '0');
    countdown.textContent = `${t('expires')} ${minutes}:${seconds}`;
    usePairCode.disabled = secondsLeft <= 0 || !pairCode.textContent || pairCode.textContent === '----';
  }

  function showFailure(message, clearCode = true) {
    stopPolling();
    codePanel.hidden = true;
    setBusy(false);
    if (clearCode) {
      pairCode.textContent = '';
      secondsLeft = 0;
      usePairCode.disabled = true;
      setStep(0);
    }
    setStatus(message, 'error');
    refreshOverview();
  }

  function normalizePhone(value) {
    let digits = String(value || '').replace(/\D/g, '');
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith('03')) digits = `92${digits.slice(1)}`;
    else if (digits.length === 11 && digits.startsWith('01')) digits = `880${digits.slice(1)}`;
    return digits;
  }

  function formatUptime(totalSeconds) {
    const total = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    return days ? `${days}d ${hours}h` : hours ? `${hours}h ${minutes}m` : `${minutes}m`;
  }

  async function refreshOverview() {
    try {
      const response = await fetch('/api/pair/overview', {
        method: 'GET', headers: { 'X-Requested-With': 'XMLHttpRequest' }, cache: 'no-store', credentials: 'same-origin'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || t('backendError'));
      const linked = Math.max(0, Number(data.activeConnections) || 0);
      const pending = Math.max(0, Number(data.pendingPairs) || 0);
      const linkedLabel = t(linked === 1 ? 'linkedAccount' : 'linkedAccounts').toLowerCase();
      setText('backendBadge', t('online'));
      setText('serverStatusText', t('online'));
      setText('serverLoad', `${linked} ${linkedLabel}`);
      setText('heroLinked', String(linked));
      setText('telemetryOnline', t('online'));
      setText('activeConnections', String(linked));
      setText('pendingPairs', String(pending));
      setText('uptimeValue', formatUptime(data.uptimeSeconds));
      setText('lastUpdated', new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      $('backendBadge').className = '';
    } catch {
      setText('backendBadge', t('offline'));
      setText('serverStatusText', t('offline'));
      setText('serverLoad', '—');
      setText('telemetryOnline', t('offline'));
      setText('activeConnections', '—');
      setText('pendingPairs', '—');
      setText('uptimeValue', '—');
      setText('lastUpdated', t('unavailable'));
    }
  }

  async function pollStatus() {
    if (!activeRequestId) return;
    try {
      const response = await fetch('/api/pair/status', {
        method: 'GET',
        headers: { 'X-Requested-With': 'XMLHttpRequest', 'X-Pair-Request-ID': activeRequestId },
        cache: 'no-store', credentials: 'same-origin'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || t('pollError'));
      if (data.status === 'code') {
        pairCode.textContent = String(data.code || '');
        codePanel.hidden = false;
        setStep(2);
        updateCountdown(data.expiresIn);
        setStatus(t('codeReady'), 'success');
        if (secondsLeft > 0) pollTimer = window.setTimeout(pollStatus, 2500);
        else showFailure(t('expired'));
        return;
      }
      if (data.status === 'connected') {
        stopPolling();
        codePanel.hidden = true;
        pairCode.textContent = '';
        setStep(2);
        setBusy(false);
        setStatus(data.message || t('connected'), 'success');
        refreshOverview();
        return;
      }
      if (data.status === 'expired') { showFailure(data.message || t('expired')); return; }
      if (data.status === 'failed') { showFailure(data.error || t('startError')); return; }
      setStatus(data.message || t('waitingCode'));
      pollTimer = window.setTimeout(pollStatus, 2000);
    } catch (error) {
      showFailure(error.message || t('pollError'));
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    stopPolling();
    codePanel.hidden = true;
    pairCode.textContent = '';
    const phone = normalizePhone(phoneField.value);
    if (phone.length < 10 || phone.length > 15) {
      setStatus(t('invalidPhone'), 'error');
      phoneField.focus();
      return;
    }
    setBusy(true);
    setStep(1);
    setStatus(t('starting'));
    try {
      const response = await fetch('/api/pair/start', {
        method: 'POST', headers, body: JSON.stringify({ phone }), cache: 'no-store', credentials: 'same-origin'
      });
      const data = await response.json().catch(() => ({}));
      if (data.status === 'connected') {
        setBusy(false);
        setStep(2);
        setStatus(data.message || t('connected'), 'success');
        refreshOverview();
        return;
      }
      if (!response.ok) throw new Error(data.error || t('startError'));
      activeRequestId = data.requestId;
      if (!activeRequestId) throw new Error(t('startError'));
      setStatus(t('waitingCode'));
      pollTimer = window.setTimeout(pollStatus, 1100);
    } catch (error) {
      showFailure(error.message || t('startError'));
    }
  });

  copyButton.addEventListener('click', async () => {
    if (!pairCode.textContent || pairCode.textContent === '----') return;
    try {
      await navigator.clipboard.writeText(pairCode.textContent);
      copyButton.textContent = t('copied');
      window.setTimeout(() => { copyButton.textContent = t('copy'); }, 1600);
    } catch {
      setStatus(t('copyManual'), 'error');
    }
  });

  window.setInterval(() => {
    if (!codePanel.hidden && secondsLeft > 0) {
      updateCountdown(secondsLeft - 1);
      if (secondsLeft <= 0) showFailure(t('expired'));
    }
  }, 1000);

  qrForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const text = qrText.value.trim();
    if (!text || text.length > 500) { setQrStatus(t('qrError'), 'error'); return; }
    setQrStatus(t('qrWorking'));
    qrResult.hidden = true;
    try {
      const response = await fetch('/api/pair/qr', {
        method: 'POST', headers, body: JSON.stringify({ text }), cache: 'no-store', credentials: 'same-origin'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.dataUrl !== 'string' || !data.dataUrl.startsWith('data:image/png;base64,')) {
        throw new Error(data.error || t('qrError'));
      }
      qrImage.src = data.dataUrl;
      qrDownload.href = data.dataUrl;
      qrCaption.textContent = text;
      qrResult.hidden = false;
      setQrStatus(t('qrGenerated'), 'success');
    } catch (error) {
      setQrStatus(error.message || t('qrError'), 'error');
    }
  });

  usePairCode.addEventListener('click', () => {
    if (secondsLeft <= 0 || !pairCode.textContent || pairCode.textContent === '----') {
      setQrStatus(t('qrNeedCode'), 'error');
      return;
    }
    qrText.value = pairCode.textContent;
    qrText.focus();
    setQrStatus('');
  });

  const serverCard = $('serverCard');
  const serverToggle = $('serverToggle');
  serverToggle.addEventListener('click', () => {
    const collapsed = serverCard.classList.toggle('collapsed');
    serverToggle.setAttribute('aria-expanded', String(!collapsed));
  });
  const qrToggle = $('qrToggle');
  const qrContent = $('qrContent');
  qrToggle.addEventListener('click', () => {
    const opening = qrContent.hidden;
    qrContent.hidden = !opening;
    qrToggle.setAttribute('aria-expanded', String(opening));
    qrToggle.closest('.qr-section').classList.toggle('collapsed', !opening);
  });

  languageButton.addEventListener('click', () => {
    const opening = languageMenu.hidden;
    languageMenu.hidden = !opening;
    languageButton.setAttribute('aria-expanded', String(opening));
  });
  languageMenu.addEventListener('click', (event) => {
    const choice = event.target.closest('[data-language]');
    if (!choice) return;
    language = choice.dataset.language === 'ur' ? 'ur' : 'en';
    localStorage.setItem('pairing-language', language);
    languageMenu.hidden = true;
    languageButton.setAttribute('aria-expanded', 'false');
    applyLanguage();
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.language-control')) {
      languageMenu.hidden = true;
      languageButton.setAttribute('aria-expanded', 'false');
    }
  });

  const savedTheme = localStorage.getItem('pairing-theme');
  const initialTheme = savedTheme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = initialTheme;
  themeButton.textContent = initialTheme === 'dark' ? '☼' : '☾';
  themeButton.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('pairing-theme', next);
    themeButton.textContent = next === 'dark' ? '☼' : '☾';
    themeButton.setAttribute('aria-label', next === 'dark' ? t('themeLight') : t('themeDark'));
  });

  const aboutDialog = $('aboutDialog');
  $('aboutButton').addEventListener('click', () => {
    if (typeof aboutDialog.showModal === 'function') aboutDialog.showModal();
    else aboutDialog.setAttribute('open', '');
  });
  $('navAbout').addEventListener('click', (event) => {
    event.preventDefault();
    if (typeof aboutDialog.showModal === 'function') aboutDialog.showModal();
    else aboutDialog.setAttribute('open', '');
  });

  async function installApp() {
    if (installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice.catch(() => null);
      installPrompt = null;
    } else {
      window.alert(t('installHelp'));
    }
  }
  installButtons.forEach((button) => button.addEventListener('click', installApp));
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
    installButtons.forEach((button) => { button.hidden = false; });
  });
  window.addEventListener('appinstalled', () => { installPrompt = null; installButtons.forEach((button) => { button.hidden = true; }); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  }

  setStep(0);
  applyLanguage();
  refreshOverview();
  window.setInterval(refreshOverview, 15000);
})();
