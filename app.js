'use strict';
/* Arpit Marketings app - one app for shops, salesmen and the owner.
   Every screen reads from Supabase; the database decides what each login may see. */
const CFG = {
  url: 'https://qbljivajpfvpgvdcatpp.supabase.co',
  key: 'sb_publishable_D0dAO_jD8MdiKTc2BA5P3w_vum3hYYv',
  domain: 'app.arpitmarketings.in',
  office: '919329910818', officeShow: '93299 10818',
  orderWa: '919183496234', orderWaShow: '91834 96234',      // WhatsApp only, for orders (owner, 4 Dec 2026)
  upi: '9826180282m@pnb', upiName: 'ARPIT MARKETINGS',
  firmLine: 'Rajnandgaon (C.G.)  ·  Ph. 93299 10818',
  site: 'https://saiyamjain98261-byte.github.io/arpit-app/',   // download page + web version (no data there)
  version: '1.0.24', web: '4 Dec 16:32'
};

/* ---------------- small helpers */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = n => '₹' + Math.round(+n || 0).toLocaleString('en-IN');
const num = n => Math.round(+n || 0).toLocaleString('en-IN');
const dmy = iso => { if (!iso) return ''; const d = new Date(String(iso).length <= 10 ? iso + 'T00:00:00' : iso); return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }); };
const dmyY = iso => { if (!iso) return ''; const d = new Date(String(iso).length <= 10 ? iso + 'T00:00:00' : iso); return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' }); };
function ago(ts) {
  const s = (Date.now() - new Date(ts).getTime()) / 1000;
  if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago';
  if (s < 86400) return Math.floor(s / 3600) + ' h ago';
  return dmy(ts) + ' ' + new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}
const pct = (a, b) => b > 0 ? Math.round((a - b) / b * 100) : null;
const normCode = c => String(c || '').replace(/\s+/g, '').toUpperCase();
const emailFor = c => { const x = normCode(c).toLowerCase(); return (/^\d+$/.test(x) ? 'p' + x : x) + '@' + CFG.domain; };
const pwFor = (c, pin) => 'AM-' + normCode(c) + '-' + String(pin).trim();
const step = q => q >= 100 ? 10 : q >= 20 ? 5 : 1;
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
             set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
             del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
/* ---------------- language: English / Hindi */
const LANG = { v: ls.get('am-lang', 'en') };
const HI = {
  'Order': 'ऑर्डर', 'Dues': 'बकाया', 'Bills': 'बिल', 'My orders': 'मेरे ऑर्डर', 'Today': 'आज', 'Parties': 'पार्टियाँ', 'Orders': 'ऑर्डर', 'Payments': 'पेमेंट', 'Home': 'होम', 'Stock': 'स्टॉक',
  'Data up to': 'डेटा', 'Party code or name': 'पार्टी कोड या नाम', 'PIN': 'पिन', 'Log in': 'लॉग इन', 'Checking…': 'जाँच हो रही है…', 'No PIN yet? Call': 'पिन नहीं है? कॉल करें',
  'Call the office': 'ऑफिस को कॉल करें', 'WhatsApp the office': 'ऑफिस को WhatsApp करें', 'Refresh data': 'डेटा रिफ्रेश करें', 'Log out': 'लॉग आउट', 'Login code': 'लॉगिन कोड', 'Language': 'भाषा',
  'Search any medicine to add…': 'दवा खोजें और जोड़ें…', 'Usual items': 'आपकी रोज़ की दवाएँ', 'due now': 'अभी मँगाने लायक', 'No usual items yet. Search above to add medicines.': 'अभी कोई नियमित दवा नहीं। ऊपर खोजकर दवा जोड़ें।',
  'last': 'पिछली बार', 'not ordered lately': 'काफ़ी दिनों से नहीं मँगाई', 'Out of stock': 'स्टॉक में नहीं', 'Low stock': 'कम स्टॉक', 'No stock': 'स्टॉक नहीं', 'ADD': 'जोड़ें',
  'items': 'आइटम', 'item': 'आइटम', 'pcs': 'पीस', 'Review ›': 'देखें ›', 'Your order': 'आपका ऑर्डर', 'Order for': 'ऑर्डर –', 'The order is empty.': 'ऑर्डर खाली है।', 'Back': 'वापस',
  'Note for the office (optional)': 'ऑफिस के लिए नोट (ज़रूरी नहीं)', 'Place order': 'ऑर्डर भेजें', 'Goes straight to Arpit Marketings. A WhatsApp copy opens after placing.': 'ऑर्डर सीधे अर्पित मार्केटिंग्स को जाएगा। उसके बाद WhatsApp कॉपी खुलेगी।',
  'Placing order…': 'ऑर्डर भेजा जा रहा है…', 'placed': 'भेज दिया गया', 'The office can see it now.': 'ऑफिस अब इसे देख सकता है।', 'Send WhatsApp copy': 'WhatsApp कॉपी भेजें', 'Done': 'ठीक है',
  'Your outstanding': 'आपका बकाया', 'Tap to see bills and pay by UPI': 'बिल देखने और UPI से भुगतान के लिए दबाएँ', 'is over 90 days old': '90 दिन से पुराना है',
  'is past your credit days. Please clear it so your orders are not held.': 'आपकी क्रेडिट अवधि से ज़्यादा पुराना है। कृपया जमा करें ताकि आपके ऑर्डर न रुकें।',
  'Total outstanding': 'कुल बकाया', 'Last payment': 'पिछला भुगतान', 'on': 'को', 'Pay by UPI': 'UPI से भुगतान करें', 'Copy UPI ID': 'UPI ID कॉपी करें', 'Open UPI app': 'UPI ऐप खोलें',
  'I have paid – send reference': 'मैंने भुगतान कर दिया – रेफरेंस भेजें', 'Account statement (ledger)': 'खाता विवरण (लेजर)', 'Pending bills · tap to see items': 'बाकी बिल · आइटम देखने के लिए दबाएँ',
  'No pending bills 🎉': 'कोई बिल बाकी नहीं 🎉', 'days': 'दिन', 'bill': 'बिल', 'Show all': 'सभी दिखाएँ', 'Your bills · tap a bill to see items and share PDF': 'आपके बिल · आइटम देखने और PDF भेजने के लिए दबाएँ',
  'Share PDF': 'PDF भेजें', 'Order again': 'फिर से ऑर्डर करें', 'Gross': 'कुल', 'Discount': 'छूट', 'Items total': 'आइटम का जोड़', 'Bill amount': 'बिल राशि',
  'Copy from FA.WIN records. The printed bill is the GST invoice.': 'यह FA.WIN रिकॉर्ड की कॉपी है। छपा हुआ बिल ही GST इनवॉइस है।',
  'Dispatched with': 'भेजा गया', 'Billed at': 'बिल बना', 'Call': 'कॉल करें', 'Your orders': 'आपके ऑर्डर', 'by you': 'आपके द्वारा', 'No orders yet.': 'अभी कोई ऑर्डर नहीं।',
  'Received': 'मिल गया', 'Seen by office': 'ऑफिस ने देखा', 'Being packed': 'पैक हो रहा है', 'Billed': 'बिल बन गया', 'Cancelled': 'रद्द', 'Billed as': 'बिल बना:', 'see bill and dispatch': 'बिल और डिलीवरी देखें',
  'Cancel order': 'ऑर्डर रद्द करें', 'Tell the office about your payment': 'ऑफिस को अपने भुगतान की जानकारी दें', 'Record payment': 'पेमेंट दर्ज करें', 'Amount (₹)': 'राशि (₹)', 'Paid by': 'भुगतान का तरीका',
  'Save': 'सेव करें', 'The office checks it and enters it in FA.WIN.': 'ऑफिस जाँच कर FA.WIN में दर्ज करेगा।', 'Note (optional)': 'नोट (ज़रूरी नहीं)', 'Saved – the office will see it': 'सेव हो गया – ऑफिस देख लेगा',
  'Same salt in stock': 'इसी सॉल्ट की दवा स्टॉक में', 'Added': 'जोड़ा गया',
  'New version': 'नया वर्ज़न', 'is ready': 'तैयार है', 'Update': 'अपडेट करें', 'Get the app – Android, iPhone, computer': 'ऐप लें – एंड्रॉइड, आईफ़ोन, कंप्यूटर',
  'Same formula in stock': 'इसी फ़ॉर्मूले की दवा स्टॉक में', 'Same category in stock': 'इसी श्रेणी की दवा स्टॉक में',
  'Sales today': 'आज की बिक्री', 'This month': 'इस महीने', 'Collected this month': 'इस महीने वसूली', 'Dues of my parties': 'मेरी पार्टियों का बकाया', 'New order': 'नया ऑर्डर', 'Payment': 'पेमेंट',
  'Due list by track (running total)': 'ट्रैक की बकाया सूची (रनिंग टोटल)', 'Due list by track': 'ट्रैक की बकाया सूची', 'Call today – items due': 'आज कॉल करें – मँगाने लायक दवाएँ', 'items due': 'दवाएँ बाकी',
  'Collect – over 90 days': 'वसूली करें – 90 दिन से ज़्यादा', 'No bill for 30+ days': '30+ दिन से कोई बिल नहीं', 'Nothing due today.': 'आज कुछ बाकी नहीं।',
  "Today's track": 'आज का ट्रैक', 'Change': 'बदलें', 'Choose': 'चुनें', 'parties visited today': 'पार्टियों पर आज गए', 'Choose the track you are covering today to get its party list.': 'आज जिस ट्रैक पर जा रहे हैं उसे चुनें, उसकी पार्टियों की सूची मिलेगी।',
  'parties': 'पार्टियाँ', 'due': 'बकाया', 'Payment promises due': 'भुगतान के वादे – आज/पहले के', 'Log visit': 'विज़िट दर्ज करें', 'Statement': 'खाता विवरण', 'Recent visits': 'हाल की विज़िट',
  'Order taken': 'ऑर्डर लिया', 'Payment collected': 'पेमेंट लिया', 'Will pay later': 'बाद में देंगे', 'No order': 'ऑर्डर नहीं', 'Shop closed': 'दुकान बंद', 'Other': 'अन्य',
  'Promised payment date': 'भुगतान की तारीख़ (वादा)', 'Promised amount (₹)': 'वादा की गई राशि (₹)', 'Save visit': 'विज़िट सेव करें', 'Choose the promised date': 'वादे की तारीख़ चुनें', 'Visit saved': 'विज़िट सेव हो गई',
  'Promised': 'वादा', 'Visits today': 'आज की विज़िट', 'No visits logged yet today.': 'आज अभी कोई विज़िट दर्ज नहीं।', 'Take order': 'ऑर्डर लें',
  'Credit hold': 'क्रेडिट रोक', 'is past credit days': 'क्रेडिट अवधि से ज़्यादा पुराना', 'are above the credit limit': 'क्रेडिट लिमिट से ज़्यादा है',
  'Cash in hand – to be handed over': 'हाथ में नकद – ऑफिस में जमा करना है', 'My cash in hand (not yet given to office)': 'मेरे पास नकद (अभी ऑफिस में जमा नहीं)', 'Me': 'मैं', 'Cash': 'नकद', 'Cheques': 'चेक', 'Mark received': 'मिल गया',
  'Account statement': 'खाता विवरण', 'This year': 'इस साल', 'Last 3 months': 'पिछले 3 महीने', 'Opening': 'शुरुआती', 'Closing': 'अंतिम', 'Date': 'तारीख़', 'Particulars': 'विवरण', 'Debit': 'नामे', 'Credit': 'जमा', 'Balance': 'बाकी',
  'Opening balance': 'शुरुआती बाकी', 'Closing balance': 'अंतिम बाकी', 'From FA.WIN records, up to': 'FA.WIN रिकॉर्ड से,', 'The statement is not ready yet. It updates every hour.': 'खाता विवरण अभी तैयार नहीं है। यह हर घंटे अपडेट होता है।',
  'Sale': 'बिक्री', 'Receipt': 'रसीद', 'Bank': 'बैंक', 'Journal': 'जर्नल', 'Debit note': 'डेबिट नोट',
  'Search party, town or code…': 'पार्टी, शहर या कोड खोजें…', 'All': 'सभी', 'Has dues': 'बकाया वाले', '90+ days': '90+ दिन', 'No bill 30 d': '30 दिन से बिल नहीं',
  'any party': 'किसी भी पार्टी का', 'Order value': 'ऑर्डर राशि', 'at the usual selling rate': 'सामान्य बिक्री रेट पर', 'Due list': 'बकाया सूची',
  'Pending bills with running total, as on': 'बाकी बिल रनिंग टोटल के साथ,', 'Not yet set against any bill': 'अभी किसी बिल में नहीं जोड़ा गया',
  'Net due': 'कुल बकाया', 'part paid': 'आंशिक भुगतान', 'Bills due': 'बिलों का बकाया', 'Other entry': 'अन्य एंट्री', 'Your login has been stopped': 'आपका लॉगिन बंद कर दिया गया है', 'Arpit Marketings has stopped this login. Please call the office if you need it again': 'अर्पित मार्केटिंग्स ने यह लॉगिन बंद किया है। फिर से चाहिए तो ऑफिस को फ़ोन करें',
  'Logins – stop or allow': 'लॉगिन – बंद या चालू करें', 'Stop': 'बंद करें', 'Allow': 'चालू करें', 'Stopped': 'बंद',
 'Scheme circular': 'स्कीम का पर्चा', 'App reports': 'ऐप रिपोर्ट', 'Shops ordering themselves': 'खुद ऑर्डर करने वाली दुकानें', 'Salesmen': 'सेल्समैन',
  'Counter & office': 'काउंटर और ऑफिस', 'MRs': 'MR', 'From shops themselves': 'दुकानों से सीधे', 'Most ordered items': 'सबसे ज़्यादा ऑर्डर हुए आइटम', 'check-ins': 'चेक-इन', 'visits': 'विज़िट', 'Send a copy of the order': 'ऑर्डर की कॉपी भेजें', 'WhatsApp to the office': 'ऑफिस को WhatsApp',
  'WhatsApp to someone else': 'किसी और को WhatsApp', 'Pick any contact or group': 'कोई भी कॉन्टैक्ट या ग्रुप चुनें', 'Other apps': 'दूसरे ऐप', 'Send order': 'ऑर्डर भेजें',
  'Copied – paste it anywhere': 'कॉपी हो गया – कहीं भी पेस्ट करें', 'Shops': 'दुकानें', 'Top shops': 'टॉप दुकानें', 'Top items': 'टॉप आइटम', 'Latest orders': 'नए ऑर्डर',
  'Items booked': 'बुक किए आइटम', 'POB by shop': 'दुकान-वार POB', 'Billed orders': 'बिल हुए ऑर्डर', 'Today': 'आज', 'This month': 'इस महीने', 'Last month': 'पिछले महीने',
  'Last 3 months': 'पिछले 3 महीने', 'All': 'सब', 'other company': 'दूसरी कंपनी', 'Order this for a shop': 'किसी दुकान के लिए ऑर्डर करें', 'New order for this shop': 'इस दुकान का नया ऑर्डर',
  'Booked by you': 'आपने बुक किया', 'Same salt – other brands': 'वही सॉल्ट – दूसरे ब्रांड', 'Items you book here': 'यहाँ आप जो आइटम बुक करते हैं', 'Saved on your phone': 'फ़ोन में सेव हो गया', 'Folder': 'फ़ोल्डर', 'Open': 'खोलें', 'View here': 'यहीं देखें', 'Inside this app': 'इसी ऐप में',
  'File ready': 'फ़ाइल तैयार है', 'Open, save or share': 'खोलें, सेव करें या भेजें', 'Save to Files, Print, WhatsApp…': 'फ़ाइल्स में सेव, प्रिंट, व्हाट्सऐप…', 'Share or save': 'भेजें या सेव करें', 'In a new tab': 'नए टैब में', 'Download': 'डाउनलोड', 'To the Downloads folder': 'डाउनलोड फ़ोल्डर में', 'Saved in Downloads': 'डाउनलोड में सेव हुआ',
  'Not billed – no stock': 'बिल नहीं हुआ – स्टॉक नहीं', 'Not supplied': 'नहीं भेजी गई', 'Notifications': 'सूचनाएँ', 'No notifications yet.': 'अभी कोई सूचना नहीं।', 'Payment promise': 'भुगतान का वादा', 'Payment promises': 'भुगतान के वादे', 'Amount (₹)': 'राशि (₹)',
  'Will pay on': 'भुगतान की तारीख़', 'Today': 'आज', 'Tomorrow': 'कल', 'Saturday': 'शनिवार', 'Monday': 'सोमवार', 'In 7 days': '7 दिन में', 'In 15 days': '15 दिन में',
  'Save promise': 'वादा सेव करें', 'Promise saved': 'वादा सेव हो गया', 'Enter the amount': 'राशि लिखें', 'Choose the date': 'तारीख़ चुनें', 'Promise a payment date': 'भुगतान की तारीख़ का वादा करें',
  'Arpit Marketings and your salesman will see it.': 'अर्पित मार्केटिंग और आपके सेल्समैन इसे देखेंगे।', 'Overdue': 'तारीख़ निकल गई', 'Kept': 'पूरा हुआ', 'Not kept': 'पूरा नहीं हुआ', 'Part paid': 'कुछ भुगतान',
  'Pending': 'बाकी', 'Cancelled': 'रद्द', 'by': 'द्वारा', 'shop': 'दुकान', 'received': 'मिला', 'Cancel': 'रद्द करें', 'Cancel this payment promise?': 'यह भुगतान वादा रद्द करें?',
  'Items not supplied': 'जो दवाइयाँ नहीं मिलीं', 'In stock now': 'अब स्टॉक में', 'No stock yet': 'अभी स्टॉक नहीं', "Don't need": 'नहीं चाहिए', 'ordered': 'ऑर्डर', 'got': 'मिला', 'Removed': 'हटा दिया',
  'Order the items back in stock': 'स्टॉक में आई दवाइयाँ ऑर्डर करें', 'Added to your order – check and place it': 'आपके ऑर्डर में जोड़ा – देखकर ऑर्डर करें', 'Order ›': 'ऑर्डर करें ›',
  'items you ordered are back in stock': 'आपकी ऑर्डर की गई दवाइयाँ फिर स्टॉक में हैं', 'item you ordered is back in stock': 'आपकी ऑर्डर की गई दवा फिर स्टॉक में है',
  'items were not supplied (no stock). We will tell you when they come.': 'दवाइयाँ नहीं भेजी गईं (स्टॉक नहीं)। आने पर हम बताएँगे।', 'item was not supplied (no stock). We will tell you when it comes.': 'दवा नहीं भेजी गई (स्टॉक नहीं)। आने पर हम बताएँगे।',
  'You promised': 'आपने वादा किया', 'today': 'आज', 'tomorrow': 'कल', 'Payment due today': 'आज भुगतान करना है', 'Payment due tomorrow': 'कल भुगतान करना है', 'You promised to pay': 'आपने भुगतान का वादा किया',
  'Nothing pending – every ordered item was supplied.': 'कुछ बाकी नहीं – हर ऑर्डर की दवा मिल गई।', 'Ordered again': 'फिर ऑर्डर किया', 'Supplied': 'भेज दी', 'Not needed': 'नहीं चाहिए', 'Closed': 'बंद',
  'Items ordered in the app that could not be billed for want of stock. When stock comes, they show "In stock now" and the shop is told.': 'ऐप से ऑर्डर की गई दवाइयाँ जो स्टॉक न होने से बिल नहीं हुईं। स्टॉक आने पर "अब स्टॉक में" दिखेगा और आपको बताया जाएगा।',
  'Share': 'भेजें', 'Done': 'ठीक है', 'In the PDF viewer': 'PDF व्यूअर में', 'In Excel / Sheets / WPS': 'Excel / Sheets / WPS में',
  'No app on this phone can open this file': 'इस फ़ोन में यह फ़ाइल खोलने वाला ऐप नहीं है', 'Excel file – view only': 'Excel फ़ाइल – सिर्फ़ देखने के लिए',
  'Showing the first 1,500 rows – open the file for all': 'पहली 1,500 लाइनें – सब देखने के लिए फ़ाइल खोलें',
  'No app on this phone opens Excel files. Install Google Sheets or WPS Office, or view it here.': 'इस फ़ोन में Excel खोलने वाला ऐप नहीं है। Google Sheets या WPS Office डालें, या यहीं देखें।',
  'No app on this phone opens PDF files. Install Google Drive or a PDF reader, or share it.': 'इस फ़ोन में PDF खोलने वाला ऐप नहीं है। Google Drive या PDF रीडर डालें, या भेज दें।',
  'Schemes': 'स्कीम', 'Duty': 'ड्यूटी', 'Not started today': 'आज शुरू नहीं हुई', 'On duty since': 'ड्यूटी शुरू', 'Start duty': 'ड्यूटी शुरू करें', 'End duty': 'ड्यूटी खत्म करें',
  'Duty started – location saved': 'ड्यूटी शुरू – लोकेशन सेव हुई', 'Duty started (location was not available)': 'ड्यूटी शुरू (लोकेशन नहीं मिली)', 'End duty for today?': 'आज की ड्यूटी खत्म करें?',
  'Checked in': 'चेक-इन', 'min at this shop': 'मिनट इस दुकान पर', 'At this shop?': 'इस दुकान पर हैं?', 'Checked in at': 'चेक-इन:', 'it will be checked out': 'वहाँ से चेक-आउट हो जाएगा',
  'Check in to record arrival time and place': 'पहुँचने का समय और जगह दर्ज करने के लिए चेक-इन करें', 'Check in': 'चेक-इन', 'Check out': 'चेक-आउट',
  'Checked in – location saved': 'चेक-इन हुआ – लोकेशन सेव हुई', 'Checked in (location was not available)': 'चेक-इन हुआ (लोकेशन नहीं मिली)', 'Check out and save': 'चेक-आउट करके सेव करें',
  'days left': 'दिन बाकी', 'ended': 'खत्म', 'counted on quantity': 'मात्रा पर गिनती', 'purchase value without GST': 'GST के बिना खरीद राशि', 'Achieved till date': 'अब तक की खरीद',
  'Balance for next slab': 'अगले स्लैब के लिए बाकी', 'Top slab reached': 'सबसे ऊपर का स्लैब पूरा', 'Slab reached': 'स्लैब पूरा', 'Next': 'अगला', 'See every shop': 'हर दुकान देखें',
  'Bill-wise': 'बिल-वार', 'Item-wise': 'दवा-वार', 'Search a medicine you bought…': 'खरीदी हुई दवा खोजें…', 'Last bought': 'हाल में खरीदी', 'Most bought': 'सबसे ज़्यादा खरीदी',
  'medicines': 'दवाइयाँ', 'bills': 'बिल', 'since': 'से', 'free': 'फ्री', 'History': 'इतिहास', 'Purchase history': 'खरीद का इतिहास', 'Item-wise purchase history': 'दवा-वार खरीद इतिहास',
  'Bought this year': 'इस साल खरीदी', 'Last rate': 'पिछला रेट', 'Lowest – highest': 'सबसे कम – ज़्यादा', 'rate this year': 'इस साल का रेट', 'Last batch': 'पिछला बैच', 'Total': 'कुल',
  'Every purchase': 'हर खरीद', 'tap one to open the bill': 'बिल देखने के लिए दबाएँ', 'Not bought this year.': 'यह दवा इस साल नहीं खरीदी।', 'Rate': 'रेट', 'Disc': 'छूट',
  'No medicine with that name in your bills.': 'आपके बिलों में इस नाम की दवा नहीं है।', 'more – search to find them': 'और – खोजकर देखें', 'added to the order': 'ऑर्डर में जुड़ गई', 'No bills this year yet.': 'इस साल अभी कोई बिल नहीं।',
  'Please log in again.': 'कृपया फिर से लॉग इन करें।', 'No internet connection': 'इंटरनेट नहीं है', 'Could not load': 'खुल नहीं पाया',
  'No internet connection. Your login is safe – the app will try again.': 'इंटरनेट नहीं है। आपका लॉग इन सुरक्षित है – ऐप फिर से कोशिश करेगा।', 'Check the internet connection and try again.': 'इंटरनेट देखें और फिर कोशिश करें।',
  'Bounced orders': 'बाउंस ऑर्डर', 'Not billed in FA.WIN · last 45 days': 'FA.WIN में बिल नहीं हुए · पिछले 45 दिन', 'No stock now': 'अभी स्टॉक नहीं', 'Back in stock': 'फिर स्टॉक में', 'shop is told': 'दुकान को बताया',
  'No bill 2+ days': '2+ दिन से बिल नहीं', 'By order': 'ऑर्डर-वार', 'By item': 'दवा-वार', 'All 45 days': 'सभी 45 दिन', 'Download Excel': 'Excel डाउनलोड करें', 'Value not supplied': 'नहीं भेजी गई राशि',
  'stock now': 'अभी स्टॉक', 'billed': 'बिल हुआ', 'short': 'कम', 'shop': 'दुकान', 'shops': 'दुकानें', 'order': 'ऑर्डर', 'days': 'दिन', 'not supplied': 'नहीं भेजी', 'item not supplied': 'दवा नहीं भेजी', 'items not supplied': 'दवाइयाँ नहीं भेजीं',
  'orders with no bill': 'बिना बिल के ऑर्डर', 'Nothing here – every ordered item was billed.': 'यहाँ कुछ नहीं – हर ऑर्डर की दवा बिल हो गई।', 'Every order of the last days has its bill.': 'पिछले दिनों के हर ऑर्डर का बिल बन गया है।',
  'POB / order value': 'POB / ऑर्डर राशि', 'trade rate less discount': 'ट्रेड रेट – छूट',
  'POB = ordered qty × trade rate, less the shop’s usual discount. Billed = what FA.WIN actually billed for those items (bill rate less discount, without GST). For MRs only their own companies’ items count.': 'POB = ऑर्डर की मात्रा × ट्रेड रेट, दुकान की सामान्य छूट घटाकर। Billed = FA.WIN में उन दवाओं का असल बिल (बिल रेट – छूट, GST के बिना)। MR के लिए सिर्फ़ उनकी कंपनियों की दवाइयाँ गिनी जाती हैं।',
  'WhatsApp your order': 'WhatsApp पर ऑर्डर भेजें', 'WhatsApp only, for orders': 'सिर्फ़ WhatsApp, ऑर्डर के लिए',
  'Short expiry list': 'शॉर्ट एक्सपायरी लिस्ट', 'Expiring in the next 4 months': 'अगले 4 महीने में एक्सपायर', 'next 4 months': 'अगले 4 महीने', 'your companies': 'आपकी कंपनियाँ',
  'All companies': 'सभी कंपनियाँ', 'as on': 'तारीख़', 'Batches': 'बैच', 'Value': 'राशि', 'at trade rate': 'ट्रेड रेट पर', 'Expiring this month and the next 4 months': 'इस महीने और अगले 4 महीने में एक्सपायर',
  'Medicine, company or batch…': 'दवा, कंपनी या बैच…', 'batches': 'बैच', 'Nothing expiring in this period.': 'इस समय में कुछ एक्सपायर नहीं हो रहा।', 'more – in the PDF / Excel': 'और – PDF / Excel में',
  'The short-expiry list is not switched on yet. Please tell the office.': 'शॉर्ट एक्सपायरी लिस्ट अभी चालू नहीं है। ऑफिस को बताएँ।',
  'Cancel order': 'ऑर्डर रद्द करें', 'It is already billed in FA.WIN.': 'यह FA.WIN में बिल हो चुका है।', 'It is already entered in FA.WIN.': 'यह FA.WIN में डाला जा चुका है।',
  'Whoever placed it will be told.': 'जिसने ऑर्डर दिया, उसे बताया जाएगा।', 'Order cancelled': 'ऑर्डर रद्द हुआ', 'Net': 'नेट',
  'incl. GST': 'GST सहित',
  'All slabs': 'सभी स्लैब', 'No scheme is running right now.': 'अभी कोई स्कीम नहीं चल रही।', 'Running schemes': 'चल रही स्कीम', 'Closing stock': 'क्लोज़िंग स्टॉक', 'As on': 'तारीख़',
  'Growth Bonus 2026-27': 'ग्रोथ बोनस 2026-27', 'Last year': 'पिछला साल', 'This year so far': 'इस साल अब तक', 'vs same time last year': 'पिछले साल इसी समय से', 'You have reached the': 'आपने हासिल कर लिया', 'slab': 'स्लैब', 'bonus': 'बोनस', 'Reached': 'हासिल', 'Year target': 'साल का टारगेट', 'minimum': 'न्यूनतम', 'over last year': 'पिछले साल से ज़्यादा', 'month': 'महीना', 'At this pace you will buy about': 'इसी रफ़्तार से आपकी खरीदी लगभग', 'by 31 March': '31 मार्च तक', 'short of the first slab': 'पहले स्लैब से कम', 'is over 90 days old. Every bill must be paid within 90 days to get the bonus.': '90 दिन से पुराना है। बोनस के लिए हर बिल 90 दिन में चुकाना ज़रूरी है।', 'Figures without GST, up to': 'राशि GST के बिना, तारीख़ तक', 'ask your salesman for details': 'ज़्यादा जानकारी के लिए अपने सेल्समैन से पूछें', 'Scheme rules': 'स्कीम के नियम', 'Purchase is counted without GST, after scheme & discount, less returns.': 'खरीदी GST के बिना, स्कीम और छूट के बाद, रिटर्न घटाकर गिनी जाएगी।', 'Minimum purchase': 'न्यूनतम खरीदी', 'in 2026-27 (1 Apr 2026 – 31 Mar 2027), compared with 2025-26.': '2026-27 में (1 अप्रैल 2026 – 31 मार्च 2027), 2025-26 से तुलना।', 'Every bill paid within 90 days, and the full balance cleared by 31 Mar 2027.': 'हर बिल 90 दिन में चुकाएँ, और 31 मार्च 2027 तक पूरा बकाया साफ़ करें।', 'The bonus % is on the full year’s purchase, given as a credit note in the first week of July 2027. TDS applies above ₹30,000.': 'बोनस % पूरे साल की खरीदी पर, जुलाई 2027 के पहले हफ़्ते में क्रेडिट नोट से मिलेगा। ₹30,000 से ऊपर TDS लगेगा।', 'Not for stockists, sub-stockists or special-rate billing.': 'स्टॉकिस्ट, सब-स्टॉकिस्ट या स्पेशल रेट बिलिंग पर लागू नहीं।', 'Not in plan – stockist / also sells to us': 'प्लान में नहीं – स्टॉकिस्ट / हमें भी माल बेचते हैं', 'Not in plan – no purchase last year': 'प्लान में नहीं – पिछले साल खरीदी नहीं', 'my shops': 'मेरी दुकानें', 'In the plan': 'प्लान में', 'On pace': 'रफ़्तार पर', 'Bonus at this pace': 'इस रफ़्तार पर बोनस', 'Grow 10% → 0.5%, 15% → 0.75%, 20% → 1% · min': 'बढ़त 10% → 0.5%, 15% → 0.75%, 20% → 1% · न्यूनतम', 'Closest to the next slab': 'अगले स्लैब के सबसे क़रीब', 'Every shop': 'हर दुकान', 'All my shops': 'मेरी सभी दुकानें', 'LY': 'पिछला साल', 'now': 'अभी', 'Not in plan': 'प्लान में नहीं', 'Send to shop': 'दुकान को भेजें', 'Open shop': 'दुकान खोलें', 'Within ₹50,000': '₹50,000 के अंदर', 'Behind': 'पीछे', 'up to': 'तक', 'Shop, town or code…': 'दुकान, शहर या कोड…', 'All salesmen': 'सभी सेल्समैन', 'No shop here.': 'यहाँ कोई दुकान नहीं।', 'Items of HMD (Hindustan Syringes), Wockhardt and Wings Pharmaceuticals are not counted – this year or last year.': 'HMD (हिंदुस्तान सिरिंज), वॉकहार्ट और विंग्स फ़ार्मा की दवाएँ नहीं गिनी जाएँगी – न इस साल, न पिछले साल।', 'of the way to the': 'पूरा हुआ –', 'target': 'टारगेट की ओर',
};
const t = s => (LANG.v === 'hi' && HI[s]) || s;
let toastT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
function isNative() { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); }
function openExt(url) {
  if (isNative()) { window.location.href = url; return; }
  const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
}
const waTo = (phone, text) => openExt('https://wa.me/' + phone + '?text=' + encodeURIComponent(text));
function phone91(p) { const d = String(p || '').replace(/\D/g, ''); return d.length >= 10 ? '91' + d.slice(-10) : ''; }
const num2 = n => (+n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const fix2 = n => (+n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const inr2 = n => '₹' + fix2(n);
const spinner = () => '<div class="spin"></div>';
const errMsg = e => (e && (e.message || e.error_description || e.msg)) || String(e);

/* ---------------- data access (Supabase); a dev mock can replace it */
const NO_NET = 'No internet connection. Your login is safe – the app will try again.';
const savedLogin = () => { try { const v = localStorage.getItem('am-auth'); return !!(v && /refresh_token/.test(v)); } catch (e) { return false; } };
function makeApi() {
  if (window.MOCK_API) return window.MOCK_API;
  const sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'am-auth' } });
  const chk = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
  async function all(build) {           // page through more than 1000 rows
    let out = [], a = 0;
    for (;;) { const rows = chk(await build().range(a, a + 999)); out = out.concat(rows); if (rows.length < 1000) break; a += 1000; }
    return out;
  }
  return {
    async signIn(code, pin) {
      const { error } = await sb.auth.signInWithPassword({ email: emailFor(code), password: pwFor(code, pin) });
      if (error) throw new Error(/invalid/i.test(error.message) ? 'Wrong code or PIN' : error.message);
    },
    async signOut() { await sb.auth.signOut(); },
    // A weak or no network while the login is being renewed must not look like "logged out" or "not set up":
    // the saved login stays on the phone, so say "no internet" and try again instead.
    async hasSession() {
      const { data, error } = await sb.auth.getSession();
      if (data && data.session) return true;
      if (error && savedLogin()) throw new Error(NO_NET);
      return false;
    },
    async me() {
      const { data, error } = await sb.auth.getSession();
      if (error) { if (savedLogin()) throw new Error(NO_NET); return undefined; }
      if (!data.session) return undefined;                       // signed out on this phone
      return chk(await sb.from('app_users').select('*').eq('user_id', data.session.user.id).maybeSingle());   // null = no login row
    },
    async meta() { const r = chk(await sb.from('app_meta').select('key,value')); return Object.fromEntries(r.map(x => [x.key, x.value])); },
    catalog: () => all(() => sb.from('catalog').select('*').eq('active', true).order('item_id')),
    catalogAll: () => all(() => sb.from('catalog_all').select('*').order('item_id')),   // names only, every company (MR booking)
    async ledger(id) { return chk(await sb.from('ledgers').select('*').eq('party_id', id).maybeSingle()); },
    async logVisit(party, outcome, note, pdate, pamt) { return chk(await sb.rpc('log_visit', { p_party: party, p_outcome: outcome, p_note: note || null, p_promise_date: pdate || null, p_promise_amt: pamt || null })); },
    async visits(o = {}) {
      let q = sb.from('visits').select('*').order('created_at', { ascending: false }).limit(o.limit || 200);
      if (o.since) q = q.gte('created_at', o.since);
      if (o.party) q = q.eq('party_id', o.party);
      if (o.promises) q = q.not('promise_date', 'is', null).gte('promise_date', o.promises);
      return chk(await q);
    },
    partyDir: () => all(() => sb.from('party_dir').select('party_id,name,town,track').order('name')),
    itemRates: () => all(() => sb.from('item_rates').select('item_id,rate').order('item_id')),
    // OWNER ONLY (the database refuses everyone else): purchase rates, landing cost, supplier, order suggestion; purchase orders
    // Growth Bonus 2026-27: owner every shop, salesman his shops, a shop only itself (11_growth_bonus.sql)
    growth: (o = {}) => all(() => { let q = sb.from('growth_bonus').select('party_id,sm_id,data').order('party_id'); if (o.party) q = q.eq('party_id', o.party); return q; }),
    shortExpiry: () => all(() => sb.from('short_expiry').select('item_id,batch,company,item_name,pack,expiry,qty,mrp,rate').order('expiry').order('item_name').order('batch')),
    itemCosts: () => all(() => sb.from('item_costs').select('item_id,pur_rate,lc,free,pur_date,supplier,box,avg_m,stock,need,sug,cf').order('item_id')),
    async partyRates(party) { return chk(await sb.from('bills').select('bill_no,bill_date,lines').eq('party_id', party).order('bill_date', { ascending: false }).order('bill_id', { ascending: false }).limit(400)); },
    async savePo(to, lines, note) {
      const { data, error } = await sb.rpc('save_po', { p_to: to, p_lines: lines, p_note: note || null });
      if (error) throw new Error(/save_po/.test(error.message) && /not find|does not exist/i.test(error.message) ? 'Run the database update (ARPIT_APP_owner_tools_update.sql) in Supabase first' : error.message);
      return data;
    },
    async purchaseOrders(o = {}) { return chk(await sb.from('purchase_orders').select('*').order('created_at', { ascending: false }).limit(o.limit || 150)); },
    async setPoStatus(id, st) { chk(await sb.rpc('set_po_status', { p_id: id, p_status: st })); },
    // payment promises, items not supplied, notifications (08)
    async promises(o = {}) {
      let q = sb.from('promises').select('*').order('due_date', { ascending: true }).limit(o.limit || 500);
      if (o.party) q = q.eq('party_id', o.party); if (o.status) q = q.in('status', [].concat(o.status));
      if (o.from) q = q.gte('due_date', o.from); if (o.to) q = q.lte('due_date', o.to); return chk(await q);
    },
    async addPromise(party, amount, date, note) { return chk(await sb.rpc('add_promise', { p_party: party, p_amount: amount, p_date: date, p_note: note || null })); },
    async cancelPromise(id) { chk(await sb.rpc('cancel_promise', { p_id: id })); },
    async bounces(o = {}) {
      let q = sb.from('order_bounces').select('*').order('created_at', { ascending: false }).limit(o.limit || 500);
      if (o.party) q = q.eq('party_id', o.party); if (o.order) q = q.eq('order_id', o.order); if (o.status) q = q.in('status', [].concat(o.status));
      if (o.since) q = q.gte('created_at', o.since); return chk(await q);
    },
    async ordersByIds(ids) {
      const out = []; for (let i = 0; i < ids.length; i += 150) { const part = ids.slice(i, i + 150); if (part.length) out.push(...chk(await sb.from('orders').select('*').in('id', part))); }
      return out;
    },
    async setBounce(ids, st) { return chk(await sb.rpc('set_bounce', { p_ids: ids, p_status: st })); },
    async orderNotBilled(id) { return chk(await sb.rpc('order_not_billed', { p_order: id })); },
    async notes(o = {}) { return chk(await sb.from('notifications').select('*').order('created_at', { ascending: false }).limit(o.limit || 80)); },
    async markRead(ids) { return chk(await sb.rpc('mark_read', { p_ids: ids || null })); },
    appUsers: () => all(() => sb.from('app_users').select('*').order('code')),
    async setLoginActive(code, active) {
      const { data, error } = await sb.rpc('set_login_active', { p_code: code, p_active: active });
      if (error) throw new Error(/set_login_active/.test(error.message) && /not find|does not exist/i.test(error.message) ? 'Run the database update (ARPIT_APP_database_update.sql) in Supabase first' : error.message);
      return data;
    },
    async orderValues(ids) {
      let out = [], cols = S.v7 === false ? 'order_id,value,by_role,created_at' : 'order_id,value,by_role,created_at,billed,disc';
      for (let i = 0; i < ids.length; i += 150) {
        let r = await sb.from('order_values').select(cols).in('order_id', ids.slice(i, i + 150));
        if (r.error && /billed|disc/.test(r.error.message || '') && S.v7 !== false) { S.v7 = false; cols = 'order_id,value,by_role,created_at'; r = await sb.from('order_values').select(cols).in('order_id', ids.slice(i, i + 150)); }
        if (r.error) return out; if (S.v7 !== false) S.v7 = true; out = out.concat(r.data);
      }
      return out;
    },
    async logGeo(kind, party, lat, lng, acc, note) { return chk(await sb.rpc('log_geo', { p_kind: kind, p_party: party, p_lat: lat, p_lng: lng, p_acc: acc, p_note: note })); },
    async geo(o = {}) {
      let q = sb.from('geo_events').select('*').gte('at', o.from).lt('at', o.to).order('at').limit(1000);
      if (o.sm != null) q = q.eq('sm_id', o.sm);
      return chk(await q);
    },
    partyGeo: () => all(() => sb.from('party_geo').select('party_id,lat,lng,n').order('party_id')),
    async schemes() { const r = await sb.from('schemes').select('*').eq('active', true).order('end_date'); return r.error ? [] : r.data; },
    async schemeProgress(o = {}) {
      return all(() => { let q = sb.from('scheme_progress').select('scheme_id,party_id,sm_id,data').order('party_id'); if (o.scheme) q = q.eq('scheme_id', o.scheme); if (o.party) q = q.eq('party_id', o.party); return q; });
    },
    async setCollsStatus(ids, st) { return chk(await sb.rpc('set_collections_status', { p_ids: ids, p_status: st })); },
    stock: () => all(() => sb.from('stock').select('item_id,qty,near_exp,per_month').order('item_id')),
    parties: () => all(() => sb.from('parties').select('*').order('name')),
    async snapParty(id) { const r = chk(await sb.from('snap_party').select('data').eq('party_id', id).maybeSingle()); return r ? r.data : null; },
    async snapParties(ids) {
      let out = [];
      for (let i = 0; i < ids.length; i += 80) out = out.concat(chk(await sb.from('snap_party').select('party_id,data').in('party_id', ids.slice(i, i + 80))));
      return out;
    },
    async snapSmAll() { return chk(await sb.from('snap_salesman').select('sm_id,data')); },
    async snapSm(id) { const r = chk(await sb.from('snap_salesman').select('data').eq('sm_id', id).maybeSingle()); return r ? r.data : null; },
    async snapOwner() { const r = chk(await sb.from('snap_owner').select('data').eq('id', 1).maybeSingle()); return r ? r.data : null; },
    async orders(o = {}) {
      let q = sb.from('orders').select('*').order('created_at', { ascending: false }).limit(o.limit || 80);
      if (o.party) q = q.eq('party_id', o.party);
      if (o.status) q = q.in('status', o.status);
      return chk(await q);
    },
    async countNew() { const { count, error } = await sb.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'new'); if (error) throw error; return count || 0; },
    async orderLines(id) { return chk(await sb.from('order_lines').select('*').eq('order_id', id).order('line_no')); },
    async orderLinesFor(ids) {
      const out = []; for (let i = 0; i < ids.length; i += 150) { const part = ids.slice(i, i + 150); if (!part.length) break;
        out.push(...await all(() => sb.from('order_lines').select('order_id,item_id,item_name,pack,qty').in('order_id', part).order('order_id'))); }
      return out;
    },
    async collections(o = {}) {
      let q = sb.from('collections').select('*').order('created_at', { ascending: false }).limit(o.limit || 80);
      if (o.party) q = q.eq('party_id', o.party);
      if (o.status) q = q.in('status', o.status);
      return chk(await q);
    },
    async bills(o = {}) {
      const mk = cols => { let q = sb.from('bills').select(cols).order('bill_date', { ascending: false }).order('bill_id', { ascending: false }).limit(o.limit || 60); return o.party ? q.eq('party_id', o.party) : q; };
      const r = await mk('bill_id,bill_no,bill_date,amount,n_lines,party_id,dispatch');
      return r.error ? chk(await mk('bill_id,bill_no,bill_date,amount,n_lines,party_id')) : r.data;
    },
    async bill(id) { return chk(await sb.from('bills').select('*').eq('bill_id', id).maybeSingle()); },
    async partyBillLines(party) { return chk(await sb.from('bills').select('bill_id,bill_no,bill_date,lines').eq('party_id', party).order('bill_date', { ascending: false }).order('bill_id', { ascending: false }).limit(1000)); },
    async billByNo(party, no) { const r = chk(await sb.from('bills').select('*').eq('party_id', party).eq('bill_no', String(no)).order('bill_date', { ascending: false }).limit(1)); return r[0] || null; },
    async placeOrder(party, lines, note) { return chk(await sb.rpc('place_order', { p_party: party, p_lines: lines, p_note: note || null })); },
    async cancelOrder(id) { chk(await sb.rpc('cancel_order', { p_id: id })); },
    async setOrderStatus(id, st, ref) { chk(await sb.rpc('set_order_status', { p_id: id, p_status: st, p_ref: ref || null })); },
    async logCollection(party, amount, mode, ref, note) { return chk(await sb.rpc('log_collection', { p_party: party, p_amount: amount, p_mode: mode, p_ref: ref || null, p_note: note || null })); },
    async setCollStatus(id, st) { chk(await sb.rpc('set_collection_status', { p_id: id, p_status: st })); },
    onNewOrder(cb) {
      sb.channel('new-orders').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, p => cb(p.new)).subscribe();
    }
  };
}
const api = makeApi();

/* ---------------- state */
const S = { me: null, meta: {}, tab: null, cat: new Map(), catList: [], stock: new Map(), parties: [], pmap: new Map(),
            party: null, snap: null, smSnap: null, own: null, newCount: 0, builder: null, f: {} };
const SMN = ['Unassigned', 'Chuman', 'Santosh', 'Gulshan'];
const isOwner = () => S.me && S.me.role === 'owner';
const isSm = () => S.me && S.me.role === 'salesman';
const isShop = () => S.me && S.me.role === 'retailer';
const isCounter = () => S.me && S.me.role === 'counter';
const isMr = () => S.me && S.me.role === 'mr';
const seesAll = () => isOwner() || isCounter();
const pname = id => { const p = S.pmap.get(id); return p ? p.name : (S.party && S.party.party_id === id ? S.party.name : 'Party ' + id); };
const ptown = id => { const p = S.pmap.get(id); return p ? p.town : ''; };

/* ---------------- event wiring: data-act (click), data-in (input) */
const ACT = {}, INP = {};
ACT.lang = () => { LANG.v = LANG.v === 'hi' ? 'en' : 'hi'; ls.set('am-lang', LANG.v); if (OV.length) history.go(-OV.length); setTimeout(() => { if (S.me) render(); else showLogin(); }, 80); };
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el) return; const f = ACT[el.dataset.act]; if (f) { e.preventDefault(); f(el, e); } });
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (el && INP[el.dataset.in]) INP[el.dataset.in](el, e); });

/* ---------------- overlays (pages on top) with the phone back button */
const OV = [];
function pushOv(draw, o = {}) {
  const el = document.createElement('div'); el.className = o.sheet ? 'sheet-bg' : 'overlay';
  document.body.appendChild(el);
  Object.assign(o, { el, draw, redraw() { el.innerHTML = o.sheet ? '<div class="sheet">' + o.draw(o) + '</div>' : o.draw(o); if (o.after) o.after(o); } });
  OV.push(o); o.redraw(); history.pushState({ ov: OV.length }, '');
  if (o.sheet) el.addEventListener('click', e => { if (e.target === el) history.back(); });
  return o;
}
function dropOv() { const o = OV.pop(); if (!o) return; o.el.remove(); if (o.onClose) o.onClose(o); }
window.addEventListener('popstate', e => { const want = (e.state && e.state.ov) || 0; while (OV.length > want) dropOv(); });
ACT.back = () => history.back();
function closeAll() { const n = OV.length; if (n) history.go(-n); }
const topOv = () => OV[OV.length - 1];
const ovHead = (title, sub = '') => `<div class="top"><button class="icon-btn" data-act="back">←</button><div class="t"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div></div>`;

/* ---------------- start */
async function boot(force) {
  $('#app').innerHTML = spinner(); S.rmk = null;
  try {
    if (!(await api.hasSession())) return showLogin();
    S.me = await api.me();
    if (S.me === undefined) return showLogin(t('Please log in again.'));
    if (S.me === null) { await new Promise(r => setTimeout(r, 1500)); S.me = await api.me(); }   // check twice before saying "not set up"
    if (S.me === undefined) return showLogin(t('Please log in again.'));
    if (!S.me || !S.me.active) return showInactive(!S.me);
    S.bootErr = false;
    S.meta = await api.meta();
    await loadCatalog(force);
    if (isShop()) {
      const ps = await api.parties(); S.party = ps[0] || null; S.pmap = new Map(ps.map(p => [p.party_id, p]));
      S.snap = S.party ? await api.snapParty(S.party.party_id) : null;
      S.tab = S.tab || 'order';
    } else if (isMr()) {
      S.parties = await api.partyDir(); S.pmap = new Map(S.parties.map(p => [p.party_id, p]));
      await loadStock(force);
      S.rates = new Map((await api.itemRates().catch(() => [])).map(r => [r.item_id, +r.rate]));
      S.tab = S.tab || 'mrhome';
    } else {
      S.parties = await api.parties(); S.pmap = new Map(S.parties.map(p => [p.party_id, p]));
      await loadStock(force);
      if (isSm()) { S.smSnap = await api.snapSm(S.me.sm_id); S.tab = S.tab || 'today'; }
      else if (isCounter()) {
        S.tab = S.tab || 'orders'; S.newCount = await api.countNew().catch(() => 0);
        if (!S.rt) { S.rt = 1; api.onNewOrder(onNewOrder); }
      }
      else {
        S.own = await api.snapOwner(); S.tab = S.tab || 'home';
        if (force || !S.costsP) S.costsP = loadCosts();
        S.newCount = await api.countNew().catch(() => 0);
        if (!S.rt) { S.rt = 1; api.onNewOrder(onNewOrder); }
      }
    }
    render(); loadNotes();
  } catch (e) {
    S.bootErr = true; const net = errMsg(e) === NO_NET || /fetch|network|timeout|load failed/i.test(errMsg(e));
    $('#app').innerHTML = `<div class="login"><div class="card"><h3>${t(net ? 'No internet connection' : 'Could not load')}</h3><p>${esc(net ? t(NO_NET) : errMsg(e))}</p>
      <p class="mut">${t('Check the internet connection and try again.')}</p><div class="btns"><button class="btn" data-act="retry">Try again</button>
      <button class="btn l" data-act="logout">Log out</button></div></div></div>`;
  }
}
ACT.retry = () => boot(true);
// back online, or the app comes to the front again: retry by itself after a failed start
const autoRetry = () => { if (S.bootErr && navigator.onLine !== false) { S.bootErr = false; boot(true); } };
window.addEventListener('online', autoRetry);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') autoRetry(); });
async function loadCatalog(force) {
  const stamp = (S.meta.built || '') + '|' + ((S.me && S.me.code) || '');
  let c = force ? null : ls.get('am-cat', null);
  if (!c || c.stamp !== stamp || !c.rows || !c.rows.length) {
    let rows = await api.catalog();
    if (isMr()) {   // his own companies' rows (with stock level) + every other item by name, for booking only
      try { const own = new Map(rows.map(r => [r.item_id, r])); rows = (await api.catalogAll()).map(r => own.get(r.item_id) || r); } catch (e) { /* database not updated yet: own items only */ }
    }
    c = { stamp, rows }; ls.set('am-cat', c);
  }
  S.catList = c.rows; S.cat = new Map(c.rows.map(r => [r.item_id, r]));
  S.catList.forEach(r => { r._s = (r.name + ' ' + r.company + ' ' + r.pack + ' ' + (r.salt || '')).toUpperCase(); });
  // related items: same salt, same FA.WIN formula group, same category (stock is checked when suggesting)
  const grp = (m, k, r) => { if (!m.has(k)) m.set(k, []); m.get(k).push(r); };
  S.salt = new Map(); S.fk = new Map(); S.catG = new Map();
  S.catList.forEach(r => { if (r.salt) grp(S.salt, r.salt, r); if (r.fk) grp(S.fk, r.fk, r); if (r.cat) grp(S.catG, r.cat, r); });
}
// owner only: purchase rates and the usual selling rate, fetched in the background (never stored on the phone)
async function loadCosts() {
  const [k, r] = await Promise.all([api.itemCosts().catch(() => []), api.itemRates().catch(() => [])]);
  S.costs = new Map(k.map(x => [x.item_id, x])); S.rates = new Map(r.map(x => [x.item_id, +x.rate]));
  $$('[data-own]').forEach(el => { el.innerHTML = ownerInfo(S.builder, +el.dataset.own); });
  return S.costs;
}
async function loadStock(force) {
  const stamp = S.meta.built || '';
  let c = force ? null : ls.get('am-stock', null);
  if (!c || c.stamp !== stamp) { c = { stamp, rows: await api.stock() }; ls.set('am-stock', c); }
  S.stock = new Map(c.rows.map(r => [r.item_id, r]));
}
function onNewOrder(o) {
  S.newCount++; toast(`New order #${o.order_no} from ${pname(o.party_id)}`, 4000);
  try { navigator.vibrate && navigator.vibrate(250); } catch (e) {}
  if (S.tab === 'orders' && !OV.length) render(); else updateBadges();
}

/* ---------------- login */
function showLogin(msg) {
  S.me = null;
  $('#app').innerHTML = `<div class="login"><div class="brand"><img src="img/logo-full-520.png" alt="Arpit Marketings"><p>ORDER · BILLS · DUES</p></div><div class="stripe"></div>
  <form id="lf" autocomplete="off"><label for="lc">${t('Party code or name')}</label><input id="lc" autocapitalize="characters" placeholder="e.g. 1171" required>
  <label for="lp">${t('PIN')}</label><input id="lp" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" placeholder="••••" required>
  <div class="err" id="le">${esc(msg || '')}</div><button class="btn full g" id="lb">${t('Log in')}</button></form>
  <div class="foot"><button class="chip" data-act="lang" style="margin-bottom:10px">🌐 ${LANG.v === 'hi' ? 'English' : 'हिन्दी'}</button><br>${t('No PIN yet? Call')} <a href="tel:+${CFG.office}" data-act="call" data-tel="${CFG.office}">${CFG.officeShow}</a>
    ${!isNative() && location.protocol === 'https:' ? `<br><a href="download.html" style="display:inline-block;margin-top:8px;font-weight:700">📲 ${t('Get the app – Android, iPhone, computer')}</a>` : ''}<br><small>v${CFG.version}${CFG.web ? ' · web ' + CFG.web : ''}</small></div></div>`;
  $('#lf').addEventListener('submit', async e => {
    e.preventDefault(); const b = $('#lb'); b.disabled = true; b.textContent = t('Checking…'); $('#le').textContent = '';
    try { await api.signIn($('#lc').value, $('#lp').value); ls.del('am-cat'); ls.del('am-stock'); S.tab = null; await boot(true); }
    catch (err) { $('#le').textContent = errMsg(err); b.disabled = false; b.textContent = t('Log in'); }
  });
}
function showInactive(notSetUp) {
  closeAll(); S.me = null;
  $('#app').innerHTML = `<div class="login"><div class="card"><div class="brand"><img src="img/logo-full-520.png" alt="Arpit Marketings" style="max-width:220px"></div>
  <h3>${t(notSetUp ? 'Account not active' : 'Your login has been stopped')}</h3><p>${t(notSetUp ? 'This login is not set up yet. Please call the office' : 'Arpit Marketings has stopped this login. Please call the office if you need it again')}: <a href="tel:+${CFG.office}" data-act="call" data-tel="${CFG.office}">${CFG.officeShow}</a></p>
  <button class="btn l full" data-act="logout">${t('Log out')}</button></div></div>`;
}
// a login the owner stops is shut out the next time the app comes to the front (and every 10 minutes while open)
let lastActiveChk = 0;
async function checkStillActive() {
  if (!S.me || Date.now() - lastActiveChk < 60000) return; lastActiveChk = Date.now();
  try { const me = await api.me(); if (me && !me.active) showInactive(); } catch (e) { }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkStillActive(); });
setInterval(checkStillActive, 600000);
ACT.logout = async () => { if (!confirm('Log out of the app?')) return; await api.signOut().catch(() => {}); ls.del('am-cat'); ls.del('am-stock'); S.costs = null; S.costsP = null; S.rates = null; closeAll(); showLogin(); };
ACT.call = el => openExt('tel:+' + el.dataset.tel);

/* ---------------- shell */
const TABS = {
  retailer: [['order', '🛒', 'Order'], ['dues', '₹', 'Dues'], ['bills', '🧾', 'Bills'], ['myorders', '📦', 'My orders'], ['scheme', '🎁', 'Schemes']],
  counter: [['orders', '📦', 'Orders'], ['parties', '🏪', 'Parties'], ['stock', '💊', 'Stock']],
  mr: [['mrhome', '📊', 'My POB'], ['mrshops', '🏪', 'Shops'], ['orders', '📦', 'Orders'], ['stock', '💊', 'Stock'], ['scheme', '🎁', 'Schemes']],
  salesman: [['today', '📊', 'Today'], ['parties', '🏪', 'Parties'], ['orders', '📦', 'Orders'], ['coll', '💵', 'Payments']],
  owner: [['home', '📊', 'Home'], ['orders', '📦', 'Orders'], ['parties', '🏪', 'Parties'], ['stock', '💊', 'Stock'], ['coll', '💵', 'Payments']]
};
const VIEW = {};
function render() {
  if (S.v6 === undefined) S.v6 = !!ls.get('am-v6', 0);
  const tabs = TABS[S.me.role]; const title = isShop() ? (S.party ? S.party.name : 'My shop') : isSm() ? S.me.name : isMr() ? S.me.name + ' · MR' : isCounter() ? 'Counter · Arpit Marketings' : 'Arpit Marketings';
  $('#app').innerHTML = `<div class="top"><div class="logo"><img src="img/logo-mark-96.png" alt=""></div><div class="t"><b>${esc(title)}</b><small>${t('Data up to')} ${esc(S.meta.asof_label || '')}</small></div>
    <button class="icon-btn bell" id="bell" data-act="notes" title="Notifications" style="${S.v6 ? '' : 'display:none'}">🔔<span class="nbadge" id="nbadge" style="${S.unread ? '' : 'display:none'}">${S.unread || ''}</span></button>
    <button class="icon-btn" data-act="reload" title="Refresh">⟳</button><button class="icon-btn" data-act="menu" title="Menu">☰</button></div>
    <main id="main"></main>
    <nav class="nav">${tabs.map(([k, i, l]) => `<button data-act="tab" data-tab="${k}" class="${S.tab === k ? 'on' : ''}"><i>${i}</i>${t(l)}${k === 'orders' && seesAll() && S.newCount ? `<span class="badge" id="nb">${S.newCount}</span>` : ''}</button>`).join('')}</nav>`;
  S.builder = null;
  (VIEW[S.tab] || (() => { }))($('#main'));
}
function updateBadges() { const b = $('#nb'); if (b) b.textContent = S.newCount; else if (seesAll() && !OV.length && S.newCount) render(); }
ACT.tab = el => { S.tab = el.dataset.tab; window.scrollTo(0, 0); render(); };
ACT.reload = async () => { toast('Refreshing…', 1200); Object.keys(PH).forEach(k => delete PH[k]); gbCache = null; await boot(true); };
ACT.menu = () => pushOv(() => `<h3>${esc(S.me.name)}</h3><p class="mut" style="margin-top:-6px;color:var(--mut)">${t('Login code')} ${esc(S.me.code)} · ${esc(S.me.role)}</p>
  <div class="list"><div class="row tap" data-act="call" data-tel="${CFG.office}"><div class="m"><b>📞 ${t('Call the office')}</b><small>${CFG.officeShow}</small></div></div>
  <div class="row tap" data-act="waoffice"><div class="m"><b>💬 ${t('WhatsApp your order')}</b><small>${CFG.orderWaShow} · ${t('WhatsApp only, for orders')}</small></div></div>
  <div class="row tap" data-act="lang"><div class="m"><b>🌐 ${t('Language')}: ${LANG.v === 'hi' ? 'हिन्दी → English' : 'English → हिन्दी'}</b></div></div>
  ${isOwner() ? `<div class="row tap" data-act="logins"><div class="m"><b>🔐 ${t('Logins – stop or allow')}</b><small>${t('Shops, salesmen, MRs, counter')}</small></div></div>
  <div class="row tap" data-act="pomenu"><div class="m"><b>📝 ${t('Purchase orders')}</b><small>${t('Order from any company or C&F')}</small></div></div>` : ''}
  ${S.v6 && !isShop() && !isMr() ? `<div class="row tap" data-act="mprom"><div class="m"><b>🤝 ${t('Payment promises')}</b><small>${t('Due today, coming, kept, not kept')}</small></div></div>` : ''}
  ${!isShop() ? `<div class="row tap" data-act="mshortexp"><div class="m"><b>⏳ ${t('Short expiry list')}</b><small>${t('Expiring in the next 4 months')} · PDF / Excel${isMr() ? ' · ' + t('your companies') : ''}</small></div></div>` : ''}
  ${S.v6 ? `<div class="row tap" data-act="mbounce"><div class="m"><b>📦 ${t('Items not supplied')}</b><small>${t('No stock at billing – and back in stock')}</small></div></div>` : ''}
  <div class="row tap" data-act="reload"><div class="m"><b>⟳ ${t('Refresh data')}</b><small>${t('Data up to')} ${esc(S.meta.asof_label || '')}</small></div></div>
  <div class="row tap" data-act="logout"><div class="m"><b style="color:var(--red)">${t('Log out')}</b></div></div></div>
  <p style="text-align:center;color:var(--mut);font-size:12px">Arpit Marketings app v${CFG.version}${CFG.web ? ' · web ' + CFG.web : ''}</p>`, { sheet: true });
ACT.waoffice = () => waTo(CFG.orderWa, 'Order for Arpit Marketings: ');

/* ================= OWNER: stop / allow logins ================= */
const ROLEN = { retailer: 'Shop', salesman: 'Salesman', mr: 'MR', counter: 'Counter', owner: 'Owner' };
ACT.logins = () => { history.back(); setTimeout(async () => {
  const o = pushOv(o => ovHead(t('Logins'), t('Stop or allow any login')) + `<main>${o.rows ? loginsBody(o) : spinner()}</main>`, { f: 'all', q: '' });
  try { o.rows = (await api.appUsers()).filter(u => u.role !== 'owner'); } catch (e) { o.rows = []; toast(errMsg(e), 4000); }
  if (OV.includes(o)) o.redraw();
}, 60); };
function loginsBody(o) {
  const n = k => o.rows.filter(u => k === 'stopped' ? !u.active : u.role === k).length;
  const chips = [['all', 'All', o.rows.length], ['retailer', 'Shops', n('retailer')], ['salesman', 'Salesmen', n('salesman')], ['mr', 'MRs', n('mr')], ['counter', 'Counter', n('counter')], ['stopped', 'Stopped', n('stopped')]];
  return `<div class="search"><input data-in="lgq" placeholder="🔍 ${t('Search name, town or code')}" value="${esc(o.q)}" autocomplete="off"></div>
    <div class="chips">${chips.map(([k, l, c]) => `<button class="chip ${o.f === k ? 'on' : ''}" data-act="lgf" data-k="${k}">${t(l)} ${c}</button>`).join('')}</div>
    <p style="margin:2px 0 10px;color:var(--mut);font-size:12.5px">${t('A stopped login cannot see or order anything until you allow it again. Its code and PIN stay the same.')}</p>
    <div class="list" id="lgl">${loginRows(o)}</div>`;
}
function loginRows(o) {
  const q = o.q.trim().toLowerCase();
  let L = o.rows.filter(u => o.f === 'all' || (o.f === 'stopped' ? !u.active : u.role === o.f));
  if (q) L = L.filter(u => (u.name + ' ' + u.code + ' ' + (u.party_id ? ptown(u.party_id) : '')).toLowerCase().includes(q));
  L.sort((a, b) => (a.active - b.active) || a.name.localeCompare(b.name));
  if (!L.length) return `<div class="empty">${t('No logins match')}</div>`;
  return L.slice(0, 150).map(u => `<div class="row"><div class="m"><b>${esc(u.name)}</b><small>${t(ROLEN[u.role] || u.role)} · ${t('code')} ${esc(u.code)}${u.party_id && ptown(u.party_id) ? ' · ' + esc(ptown(u.party_id)) : ''}${(u.companies || []).length ? ' · ' + esc(u.companies.join(', ')) : ''}</small>
      ${u.active ? '' : `<small style="color:var(--red);font-weight:700">⛔ ${t('Stopped')}${u.stopped_at ? ' ' + dmyY(String(u.stopped_at).slice(0, 10)) : ''}</small>`}</div>
      <button class="btn sm ${u.active ? 'r' : 'g'}" data-act="lgtog" data-code="${esc(u.code)}">${u.active ? t('Stop') : t('Allow')}</button></div>`).join('')
    + (L.length > 150 ? `<p class="mut" style="text-align:center">${t('Showing 150 of')} ${L.length} – ${t('search to find others')}</p>` : '');
}
INP.lgq = el => { const o = topOv(); o.q = el.value; $('#lgl').innerHTML = loginRows(o); };
ACT.lgf = el => { const o = topOv(); o.f = el.dataset.k; o.redraw(); };
ACT.lgtog = el => {
  const o = topOv(), u = o.rows.find(x => x.code === el.dataset.code); if (!u) return; const stop = u.active;
  pushOv(() => `<h3>${stop ? '⛔ ' + t('Stop this login?') : '✅ ' + t('Allow this login again?')}</h3>
    <p style="margin:-4px 0 12px"><b>${esc(u.name)}</b><br><small style="color:var(--mut)">${t(ROLEN[u.role] || u.role)} · ${t('code')} ${esc(u.code)}</small></p>
    <p style="font-size:13.5px;margin:0 0 14px">${stop ? t('They are shut out of the app straight away: no dues, bills, orders or stock. You can allow the login again any time.') : t('They can log in again with the same code and PIN.')}</p>
    <div class="btns"><button class="btn l" data-act="back">${t('Cancel')}</button><button class="btn ${stop ? 'r' : 'g'}" data-act="lgok">${stop ? t('Stop login') : t('Allow login')}</button></div>`, { sheet: true, u, list: o });
};
ACT.lgok = async el => {
  const c = topOv(); const { u, list } = c; el.disabled = true;
  try {
    const r = await api.setLoginActive(u.code, !u.active);
    u.active = r && typeof r.active === 'boolean' ? r.active : !u.active; u.stopped_at = u.active ? null : (r && r.stopped_at) || new Date().toISOString();
    history.back(); setTimeout(() => { if (OV.includes(list)) list.redraw(); toast(u.active ? t('Login allowed') + ': ' + u.name : t('Login stopped') + ': ' + u.name, 3000); }, 80);
  } catch (e) { el.disabled = false; toast(errMsg(e), 5000); }
};

/* ================= ORDERING (shared by shop tab and staff overlay) ================= */
function newBuilder(partyId, snap) {
  const B = { party: partyId, snap, q: '', cart: ls.get('am-cart-' + partyId, {}), sug: {} };
  (snap && snap.usual || []).forEach(u => { B.sug[u[0]] = u[1]; });
  return B;
}
function saveCart(B) { const k = 'am-cart-' + B.party; if (Object.keys(B.cart).length) ls.set(k, B.cart); else ls.del(k); }
const ownItem = id => { if (!isMr()) return true; const c = S.cat.get(id); return !!c && (S.me.companies || []).includes(c.company); };
function availTag(id) {
  const c = S.cat.get(id); if (!c) return '';
  if (isMr() && !ownItem(id)) return '';   // an MR sees stock only of his own companies
  if (!isShop()) {
    const s = S.stock.get(id); const q = s ? s.qty : 0;
    return q <= 0 ? `<span class="tag r">${t('No stock')}</span>` : `<span class="tag ${c.avail === 'low' ? 'a' : 'g'}">${t('Stock')} ${num(q)}</span>`;
  }
  return c.avail === 'out' ? `<span class="tag r">${t('Out of stock')}</span>` : c.avail === 'low' ? `<span class="tag a">${t('Low stock')}</span>` : '';
}
function stepper(id, q) {
  return q ? `<div class="step has"><button data-act="dec" data-id="${id}">−</button><input type="number" inputmode="numeric" data-in="qty" data-id="${id}" value="${q}"><button data-act="inc" data-id="${id}">+</button></div>`
           : `<button class="add" data-act="inc" data-id="${id}">${t('ADD')}</button>`;
}
function isOut(id) { const c = S.cat.get(id); if (!c) return true; if (isMr() && !ownItem(id)) return false; if (!isShop()) { const st = S.stock.get(id); return !st || st.qty <= 0; } return c.avail === 'out'; }
// FA.WIN categories that are only a dosage form (thousands of unrelated items) are no use for suggestions
const wideCat = k => !k || (S.catG.get(k) || []).length > 150 || /^(NIL|OTHERS|GIFT|BOX|PRODUCT RANGE)$/i.test(k);
// when an item has no stock: in-stock items with the same formula (FA.WIN formula group or salt), then the same category.
// Same dosage form and better-selling items first. An MR is shown only his own companies' items.
function relatedFor(id, lim = 3, always) {
  const c = S.cat.get(id); if (!c || (!always && !isOut(id))) return { f: [], k: [] };
  const ok = r => r.item_id !== id && !isOut(r.item_id) && (!isMr() || ownItem(r.item_id));
  const pm = r => (S.stock.get(r.item_id) || {}).per_month || 0;
  const same = r => (r.cat || '') === (c.cat || '') ? 1 : 0;
  const f = [...new Set([...(c.fk ? S.fk.get(c.fk) || [] : []), ...(c.salt ? S.salt.get(c.salt) || [] : [])])].filter(ok)
    .sort((a, b) => (same(b) - same(a)) || (pm(b) - pm(a)) || a.name.localeCompare(b.name)).slice(0, lim);
  const seen = new Set(f.map(r => r.item_id));
  const k = wideCat(c.cat) ? [] : (S.catG.get(c.cat) || []).filter(r => ok(r) && !seen.has(r.item_id))
    .sort((a, b) => ((b.company === c.company) - (a.company === c.company)) || (pm(b) - pm(a)) || a.name.localeCompare(b.name)).slice(0, lim);
  return { f, k };
}
const subsFor = id => { const r = relatedFor(id); return r.f.concat(r.k); };
function relButtons(id) {
  const R = relatedFor(id); const stk = r => !isShop() && (!isMr() || ownItem(r.item_id)) ? ' · ' + num((S.stock.get(r.item_id) || {}).qty || 0) : '';
  const one = (lab, L) => L.length ? `<div class="subs"><small>${t(lab)}:</small>${L.map(r => `<button data-act="addsub" data-id="${r.item_id}" data-for="${id}">+ ${esc(r.name)} <i>${esc(r.pack)} · ${esc(r.company)}${stk(r)}</i></button>`).join('')}</div>` : '';
  return one('Same formula in stock', R.f) + one('Same category in stock', R.k);
}
function itemRow(B, id, u) {
  const c = S.cat.get(id); if (!c) return '';
  const q = B.cart[id] || 0;
  let info = '', qp = '';
  const subH = relButtons(id);
  if (u) {
    info = ` · ${t('last')} ${dmy(u[4])}` + (u[3] === 1 ? ` · <b style="color:var(--amber)">${t('due now')}</b>` : u[3] === 2 ? ` · ${t('not ordered lately')}` : '');
    const picks = [...new Set([u[1], ...(u[2] || [])])].filter(x => x > 0).slice(0, 4);
    qp = `<div class="qp">${picks.map(x => `<button data-act="setq" data-id="${id}" data-q="${x}">${x}</button>`).join('')}${!isMr() && B.party ? `<button class="qh" data-act="phitem" data-id="${id}" data-party="${B.party}">🕘 ${t('History')}</button>` : ''}</div>`;
  }
  return `<div class="item ${u && u[3] === 1 ? 'dueitem' : ''}" data-row="${id}"><div class="m"><b>${esc(c.name)}</b>
    <small>${esc(c.pack)}${c.company ? ' · ' + esc(c.company) : ''}${c.mrp ? ' · MRP ' + c.mrp : ''}${info}</small>${B.q && c.salt ? `<small class="salt">${esc(c.salt)}</small>` : ''} ${availTag(id)}${isOwner() ? `<div class="own" data-own="${id}">${ownerInfo(B, id)}</div>` : ''}${!isShop() ? `<div data-prev="${id}">${prevNote(B, id)}</div>` : ''}${qp}${subH}</div>
    <div class="sx">${stepper(id, q)}</div></div>`;
}
// staff: open (not yet billed) orders of this party by anyone - so two people do not order the same item twice
const byShort = o => o.by_role === 'retailer' ? t('shop') : (o.by_name || '') + (o.by_role === 'mr' ? ' (MR)' : o.by_role === 'counter' ? ' (counter)' : '');
async function loadOpenOrders(B) {
  try {
    const os = await api.orders({ party: B.party, status: ['new', 'seen', 'pushed'], limit: 20 }); if (!os.length) return;
    const ls = await api.orderLinesFor(os.map(o => o.id)), by = new Map(os.map(o => [o.id, o]));
    B.open = os; B.prevQ = new Map();
    ls.forEach(l => { const o = by.get(l.order_id); if (!o) return; const a = B.prevQ.get(l.item_id) || []; a.push(byShort(o) + ' ' + num(l.qty)); B.prevQ.set(l.item_id, a); });
    const el = $('#bopen'); if (el) el.innerHTML = openOrdersNote(B);
    $$('[data-prev]').forEach(x => { x.innerHTML = prevNote(B, +x.dataset.prev); });
  } catch (e) { /* no open orders shown */ }
}
function openOrdersNote(B) {
  if (!B.open || !B.open.length) return '';
  return `<div class="hold soft">📦 <b>${t('Already ordered for this shop, not billed yet')}:</b> ${B.open.map(o => `#${o.order_no} ${esc(byShort(o))} · ${o.lines} ${t(o.lines === 1 ? 'item' : 'items')} · ${ago(o.created_at)}`).join('; ')}. ${t('Those items are marked below.')}</div>`;
}
const prevNote = (B, id) => { const a = B.prevQ && B.prevQ.get(id); return a ? `<small class="prevo">⚠ ${t('Already ordered')}: ${esc(a.join(', '))}</small>` : ''; };
// OWNER ONLY: last purchase (rate, terms, net cost with GST, date) and the rate last billed to this party, with margin
function ownerInfo(B, id) {
  if (!isOwner()) return '';
  const k = S.costs && S.costs.get(id), lr = B && B.lr && B.lr.get(id), a = [];
  if (k && k.pur_rate) a.push(`${t('Buy')} ₹${fix2(k.pur_rate)}${k.free ? ' (' + esc(k.free) + ')' : ''}${k.lc ? ' · ' + t('cost') + ' ₹' + fix2(k.lc) : ''}${k.pur_date ? ' · ' + dmyY(k.pur_date) : ''}`);
  else if (S.costs && S.costs.size) a.push(t('No purchase this year or last'));
  if (lr) {
    const eff = lr.rate * (1 - (lr.disc || 0) / 100) * (1 + (lr.gst || 0) / 100), mg = k && k.lc && eff > 0 ? Math.round((eff - k.lc) / eff * 1000) / 10 : null;
    a.push(`<b>${t('Last billed here')} ₹${fix2(lr.rate)}</b>${lr.disc ? ' −' + num2(lr.disc) + '%' : ''} · ${dmyY(lr.date)}${mg !== null ? ` · <span class="${mg < 0 ? 'down' : 'up'}">${t('margin')} ${mg}%</span>` : ''}`);
  } else if (B && B.lr) a.push(t('Not billed to this party this year'));
  return a.map(x => `<small>${x}</small>`).join('');
}
// rate on this party's latest bill for each item (bill lines: [item_id, name, pack, batch, exp, qty, free, mrp, rate, disc %, gst %, amount])
async function loadPartyRates(B) {
  try {
    const bills = await api.partyRates(B.party); const m = new Map();
    bills.forEach(b => (b.lines || []).forEach(l => { if (!m.has(l[0]) && +l[8] > 0) m.set(l[0], { rate: +l[8], disc: +l[9] || 0, gst: +l[10] || 0, date: b.bill_date, no: b.bill_no, qty: +l[5] || 0 }); }));
    B.lr = m;
  } catch (e) { B.lr = new Map(); }
  if (S.costsP) await S.costsP.catch(() => {});
  $$('[data-own]').forEach(el => { el.innerHTML = ownerInfo(B, +el.dataset.own); });
}
function cartBar(B) {
  const ids = Object.keys(B.cart); if (!ids.length) return '';
  const qty = ids.reduce((a, k) => a + B.cart[k], 0);
  return `<button class="cartbar" data-act="review"><span>🛒 ${ids.length} ${t(ids.length > 1 ? 'items' : 'item')} · ${num(qty)} ${t('pcs')}</span>${t('Review ›')}</button>`;
}
function builderBody(B) {
  const us = (B.snap && B.snap.usual || []).filter(u => S.cat.has(u[0]));
  const dueN = us.filter(u => u[3] === 1).length;
  return `<div id="bopen">${openOrdersNote(B)}</div><div class="search"><input data-in="bsearch" placeholder="🔍 ${t('Search any medicine to add…')}" value="${esc(B.q)}" autocomplete="off"></div>
    <div id="bres">${searchResults(B)}</div>
    <div id="busual" class="${B.q ? 'hide' : ''}">
      <div class="sec">${t('Usual items')} (${us.length})${dueN ? ` · <span style="color:var(--amber)">${dueN} ${t('due now')}</span>` : ''}</div>
      ${us.length ? `<div class="list">${us.map(u => itemRow(B, u[0], u)).join('')}</div>` : `<div class="card empty">${t('No usual items yet. Search above to add medicines.')}</div>`}
    </div><div id="bcart">${cartBar(B)}</div>`;
}
function searchResults(B) {
  const q = B.q.trim().toUpperCase(); if (q.length < 2) return '';
  const words = q.split(/\s+/);
  const hits = [];
  for (const r of S.catList) {
    if (words.every(w => r._s.includes(w))) { hits.push(r); }
  }
  hits.sort((a, b) => (b.name.toUpperCase().startsWith(words[0]) - a.name.toUpperCase().startsWith(words[0])) || ((a.avail === 'out') - (b.avail === 'out')) || a.name.localeCompare(b.name));
  if (!hits.length) return '<div class="card empty">No medicine found. Try a shorter word.</div>';
  const usual = new Map((B.snap && B.snap.usual || []).map(u => [u[0], u]));
  return `<div class="sec">${hits.length > 40 ? 'First 40 of ' + hits.length : hits.length} found</div><div class="list">${hits.slice(0, 40).map(r => itemRow(B, r.item_id, usual.get(r.item_id))).join('')}</div>`;
}
function setQty(B, id, q) {
  id = +id; q = Math.max(0, Math.min(100000, Math.round(+q || 0)));
  if (q) B.cart[id] = q; else delete B.cart[id];
  saveCart(B);
  $$(`[data-row="${id}"] .sx`).forEach(el => { el.innerHTML = stepper(id, q); });
  const bc = $('#bcart'); if (bc) bc.innerHTML = cartBar(B);
  if (B.onChange) B.onChange();
}
ACT.inc = el => { const B = S.builder; if (!B) return; const id = +el.dataset.id; const q = B.cart[id] || 0; setQty(B, id, q ? q + step(q) : (B.sug[id] || 1)); };
ACT.dec = el => { const B = S.builder; if (!B) return; const id = +el.dataset.id; const q = B.cart[id] || 0; setQty(B, id, q - step(Math.max(q - 1, 1))); };
ACT.setq = el => { const B = S.builder; if (B) setQty(B, el.dataset.id, +el.dataset.q); };
ACT.addsub = el => {
  const B = S.builder; if (!B) return; const id = +el.dataset.id, from = +el.dataset.for;
  const q = B.cart[from] || B.sug[from] || B.sug[id] || 1; setQty(B, id, (B.cart[id] || 0) + q); if (B.cart[from]) setQty(B, from, 0);
  toast(t('Added') + ': ' + S.cat.get(id).name); const r = $('#bres'); if (r && B.q) r.innerHTML = searchResults(B);
};
INP.qty = el => { const B = S.builder; if (!B) return; const id = +el.dataset.id; const v = Math.max(0, Math.round(+el.value || 0)); if (v) { B.cart[id] = Math.min(v, 100000); } else delete B.cart[id]; saveCart(B); const bc = $('#bcart'); if (bc) bc.innerHTML = cartBar(B); };
INP.bsearch = el => { const B = S.builder; if (!B) return; B.q = el.value; $('#bres').innerHTML = searchResults(B); $('#busual').classList.toggle('hide', B.q.trim().length >= 2); };
document.addEventListener('focusout', e => { if (e.target.matches && e.target.matches('.step input[data-in="qty"]')) { const B = S.builder; if (B) setQty(B, e.target.dataset.id, e.target.value); } });

const whenFull = ts => new Date(ts || Date.now()).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
const whenShort = ts => new Date(ts || Date.now()).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
function orderText(o, lines, partyName, town) {
  const t = [`*Order #${o.order_no}* (Arpit app)`, `Date: ${whenFull(o.created_at)}`, `Party: ${partyName}${town ? ', ' + town : ''} (code ${o.party_id})`,
             `By: ${o.by_name || S.me.name}${o.by_role === 'retailer' ? ' (shop)' : ''}`, ''];
  lines.forEach((l, i) => t.push(`${i + 1}. ${l.item_name} ${l.pack ? '(' + l.pack + ')' : ''} — ${l.qty}`));
  if (o.note) t.push('', 'Note: ' + o.note);
  return t.join('\n');
}
ACT.review = () => {
  const B = S.builder; if (!B) return;
  const prev = B;
  const R = pushOv(o => {
    const ids = Object.keys(B.cart).map(Number);
    if (!ids.length) return `<h3>${t('Your order')}</h3><div class="empty">${t('The order is empty.')}</div><button class="btn full l" data-act="back">${t('Back')}</button>`;
    return `<h3>Order for ${esc(pname(B.party))}</h3><div class="list" style="box-shadow:none;border:1px solid var(--line)">${ids.map(id => itemRow(B, id, null)).join('')}</div>
      <div class="field"><label>${t('Note for the office (optional)')}</label><textarea id="onote" rows="2" maxlength="400" placeholder="e.g. send with today's delivery">${esc(B.note || '')}</textarea></div>
      <button class="btn full g" data-act="place">${t('Place order')} · ${ids.length} ${t(ids.length > 1 ? 'items' : 'item')}</button>
      <p style="text-align:center;color:var(--mut);font-size:12.5px;margin:10px 0 0">${t('Goes straight to Arpit Marketings. A WhatsApp copy opens after placing.')}</p>`;
  }, { sheet: true, onClose: () => { S.builder = prev; refreshBuilderView(prev); } });
  B.onChange = () => { if (!Object.keys(B.cart).length) R.redraw(); };
};
function refreshBuilderView(B) {
  B.onChange = null;
  $$('[data-row]').forEach(el => { const id = +el.dataset.row; const sx = $('.sx', el); if (sx) sx.innerHTML = stepper(id, B.cart[id] || 0); });
  const bc = $('#bcart'); if (bc) bc.innerHTML = cartBar(B);
}
ACT.place = async el => {
  const B = S.builder; if (!B) return;
  const ids = Object.keys(B.cart).map(Number); if (!ids.length) return;
  B.note = ($('#onote') || {}).value || '';
  el.disabled = true; el.textContent = t('Placing order…');
  try {
    const lines = ids.map(id => ({ item_id: id, qty: B.cart[id] }));
    const res = await api.placeOrder(B.party, lines, B.note); S.mr = null;
    const o = { order_no: res.order_no, party_id: B.party, by_name: S.me.name, by_role: S.me.role, note: B.note, created_at: res.created_at || new Date().toISOString() };
    const ln = ids.map(id => ({ item_name: S.cat.get(id).name, pack: S.cat.get(id).pack, qty: B.cart[id] }));
    const text = orderText(o, ln, pname(B.party), isShop() ? (S.party && S.party.town) : ptown(B.party)) + (isMr() && res.value ? `\nPOB value: ${inr(res.value)}` : '');
    geo('order', B.party, 'order #' + res.order_no);
    const rb = ls.get('am-rebounce-' + B.party, null); if (rb) { ls.del('am-rebounce-' + B.party); api.setBounce(rb, 'reordered').catch(() => {}); }
    B.cart = {}; B.note = ''; saveCart(B);
    const sheet = topOv();
    sheet.draw = () => `<div class="okbox"><div class="tick">✓</div><h3>${t('Order')} #${res.order_no} ${t('placed')}</h3>
      <p style="color:var(--mut)">${ln.length} item${ln.length > 1 ? 's' : ''} for ${esc(pname(B.party))}. ${t('The office can see it now.')}<br>🕒 <b>${whenFull(o.created_at)}</b></p>
      ${!isShop() && res.value ? `<p style="font-size:18px;margin:6px 0 0"><b>${isMr() ? 'POB' : t('Order value')} ${inr(res.value)}</b><br><small style="color:var(--mut)">${t('at the usual selling rate')}${isMr() && ids.some(i => !ownItem(i)) ? ' · ' + t('other companies\' items are not counted') : ''}</small></p>`
        : isMr() ? `<p style="margin:6px 0 0"><small style="color:var(--mut)">${t('Other companies\' items are not counted in your POB.')}</small></p>` : ''}</div>
      <div class="sec">${t('Send a copy of the order')}</div>${sendChoices()}
      <button class="btn full l" data-act="orderdone" style="margin-top:8px">${t('Done')}</button>`;
    sheet.text = text; sheet.redraw();
  } catch (e) { el.disabled = false; el.textContent = 'Place order'; toast(errMsg(e), 4500); }
};
// a copy of the order can go to the office, to any WhatsApp contact or group, or to any other app
function sendChoices() {
  return `<div class="list">
    <div class="row tap" data-act="wacopy"><div class="m"><b>💬 ${t('WhatsApp to the office')}</b><small>${CFG.orderWaShow} · ${t('WhatsApp only, for orders')}</small></div><span style="color:var(--mut)">›</span></div>
    <div class="row tap" data-act="waany"><div class="m"><b>💬 ${t('WhatsApp to someone else')}</b><small>${t('Pick any contact or group')}</small></div><span style="color:var(--mut)">›</span></div>
    <div class="row tap" data-act="txtshare"><div class="m"><b>📤 ${t('Other apps')}</b><small>SMS, Gmail, Telegram…</small></div><span style="color:var(--mut)">›</span></div></div>`;
}
ACT.wacopy = () => { const o = topOv(); if (o && o.text) waTo(CFG.orderWa, o.text); };
ACT.waany = () => { const o = topOv(); if (o && o.text) openExt('https://wa.me/?text=' + encodeURIComponent(o.text)); };
ACT.txtshare = async () => {
  const o = topOv(); if (!o || !o.text) return; const P = window.Capacitor && window.Capacitor.Plugins;
  try {
    if (isNative() && P && P.Share) await P.Share.share({ text: o.text, dialogTitle: t('Send order') });
    else if (navigator.share) await navigator.share({ text: o.text });
    else { await navigator.clipboard.writeText(o.text); toast(t('Copied – paste it anywhere')); }
  } catch (e) { if (!/cancel|abort/i.test(errMsg(e))) toast(errMsg(e), 3500); }
};
ACT.orderdone = () => { if (isShop()) { closeAll(); setTimeout(() => { S.tab = 'myorders'; render(); }, 60); } else closeAll(); };

/* ================= SHOP (retailer) ================= */
VIEW.order = m => {
  if (!S.party) { m.innerHTML = '<div class="card empty">Your shop is not set up yet. Please call the office.</div>'; return; }
  const p = S.party; const B = newBuilder(p.party_id, S.snap); S.builder = B;
  const over = +p.due_90p || 0;
  m.innerHTML = `<div class="card" data-act="tab" data-tab="dues" style="cursor:pointer"><div style="display:flex;align-items:center;gap:10px"><div style="flex:1">
    <small style="color:var(--mut)">${t('Your outstanding')}</small><div style="font-size:22px;font-weight:800">${inr(p.due_total)}</div>
    ${over > 0 ? `<small class="down">${inr(over)} ${t('is over 90 days old')}</small>` : `<small style="color:var(--mut)">${t('Tap to see bills and pay by UPI')}</small>`}</div><span style="font-size:22px;color:var(--mut)">›</span></div></div>
    ${+p.overdue > 0 ? `<div class="hold soft">${inr(p.overdue)} ${t('is past your credit days. Please clear it so your orders are not held.')}</div>` : ''}
    <div id="gbx">${gbShopHtml()}</div>
    <div id="shopx">${S.v6 ? shopExtras() : ''}</div>
    ${builderBody(B)}`;
  drawGbShop();
};
function holdOf(p) {
  if (!p) return null;
  const over = +p.overdue || 0, lim = +p.credit_limit || 0, due = +p.due_total || 0;
  if (over > 0) return `${inr(over)} ${t('is past credit days')} (${p.credit_days || 90} ${t('days')})`;
  if (lim > 0 && due > lim) return `${t('Dues')} ${inr(due)} ${t('are above the credit limit')} ${inr(lim)}`;
  return null;
}
const holdBanner = p => { const h = holdOf(p); return h ? `<div class="hold">⛔ <b>${t('Credit hold')}</b> · ${h}</div>` : ''; };
function duesCard(p) {
  return `<div class="card"><small style="color:var(--mut)">${t('Total outstanding')}</small><div class="bigdue">${inr(p.due_total)}</div>
    <div class="buckets"><div><small>0–30 d</small><b>${num(p.due_0_30)}</b></div><div><small>31–60 d</small><b>${num(p.due_31_60)}</b></div>
    <div><small>61–90 d</small><b>${num(p.due_61_90)}</b></div><div class="${+p.due_90p > 0 ? 'late' : ''}"><small>90+ d</small><b>${num(p.due_90p)}</b></div></div>
    ${p.last_pay ? `<p style="margin:10px 0 0;color:var(--mut);font-size:13px">${t('Last payment')} ${inr(p.last_pay_amt)} ${t('on')} ${dmyY(p.last_pay)}</p>` : ''}</div>`;
}
// FA.WIN bill-wise rows: [label, date, bill amount, due, days, scheme, discount]  (no credit notes anywhere in the app)
// snap.cr: payments not set against any bill (amount > 0) or other entries (amount < 0): [label, date, amount]
const crsOf = snap => ((snap && snap.cr) || []);
const netOf = snap => ((snap && snap.pend) || []).reduce((a, r) => a + r[3], 0) - crsOf(snap).reduce((a, c) => a + c[2], 0);
function creditsBlock(snap) {
  const cr = crsOf(snap); if (!cr.length) return '';
  const bills = ((snap && snap.pend) || []).reduce((a, r) => a + r[3], 0);
  return `<div class="card crs"><div class="crl"><span>${t('Bills due')}</span><b>${inr(bills)}</b></div>
    ${cr.length ? `<small class="crh">${t('Not yet set against any bill')}</small>` + cr.map(c => `<div class="crl"><span>${esc(c[2] < 0 ? t('Other entry') + ': ' + c[0] : c[0])}${c[1] ? ` <small>${dmyY(c[1])}</small>` : ''}</span><b class="${c[2] > 0 ? 'up' : ''}">${c[2] > 0 ? '− ' + inr(c[2]) : '+ ' + inr(-c[2])}</b></div>`).join('') : ''}
    <div class="crl tot"><span>${t('Net due')}</span><b>${inr(Math.max(netOf(snap), 0))}</b></div></div>`;
}
function pendList(snap, limit, pid, rmk) {
  const pend = (snap && snap.pend) || []; if (!pend.length) return crsOf(snap).length ? creditsBlock(snap) : `<div class="card empty">${t('No pending bills 🎉')}</div>`;
  const rows = limit ? pend.slice(0, limit) : pend;
  return `<div class="list">${rows.map(r => { const no = /^Bill /.test(r[0]) ? r[0].slice(5) : ''; return `<div class="row ${no ? 'tap' : ''}" ${no ? `data-act="billno" data-no="${esc(no)}" data-party="${pid}"` : ''}><div class="m"><b>${esc(r[0])}</b><small>${dmyY(r[1])} · bill ${inr(r[2])}${r[3] < r[2] - 1 ? ' · ' + t('part paid') : ''}</small>${rmk && no && rmk[no] ? `<small class="rmk">📝 ${esc(rmk[no])}</small>` : ''}</div>
    <div class="v"><b class="${r[4] > 90 ? 'down' : ''}">${inr(r[3])}</b><small>${r[4]} days</small></div>${no ? '<span style="color:var(--mut)">›</span>' : ''}</div>`; }).join('')}</div>
    ${limit && pend.length > limit ? `<button class="btn full l" data-act="allpend">${t('Show all')} ${pend.length}</button>` : ''}${creditsBlock(snap)}`;
}
VIEW.dues = m => {
  const p = S.party; if (!p) { m.innerHTML = ''; return; }
  m.innerHTML = duesCard(p) + `<div id="myprom">${S.v6 ? myPromBlock() : ''}</div><div class="card"><h3>${t('Pay by UPI')}</h3>
    <img class="qr" src="img/upi_qr.png" alt="Arpit Marketings UPI QR">
    <div style="text-align:center;margin-bottom:10px"><span class="mono" style="font-size:16px;font-weight:700">${CFG.upi}</span><br><small style="color:var(--mut)">${CFG.upiName}</small></div>
    <div class="btns"><button class="btn l" data-act="copyupi">${t('Copy UPI ID')}</button><button class="btn" data-act="upipay">${t('Open UPI app')}</button></div>
    <button class="btn full g" style="margin-top:10px" data-act="ipaid">${t('I have paid – send reference')}</button></div>
    <div class="btns" style="margin-bottom:12px"><button class="btn l" data-act="stmt" data-id="${p.party_id}">📄 ${t('Statement')}</button><button class="btn l" data-act="pdue" data-id="${p.party_id}">🧾 ${t('Due list')}</button></div>
    <div class="sec">${t('Pending bills · tap to see items')}</div>${pendList(S.snap, 0, p.party_id)}`;
};
ACT.copyupi = async () => { try { await navigator.clipboard.writeText(CFG.upi); toast('UPI ID copied'); } catch (e) { toast(CFG.upi); } };
ACT.upipay = () => openExt(`upi://pay?pa=${encodeURIComponent(CFG.upi)}&pn=${encodeURIComponent(CFG.upiName)}&cu=INR&tn=${encodeURIComponent('Party ' + (S.party ? S.party.party_id : ''))}`);
ACT.ipaid = () => collForm(S.party.party_id);
ACT.allpend = async () => { const pid = S.f.pendParty || (S.party && S.party.party_id); const snap = S.f.pendSnap || S.snap; const rmk = (await staffRemarks())[String(pid)] || {}; pushOv(() => ovHead('Pending bills', pname(pid)) + `<main>${pendList(snap, 0, pid, rmk)}</main>`); };
VIEW.bills = async m => {
  const seg = `<div class="chips">${[['bills', '🧾 ' + t('Bill-wise')], ['items', '💊 ' + t('Item-wise')]].map(([k, l]) => `<button class="chip ${(S.f.bview || 'bills') === k ? 'on' : ''}" data-act="bview" data-k="${k}">${l}</button>`).join('')}</div>`;
  if (S.f.bview === 'items') { m.innerHTML = seg + spinner(); try { const d = await purchaseData(S.party.party_id); m.innerHTML = seg + phView(S.party.party_id, d); } catch (e) { m.innerHTML = seg + `<div class="card empty">${esc(errMsg(e))}</div>`; } return; }
  m.innerHTML = seg + spinner();
  let rows = null; try { rows = await api.bills({ party: S.party.party_id, limit: 80 }); } catch (e) { rows = null; }
  if (rows && rows.length) { m.innerHTML = seg + `<div class="sec">${t('Your bills · tap a bill to see items and share PDF')}</div>${billRows(rows)}`; return; }
  const b = (S.snap && S.snap.bills) || [];
  m.innerHTML = seg + `<div class="sec">Recent bills</div>` + (b.length ? `<div class="list">${b.map(r => `<div class="row"><div class="m"><b>Bill ${esc(r[0])}</b><small>${dmyY(r[1])}</small></div><div class="v"><b>${inr(r[2])}</b></div></div>`).join('')}</div>`
    : '<div class="card empty">No bills this year yet.</div>') + `<p style="text-align:center;color:var(--mut);font-size:12.5px">Bills from FA.WIN, updated every hour during office hours.</p>`;
};
function billRows(rows) {
  if (!rows || !rows.length) return '<div class="card empty">No bills yet.</div>';
  return `<div class="list">${rows.map(r => `<div class="row tap" data-act="bill" data-id="${r.bill_id}"><div class="m"><b>Bill ${esc(r.bill_no)}</b><small>${dmyY(r.bill_date)} · ${r.n_lines} item${r.n_lines === 1 ? '' : 's'}${r.dispatch ? ' · 🚚 ' + esc(r.dispatch) : ''}</small></div><div class="v"><b>${inr(r.amount)}</b></div><span style="color:var(--mut)">›</span></div>`).join('')}</div>`;
}
ACT.bill = el => openBill({ id: +el.dataset.id });
ACT.billno = el => openBill({ party: +el.dataset.party, no: el.dataset.no });

/* ---------------- item-wise purchase history: every medicine a shop bought this year - when, how many, rate, bill no., batch, expiry
   (from the shop's own bills; the shop, its salesman and the owner see it) */
const fyStart = () => { const d = new Date(), y = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1; return y + '-04-01'; };
const PH = {};
function purchaseData(party, force) {
  const c = PH[party];
  if (c && !force && Date.now() - c.at < 10 * 60e3) return c.p;
  const p = api.partyBillLines(party).then(bills => {
    const items = new Map();
    // bill lines: [item_id, name, pack, batch, exp, qty, free, mrp, rate, disc %, gst %, amount]
    bills.forEach(b => (b.lines || []).forEach(l => {
      let it = items.get(l[0]);
      if (!it) { it = { id: l[0], name: String(l[1] || ''), pack: String(l[2] || ''), rows: [], qty: 0, free: 0, amt: 0 }; items.set(l[0], it); }
      const r = { bill_id: b.bill_id, no: b.bill_no, date: b.bill_date, batch: l[3] || '', exp: l[4] || '', qty: +l[5] || 0, free: +l[6] || 0, mrp: +l[7] || 0, rate: +l[8] || 0, disc: +l[9] || 0, gst: +l[10] || 0, amt: +l[11] || 0 };
      it.rows.push(r); it.qty += r.qty; it.free += r.free; it.amt += r.amt;
    }));
    items.forEach(it => { it.rows.sort((a, b) => b.date.localeCompare(a.date) || b.bill_id - a.bill_id); it.last = it.rows[0]; it.bills = new Set(it.rows.map(r => r.bill_id)).size; });
    return { party, items, nbills: bills.length };
  });
  PH[party] = { at: Date.now(), p }; p.catch(() => { delete PH[party]; });
  return p;
}
function phFilter(party) { const f = S.f.ph && S.f.ph.party === party ? S.f.ph : (S.f.ph = { party, q: '', sort: 'recent' }); return f; }
function phView(party, d) {
  const f = phFilter(party);
  return `<div class="search"><input data-in="phq" data-party="${party}" placeholder="🔍 ${t('Search a medicine you bought…')}" value="${esc(f.q)}" autocomplete="off"></div>
    <div class="chips">${[['recent', 'Last bought'], ['qty', 'Most bought'], ['az', 'A–Z']].map(([k, l]) => `<button class="chip ${f.sort === k ? 'on' : ''}" data-act="phsort" data-k="${k}" data-party="${party}">${t(l)}</button>`).join('')}</div>
    <div class="sec" style="display:flex;align-items:center;gap:8px"><span style="flex:1">${d.items.size} ${t('medicines')} · ${d.nbills} ${t('bills')} · ${t('since')} ${dmyY(fyStart())}</span>${d.items.size ? `<button class="chip" data-act="phxls" data-party="${party}">📊 Excel</button>` : ''}</div>
    <div id="phl">${phRows(d, f)}</div>`;
}
function phRows(d, f) {
  let a = [...d.items.values()];
  const q = (f.q || '').trim().toUpperCase();
  if (q) a = a.filter(it => it.name.toUpperCase().includes(q) || ((S.cat && S.cat.get(it.id) || {}).salt || '').toUpperCase().includes(q));
  a.sort(f.sort === 'az' ? (x, y) => x.name.localeCompare(y.name) : f.sort === 'qty' ? (x, y) => (y.qty + y.free) - (x.qty + x.free) || x.name.localeCompare(y.name)
    : (x, y) => y.last.date.localeCompare(x.last.date) || x.name.localeCompare(y.name));
  if (!a.length) return `<div class="card empty">${t(q ? 'No medicine with that name in your bills.' : 'No bills this year yet.')}</div>`;
  const n = a.length; a = a.slice(0, 150);
  return `<div class="list">${a.map(it => `<div class="row tap" data-act="phitem" data-id="${it.id}" data-party="${d.party}"><div class="m"><b>${esc(it.name)}</b>
      <small>${esc(it.pack)}${it.pack ? ' · ' : ''}${it.bills} ${t(it.bills === 1 ? 'bill' : 'bills')} · ${num2(it.qty)} ${t('pcs')}${it.free ? ` <span style="color:var(--green)">+${num2(it.free)} ${t('free')}</span>` : ''}</small>${q && S.cat && S.cat.get(it.id) && S.cat.get(it.id).salt ? `<small class="salt">${esc(S.cat.get(it.id).salt)}</small>` : ''}</div>
      <div class="v"><b>₹${fix2(it.last.rate)}</b><small>${dmyY(it.last.date)}</small></div><span style="color:var(--mut)">›</span></div>`).join('')}</div>
    ${n > a.length ? `<p class="mut" style="text-align:center">${n - a.length} ${t('more – search to find them')}</p>` : ''}`;
}
ACT.bview = el => { S.f.bview = el.dataset.k; render(); };
ACT.phsort = el => {
  const party = +el.dataset.party, f = phFilter(party); f.sort = el.dataset.k;
  $$('[data-act="phsort"]').forEach(b => b.classList.toggle('on', b.dataset.k === f.sort));
  purchaseData(party).then(d => { const l = $('#phl'); if (l) l.innerHTML = phRows(d, f); });
};
INP.phq = el => { const party = +el.dataset.party, f = phFilter(party); f.q = el.value; purchaseData(party).then(d => { const l = $('#phl'); if (l) l.innerHTML = phRows(d, f); }); };
// staff: the item-wise list of one party
ACT.phlist = async el => {
  const party = +el.dataset.id;
  const ov = pushOv(o => ovHead(t('Item-wise purchase history'), pname(party)) + `<main>${o.body || spinner()}</main>`);
  try { const d = await purchaseData(party); ov.body = phView(party, d); } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; }
  ov.redraw();
};
ACT.phitem = el => openItemHistory(+el.dataset.party || (S.party && S.party.party_id), +el.dataset.id);
async function openItemHistory(party, id) {
  const c = S.cat && S.cat.get(id);
  const ov = pushOv(o => ovHead(o.title || (c && c.name) || t('Purchase history'), o.sub || '') + `<main>${o.body || spinner()}</main>`);
  try {
    const d = await purchaseData(party), it = d.items.get(id);
    Object.assign(ov, { party, item: it, title: (it && it.name) || (c && c.name) || t('Purchase history'), sub: [(it && it.pack) || (c && c.pack), c && c.company].filter(Boolean).join(' · ') });
    ov.body = it ? phItemBody(party, it) : `<div class="card empty">${t('Not bought this year.')}</div>`;
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; }
  ov.redraw();
}
function phItemBody(party, it) {
  const rates = it.rows.map(r => r.rate).filter(x => x > 0), lo = Math.min(...rates), hi = Math.max(...rates), L = it.last;
  const rows = it.rows.map((r, i) => {
    const prev = it.rows[i + 1], ch = prev && prev.rate > 0 && r.rate > 0 && Math.abs(r.rate - prev.rate) >= 0.005 ? (r.rate > prev.rate ? '<span class="rup">▲</span>' : '<span class="rdn">▼</span>') : '';
    return `<div class="row tap" data-act="bill" data-id="${r.bill_id}"><div class="m"><b>${dmyY(r.date)} · Bill ${esc(r.no)}</b>
      <small>${r.batch ? 'Batch ' + esc(r.batch) : ''}${r.exp ? ' · Exp ' + esc(r.exp) : ''}${r.mrp ? ' · MRP ' + fix2(r.mrp) : ''}</small>
      <small>${t('Rate')} ₹${fix2(r.rate)}${ch}${r.disc ? ' · ' + t('Disc') + ' ' + num2(r.disc) + '%' : ''} · <span style="color:var(--ink);font-weight:800">${t('Net')} ₹${fix2(netR(r))} ${t('incl. GST')}</span> · GST ${num2(r.gst)}%</small></div>
      <div class="v"><b>${num2(r.qty)}${r.free ? ` <span style="color:var(--green)">+${num2(r.free)}</span>` : ''}</b><small>${inr2(r.amt)}</small></div><span style="color:var(--mut)">›</span></div>`;
  }).join('');
  return `<div class="card"><div class="phs">
      <div><small>${t('Bought this year')}</small><b>${num2(it.qty)}</b><small>${it.free ? '+' + num2(it.free) + ' ' + t('free') + ' · ' : ''}${it.bills} ${t(it.bills === 1 ? 'bill' : 'bills')}</small></div>
      <div><small>${t('Last rate')}</small><b>₹${fix2(L.rate)}</b><small>${dmyY(L.date)}</small></div>
      <div><small>${t('Lowest – highest')}</small><b>${rates.length ? (lo === hi ? '₹' + fix2(lo) : '₹' + fix2(lo) + '–' + fix2(hi)) : '–'}</b><small>${t('rate this year')}</small></div></div>
      <div class="phl"><span>${t('Last batch')} <b>${esc(L.batch || '–')}</b></span><span>Exp <b>${esc(L.exp || '–')}</b></span><span>MRP <b>${fix2(L.mrp)}</b></span><span>${t('Total')} <b>${inr(it.amt)}</b></span></div></div>
    <div class="btns" style="margin-bottom:12px"><button class="btn" data-act="phpdf">📄 PDF</button><button class="btn l" data-act="phixls">📊 Excel</button>${!isMr() && S.cat && S.cat.has(it.id) ? `<button class="btn g" data-act="phagain">🛒 ${t('Order again')}</button>` : ''}</div>
    <div class="sec">${t('Every purchase')} (${it.rows.length}) · ${t('tap one to open the bill')}</div>
    <div class="list">${rows}</div>`;
}
ACT.phagain = () => {
  const ov = topOv(), it = ov && ov.item; if (!it) return;
  const party = ov.party, cart = ls.get('am-cart-' + party, {});
  cart[it.id] = Math.max(1, Math.round(it.last.qty || 1)); ls.set('am-cart-' + party, cart);
  toast(`${it.name} – ${cart[it.id]} ${t('pcs')} ${t('added to the order')}`);
  if (isShop()) { closeAll(); setTimeout(() => { S.tab = 'order'; render(); }, 80); }
  else { closeAll(); setTimeout(() => openBuilder(party), 120); }
};
const phLineRow = (r, it) => [d10(r.date), r.no, ...(it ? [it.name, it.pack] : []), r.batch, r.exp, r.qty, r.free || '', r.mrp, r.rate, r.disc || '', Math.round(netR(r) * 1000) / 1000, r.gst, r.amt];
const fileSafe = s => String(s || '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
ACT.phixls = el => {
  const ov = topOv(), it = ov && ov.item; if (!it) return;
  busy(el, () => shareXlsx([[fileSafe(it.name).slice(0, 28) || 'History', [
    ['ARPIT MARKETINGS – purchase history of one item (from app records)'], ['Party', pname(ov.party), 'Code', ov.party], ['Item', it.name, 'Pack', it.pack], [],
    ['Date', 'Bill no.', 'Batch', 'Exp', 'Qty', 'Free', 'MRP', 'Rate', 'Disc %', 'Net rate (with GST)', 'GST %', 'Amount'],
    ...it.rows.map(r => phLineRow(r)), [], ['', 'Total', '', '', it.qty, it.free || '', '', '', '', '', '', Math.round(it.amt * 100) / 100]],
    [11, 10, 13, 7, 7, 6, 9, 9, 7, 9, 7, 11]]], `History_${fileSafe(it.name)}_${ov.party}.xlsx`, it.name));
};
ACT.phxls = el => {
  const party = +el.dataset.party;
  busy(el, async () => {
    const d = await purchaseData(party), its = [...d.items.values()].sort((a, b) => a.name.localeCompare(b.name));
    await shareXlsx([
      ['Item-wise', [['ARPIT MARKETINGS – item-wise purchases since ' + d10(fyStart())], ['Party', pname(party), 'Code', party], [],
        ['Item', 'Pack', 'Bills', 'Qty', 'Free', 'Amount', 'Last bought', 'Last bill', 'Last rate', 'Last batch', 'Last exp'],
        ...its.map(it => [it.name, it.pack, it.bills, it.qty, it.free || '', Math.round(it.amt * 100) / 100, d10(it.last.date), it.last.no, it.last.rate, it.last.batch, it.last.exp])],
        [34, 10, 6, 8, 6, 11, 11, 9, 9, 12, 8]],
      ['Every line', [['Date', 'Bill no.', 'Item', 'Pack', 'Batch', 'Exp', 'Qty', 'Free', 'MRP', 'Rate', 'Disc %', 'Net rate (with GST)', 'GST %', 'Amount'],
        ...its.flatMap(it => it.rows.map(r => phLineRow(r, it)))],
        [11, 10, 34, 10, 13, 7, 7, 6, 9, 9, 7, 9, 7, 11]]], `Purchases_${party}_${fyStart().slice(0, 4)}.xlsx`, 'Purchases');
  });
};
ACT.phpdf = async el => {
  const ov = topOv(), it = ov && ov.item; if (!it) return;
  const lbl = el.textContent; el.disabled = true; el.textContent = 'Making PDF…';
  try {
    await loadPdfLibs();
    const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    pdfHeader(doc, 'PURCHASE HISTORY', pname(ov.party) + '  ·  code ' + ov.party);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text(it.name + (it.pack ? '  (' + it.pack + ')' : ''), 12, 36);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(80);
    doc.text(`Since ${d10(fyStart())}: ${num2(it.qty)} pcs${it.free ? ' + ' + num2(it.free) + ' free' : ''} in ${it.bills} bill${it.bills === 1 ? '' : 's'}  ·  Rs. ${fix2(it.amt)}`, 12, 41.5); doc.setTextColor(16, 35, 46);
    window.autoTable(doc, {
      startY: 45, margin: { top: 33, left: 10, right: 10, bottom: 16 },
      head: [['Date', 'Bill no.', 'Batch', 'Exp', 'Qty', 'Free', 'MRP', 'Rate', 'Disc%', 'Net rate\n(+GST)', 'GST%', 'Amount']],
      body: it.rows.map(r => [d10(r.date), r.no, r.batch, r.exp, num2(r.qty), r.free ? num2(r.free) : '', fix2(r.mrp), fix2(r.rate), r.disc ? num2(r.disc) : '', fix2(netR(r)), num2(r.gst), fix2(r.amt)]),
      foot: [['', 'Total', '', '', num2(it.qty), it.free ? num2(it.free) : '', '', '', '', '', '', fix2(it.amt)]],
      styles: { fontSize: 8, cellPadding: 1.2, lineColor: [220, 225, 232], lineWidth: 0.1 }, headStyles: { fillColor: [2, 51, 74] }, footStyles: { fillColor: [230, 243, 245], textColor: [2, 51, 74] },
      alternateRowStyles: { fillColor: [243, 248, 249] }, columnStyles: { 4: { halign: 'right' }, 5: { halign: 'right' }, 6: { halign: 'right' }, 7: { halign: 'right' }, 8: { halign: 'right' }, 9: { halign: 'right', fontStyle: 'bold' }, 10: { halign: 'right' }, 11: { halign: 'right' } },
      didDrawPage: () => pdfHeader(doc, 'PURCHASE HISTORY', pname(ov.party) + '  ·  code ' + ov.party)
    });
    doc.setFontSize(7.5); doc.setTextColor(110); doc.text('From Arpit Marketings app records (FA.WIN sale bills). The printed bill is the GST invoice.', 12, 287);
    pdfPageNumbers(doc);
    await sharePdf(doc, `History_${fileSafe(it.name)}_${ov.party}.pdf`, it.name);
  } catch (e) { if (!/cancel/i.test(errMsg(e))) toast('Could not make the PDF: ' + errMsg(e), 4500); }
  el.disabled = false; el.textContent = lbl;
};
async function openBill(k) {
  const ov = pushOv(o => ovHead(o.title || 'Bill', o.sub || '') + `<main>${o.body || spinner()}</main>`);
  try {
    const b = k.id ? await api.bill(k.id) : await api.billByNo(k.party, k.no);
    if (!b) { ov.body = '<div class="card empty">Details of this bill are not in the app yet. They are added every hour.</div>'; ov.redraw(); return; }
    ov.bill = b; ov.title = 'Bill ' + b.bill_no; ov.sub = dmyY(b.bill_date) + ' · ' + pname(b.party_id);
    ov.body = billBody(b); ov.redraw();
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; ov.redraw(); }
}
function dispatchCard(b) {
  const ph = (b.dispatch.match(/\d[\d -]{8,}\d/) || [''])[0].replace(/\D/g, '');
  const name = b.dispatch.replace(/\d[\d -]{8,}\d/, '').replace(/[-,\s]+$|^[-,\s]+/g, '').trim();
  return `<div class="card disp"><div style="flex:1"><small>🚚 ${t('Dispatched with')}</small><b>${esc(name || b.dispatch)}</b>${b.bill_time ? `<small>${t('Billed at')} ${esc(b.bill_time)}, ${dmyY(b.bill_date)}</small>` : ''}</div>
    ${ph.length >= 10 ? `<button class="btn l" data-act="call" data-tel="${phone91(ph)}">📞 ${t('Call')}</button>` : ''}</div>`;
}
// net rate of a bill line (owner, 4 Dec 2026): rate less discount, plus GST - what one unit really costs the shop
const netRate = l => (+l[8] || 0) * (1 - (+l[9] || 0) / 100) * (1 + (+l[10] || 0) / 100);
const netR = r => r.rate * (1 - r.disc / 100) * (1 + r.gst / 100);
function billBody(b) {
  const L = b.lines || []; const adj = Math.round((+b.amount - +b.lines_total) * 100) / 100;
  const tr = (l, v, cls = '') => `<div style="display:flex;padding:3px 0"><span style="flex:1;color:var(--mut)">${l}</span><b class="${cls}">${v}</b></div>`;
  return `<div class="card"><div style="display:flex;align-items:center;gap:10px"><div style="flex:1;min-width:0"><b>${esc(pname(b.party_id))}</b><br>
      <small style="color:var(--mut)">Bill ${esc(b.bill_no)} · ${dmyY(b.bill_date)} · ${L.length} item${L.length === 1 ? '' : 's'}</small></div><div style="font-size:20px;font-weight:800">${inr(b.amount)}</div></div></div>
    ${b.dispatch ? dispatchCard(b) : ''}
    <div class="btns" style="margin-bottom:12px"><button class="btn" data-act="billpdf">📄 PDF</button><button class="btn l" data-act="billxls">📊 Excel</button>${isMr() ? '' : `<button class="btn g" data-act="billagain">🛒 ${t('Order again')}</button>`}</div>
    <div class="list">${L.map(l => `<div class="row"><div class="m"><b>${esc(l[1])}</b><small>${esc(l[2])}${l[3] ? ' · Batch ' + esc(l[3]) : ''}${l[4] ? ' · Exp ' + esc(l[4]) : ''}</small>
      <small>MRP ${fix2(l[7])} · Rate ${fix2(l[8])}${l[9] ? ' · Disc ' + l[9] + '%' : ''} · <span style="color:var(--ink);font-weight:800">${t('Net')} ${fix2(netRate(l))} ${t('incl. GST')}</span> · GST ${num2(l[10])}%</small></div>
      <div class="v"><b>${num2(l[5])}${l[6] ? ' <span style="color:var(--green)">+' + num2(l[6]) + ' free</span>' : ''}</b><small>${inr2(l[11])}</small></div></div>`).join('')}</div>
    <div class="card">${tr(t('Gross'), inr2(b.gross))}${+b.disc ? tr(t('Discount'), '− ' + inr2(b.disc)) : ''}${tr('GST', '+ ' + inr2(b.tax))}${tr(t('Items total'), inr2(b.lines_total))}
      ${Math.abs(adj) >= 0.01 ? tr(Math.abs(adj) >= 1 ? 'Adjustment' : 'Round-off', (adj < 0 ? '− ' : '+ ') + inr2(Math.abs(adj))) : ''}
      <div style="border-top:1px solid var(--line);margin-top:6px;padding-top:6px">${tr(`<b style="color:var(--ink)">${t('Bill amount')}</b>`, inr2(b.amount))}</div></div>
    <p style="text-align:center;color:var(--mut);font-size:12px">${t('Copy from FA.WIN records. The printed bill is the GST invoice.')}</p>`;
}
ACT.billagain = () => {
  const b = topOv().bill; if (!b) return;
  const cart = ls.get('am-cart-' + b.party_id, {}); let n = 0;
  (b.lines || []).forEach(l => { if (S.cat.has(l[0]) && l[5] > 0) { cart[l[0]] = Math.round(l[5]); n++; } });
  if (!n) return toast('These items are no longer in the list');
  ls.set('am-cart-' + b.party_id, cart); toast(n + ' items added to the order');
  if (isShop()) { closeAll(); setTimeout(() => { S.tab = 'order'; render(); }, 80); }
  else { closeAll(); setTimeout(() => openBuilder(b.party_id), 120); }
};
let pdfLibs = null;
function loadScript(src) { return new Promise((res, rej) => { const t = document.createElement('script'); t.src = src; t.onload = res; t.onerror = () => rej(new Error('could not load ' + src)); document.head.appendChild(t); }); }
function loadLogo() {
  return fetch('img/logo-pdf.jpg').then(r => r.blob()).then(b => new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(null); fr.readAsDataURL(b); })).catch(() => null);
}
function loadPdfLibs() { if (!pdfLibs) pdfLibs = loadScript('lib/jspdf.umd.min.js').then(() => loadScript('lib/jspdf.plugin.autotable.min.js')).then(loadLogo).then(d => { window._amLogo = d; }).catch(e => { pdfLibs = null; throw e; }); return pdfLibs; }
function billPdf(b) {
  const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' }); const W = 210;
  const p = S.pmap.get(b.party_id) || S.party || {};
  const dfull = iso => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  let x0 = 12;
  if (window._amLogo) { doc.addImage(window._amLogo, 'JPEG', 12, 7, 24, 17.6); x0 = 40; }
  doc.setTextColor(2, 51, 74); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text('ARPIT MARKETINGS', x0, 15);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(80); doc.text(CFG.firmLine, x0, 20.5);
  doc.setTextColor(2, 51, 74); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('BILL DETAILS', W - 12, 15, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(40); doc.text(`Bill No. ${b.bill_no}   Date: ${dfull(b.bill_date)}`, W - 12, 20.5, { align: 'right' });
  // logo colour stripe
  [[58, 182, 194, .22], [68, 146, 158, .22], [219, 38, 27, .14], [229, 121, 23, .18], [157, 46, 26, .12], [229, 121, 23, .12]].reduce((x, [r, g, bl, w]) => { const ww = (W - 24) * w; doc.setFillColor(r, g, bl); doc.rect(x, 28, ww, 1.3, 'F'); return x + ww; }, 12);
  doc.setTextColor(16, 35, 46); doc.setFontSize(10.5); doc.setFont('helvetica', 'bold'); doc.text(pname(b.party_id), 12, 35.5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(80); doc.text([p.town || '', 'Party code ' + b.party_id].filter(Boolean).join('  ·  '), 12, 40.5); doc.setTextColor(16, 35, 46);
  window.autoTable(doc, {
    startY: 44, margin: { left: 8, right: 8 },
    head: [['#', 'Item', 'Pack', 'Batch', 'Exp', 'Qty', 'Free', 'MRP', 'Rate', 'Disc%', 'Net rate\n(+GST)', 'GST%', 'Amount']],
    body: (b.lines || []).map((l, i) => [i + 1, l[1], l[2], l[3], l[4], num2(l[5]), l[6] ? num2(l[6]) : '', fix2(l[7]), fix2(l[8]), l[9] ? num2(l[9]) : '', fix2(netRate(l)), num2(l[10]), fix2(l[11])]),
    styles: { fontSize: 7.3, cellPadding: 1.0, lineColor: [220, 225, 232], lineWidth: 0.1 }, headStyles: { fillColor: [2, 51, 74], fontSize: 7.3 }, alternateRowStyles: { fillColor: [243, 248, 249] },
    columnStyles: { 0: { halign: 'right', cellWidth: 6 }, 1: { cellWidth: 46 }, 5: { halign: 'right' }, 6: { halign: 'right' }, 7: { halign: 'right' }, 8: { halign: 'right' }, 9: { halign: 'right' }, 10: { halign: 'right', fontStyle: 'bold' }, 11: { halign: 'right' }, 12: { halign: 'right' } }
  });
  let y = doc.lastAutoTable.finalY + 6; if (y > 255) { doc.addPage(); y = 20; }
  const rs = n => 'Rs. ' + fix2(n); const adj = Math.round((+b.amount - +b.lines_total) * 100) / 100;
  const rows = [['Gross', rs(b.gross)], ...(+b.disc ? [['Discount', '- ' + rs(b.disc)]] : []), ['GST', '+ ' + rs(b.tax)], ['Items total', rs(b.lines_total)]];
  if (Math.abs(adj) >= 0.01) rows.push([Math.abs(adj) >= 1 ? 'Adjustment' : 'Round-off', (adj < 0 ? '- ' : '+ ') + rs(Math.abs(adj))]);
  doc.setFontSize(9.5);
  rows.forEach(([l, v]) => { doc.text(l, W - 70, y); doc.text(v, W - 12, y, { align: 'right' }); y += 5; });
  doc.setLineWidth(0.3); doc.line(W - 70, y - 2.5, W - 12, y - 2.5); y += 2;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text('Bill amount', W - 70, y); doc.text(rs(b.amount), W - 12, y, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(110);
  doc.text(`Copy of bill ${b.bill_no} from Arpit Marketings app records (FA.WIN). Net rate = rate less discount, plus GST. The printed bill is the GST invoice.`, 12, 287);
  return doc;
}
/* ---------------- files: save PDF / Excel on the phone (Download/ArpitMarketings), open it in the phone's viewer,
   and keep Open / Share / View-here buttons on screen */
const MIME_X = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
async function saveOnPhone(b64, name) {
  const F = window.Capacitor.Plugins.Filesystem; let last;
  const stamp = n => n.replace(/(\.[a-z0-9]+)$/i, '_' + new Date().toTimeString().slice(0, 8).replace(/:/g, '') + '$1');
  const where = [['EXTERNAL_STORAGE', 'Download/ArpitMarketings/', 'Download › ArpitMarketings'], ['DOCUMENTS', 'ArpitMarketings/', 'Documents › ArpitMarketings'], ['EXTERNAL', 'ArpitMarketings/', '']];
  for (const [dir, pre, folder] of where) for (const nm of [name, stamp(name)]) {
    try { const w = await F.writeFile({ path: pre + nm, data: b64, directory: dir, recursive: true }); return { uri: w.uri, folder, name: nm }; }
    catch (e) { last = e; }
  }
  throw last || new Error('Could not save the file');
}
async function openOnPhone(f, mime) {
  const O = window.Capacitor.Plugins.FileOpener; if (!O) throw new Error('no viewer');
  await O.open({ filePath: f.uri, contentType: mime, openWithDefault: true });
}
async function shareFile(b64, name, mime, title, preview) {
  const P = window.Capacitor && window.Capacitor.Plugins;
  if (!(isNative() && P && P.Filesystem)) return webFile(b64, name, mime, title, preview);
  const f = await saveOnPhone(b64, name);
  let opened = true; try { await openOnPhone(f, mime); } catch (e) { opened = false; }
  pushOv(() => `<h3>✅ ${t('Saved on your phone')}</h3>
    <p style="margin:-4px 0 10px;color:var(--mut);font-size:13px;word-break:break-all">${esc(f.name)}${f.folder ? `<br>${t('Folder')}: ${esc(f.folder)}` : ''}</p>
    ${opened ? '' : `<p style="margin:0 0 10px;font-size:13px;color:var(--red)">${t(mime === MIME_X ? 'No app on this phone opens Excel files. Install Google Sheets or WPS Office, or view it here.' : 'No app on this phone opens PDF files. Install Google Drive or a PDF reader, or share it.')}</p>`}
    <div class="list">
      <div class="row tap" data-act="fopen"><div class="m"><b>📂 ${t('Open')}</b><small>${t(mime === MIME_X ? 'In Excel / Sheets / WPS' : 'In the PDF viewer')}</small></div></div>
      ${preview ? `<div class="row tap" data-act="fview"><div class="m"><b>👁 ${t('View here')}</b><small>${t('Inside this app')}</small></div></div>` : ''}
      ${P.Share ? `<div class="row tap" data-act="fshare"><div class="m"><b>📤 ${t('Share')}</b><small>WhatsApp, Gmail, Drive…</small></div></div>` : ''}
    </div><button class="btn full l" data-act="back" style="margin-top:6px">${t('Done')}</button>`, { sheet: true, file: f, mime, title, preview });
}
/* web version (browser, iPhone "Add to Home Screen", computer). A computer downloads the file straight away.
   A phone browser - above all an iPhone, which ignores downloads - gets a sheet: the tap on "Open, save or share"
   is what lets the phone show its own share sheet (Save to Files, Print, WhatsApp...) */
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isPhoneWeb = () => !isNative() && (isIOS() || /Android/i.test(navigator.userAgent));
function b64Blob(b64, mime) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: mime }); }
function webFile(b64, name, mime, title, preview) {
  const blob = b64Blob(b64, mime), url = URL.createObjectURL(blob);
  if (!isPhoneWeb()) {
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    toast(t('Saved in Downloads') + ' – ' + name, 3500); setTimeout(() => URL.revokeObjectURL(url), 120000);
    if (preview) viewSheet(title, preview); return;
  }
  let file = null; try { file = new File([blob], name, { type: mime }); } catch (e) { file = null; }
  const canShare = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] }));
  const x = mime === MIME_X;
  pushOv(() => `<h3>✅ ${t('File ready')}</h3><p style="margin:-4px 0 10px;color:var(--mut);font-size:13px;word-break:break-all">${esc(name)}</p>
    <div class="list">
      ${canShare ? `<div class="row tap" data-act="wshare"><div class="m"><b>📤 ${t(isIOS() ? 'Open, save or share' : 'Share or save')}</b><small>${isIOS() ? t('Save to Files, Print, WhatsApp…') : 'WhatsApp, Gmail, Drive…'}</small></div></div>` : ''}
      ${preview ? `<div class="row tap" data-act="fview"><div class="m"><b>👁 ${t('View here')}</b><small>${t('Inside this app')}</small></div></div>` : ''}
      <div class="row tap" data-act="wopen"><div class="m"><b>📂 ${t('Open')}</b><small>${t(x ? 'In a new tab' : 'In the PDF viewer')}</small></div></div>
      ${!isIOS() ? `<div class="row tap" data-act="wdl"><div class="m"><b>⬇ ${t('Download')}</b><small>${t('To the Downloads folder')}</small></div></div>` : ''}
    </div><button class="btn full l" data-act="back" style="margin-top:6px">${t('Done')}</button>`,
    { sheet: true, wfile: file, url, name, title, preview, onClose: () => setTimeout(() => URL.revokeObjectURL(url), 120000) });
}
ACT.wshare = async () => { const o = topOv(); try { await navigator.share({ files: [o.wfile], title: o.title }); } catch (e) { if (!/abort|cancel/i.test(errMsg(e))) toast(errMsg(e), 3500); } };
ACT.wopen = () => { const o = topOv(); const w = window.open(o.url, '_blank'); if (!w) toast(t('Could not open – use “Open, save or share”'), 3500); };
ACT.wdl = () => { const o = topOv(); const a = document.createElement('a'); a.href = o.url; a.download = o.name; document.body.appendChild(a); a.click(); a.remove(); };
ACT.fopen = () => { const o = topOv(); openOnPhone(o.file, o.mime).catch(() => toast(t('No app on this phone can open this file'), 3500)); };
ACT.fshare = async () => { const o = topOv(); const P = window.Capacitor.Plugins;
  try { await P.Share.share({ title: o.title, text: o.title + ' – Arpit Marketings', files: [o.file.uri], dialogTitle: t('Share') }); } catch (e) { if (!/cancel/i.test(errMsg(e))) toast(errMsg(e), 3500); } };
ACT.fview = () => { const o = topOv(); history.back(); setTimeout(() => viewSheet(o.title, o.preview), 80); };
function viewSheet(title, sheets) {      // in-app look at an Excel file (first 1500 rows of each sheet)
  const hdrRow = aoa => aoa.findIndex(r => r && r.filter(v => typeof v === 'string' && v).length >= 3 && r.every(v => v == null || v === '' || typeof v === 'string'));
  pushOv(() => ovHead(title, t('Excel file – view only')) + `<main>${sheets.map(([sn, aoa]) => { const h = hdrRow(aoa); return `<h3 style="margin:6px 0">${esc(sn)}</h3>
    ${aoa.slice(0, Math.max(h, 0)).filter(r => r && r.some(v => v !== '' && v != null)).map(r => `<p style="margin:0 0 6px;color:var(--mut);font-size:12.5px">${esc(r.filter(v => v !== '' && v != null).join('  ·  '))}</p>`).join('')}
    <div class="xv"><table>${aoa.slice(Math.max(h, 0), 1500).map((r, i) => { const c = i === 0 && h >= 0 ? 'th' : 'td'; return `<tr>${(r || []).map(v => { const n = typeof v === 'number'; return `<${c} class="${n ? 'n' : ''}">${v == null ? '' : esc(n ? (v % 1 ? v.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : Math.abs(v) >= 1000 ? num(v) : String(v)) : String(v))}</${c}>`; }).join('')}</tr>`; }).join('')}</table></div>
    ${aoa.length > 1500 ? `<p class="mut">${t('Showing the first 1,500 rows – open the file for all')} (${aoa.length})</p>` : ''}`; }).join('')}</main>`);
}
async function sharePdf(doc, name, title) { await shareFile(doc.output('datauristring').split(',')[1], name, 'application/pdf', title); }
let xlsxLib = null;
function loadXlsx() { if (!xlsxLib) xlsxLib = loadScript('lib/xlsx.mini.min.js').catch(e => { xlsxLib = null; throw e; }); return xlsxLib; }
async function shareXlsx(sheets, name, title) {   // sheets: [[sheetName, rows (array of arrays), column widths]]
  await loadXlsx();
  const wb = window.XLSX.utils.book_new();
  sheets.forEach(([sn, aoa, cols]) => { const ws = window.XLSX.utils.aoa_to_sheet(aoa); if (cols) ws['!cols'] = cols.map(w => ({ wch: w })); window.XLSX.utils.book_append_sheet(wb, ws, sn.slice(0, 31)); });
  await shareFile(window.XLSX.write(wb, { bookType: 'xlsx', type: 'base64' }), name, MIME_X, title, sheets);
}
async function busy(el, fn) {
  const tx = el.textContent; el.disabled = true; el.textContent = '…';
  try { await fn(); } catch (e) { if (!/cancel/i.test(errMsg(e))) toast(errMsg(e), 4500); }
  el.disabled = false; el.textContent = tx;
}
const d10 = iso => { const [y, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}/${y}`; };
const safeName = x => String(x || '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
function pdfHeader(doc, title, sub) {
  const W = 210; let x0 = 12;
  if (window._amLogo) { doc.addImage(window._amLogo, 'JPEG', 12, 7, 24, 17.6); x0 = 40; }
  doc.setTextColor(2, 51, 74); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text('ARPIT MARKETINGS', x0, 15);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(80); doc.text(CFG.firmLine, x0, 20.5);
  doc.setTextColor(2, 51, 74); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text(title, W - 12, 15, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(40); doc.text(sub, W - 12, 20.5, { align: 'right' });
  [[58, 182, 194, .22], [68, 146, 158, .22], [219, 38, 27, .14], [229, 121, 23, .18], [157, 46, 26, .12], [229, 121, 23, .12]].reduce((x, [r, g, bl, w]) => { const ww = (W - 24) * w; doc.setFillColor(r, g, bl); doc.rect(x, 28, ww, 1.3, 'F'); return x + ww; }, 12);
  doc.setTextColor(16, 35, 46);
}
/* ---------------- short expiry: batches in stock expiring this month or in the next 4 months
   (owner, counter, salesmen: every company; an MR only his own companies - the database decides) */
const monLabel = m => new Date(m + '-01T00:00:00').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
const expMY = d => d ? d.slice(5, 7) + '/' + d.slice(2, 4) : '';
ACT.shortexp = async () => {
  const ov = pushOv(o => o.L ? drawShortExp(o) : ovHead(t('Short expiry list'), '') + `<main>${o.body || spinner()}</main>`, { m: 'all', q: '', se: true });
  try { ov.L = (await api.shortExpiry()).map(r => ({ ...r, qty: +r.qty, mrp: +r.mrp, rate: +r.rate })); }
  catch (e) { ov.body = `<div class="card empty">${esc(/short_expiry|does not exist|schema cache/i.test(errMsg(e)) ? t('The short-expiry list is not switched on yet. Please tell the office.') : errMsg(e))}</div>`; }
  ov.redraw();
};
ACT.mshortexp = () => { history.back(); setTimeout(() => ACT.shortexp(), 80); };
const seOv = () => OV.slice().reverse().find(o => o.se);
function seFilter(o) { const q = (o.q || '').trim().toUpperCase(); return o.L.filter(r => (o.m === 'all' || r.expiry.slice(0, 7) === o.m) && (!q || (r.item_name + ' ' + r.company + ' ' + r.batch).toUpperCase().includes(q))); }
function seRows(o) {
  const L = seFilter(o); if (!L.length) return `<div class="card empty">${t('Nothing expiring in this period.')}</div>`;
  const G = new Map(); L.forEach(r => { const k = r.expiry.slice(0, 7); if (!G.has(k)) G.set(k, []); G.get(k).push(r); });
  return [...G.entries()].map(([k, R]) => `<div class="sec">⏳ ${monLabel(k)} · ${R.length} ${t('batches')} · ${inr(R.reduce((a, r) => a + r.qty * r.rate, 0))}</div>
    <div class="list">${R.slice(0, 300).map(r => `<div class="row"><div class="m"><b>${esc(r.item_name)}</b><small>${esc(r.pack)} · ${esc(r.company)}</small>
      <small>Batch <b style="display:inline;color:var(--ink)">${esc(r.batch)}</b> · Exp ${expMY(r.expiry)} · MRP ${fix2(r.mrp)} · ${t('Rate')} ${fix2(r.rate)}</small></div>
      <div class="v"><b>${num(r.qty)}</b><small>${inr(r.qty * r.rate)}</small></div></div>`).join('')}${R.length > 300 ? `<p class="mut" style="text-align:center">${R.length - 300} ${t('more – in the PDF / Excel')}</p>` : ''}</div>`).join('');
}
function drawShortExp(o) {
  const months = [...new Set(o.L.map(r => r.expiry.slice(0, 7)))].sort(), L = seFilter(o);
  return ovHead(t('Short expiry list'), (isMr() ? (S.me.companies || []).join(', ') : t('All companies')) + ' · ' + t('as on') + ' ' + (S.meta.asof_label || '')) + `<main>
    <div class="card"><div class="phs"><div><small>${t('Batches')}</small><b>${L.length}</b></div><div><small>${t('Items')}</small><b>${new Set(L.map(r => r.item_id)).size}</b></div>
      <div><small>${t('Value')}</small><b>${inr(L.reduce((a, r) => a + r.qty * r.rate, 0))}</b><small>${t('at trade rate')}</small></div></div>
      <div class="phl"><span>${t('Expiring this month and the next 4 months')}</span></div></div>
    <div class="btns" style="margin-bottom:10px"><button class="btn" data-act="sepdf">📄 PDF</button><button class="btn l" data-act="sexls">📊 Excel</button></div>
    <div class="search"><input data-in="seq" placeholder="🔍 ${t('Medicine, company or batch…')}" value="${esc(o.q)}" autocomplete="off"></div>
    <div class="chips">${[['all', t('All')], ...months.map(m => [m, monLabel(m)])].map(([k, l]) => `<button class="chip ${o.m === k ? 'on' : ''}" data-act="sem" data-k="${k}">${l}</button>`).join('')}</div>
    <div id="sel">${seRows(o)}</div></main>`;
}
ACT.sem = el => { const o = seOv(); if (!o) return; o.m = el.dataset.k; o.redraw(); };
INP.seq = el => { const o = seOv(); if (!o) return; o.q = el.value; const l = $('#sel'); if (l) l.innerHTML = seRows(o); };
const seTitle = o => 'Short expiry' + (o.m === 'all' ? '' : ' ' + monLabel(o.m)) + (isMr() ? ' – ' + (S.me.companies || []).join(', ') : '');
ACT.sexls = el => {
  const o = seOv(); if (!o || !o.L) return; const L = seFilter(o);
  busy(el, () => shareXlsx([['Short expiry', [['ARPIT MARKETINGS – ' + seTitle(o) + ' (stock as on ' + (S.meta.asof_label || '') + ')'], [],
    ['Expiry', 'Item', 'Pack', 'Company', 'Batch', 'Qty', 'MRP', 'Rate', 'Value'],
    ...L.map(r => [monLabel(r.expiry.slice(0, 7)), r.item_name, r.pack, r.company, r.batch, r.qty, r.mrp, r.rate, Math.round(r.qty * r.rate * 100) / 100]), [],
    ['', 'Total', '', '', '', L.reduce((a, r) => a + r.qty, 0), '', '', Math.round(L.reduce((a, r) => a + r.qty * r.rate, 0))]],
    [10, 34, 10, 26, 13, 8, 9, 9, 11]]], `Short_Expiry_${todayIso()}.xlsx`, seTitle(o)));
};
ACT.sepdf = el => {
  const o = seOv(); if (!o || !o.L) return; const L = seFilter(o);
  busy(el, async () => {
    await loadPdfLibs(); const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' }), sub = (isMr() ? (S.me.companies || []).join(', ') + '  ·  ' : '') + 'stock as on ' + (S.meta.asof_label || '');
    pdfHeader(doc, 'SHORT EXPIRY', sub);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(2, 51, 74);
    doc.text(`${seTitle(o)}: ${L.length} batches · Rs. ${fix2(L.reduce((a, r) => a + r.qty * r.rate, 0))} at trade rate`, 12, 36); doc.setTextColor(16, 35, 46);
    window.autoTable(doc, {
      startY: 40, margin: { top: 33, left: 10, right: 10, bottom: 16 },
      head: [['Expiry', 'Item', 'Pack', 'Company', 'Batch', 'Qty', 'MRP', 'Rate', 'Value']],
      body: L.map(r => [monLabel(r.expiry.slice(0, 7)), r.item_name, r.pack, r.company, r.batch, num(r.qty), fix2(r.mrp), fix2(r.rate), fix2(r.qty * r.rate)]),
      styles: { fontSize: 7.5, cellPadding: 1.1, lineColor: [220, 225, 232], lineWidth: 0.1 }, headStyles: { fillColor: [2, 51, 74] }, alternateRowStyles: { fillColor: [243, 248, 249] },
      columnStyles: { 0: { cellWidth: 17 }, 1: { cellWidth: 52 }, 3: { cellWidth: 34 }, 5: { halign: 'right' }, 6: { halign: 'right' }, 7: { halign: 'right' }, 8: { halign: 'right' } },
      didDrawPage: () => pdfHeader(doc, 'SHORT EXPIRY', sub)
    });
    pdfPageNumbers(doc);
    await sharePdf(doc, `Short_Expiry_${todayIso()}.pdf`, seTitle(o));
  });
};
function pdfPageNumbers(doc) {
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(8); doc.setTextColor(110); doc.text(`Page ${i} of ${n}`, 198, 290, { align: 'right' }); }
}
ACT.billpdf = async el => {
  const b = topOv().bill; if (!b) return;
  const t = el.textContent; el.disabled = true; el.textContent = 'Making PDF…';
  try {
    await loadPdfLibs();
    await sharePdf(billPdf(b), `Bill_${b.bill_no}_${b.bill_date}.pdf`, 'Bill ' + b.bill_no);
  } catch (e) { if (!/cancel/i.test(errMsg(e))) toast('Could not make the PDF: ' + errMsg(e), 4500); }
  el.disabled = false; el.textContent = t;
};
VIEW.myorders = async m => {
  m.innerHTML = spinner();
  try { const os = await api.orders({ party: S.party.party_id, limit: 40 }); m.innerHTML = `<div class="sec">${t('Your orders')}</div>` + ordersList(os, true); }
  catch (e) { m.innerHTML = `<div class="card empty">${esc(errMsg(e))}</div>`; }
};

/* ================= ORDERS (lists and detail) ================= */
const ST_TAG = { new: '<span class="tag a">New</span>', seen: '<span class="tag">Seen</span>', pushed: '<span class="tag g">In FA.WIN</span>', billed: '<span class="tag g">Billed</span>', cancelled: '<span class="tag x">Cancelled</span>' };
const ST_SHOP = { new: ['a', 'Received'], seen: ['', 'Seen by office'], pushed: ['g', 'Being packed'], billed: ['g', 'Billed'], cancelled: ['x', 'Cancelled'] };
const stTag = st => isShop() ? (ST_SHOP[st] ? `<span class="tag ${ST_SHOP[st][0]}">${t(ST_SHOP[st][1])}</span>` : '') : (ST_TAG[st] || '');
function ordersList(os, mine) {
  if (!os.length) return `<div class="card empty">${t('No orders yet.')}</div>`;
  return `<div class="list">${os.map(o => `<div class="row tap" data-act="order" data-id="${o.id}"><div class="m"><b>#${o.order_no} · ${esc(mine ? (o.lines + (o.lines === 1 ? ' item' : ' items')) : pname(o.party_id))}</b>
    <small>${mine ? '' : esc(o.lines + (o.lines === 1 ? ' item · ' : ' items · '))}${o.by_role === 'retailer' ? (mine ? t('by you') : 'by shop') : 'by ' + esc(o.by_name) + (o.by_role === 'mr' ? ' (MR)' : o.by_role === 'counter' ? ' (counter)' : '')} · ${whenShort(o.created_at)}</small></div><div class="v">${!isShop() && S.ovals && S.ovals.get(o.id) ? `<b>${inr(S.ovals.get(o.id))}</b><br>` : ''}${!isShop() && o.status === 'billed' && S.obill && S.obill.has(o.id) ? `<small style="color:var(--tealT);font-weight:700">${t('billed')} ${inr(S.obill.get(o.id))}</small><br>` : ''}${stTag(o.status)}${!isShop() && S.bmap && S.bmap.get(o.id) ? `<br><span class="tag a">📦 ${S.bmap.get(o.id)} ${t('not supplied')}</span>` : ''}${!isShop() && o.status !== 'billed' && o.status !== 'cancelled' && holdOf(S.pmap.get(o.party_id)) ? '<br><span class="tag r">HOLD</span>' : ''}</div></div>`).join('')}</div>`;
}
ACT.order = async el => {
  const id = +el.dataset.id;
  const ov = pushOv(o => ovHead('Order', '') + `<main>${o.body || spinner()}</main>`);
  try {
    const os = await api.orders({ limit: 200 }); let o = os.find(x => x.id === id);
    if (!o) { const more = await api.orders({ limit: 1000 }); o = more.find(x => x.id === id); }
    const lines = await api.orderLines(id);
    ov.bounces = S.v6 ? await api.bounces({ order: id }).catch(() => []) : [];
    ov.order = o; ov.lines = lines; ov.draw = drawOrderDetail; ov.redraw();
    if (seesAll() && o.status === 'new') { api.setOrderStatus(id, 'seen').then(() => { o.status = 'seen'; S.newCount = Math.max(0, S.newCount - 1); }).catch(() => {}); }
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; ov.redraw(); }
};
function drawOrderDetail(ov) {
  const o = ov.order, L = ov.lines; const mine = o.created_by && S.me && o.created_by === S.me.user_id;
  // owner / counter: any order at any stage; whoever placed it, or the shop for its own shop: until the office enters it in FA.WIN
  const canCancel = o.status !== 'cancelled' && (seesAll() || ((mine || (isShop() && S.party && o.party_id === S.party.party_id)) && (o.status === 'new' || o.status === 'seen')));
  const p = S.pmap.get(o.party_id);
  const bno = o.fawin_ref && /^Bill /.test(o.fawin_ref) ? o.fawin_ref.slice(5) : '';
  return ovHead('Order #' + o.order_no, pname(o.party_id)) + `<main>
    ${!isShop() && o.status !== 'billed' && o.status !== 'cancelled' ? holdBanner(p) : ''}
    ${o.status === 'billed' && (o.billed_bill_id || bno) ? `<button class="btn full g" style="margin-bottom:12px" data-act="${o.billed_bill_id ? 'bill' : 'billno'}" data-id="${o.billed_bill_id || ''}" data-no="${esc(bno)}" data-party="${o.party_id}">🧾 ${t('Billed as')} ${esc(o.fawin_ref)} · ${t('see bill and dispatch')}</button>` : ''}
    <div class="card"><div style="display:flex;align-items:center;gap:8px"><b style="flex:1">${esc(pname(o.party_id))}</b>${/^NOT BILLED/.test(o.fawin_ref || '') ? `<span class="tag r">${t('Not billed – no stock')}</span>` : stTag(o.status)}</div>
    <small style="color:var(--mut)">${esc(ptown(o.party_id))} · code ${o.party_id}<br>By ${esc(o.by_name)}${o.by_role === 'retailer' ? ' (shop)' : ''} · 🕒 ${whenFull(o.created_at)} (${ago(o.created_at)})${o.fawin_ref ? '<br>FA.WIN ref: <b>' + esc(o.fawin_ref) + '</b>' : ''}</small>
    ${o.note ? `<p style="background:var(--amber2);padding:8px 10px;border-radius:10px;margin:10px 0 0">📝 ${esc(o.note)}</p>` : ''}</div>
    <div class="sec">${L.length} item${L.length === 1 ? '' : 's'} · ${num(o.total_qty)} pcs</div>
    ${isMr() ? `<div class="card"><small style="color:var(--mut)">${t('POB of this order')} (${esc((S.me.companies || []).join(', '))})</small><div style="font-size:20px;font-weight:800">${inr(L.reduce((a, l) => a + lineVal(l), 0))}</div></div>` : ''}
    <div class="list">${L.map(l => `<div class="row ${isMr() ? 'tap' : ''}" ${isMr() ? `data-act="mritem" data-id="${l.item_id}"` : ''}><div class="m"><b>${esc(l.item_name)}</b><small>${esc(l.pack)}${!isShop() && S.stock.get(l.item_id) ? ' · stock ' + num(S.stock.get(l.item_id).qty) : ''}${isMr() && !ownItem(l.item_id) ? ' · ' + t('other company') : ''}${l.remark ? ' · ' + esc(l.remark) : ''}</small></div><div class="v"><b>${num(l.qty)}</b>${isMr() && lineVal(l) ? `<small>${inr(lineVal(l))}</small>` : ''}</div></div>`).join('')}</div>
    ${(ov.bounces || []).length ? `<div class="sec">📦 ${t('Not supplied')} (${ov.bounces.length})</div><div class="list">${ov.bounces.map(b => `<div class="row"><div class="m"><b>${esc(b.item_name)}</b><small>${esc(b.pack)} · ${t('ordered')} ${num(b.ordered_qty)}${b.billed_qty ? ' · ' + t('got') + ' ' + num(b.billed_qty) : ''}${b.bill_ref ? ' · ' + esc(b.bill_ref) : ''}</small></div><div class="v">${bounceTag(b)}</div></div>`).join('')}</div>` : ''}
    <div class="btns">
      ${seesAll() && o.status !== 'cancelled' && o.status !== 'billed' ? `<button class="btn g" data-act="ostat" data-st="pushed">Entered in FA.WIN</button><button class="btn" data-act="ostat" data-st="billed">Billed</button>` : ''}
      ${seesAll() && S.v6 && ['new', 'seen', 'pushed'].includes(o.status) ? `<button class="btn r" data-act="onotbilled">${t('Not billed – no stock')}</button>` : ''}
      <button class="btn wa" data-act="oshare">💬 ${t('Send')}</button>
      ${p && p.phone && !isShop() ? `<button class="btn l" data-act="call" data-tel="${phone91(p.phone)}">📞 Call party</button>` : ''}
      ${canCancel ? `<button class="btn r" data-act="ocancel">${t('Cancel order')}</button>` : ''}
    </div></main>`;
}
ACT.oshare = () => { const ov = topOv(); const o = ov.order; const text = orderText(o, ov.lines, pname(o.party_id), ptown(o.party_id));
  pushOv(() => `<h3>${t('Send order')} #${o.order_no}</h3>${sendChoices()}<button class="btn full l" data-act="back" style="margin-top:8px">${t('Close')}</button>`, { sheet: true, text }); };
ACT.ocancel = async () => {
  const ov = topOv(), o = ov.order, late = o.status === 'pushed' || o.status === 'billed';
  if (!confirm(t('Cancel order') + ' #' + o.order_no + '?' + (late ? '\n' + t(o.status === 'billed' ? 'It is already billed in FA.WIN.' : 'It is already entered in FA.WIN.') : '') + (o.created_by !== (S.me && S.me.user_id) ? '\n' + t('Whoever placed it will be told.') : ''))) return;
  try { await api.cancelOrder(o.id); }
  catch (e) { if (!(seesAll() && /not your order|already taken/i.test(errMsg(e)))) return toast(errMsg(e), 4500); try { await api.setOrderStatus(o.id, 'cancelled'); } catch (e2) { return toast(errMsg(e2), 4500); } }
  o.status = 'cancelled'; ov.redraw(); toast(t('Order cancelled'));
};
ACT.ostat = el => {
  const ov = topOv(); const st = el.dataset.st;
  askText(st === 'pushed' ? 'Entered in FA.WIN' : 'Billed', st === 'pushed' ? 'Chalan / order no. in FA.WIN (optional)' : 'Bill no. (optional)', ov.order.fawin_ref || '', async v => {
    try { await api.setOrderStatus(ov.order.id, st, v); ov.order.status = st; if (v) ov.order.fawin_ref = v; ov.redraw(); toast('Saved'); } catch (e) { toast(errMsg(e), 4000); }
  });
};
function askText(title, label, val, cb) {
  pushOv(() => `<h3>${esc(title)}</h3><div class="field"><label>${esc(label)}</label><input id="ask" value="${esc(val)}" autocomplete="off"></div>
    <div class="btns"><button class="btn l" data-act="back">Cancel</button><button class="btn g" data-act="askok">Save</button></div>`, { sheet: true, cb });
}
ACT.askok = () => { const o = topOv(); const v = $('#ask').value.trim(); history.back(); setTimeout(() => o.cb(v), 50); };

VIEW.orders = async m => {
  const f = S.f.ost || 'open';
  const sets = { open: ['new', 'seen'], pushed: ['pushed'], billed: ['billed'], cancelled: ['cancelled'], all: null };
  m.innerHTML = `<div class="chips">${[['open', 'New'], ['pushed', 'In FA.WIN'], ['billed', 'Billed'], ['cancelled', 'Cancelled'], ['all', 'All']].map(([k, l]) => `<button class="chip ${f === k ? 'on' : ''}" data-act="ost" data-k="${k}">${l}</button>`).join('')}</div><div id="ol">${spinner()}</div>`;
  try {
    const os = await api.orders({ status: sets[f], limit: 150 });
    if (seesAll() && f === 'open') { S.newCount = os.filter(o => o.status === 'new').length; const nb = $('#nb'); if (nb) { if (S.newCount) nb.textContent = S.newCount; else nb.remove(); } }
    setVals(await api.orderValues(os.map(o => o.id)).catch(() => []));
    if (!isShop() && S.v6) { const bo = await api.bounces({ status: ['open', 'available'], limit: 2000 }).catch(() => []); S.bmap = new Map(); bo.forEach(b => S.bmap.set(b.order_id, (S.bmap.get(b.order_id) || 0) + 1)); }
    const grp = !isMr() && (S.f.ogrp || 'party') === 'party';
    const nbo = S.bmap ? [...S.bmap.values()].reduce((a, b) => a + b, 0) : 0;
    $('#ol').innerHTML = (seesAll() && S.v6 ? `<button class="hold soft" style="width:100%;text-align:left;border:0;cursor:pointer;margin-bottom:10px" data-act="bounces">📦 ${t('Bounced orders')}${nbo ? ` – <b>${nbo}</b> ${t(nbo === 1 ? 'item not supplied' : 'items not supplied')}` : ''} · ${t('orders with no bill')} ›</button>` : '')
      + `<button class="btn full g" style="margin-bottom:12px" data-act="pickparty" data-for="order">+ ${t('New order')}${seesAll() ? ' – ' + t('any party') : ''}</button>`
      + (isMr() ? '' : `<div class="chips">${[['party', '🏪 ' + t('By party – all orders together')], ['each', t('Each order')]].map(([k, l]) => `<button class="chip ${(S.f.ogrp || 'party') === k ? 'on' : ''}" data-act="ogrp" data-k="${k}">${l}</button>`).join('')}</div>`)
      + (grp ? partyGroups(os, f) : ordersList(os, false));
  } catch (e) { $('#ol').innerHTML = `<div class="card empty">${esc(errMsg(e))}</div>`; }
};
ACT.ost = el => { S.f.ost = el.dataset.k; render(); };
ACT.ogrp = el => { S.f.ogrp = el.dataset.k; render(); };
// one row per party: every order for it (salesman, MRs, the shop, counter) in this list
function partyGroups(os, f) {
  const live = os.filter(o => f === 'cancelled' || o.status !== 'cancelled');
  if (!live.length) return `<div class="card empty">${t('No orders yet.')}</div>`;
  const G = new Map(); live.forEach(o => { let g = G.get(o.party_id); if (!g) G.set(o.party_id, g = { party: o.party_id, os: [] }); g.os.push(o); });
  S.ogroups = G;
  return `<div class="list">${[...G.values()].map(g => {
    const n = g.os.length, val = g.os.reduce((a, o) => a + ((S.ovals && S.ovals.get(o.id)) || 0), 0), lines = g.os.reduce((a, o) => a + (o.lines || 0), 0);
    const who = [...new Set(g.os.map(byShort))], st = g.os.some(o => o.status === 'new') ? 'new' : g.os[0].status;
    return `<div class="row tap" data-act="pcomb" data-party="${g.party}"><div class="m"><b>${holdOf(S.pmap.get(g.party)) && f !== 'billed' ? '<span class="tag r">HOLD</span> ' : ''}${esc(pname(g.party))}</b>
      <small>${n > 1 ? `<span class="tag a">${n} ${t('orders')}</span> ` : ''}${esc(who.join(' · '))} · ${lines} ${t('lines')} · ${ago(g.os[0].created_at)}</small></div>
      <div class="v">${val ? `<b>${inr(val)}</b><br>` : ''}${stTag(st)}${(() => { const nb = S.bmap ? g.os.reduce((a, o) => a + (S.bmap.get(o.id) || 0), 0) : 0; return nb ? `<br><span class="tag a">📦 ${nb} ${t('not supplied')}</span>` : ''; })()}</div></div>`; }).join('')}</div>`;
}
ACT.pcomb = async el => {
  const pid = +el.dataset.party, g = S.ogroups && S.ogroups.get(pid); if (!g) return;
  const os = g.os.slice().sort((a, b) => a.created_at.localeCompare(b.created_at));
  const ov = pushOv(o => ovHead(t('All orders together'), pname(pid)) + `<main>${o.body || spinner()}</main>`, { os, pid, onClose: () => { if (ov.changed) setTimeout(render, 60); } });
  try {
    const ls = await api.orderLinesFor(os.map(o => o.id)), by = new Map(os.map(o => [o.id, o])), M = new Map();
    ls.forEach(l => { const o = by.get(l.order_id); if (!o) return; let x = M.get(l.item_id);
      if (!x) M.set(l.item_id, x = { item_id: l.item_id, name: l.item_name, pack: l.pack, qty: 0, from: [] });
      x.qty += +l.qty; x.from.push({ who: byShort(o), no: o.order_no, qty: +l.qty }); });
    ov.items = [...M.values()].sort((a, b) => a.name.localeCompare(b.name)); ov.text = combText(ov); ov.draw = drawComb; ov.redraw();
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; ov.redraw(); }
};
function drawComb(ov) {
  const os = ov.os, I = ov.items, p = S.pmap.get(ov.pid), dup = I.filter(x => x.from.length > 1).length, qty = I.reduce((a, x) => a + x.qty, 0);
  const open = os.filter(o => o.status !== 'billed' && o.status !== 'cancelled');
  return ovHead(t('All orders together'), pname(ov.pid)) + `<main>${open.length ? holdBanner(p) : ''}
    <div class="card"><b>${esc(pname(ov.pid))}</b><small style="display:block;color:var(--mut)">${esc(ptown(ov.pid))} · code ${ov.pid}</small>
      <div class="list" style="box-shadow:none;margin-top:8px;border:1px solid var(--line)">${os.map(o => `<div class="row tap" data-act="order" data-id="${o.id}"><div class="m"><b>#${o.order_no} · ${esc(byShort(o))}</b><small>${dmy(o.created_at)} · ${hm(o.created_at)} · ${o.lines} ${t(o.lines === 1 ? 'item' : 'items')}</small></div><div class="v">${stTag(o.status)}</div></div>`).join('')}</div>
      ${os.filter(o => o.note).map(o => `<p style="background:var(--amber2);padding:8px 10px;border-radius:10px;margin:8px 0 0">📝 #${o.order_no} ${esc(byShort(o))}: ${esc(o.note)}</p>`).join('')}</div>
    <div class="sec">${I.length} ${t('items')} · ${num(qty)} ${t('pcs')}</div>
    ${dup ? `<div class="hold soft">⚠ ${dup} ${t(dup > 1 ? 'items were' : 'item was')} ${t('ordered by more than one person. The total adds them up – check before billing.')}</div>` : ''}
    <div class="list">${I.map(x => `<div class="row"><div class="m"><b>${esc(x.name)}</b><small>${esc(x.pack || '')}${S.stock.get(x.item_id) ? ' · stock ' + num(S.stock.get(x.item_id).qty) : ''}</small>
      ${os.length > 1 ? `<small class="${x.from.length > 1 ? 'dupl' : ''}">${x.from.map(f => esc(f.who) + ' ' + num(f.qty)).join(' + ')}</small>` : ''}</div><div class="v"><b>${num(x.qty)}</b></div></div>`).join('')}</div>
    <div class="btns" style="margin-top:12px"><button class="btn wa" data-act="cmbsend">💬 ${t('Send')}</button><button class="btn l" data-act="cmbpdf">📄 PDF</button><button class="btn l" data-act="cmbxls">📊 Excel</button></div>
    ${seesAll() && open.length ? `<div class="btns"><button class="btn g" data-act="cmbstat" data-st="pushed">${t('All entered in FA.WIN')}</button><button class="btn" data-act="cmbstat" data-st="billed">${t('All billed')}</button></div>` : ''}
    </main>`;
}
function combText(ov) {
  const os = ov.os, T = [`*All orders together* – ${pname(ov.pid)}${ptown(ov.pid) ? ', ' + ptown(ov.pid) : ''} (code ${ov.pid})`,
    `${os.length} order${os.length > 1 ? 's' : ''}: ` + os.map(o => `#${o.order_no} ${byShort(o)} ${whenShort(o.created_at)}`).join(', '), `Sent: ${whenFull()}`, ''];
  ov.items.forEach((x, i) => T.push(`${i + 1}. ${x.name}${x.pack ? ' (' + x.pack + ')' : ''} — ${x.qty}${x.from.length > 1 ? '  [' + x.from.map(f => f.who + ' ' + f.qty).join(' + ') + ']' : ''}`));
  const notes = os.filter(o => o.note); if (notes.length) { T.push('', 'Notes:'); notes.forEach(o => T.push(`#${o.order_no} ${byShort(o)}: ${o.note}`)); }
  return T.join('\n');
}
const combOv = () => OV.slice().reverse().find(o => o.items && o.os);
ACT.cmbsend = () => { const ov = combOv(); if (!ov) return; pushOv(() => `<h3>${t('Send')} – ${esc(pname(ov.pid))}</h3>${sendChoices()}<button class="btn full l" data-act="back" style="margin-top:8px">${t('Close')}</button>`, { sheet: true, text: ov.text }); };
ACT.cmbpdf = el => { const ov = combOv(); if (!ov) return; busy(el, async () => {
  await loadPdfLibs(); const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(2, 51, 74); doc.text(`${pname(ov.pid)}${ptown(ov.pid) ? ', ' + ptown(ov.pid) : ''} (code ${ov.pid})`, 12, 36);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(60);
  doc.text(doc.splitTextToSize('Orders: ' + ov.os.map(o => `#${o.order_no} ${byShort(o)} ${hm(o.created_at)}`).join(',  '), 186), 12, 41);
  window.autoTable(doc, { startY: 47, margin: { top: 33, left: 12, right: 12, bottom: 16 }, head: [['#', 'ITEM', 'PACK', 'QTY', 'ORDERED BY']],
    body: ov.items.map((x, i) => [i + 1, x.name, x.pack || '', num(x.qty), ov.os.length > 1 ? x.from.map(f => f.who + ' ' + f.qty).join(' + ') : '']),
    styles: { fontSize: 9, cellPadding: 1.4, lineColor: [226, 232, 236], lineWidth: 0.1 }, headStyles: { fillColor: [2, 51, 74], fontSize: 8.5 }, alternateRowStyles: { fillColor: [243, 248, 249] },
    columnStyles: { 0: { halign: 'right', cellWidth: 9 }, 3: { halign: 'right', fontStyle: 'bold', cellWidth: 16 }, 4: { cellWidth: 52, fontSize: 8 } },
    didParseCell: d => { if (d.section === 'body' && d.column.index === 4 && ov.items[d.row.index].from.length > 1) d.cell.styles.textColor = [184, 90, 6]; },
    didDrawPage: () => pdfHeader(doc, 'ORDER – ALL TOGETHER', dmy(new Date().toISOString()) + '  ·  ' + ov.items.length + ' items') });
  let y = doc.lastAutoTable.finalY + 7; const notes = ov.os.filter(o => o.note);
  if (notes.length) { if (y > 270) { doc.addPage(); y = 40; } doc.setFontSize(9.5); doc.setTextColor(16, 35, 46); notes.forEach(o => { const L = doc.splitTextToSize(`Note #${o.order_no} ${byShort(o)}: ${o.note}`, 186); doc.text(L, 12, y); y += L.length * 4.5; }); }
  pdfPageNumbers(doc);
  await sharePdf(doc, `Order_${safeName(pname(ov.pid))}_${new Date().toISOString().slice(0, 10)}.pdf`, 'Order ' + pname(ov.pid));
}); };
ACT.cmbxls = el => { const ov = combOv(); if (!ov) return; busy(el, async () => {
  await shareXlsx([['Order', [['ARPIT MARKETINGS – ALL ORDERS TOGETHER'], ['Party: ' + pname(ov.pid) + (ptown(ov.pid) ? ', ' + ptown(ov.pid) : '') + ' (code ' + ov.pid + ')'],
    ['Orders: ' + ov.os.map(o => `#${o.order_no} ${byShort(o)} ${hm(o.created_at)}`).join(', ')], [],
    ['#', 'Item', 'Pack', 'Qty', 'Ordered by'], ...ov.items.map((x, i) => [i + 1, x.name, x.pack || '', x.qty, x.from.map(f => f.who + ' ' + f.qty).join(' + ')]),
    ...ov.os.filter(o => o.note).map(o => ['', 'Note #' + o.order_no + ' ' + byShort(o), o.note])], [5, 38, 12, 8, 34]]],
    `Order_${safeName(pname(ov.pid))}_${new Date().toISOString().slice(0, 10)}.xlsx`, 'Order ' + pname(ov.pid));
}); };
ACT.cmbstat = el => {
  const ov = combOv(); if (!ov) return; const st = el.dataset.st, open = ov.os.filter(o => o.status !== 'billed' && o.status !== 'cancelled' && o.status !== st);
  if (!open.length) return toast(t('Already done'));
  askText(st === 'pushed' ? t('All entered in FA.WIN') : t('All billed'), st === 'pushed' ? 'Chalan / order no. in FA.WIN (optional)' : 'Bill no. (optional)', '', async v => {
    let ok = 0; for (const o of open) { try { await api.setOrderStatus(o.id, st, v); o.status = st; if (v) o.fawin_ref = v; ok++; } catch (e) { toast(errMsg(e), 4000); break; } }
    if (ok) { ov.changed = true; ov.redraw(); toast(`${ok} ${t(ok > 1 ? 'orders' : 'order')} ${t('updated')}`); }
  });
};

/* ================= PARTIES (staff) ================= */
function partyRows(list) {
  if (!list.length) return '<div class="card empty">No parties match.</div>';
  return `<div class="list">${list.slice(0, 200).map(p => `<div class="row tap" data-act="party" data-id="${p.party_id}"><div class="m"><b>${holdOf(p) ? '<span class="tag r">HOLD</span> ' : ''}${esc(p.name)}</b>
    <small>${esc(p.town)}${p.track ? ' · ' + esc(p.track) : ''}${isOwner() ? ' · ' + esc(SMN[p.sm_id] || '') : ''}</small></div>
    <div class="v"><b class="${+p.due_90p > 0 ? 'down' : ''}">${+p.due_total ? inr(p.due_total) : '–'}</b>${+p.due_90p > 0 ? `<small class="down">90+ ${inr(p.due_90p)}</small>` : p.last_bill ? `<small>last bill ${dmy(p.last_bill)}</small>` : ''}</div></div>`).join('')}</div>
    ${list.length > 200 ? `<p style="text-align:center;color:var(--mut)">Showing 200 of ${list.length}. Type to narrow down.</p>` : ''}`;
}
function filterParties() {
  const q = (S.f.pq || '').trim().toUpperCase(), k = S.f.pk || 'all', sm = S.f.psm ?? -1;
  const cut = new Date(); cut.setDate(cut.getDate() - 30); const c30 = cut.toISOString().slice(0, 10);
  let L = S.parties.filter(p => (!q || (p.name + ' ' + p.town + ' ' + p.track + ' ' + p.party_id).toUpperCase().includes(q))
    && (sm < 0 || p.sm_id === sm)
    && (k === 'all' || (k === 'over' && +p.due_90p > 0) || (k === 'due' && +p.due_total > 0) || (k === 'silent' && p.last_bill && p.last_bill < c30)));
  if (k === 'over') L.sort((a, b) => b.due_90p - a.due_90p); else if (k === 'due') L.sort((a, b) => b.due_total - a.due_total);
  return L;
}
VIEW.parties = m => {
  const k = S.f.pk || 'all', sm = S.f.psm ?? -1;
  m.innerHTML = `<div class="search"><input data-in="pq" placeholder="🔍 ${t('Search party, town or code…')}" value="${esc(S.f.pq || '')}" autocomplete="off"></div>
    <button class="btn full l" style="margin-bottom:10px" data-act="duelist">📋 ${t('Due list by track (running total)')}</button>
    <div class="chips">${[['all', 'All'], ['due', 'Has dues'], ['over', '90+ days'], ['silent', 'No bill 30 d']].map(([a, l]) => `<button class="chip ${k === a ? 'on' : ''}" data-act="pk" data-k="${a}">${t(l)}</button>`).join('')}</div>
    ${isOwner() ? `<div class="chips">${[[-1, 'All salesmen'], [1, 'Chuman'], [2, 'Santosh'], [3, 'Gulshan'], [0, 'Unassigned']].map(([a, l]) => `<button class="chip ${sm === a ? 'on' : ''}" data-act="psm" data-k="${a}">${l}</button>`).join('')}</div>` : ''}
    <div id="pl">${partyRows(filterParties())}</div>`;
};
INP.pq = el => { S.f.pq = el.value; $('#pl').innerHTML = partyRows(filterParties()); };
ACT.pk = el => { S.f.pk = el.dataset.k; render(); };
ACT.psm = el => { S.f.psm = +el.dataset.k; render(); };

ACT.party = async el => openParty(+el.dataset.id);
async function openParty(id) {
  const p = S.pmap.get(id); if (!p) return;
  const ov = pushOv(o => ovHead(p.name, p.town + (p.track ? ' · ' + p.track : '')) + `<main>${o.body || spinner()}</main>`);
  try {
    const [snap, os, bl, allR, prs, bos] = await Promise.all([api.snapParty(id), api.orders({ party: id, limit: 10 }), api.bills({ party: id, limit: 10 }).catch(() => []), staffRemarks(),
      S.v6 ? api.promises({ party: id, limit: 30 }).catch(() => null) : null, S.v6 ? api.bounces({ party: id, status: ['open', 'available'] }).catch(() => null) : null]);
    ov.bs = bos || [];
    const rmk = allR[String(id)] || {};
    ov.snap = snap;
    const us = (snap && snap.usual || []).filter(u => u[3] === 1 && S.cat.has(u[0]));
    const stop = (snap && snap.stopped || []).filter(s => S.cat.has(s[0]));
    const biz = (snap && snap.biz) || [0, 0, 0];
    const vis = await api.visits({ party: id, limit: 5 }).catch(() => []);
    ov.body = `${holdBanner(p)}${isSm() ? checkinCard(id) : ''}<div class="btns" style="margin-bottom:8px"><button class="btn g" data-act="porder" data-id="${id}">🛒 ${t('Take order')}</button>${isCounter() ? '' : `<button class="btn" data-act="pcoll" data-id="${id}">💵 ${t('Payment')}</button>`}</div>
      <div class="btns" style="margin-bottom:12px">${isCounter() ? '' : `<button class="btn l" data-act="visit" data-id="${id}">📍 ${t('Log visit')}</button>`}${S.v6 && !isMr() ? `<button class="btn l" data-act="ppromise" data-id="${id}">🤝 ${t('Promise')}</button>` : ''}<button class="btn l" data-act="stmt" data-id="${id}">📄 ${t('Statement')}</button><button class="btn l" data-act="pdue" data-id="${id}">🧾 ${t('Due list')}</button></div>
      ${isMr() ? '' : `<button class="btn full l" style="margin:-4px 0 12px" data-act="phlist" data-id="${id}">💊 ${t('Item-wise purchase history')}</button>`}
      ${duesCard(p)}
      <div id="pprom">${prs ? partyPromBlock(prs) : ''}</div>
      ${bos && bos.length ? `<div class="sec">📦 ${t('Not supplied – no stock')} (${bos.length})</div>${bos.some(b => b.status === 'available') ? `<button class="btn full g" style="margin-bottom:8px" data-act="breorder" data-party="${id}">🛒 ${t('Order the items back in stock')} (${bos.filter(b => b.status === 'available').length})</button>` : ''}${bounceRows(bos)}` : ''}
      <div class="btns" style="margin-bottom:12px">${p.phone ? `<button class="btn l" data-act="call" data-tel="${phone91(p.phone)}">📞 Call</button>` : ''}
        ${+p.due_total > 0 && p.phone ? `<button class="btn wa" data-act="remind" data-id="${id}">💬 Due reminder</button>` : ''}</div>
      <div class="card"><h3>Business<span class="r">${SMN[p.sm_id] || ''}</span></h3><div class="buckets" style="grid-template-columns:repeat(3,1fr)">
        <div><small>Last 30 d</small><b>${num(biz[0])}</b></div><div><small>Avg/month before</small><b>${num(biz[1])}</b></div><div><small>Last year</small><b>${num(biz[2])}</b></div></div>
        <p style="margin:8px 0 0;color:var(--mut);font-size:13px">Last bill ${p.last_bill ? dmyY(p.last_bill) : '–'}${p.cash_party ? ' · cash party' : ''}</p></div>
      ${us.length ? `<div class="sec">Due to order now (${us.length})</div><div class="list">${us.slice(0, 15).map(u => { const c = S.cat.get(u[0]); return `<div class="row"><div class="m"><b>${esc(c.name)}</b><small>${esc(c.pack)} · usually ${u[1]} · last ${dmy(u[4])}</small></div></div>`; }).join('')}</div>` : ''}
      ${stop.length ? `<div class="sec">Stopped buying</div><div class="list">${stop.slice(0, 10).map(s => { const c = S.cat.get(s[0]); return `<div class="row"><div class="m"><b>${esc(c.name)}</b><small>${esc(c.pack)} · ${s[1] ? 'last ' + dmy(s[1]) : 'bought last year (' + s[2] + ')'}</small></div></div>`; }).join('')}</div>` : ''}
      <div class="sec">Pending bills</div>${pendList(snap, 8, id, rmk)}
      <div class="sec">Recent bills</div>${billRows(bl.slice(0, 10))}
      <div class="sec">Recent orders</div>${ordersList(os, false)}
      ${vis.length ? `<div class="sec">${t('Recent visits')}</div>${visitRows(vis, true)}` : ''}`;
    S.f.pendParty = id; S.f.pendSnap = snap;
    ov.redraw();
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; ov.redraw(); }
}
ACT.porder = el => openBuilder(+el.dataset.id, topOv().snap);
ACT.pcoll = el => collForm(+el.dataset.id);
ACT.remind = el => {
  const id = +el.dataset.id, p = S.pmap.get(id), snap = topOv().snap; const pend = (snap && snap.pend) || [];
  const t = [`Namaste ${p.name},`, `Arpit Marketings – outstanding as of ${S.meta.asof_label}: *${inr(p.due_total)}*`, ''];
  if (pend.length) { t.push('Pending bills:'); pend.slice(0, 15).forEach(r => t.push(`• ${r[0]} (${dmyY(r[1])}) ${inr(r[3])}${r[3] < r[2] - 1 ? ' of ' + inr(r[2]) : ''}`)); if (pend.length > 15) t.push(`…and ${pend.length - 15} more`); t.push(''); }
  const cr = crsOf(snap).filter(c => c[2] > 0); if (cr.length) { t.push('Received, not yet set against a bill: ' + cr.slice(0, 5).map(c => inr(c[2]) + (c[1] ? ' (' + dmyY(c[1]) + ')' : '')).join(', ')); t.push(''); }
  t.push(`Pay by UPI: ${CFG.upi}`, 'Thank you 🙏');
  waTo(phone91(p.phone), t.join('\n'));
};
async function openBuilder(id, snap) {
  if (!snap) snap = await api.snapParty(id).catch(() => null);
  const B = newBuilder(id, snap); const prev = S.builder;
  pushOv(() => ovHead('Order · ' + pname(id), ptown(id)) + `<main>${holdBanner(S.pmap.get(id))}${builderBody(B)}</main>`, { onClose: () => { S.builder = prev; } });
  S.builder = B;
  if (isOwner()) loadPartyRates(B);
  if (!isShop()) loadOpenOrders(B);
}
ACT.pickparty = el => {
  const purpose = el.dataset.for, item = +el.dataset.item || 0;
  pushOv(o => ovHead(purpose === 'order' ? 'New order – choose party' : 'Payment – choose party') + `<main><div class="search"><input data-in="ppq" placeholder="🔍 Search party…" autocomplete="off"></div><div id="ppl">${pickRows('', purpose)}</div></main>`, { purpose, item });
};
function pickRows(q, purpose) {
  q = q.trim().toUpperCase();
  const L = S.parties.filter(p => !q || (p.name + ' ' + p.town + ' ' + p.party_id).toUpperCase().includes(q)).slice(0, 80);
  return `<div class="list">${L.map(p => `<div class="row tap" data-act="picked" data-id="${p.party_id}" data-for="${purpose}"><div class="m"><b>${esc(p.name)}</b><small>${esc(p.town)}</small></div><div class="v">${!isMr() && +p.due_total ? inr(p.due_total) : ''}</div></div>`).join('')}</div>`;
}
INP.ppq = el => { $('#ppl').innerHTML = pickRows(el.value, topOv().purpose); };
ACT.picked = el => { const id = +el.dataset.id, f = el.dataset.for, item = (topOv() || {}).item || 0; history.back(); setTimeout(() => f === 'order' ? orderFor(id, item) : collForm(id), 80); };
async function orderFor(id, item) {
  await openBuilder(id, isMr() ? { usual: [] } : undefined);
  if (item && S.builder && S.cat.has(item)) { S.builder.cart[item] = S.builder.cart[item] || 1; saveCart(S.builder); const o = topOv(); if (o) o.redraw(); }
}

// office remarks on pending bills (staff only; shops never receive them)
async function staffRemarks() {
  if (isShop()) return {};
  if (S.rmk) return S.rmk;
  if (isSm()) { S.rmk = (S.smSnap && S.smSnap.remarks) || {}; return S.rmk; }
  const rows = await api.snapSmAll().catch(() => []); S.rmk = {};
  rows.forEach(r => Object.assign(S.rmk, (r.data && r.data.remarks) || {}));
  return S.rmk;
}

/* ================= DUE LIST BY TRACK (like FA.WIN's due list, with running total) ================= */
function trackStats() {
  const m = new Map();
  S.parties.forEach(p => { if (+p.due_total <= 0) return; const k = p.track || 'No track'; const o = m.get(k) || { n: 0, due: 0, over: 0 }; o.n++; o.due += +p.due_total; o.over += +p.due_90p; m.set(k, o); });
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}
ACT.duelist = () => {
  const ts = trackStats();
  pushOv(() => ovHead('Due list by track', 'Data up to ' + (S.meta.asof_label || '')) + `<main><div class="sec">Choose a track</div>
    ${ts.length ? `<div class="list">${ts.map(([t, o]) => `<div class="row tap" data-act="dltrack" data-t="${esc(t)}"><div class="m"><b>${esc(t)}</b><small>${o.n} part${o.n === 1 ? 'y' : 'ies'} with dues</small></div>
      <div class="v"><b>${inr(o.due)}</b>${o.over > 0 ? `<small class="down">90+ ${inr(o.over)}</small>` : ''}</div><span style="color:var(--mut)">›</span></div>`).join('')}</div>` : '<div class="card empty">No dues 🎉</div>'}</main>`);
};
ACT.dltrack = async el => {
  const t = el.dataset.t;
  const ps = S.parties.filter(p => (p.track || 'No track') === t && +p.due_total > 0)
    .sort((a, b) => (a.town || '').localeCompare(b.town || '') || a.name.localeCompare(b.name));
  const ov = pushOv(o => ovHead(t, `Due list as on ${S.meta.asof_label} · ${ps.length} parties`) + `<main>${o.body || spinner()}</main>`, { track: t, ps });
  try {
    const [rows, rk] = await Promise.all([api.snapParties(ps.map(p => p.party_id)), staffRemarks()]);
    ov.snaps = new Map(rows.map(r => [r.party_id, r.data])); ov.rmk = rk; ov.body = dueListBody(ov); ov.redraw();
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; ov.redraw(); }
};
function dueListBody(ov) {
  let tot = 0, over = 0, nb = 0;
  const blocks = ov.ps.map(p => {
    const pend = (ov.snaps.get(p.party_id) || {}).pend || []; let run = 0; const rk = (ov.rmk || {})[String(p.party_id)] || {};
    const rows = pend.map(r => {
      run += r[3]; nb++; if (r[4] > 90) over += r[3];
      const no = /^Bill /.test(r[0]) ? r[0].slice(5) : '';
      const x = [r[5] ? 'Sch ' + fix2(r[5]) : '', r[6] ? 'Disc ' + fix2(r[6]) : ''].filter(Boolean).join(' · ');
      return `<tr ${no ? `class="tap" data-act="billno" data-no="${esc(no)}" data-party="${p.party_id}"` : ''}><td>${dmyY(r[1])}</td>
        <td>${esc(no ? 'Inv ' + no : r[0])}${r[3] < r[2] - 1 ? `<small> of ${num(r[2])}</small>` : ''}${x ? `<small class="dl-x">${x}</small>` : ''}${no && rk[no] ? `<small class="rmk">📝 ${esc(rk[no])}</small>` : ''}</td>
        <td class="n">${num(r[3])}</td><td class="n"><b>${num(run)}</b></td><td class="n ${r[4] > 90 ? 'down' : ''}">${r[4]}</td></tr>`;
    }).join('');
    const snap = ov.snaps.get(p.party_id) || {}; let extra = '';
    crsOf(snap).forEach(c => { run -= c[2]; extra += `<tr class="dl-c"><td>${c[1] ? dmyY(c[1]) : ''}</td><td>${esc(c[2] < 0 ? t('Other entry') + ': ' + c[0] : c[0])}</td><td class="n">${c[2] > 0 ? '−' + num(c[2]) : num(-c[2])}</td><td class="n"><b>${num(run)}</b></td><td></td></tr>`; });
    tot += run;
    return `<div class="card dl"><div class="dl-h" data-act="party" data-id="${p.party_id}"><div><b>${esc(p.name)}</b><small>${esc(p.town)}${isOwner() ? ' · ' + esc(SMN[p.sm_id] || '') : ''}</small></div>
      <div class="v"><b>${inr(run)}</b><small>balance</small></div></div>
      <small class="dl-lp">${p.last_pay ? `Last payment ${dmyY(p.last_pay)} · ${inr(p.last_pay_amt)}` : 'No payment recorded this year'}</small>
      <table><thead><tr><th>Date</th><th>Invoice</th><th class="n">Due</th><th class="n">Running</th><th class="n">Days</th></tr></thead><tbody>${rows}${extra}</tbody></table></div>`;
  }).join('');
  ov.totals = { tot, over, nb };
  return `<div class="card"><small style="color:var(--mut)">Track total · ${ov.ps.length} parties · ${nb} bills</small><div class="bigdue" style="margin:2px 0">${inr(tot)}</div>
    ${over ? `<small class="down">Over 90 days ${inr(over)}</small>` : ''}
    <div class="btns" style="margin-top:10px"><button class="btn" data-act="dlpdf">📄 PDF</button><button class="btn g" data-act="dlxls">📊 Excel</button></div></div>${blocks}`;
}
ACT.dlpdf = el => { const ov = topOv(); if (ov && ov.snaps) busy(el, async () => { const doc = await dueListPdf(ov.ps, ov.snaps, ov.rmk, ov.track); await sharePdf(doc, `Due_List_${safeName(ov.track)}_${S.meta.asof || ''}.pdf`, 'Due list – ' + ov.track); }); };
ACT.dlxls = el => { const ov = topOv(); if (ov && ov.snaps) busy(el, () => dueListXlsx(ov.ps, ov.snaps, ov.rmk, ov.track)); };
function dueListRows(ps, snaps, rmk) {
  const rows = [];
  ps.forEach(p => { const snap = snaps.get(p.party_id) || {}; const pend = snap.pend || []; const rk = (rmk || {})[String(p.party_id)] || {}; let run = 0;
    pend.forEach(r => { run += r[3]; const no = /^Bill /.test(r[0]) ? r[0].slice(5) : ''; rows.push([p.name, p.town || '', d10(r[1]), no ? 'Inv No.' + no : r[0], r[2], r[3], run, r[4], r[5] || 0, r[6] || 0, (no && rk[no]) || '']); });
    crsOf(snap).forEach(c => { run -= c[2]; rows.push([p.name, p.town || '', c[1] ? d10(c[1]) : '', (c[2] < 0 ? 'Other entry: ' : 'Not set against bills: ') + c[0], '', -c[2], run, '', '', '', '']); }); });
  return rows;
}
async function dueListXlsx(ps, snaps, rmk, title) {
  const rows = dueListRows(ps, snaps, rmk); const tot = ps.reduce((a, p) => a + netOf(snaps.get(p.party_id) || {}), 0);
  const aoa = [['ARPIT MARKETINGS – Due list as on ' + S.meta.asof_label + ' – ' + title], [], ['Party', 'Town', 'Bill date', 'Invoice', 'Bill amount', 'Due balance', 'Running total (party)', 'Days', 'Scheme', 'Discount', 'Remark'], ...rows, [], ['TOTAL', '', '', '', '', tot]];
  await shareXlsx([['Due list', aoa, [34, 16, 11, 30, 12, 12, 14, 6, 9, 9, 22]]], `Due_List_${safeName(title)}_${S.meta.asof || ''}.xlsx`, 'Due list – ' + title);
}
async function dueListPdf(ps, snaps, rmk, track) {
    await loadPdfLibs();
    const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const ov = { ps, snaps, rmk, track };
    const rs = n => fix2(n);
    const body = []; let tot = 0, nb = 0, over = 0;
    ov.ps.forEach(p => {
      const snap = ov.snaps.get(p.party_id) || {}; const pend = snap.pend || []; if (!pend.length && !crsOf(snap).length) return; const rk = (ov.rmk || {})[String(p.party_id)] || {};
      const bal = netOf(snap);
      body.push([{ content: (p.last_pay ? `Last Payment Date : ${d10(p.last_pay)}   Amount : ${rs(p.last_pay_amt)}` : 'No payment this year') + `     A/c Balance : ${rs(bal)}`, colSpan: 8, styles: { fontSize: 7.5, textColor: [11, 85, 115], fillColor: [240, 247, 248], cellPadding: { top: 2, bottom: 0.6, left: 1.5, right: 1.5 } } }]);
      body.push([{ content: `A/c OF : ${p.name}${p.town ? ', ' + p.town : ''}`, colSpan: 8, styles: { fontStyle: 'bold', fontSize: 9, fillColor: [240, 247, 248], cellPadding: { top: 0.6, bottom: 1.6, left: 1.5, right: 1.5 } } }]);
      let run = 0;
      pend.forEach(r => {
        run += r[3]; nb++; if (r[4] > 90) over += r[3];
        const no = /^Bill /.test(r[0]) ? r[0].slice(5) : '';
        body.push([d10(r[1]), (no ? 'Inv No.' + no : r[0]) + (r[3] < r[2] - 1 ? ` Ag (${num(r[2])})` : ''), rs(r[3]), rs(run),
          { content: String(r[4]), styles: r[4] > 90 ? { textColor: [219, 38, 27], fontStyle: 'bold' } : {} }, r[5] ? rs(r[5]) : '', r[6] ? rs(r[6]) : '', (no && rk[no]) || '']);
      });
      const cst = { textColor: [11, 85, 115], fontStyle: 'italic' };
      crsOf(snap).forEach(c => { run -= c[2]; body.push([c[1] ? d10(c[1]) : '', { content: (c[2] < 0 ? 'Other entry: ' : 'Not set against bills: ') + c[0], styles: cst }, (c[2] > 0 ? '-' : '') + rs(Math.abs(c[2])), rs(run), '', '', '', '']); });
      tot += run;
    });
    const sub = `Due list as on ${S.meta.asof_label}  ·  ${ov.track}`;
    window.autoTable(doc, {
      startY: 33, margin: { top: 33, left: 10, right: 10, bottom: 14 },
      head: [['DATE', 'INVOICE DETAILS', 'DUE BALANCE', 'RUNNING TOTAL', 'DAYS', 'SCHEME', 'DISCOUNT', 'REMARK']], body,
      styles: { fontSize: 8, cellPadding: 1.1, lineColor: [226, 232, 236], lineWidth: 0.1 }, headStyles: { fillColor: [2, 51, 74], fontSize: 7.5 },
      columnStyles: { 0: { cellWidth: 18 }, 1: { cellWidth: 42 }, 2: { halign: 'right', cellWidth: 21 }, 3: { halign: 'right', fontStyle: 'bold', cellWidth: 23 }, 4: { halign: 'right', cellWidth: 10 }, 5: { halign: 'right', cellWidth: 15 }, 6: { halign: 'right', cellWidth: 17 }, 7: { cellWidth: 'auto', fontSize: 7, textColor: [120, 60, 10] } },
      didDrawPage: () => pdfHeader(doc, 'DUE LIST', sub)
    });
    let y = doc.lastAutoTable.finalY + 7; if (y > 270) { doc.addPage(); pdfHeader(doc, 'DUE LIST', sub); y = 40; }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(2, 51, 74);
    doc.text(`Track total: Rs. ${fix2(tot)}`, 198, y, { align: 'right' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(80);
    doc.text(`${ov.ps.length} parties  ·  ${nb} bills  ·  over 90 days Rs. ${fix2(over)}`, 198, y + 5, { align: 'right' });
    pdfPageNumbers(doc);
    return doc;
}
// one shop's due list with running total (shop itself, salesman, owner, counter)
ACT.pdue = async el => {
  const id = +el.dataset.id; const p = S.pmap.get(id) || S.party;
  const snap = isShop() ? S.snap : (topOv() && topOv().snap) || await api.snapParty(id);
  const rk = isShop() ? {} : await staffRemarks();
  pushOv(() => `<h3>🧾 ${t('Due list')} – ${esc(p.name)}</h3><p style="margin:-6px 0 12px;color:var(--mut)">${t('Pending bills with running total, as on')} ${esc(S.meta.asof_label)}</p>
    <div class="btns"><button class="btn" data-act="pduepdf">📄 PDF</button><button class="btn g" data-act="pduexls">📊 Excel</button></div>`, { sheet: true, ps: [p], snaps: new Map([[id, snap || {}]]), rmk: rk, track: p.name });
};
ACT.pduepdf = el => { const o = topOv(); busy(el, async () => { const doc = await dueListPdf(o.ps, o.snaps, o.rmk, o.track); await sharePdf(doc, `Due_List_${safeName(o.track)}_${S.meta.asof}.pdf`, 'Due list – ' + o.track); }); };
ACT.pduexls = el => { const o = topOv(); busy(el, () => dueListXlsx(o.ps, o.snaps, o.rmk, o.track)); };

/* ================= ACCOUNT STATEMENT (ledger) ================= */
ACT.stmt = async el => {
  const id = +el.dataset.id;
  const ov = pushOv(o => ovHead(t('Account statement'), pname(id)) + `<main>${o.body || spinner()}</main>`, { party: id, per: 'year' });
  try {
    const L = await api.ledger(id);
    if (!L) { ov.body = `<div class="card empty">${t('The statement is not ready yet. It updates every hour.')}</div>`; ov.redraw(); return; }
    ov.L = L; ov.draw = drawStmt; ov.redraw();
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; ov.redraw(); }
};
const drcr = v => fix2(Math.abs(v)) + (v >= 0 ? ' Dr' : ' Cr');
function stmtData(ov) {
  const L = ov.L, now = new Date(S.meta.asof ? S.meta.asof + 'T00:00:00' : Date.now());
  const fy = (now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1) + '-04-01';
  const start = ov.per === 'm3' ? new Date(now.getTime() - 89 * 864e5).toISOString().slice(0, 10) : ov.per === 'm1' ? S.meta.asof.slice(0, 8) + '01' : fy;
  let bal = +L.opening, open = null; const rows = []; let dr = 0, cr = 0;
  for (const e of L.entries) {
    if (e[0] < start) { bal += e[4] - e[5]; continue; }
    if (open === null) open = bal;
    bal += e[4] - e[5]; dr += e[4]; cr += e[5]; rows.push([...e, bal]);
  }
  if (open === null) open = bal;
  return { start, end: S.meta.asof, open, close: bal, rows, dr, cr };
}
const partic = e => { const n = e[3] && !/^Inv No\./i.test(e[3]) ? ' · ' + e[3] : ''; return `${t(e[1])} ${e[2]}${n}`; };
function drawStmt(ov) {
  const d = stmtData(ov);
  return ovHead(t('Account statement'), pname(ov.party)) + `<main>
    <div class="chips">${[['year', 'This year'], ['m3', 'Last 3 months'], ['m1', 'This month']].map(([k, l]) => `<button class="chip ${ov.per === k ? 'on' : ''}" data-act="stper" data-k="${k}">${t(l)}</button>`).join('')}</div>
    <div class="card"><small style="color:var(--mut)">${dmyY(d.start)} – ${dmyY(d.end)}</small>
      <div style="display:flex;gap:10px;margin-top:6px"><div style="flex:1"><small style="color:var(--mut)">${t('Opening')}</small><b style="display:block">${drcr(d.open)}</b></div>
      <div style="flex:1;text-align:right"><small style="color:var(--mut)">${t('Closing')}</small><b style="display:block;font-size:18px">${drcr(d.close)}</b></div></div>
      <div class="btns" style="margin-top:10px"><button class="btn" data-act="stpdf">📄 PDF</button><button class="btn g" data-act="stxls">📊 Excel</button></div></div>
    <div class="card dl"><table><thead><tr><th>${t('Date')}</th><th>${t('Particulars')}</th><th class="n">${t('Debit')}</th><th class="n">${t('Credit')}</th><th class="n">${t('Balance')}</th></tr></thead><tbody>
      <tr><td></td><td><b>${t('Opening balance')}</b></td><td></td><td></td><td class="n"><b>${drcr(d.open)}</b></td></tr>
      ${d.rows.map(e => `<tr ${e[1] === 'Sale' ? `class="tap" data-act="billno" data-no="${esc(e[2])}" data-party="${ov.party}"` : ''}><td>${dmy(e[0])}</td><td>${esc(partic(e))}</td><td class="n">${e[4] ? num2(e[4]) : ''}</td><td class="n">${e[5] ? num2(e[5]) : ''}</td><td class="n">${drcr(e[6])}</td></tr>`).join('')}
      <tr><td></td><td><b>${t('Closing balance')}</b></td><td class="n"><b>${num2(d.dr)}</b></td><td class="n"><b>${num2(d.cr)}</b></td><td class="n"><b>${drcr(d.close)}</b></td></tr>
    </tbody></table></div>
    <p style="text-align:center;color:var(--mut);font-size:12px">${t('From FA.WIN records, up to')} ${esc(S.meta.asof_label || '')}.</p></main>`;
}
ACT.stper = el => { const o = topOv(); o.per = el.dataset.k; o.redraw(); };
ACT.stpdf = async el => {
  const ov = topOv(); if (!ov || !ov.L) return;
  const tx = el.textContent; el.disabled = true; el.textContent = '…';
  try {
    await loadPdfLibs();
    const d = stmtData(ov), p = S.pmap.get(ov.party) || S.party || {};
    const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const d10 = iso => { const [y, m, dd] = String(iso).split('-'); return `${dd}/${m}/${y}`; };
    const sub = `${d10(d.start)} to ${d10(d.end)}`;
    const body = [[{ content: '', colSpan: 1 }, { content: 'Opening balance', styles: { fontStyle: 'bold' } }, '', '', '', { content: drcr(d.open), styles: { fontStyle: 'bold' } }]];
    d.rows.forEach(e => body.push([d10(e[0]), `${e[1]}${e[3] && !/^Inv No\./i.test(e[3]) ? ' - ' + e[3] : ''}`, e[2], e[4] ? fix2(e[4]) : '', e[5] ? fix2(e[5]) : '', drcr(e[6])]));
    body.push(['', { content: 'Closing balance', styles: { fontStyle: 'bold' } }, '', { content: fix2(d.dr), styles: { fontStyle: 'bold' } }, { content: fix2(d.cr), styles: { fontStyle: 'bold' } }, { content: drcr(d.close), styles: { fontStyle: 'bold' } }]);
    window.autoTable(doc, {
      startY: 46, margin: { top: 33, left: 10, right: 10, bottom: 14 }, head: [['DATE', 'PARTICULARS', 'VCH NO', 'DEBIT', 'CREDIT', 'BALANCE']], body,
      styles: { fontSize: 8, cellPadding: 1.2, lineColor: [226, 232, 236], lineWidth: 0.1 }, headStyles: { fillColor: [2, 51, 74], fontSize: 7.5 },
      alternateRowStyles: { fillColor: [243, 248, 249] },
      columnStyles: { 0: { cellWidth: 20 }, 2: { cellWidth: 18 }, 3: { halign: 'right', cellWidth: 24 }, 4: { halign: 'right', cellWidth: 24 }, 5: { halign: 'right', cellWidth: 28 } },
      didDrawPage: () => pdfHeader(doc, 'ACCOUNT STATEMENT', sub)
    });
    doc.setPage(1); doc.setFontSize(10.5); doc.setFont('helvetica', 'bold'); doc.setTextColor(16, 35, 46); doc.text(pname(ov.party), 12, 36);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(80); doc.text([p.town || '', 'Party code ' + ov.party].filter(Boolean).join('  ·  '), 12, 41);
    const n = doc.getNumberOfPages(); doc.setPage(n);
    doc.setFontSize(7.5); doc.setTextColor(110); doc.text('Computer statement from Arpit Marketings records (FA.WIN). Please report any difference within 7 days.', 12, 284);
    pdfPageNumbers(doc);
    await sharePdf(doc, `Statement_${ov.party}_${d.end}.pdf`, 'Account statement – ' + pname(ov.party));
  } catch (e) { if (!/cancel/i.test(errMsg(e))) toast('PDF: ' + errMsg(e), 4500); }
  el.disabled = false; el.textContent = tx;
};

/* ================= PAYMENTS (collections) ================= */
function collForm(partyId) {
  const modes = isShop() ? [['upi', 'UPI'], ['neft', 'Bank / NEFT']] : [['cash', 'Cash'], ['cheque', 'Cheque'], ['upi', 'UPI'], ['neft', 'NEFT']];
  pushOv(o => `<h3>${t(isShop() ? 'Tell the office about your payment' : 'Record payment')}</h3><p style="margin:-6px 0 12px;color:var(--mut)">${esc(pname(partyId))}</p>
    <div class="field"><label>${t('Amount (₹)')}</label><input id="ca" type="number" inputmode="decimal" placeholder="0"></div>
    <div class="field"><label>${t('Paid by')}</label><div class="chips">${modes.map(([k, l], i) => `<button class="chip ${o.mode === k ? 'on' : ''}" data-act="cmode" data-k="${k}">${l}</button>`).join('')}</div></div>
    <div class="field"><label>${o.mode === 'cheque' ? 'Cheque no.' : o.mode === 'cash' ? 'Receipt no. (optional)' : 'UPI / bank reference no.'}</label><input id="cr" autocomplete="off"></div>
    <div class="field"><label>${t('Note (optional)')}</label><input id="cn" autocomplete="off" maxlength="200"></div>
    <button class="btn full g" data-act="csave">${t('Save')}</button>
    <p style="text-align:center;color:var(--mut);font-size:12.5px;margin:10px 0 0">${t('The office checks it and enters it in FA.WIN.')}</p>`,
    { sheet: true, party: partyId, mode: modes[0][0], after: o => { const a = $('#ca'); if (o.keep) { a.value = o.keep.a; $('#cr').value = o.keep.r; $('#cn').value = o.keep.n; } } });
}
ACT.cmode = el => { const o = topOv(); o.keep = { a: $('#ca').value, r: $('#cr').value, n: $('#cn').value }; o.mode = el.dataset.k; o.redraw(); };
ACT.csave = async el => {
  const o = topOv(); const amt = +$('#ca').value;
  if (!(amt > 0)) return toast('Enter the amount');
  el.disabled = true; el.textContent = 'Saving…';
  try {
    await api.logCollection(o.party, amt, o.mode, $('#cr').value.trim(), $('#cn').value.trim());
    geo('payment', o.party, MODE[o.mode] + ' ' + amt);
    history.back(); toast(t('Saved – the office will see it'));
    if (S.tab === 'coll' && OV.length <= 1) setTimeout(render, 100);
  } catch (e) { el.disabled = false; el.textContent = 'Save'; toast(errMsg(e), 4500); }
};
const MODE = { cash: 'Cash', cheque: 'Cheque', upi: 'UPI', neft: 'NEFT' };
const CST = { new: '<span class="tag a">To enter</span>', entered: '<span class="tag g">Entered</span>', cancelled: '<span class="tag x">Cancelled</span>' };
VIEW.coll = async m => {
  const f = S.f.cst || 'new';
  m.innerHTML = (isSm() ? '<button class="btn full g" style="margin-bottom:12px" data-act="pickparty" data-for="coll">+ Record payment</button>' : '') +
    `<div class="chips">${[['new', 'To enter'], ['entered', 'Entered'], ['all', 'All']].map(([k, l]) => `<button class="chip ${f === k ? 'on' : ''}" data-act="cst" data-k="${k}">${l}</button>`).join('')}</div><div id="cl">${spinner()}</div>`;
  try {
    const cs = await api.collections({ status: f === 'all' ? null : [f], limit: 300 });
    const tot = cs.reduce((a, c) => a + (c.status !== 'cancelled' ? +c.amount : 0), 0);
    const hand = cashInHand(cs.filter(c => c.status === 'new'));
    $('#cl').innerHTML = hand + (cs.length ? `<div class="sec">${cs.length} entries · ${inr(tot)}</div><div class="list">${cs.map(c => `<div class="row ${isOwner() ? 'tap' : ''}" ${isOwner() ? `data-act="coll" data-id="${c.id}"` : ''}><div class="m"><b>${esc(pname(c.party_id))}</b>
      <small>${MODE[c.mode]}${c.ref ? ' · ' + esc(c.ref) : ''} · by ${esc(c.by_name)} · ${ago(c.created_at)}${c.note ? ' · ' + esc(c.note) : ''}</small></div><div class="v"><b>${inr(c.amount)}</b><small>${CST[c.status] || ''}</small></div></div>`).join('')}</div>`
      : '<div class="card empty">Nothing here.</div>');
    S.f.colls = cs;
  } catch (e) { $('#cl').innerHTML = `<div class="card empty">${esc(errMsg(e))}</div>`; }
};
ACT.cst = el => { S.f.cst = el.dataset.k; render(); };
function cashInHand(cs) {
  if (!cs.length) return '';
  const by = new Map();
  cs.forEach(c => { const k = isOwner() ? (c.by_name || '?') : t('Me'); const o = by.get(k) || { cash: 0, cheque: 0, other: 0, ids: [] }; o[c.mode === 'cash' ? 'cash' : c.mode === 'cheque' ? 'cheque' : 'other'] += +c.amount; o.ids.push(c.id); by.set(k, o); });
  return `<div class="card"><h3>💼 ${isOwner() ? t('Cash in hand – to be handed over') : t('My cash in hand (not yet given to office)')}</h3>
    ${[...by.entries()].map(([k, o]) => `<div class="hand"><div style="flex:1"><b>${esc(k)}</b><small>${t('Cash')} ${inr(o.cash)} · ${t('Cheques')} ${inr(o.cheque)}${o.other ? ' · UPI/NEFT ' + inr(o.other) : ''}</small></div>
      <div style="text-align:right"><b>${inr(o.cash + o.cheque + o.other)}</b>${isOwner() ? `<br><button class="btn l sm" data-act="handover" data-ids="${o.ids.join(',')}" data-who="${esc(k)}">${t('Mark received')}</button>` : ''}</div></div>`).join('')}</div>`;
}
ACT.handover = async el => {
  const ids = el.dataset.ids.split(',').map(Number); if (!confirm(`${t('Mark')} ${ids.length} ${t('entries from')} ${el.dataset.who} ${t('as received and entered?')}`)) return;
  try { await api.setCollsStatus(ids, 'entered'); toast(t('Saved')); render(); }
  catch (e) { try { for (const id of ids) await api.setCollStatus(id, 'entered'); toast(t('Saved')); render(); } catch (e2) { toast(errMsg(e2), 4000); } }
};
ACT.coll = el => {
  const c = (S.f.colls || []).find(x => x.id === +el.dataset.id); if (!c) return;
  pushOv(() => `<h3>${inr(c.amount)} · ${esc(pname(c.party_id))}</h3><p style="color:var(--mut);margin-top:-6px">${MODE[c.mode]}${c.ref ? ' · ' + esc(c.ref) : ''} · by ${esc(c.by_name)} · ${ago(c.created_at)}</p>
    <div class="btns"><button class="btn g" data-act="cstat" data-id="${c.id}" data-st="entered">Entered in FA.WIN</button><button class="btn r" data-act="cstat" data-id="${c.id}" data-st="cancelled">Cancel</button></div>`, { sheet: true });
};
ACT.cstat = async el => { try { await api.setCollStatus(+el.dataset.id, el.dataset.st); history.back(); toast('Saved'); setTimeout(render, 100); } catch (e) { toast(errMsg(e), 4000); } };

/* ================= SALESMAN home ================= */
function kpi(label, val, sub, cls = '') { return `<div class="kpi"><small>${label}</small><b>${val}</b>${sub ? `<em class="${cls}">${sub}</em>` : ''}</div>`; }
function vsLast(a, b) { const p = pct(a, b); return p === null ? ['', ''] : [(p >= 0 ? '▲ ' : '▼ ') + Math.abs(p) + '% vs last month', p >= 0 ? 'up' : 'down']; }
VIEW.today = m => {
  const d = S.smSnap || { due: [0, 0, 0, 0], call: [], over: [], silent: [] }; const [vs, cls] = vsLast(d.mtd, d.pm);
  const due = d.due.reduce((a, b) => a + b, 0);
  const prow = (id, right) => { const p = S.pmap.get(id); return p ? `<div class="row tap" data-act="party" data-id="${id}"><div class="m"><b>${esc(p.name)}</b><small>${esc(p.town)}</small></div><div class="v">${right}</div></div>` : ''; };
  m.innerHTML = `<div class="kpis">${kpi(t('Sales today'), inr(d.today))}${kpi(t('This month'), inr(d.mtd), vs, cls)}${kpi(t('Collected this month'), inr(d.cmtd))}${kpi(t('Dues of my parties'), inr(due), '90+ days ' + inr(d.due[3]), d.due[3] ? 'down' : '')}</div>
    <div class="btns" style="margin-bottom:6px"><button class="btn g" data-act="pickparty" data-for="order">🛒 ${t('New order')}</button><button class="btn" data-act="pickparty" data-for="coll">💵 ${t('Payment')}</button></div>
    <div id="duty"></div>
    <div class="btns" style="margin:4px 0 6px"><button class="btn l" data-act="duelist">📋 ${t('Due list by track')}</button><button class="btn l" data-act="tab" data-tab="scheme">🎁 ${t('Schemes')}</button></div>
    <div id="gbx">${gbCache ? gbHomeHtml(gbCache.rows) : ''}</div>
    <div id="plan">${spinner()}</div>
    <div class="sec">${t('Call today – items due')} (${d.call.length})</div>${d.call.length ? `<div class="list">${d.call.slice(0, 25).map(([id, n]) => prow(id, `<b>${n}</b><small>${t('items due')}</small>`)).join('')}</div>` : `<div class="card empty">${t('Nothing due today.')}</div>`}
    <div class="sec">${t('Collect – over 90 days')}</div>${d.over.length ? `<div class="list">${d.over.slice(0, 15).map(([id, a]) => prow(id, `<b class="down">${inr(a)}</b>`)).join('')}</div>` : '<div class="card empty">No 90+ day dues 👍</div>'}
    <div class="sec">${t('No bill for 30+ days')}</div>${d.silent.length ? `<div class="list">${d.silent.slice(0, 20).map(([id, dt]) => prow(id, `<small>last ${dmyY(dt)}</small>`)).join('')}</div>` : '<div class="card empty">All parties active.</div>'}`;
  drawPlan(); drawDuty(); drawGbHome();
};
const todayIso = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const dayStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString(); };
async function drawPlan() {
  const el = $('#plan'); if (!el) return;
  const track = ls.get('am-track-' + todayIso(), '');
  try {
    const [vis, prom, os, cs] = await Promise.all([api.visits({ since: dayStart() }), api.visits({ promises: new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10), limit: 100 }),
      api.orders({ limit: 100 }), api.collections({ limit: 100 })]);
    const since = dayStart();
    const vSet = new Set(vis.map(v => v.party_id)), oSet = new Set(os.filter(o => o.created_at >= since).map(o => o.party_id)), cSet = new Set(cs.filter(c => c.created_at >= since).map(c => c.party_id));
    const ps = track ? S.parties.filter(p => (p.track || 'No track') === track).sort((a, b) => (a.town || '').localeCompare(b.town || '') || a.name.localeCompare(b.name)) : [];
    const done = ps.filter(p => vSet.has(p.party_id) || oSet.has(p.party_id) || cSet.has(p.party_id)).length;
    const due = prom.filter(v => v.promise_date <= todayIso());
    const prs = S.v6 ? await api.promises({ status: 'open', to: plusDays(1) }).catch(() => null) : null;
    el.innerHTML = `<div class="card"><h3>🗺️ ${t("Today's track")}<span class="r"><button class="chip" data-act="picktrack">${track ? t('Change') : t('Choose')}</button></span></h3>
      ${track ? `<b>${esc(track)}</b><small style="display:block;color:var(--mut)">${done} / ${ps.length} ${t('parties visited today')}</small>` : `<small style="color:var(--mut)">${t('Choose the track you are covering today to get its party list.')}</small>`}</div>
      ${track ? `<div class="list">${ps.map(p => `<div class="row tap" data-act="party" data-id="${p.party_id}"><div class="m"><b>${holdOf(p) ? '<span class="tag r">HOLD</span> ' : ''}${esc(p.name)}</b><small>${esc(p.town)}${+p.due_total ? ' · ' + t('due') + ' ' + inr(p.due_total) : ''}</small></div>
        <div class="v" style="font-size:18px">${vSet.has(p.party_id) ? '📍' : ''}${oSet.has(p.party_id) ? '🛒' : ''}${cSet.has(p.party_id) ? '💵' : ''}${!vSet.has(p.party_id) && !oSet.has(p.party_id) && !cSet.has(p.party_id) ? '<span style="color:var(--line)">○</span>' : ''}</div></div>`).join('')}</div>` : ''}
      ${S.v6 ? (prs && prs.length ? `<div class="sec">🤝 ${t('Payment promises due')} (${prs.length})</div>${promiseRows(prs, true)}` : '') : due.length ? `<div class="sec">🤝 ${t('Payment promises due')}</div>${visitRows(due, false)}` : ''}`;
  } catch (e) { el.innerHTML = `<div class="card empty">${esc(errMsg(e))}</div>`; }
}
ACT.picktrack = () => {
  const m = new Map(); S.parties.forEach(p => { const k = p.track || 'No track'; m.set(k, (m.get(k) || 0) + 1); });
  pushOv(() => `<h3>${t("Today's track")}</h3><div class="list" style="box-shadow:none;border:1px solid var(--line)">${[...m.entries()].sort().map(([k, n]) => `<div class="row tap" data-act="settrack" data-t="${esc(k)}"><div class="m"><b>${esc(k)}</b><small>${n} ${t('parties')}</small></div></div>`).join('')}</div>`, { sheet: true });
};
ACT.settrack = el => { ls.set('am-track-' + todayIso(), el.dataset.t); history.back(); setTimeout(drawPlan, 80); };

/* ---------- visits */
const OUTCOME = { order: ['🛒', 'Order taken'], payment: ['💵', 'Payment collected'], later: ['🤝', 'Will pay later'], no_order: ['✖️', 'No order'], closed: ['🔒', 'Shop closed'], other: ['📝', 'Other'] };
function visitRows(vs, withParty) {
  return `<div class="list">${vs.map(v => `<div class="row ${withParty ? '' : 'tap'}" ${withParty ? '' : `data-act="party" data-id="${v.party_id}"`}><div class="m"><b>${OUTCOME[v.outcome][0]} ${withParty ? t(OUTCOME[v.outcome][1]) : esc(pname(v.party_id))}</b>
    <small>${withParty ? '' : t(OUTCOME[v.outcome][1]) + ' · '}${esc(v.by_name)} · ${ago(v.created_at)}${v.note ? ' · ' + esc(v.note) : ''}</small>
    ${v.promise_date ? `<small class="rmk">🤝 ${t('Promised')} ${v.promise_amt ? inr(v.promise_amt) + ' ' : ''}${t('on')} ${dmyY(v.promise_date)}</small>` : ''}</div></div>`).join('')}</div>`;
}
ACT.visit = el => {
  const id = +el.dataset.id;
  pushOv(o => `<h3>${o.checkout ? '🚪 ' + t('Check out') : '📍 ' + t('Log visit')}</h3><p style="margin:-6px 0 12px;color:var(--mut)">${esc(pname(id))}${o.checkout && o.since ? ' · ' + mins(o.since, new Date()) + ' ' + t('min at this shop') : ''}</p>
    <div class="chips" style="flex-wrap:wrap">${Object.entries(OUTCOME).map(([k, [i, l]]) => `<button class="chip ${o.out === k ? 'on' : ''}" data-act="vout" data-k="${k}">${i} ${t(l)}</button>`).join('')}</div>
    ${o.out === 'later' ? `<div class="field"><label>${t('Promised payment date')}</label><input id="vpd" type="date" min="${todayIso()}"></div><div class="field"><label>${t('Promised amount (₹)')}</label><input id="vpa" type="number" inputmode="decimal"></div>` : ''}
    <div class="field"><label>${t('Note (optional)')}</label><input id="vnote" maxlength="200" autocomplete="off"></div>
    <button class="btn full g" data-act="vsave">${o.checkout ? t('Check out and save') : t('Save visit')}</button>`, { sheet: true, party: id, out: 'order',
    checkout: el.dataset.checkout === '1', since: (ls.get('am-checkin', null) || {}).at,
    after: o => { if (o.keep) { const n = $('#vnote'); if (n) n.value = o.keep; } } });
};
ACT.vout = el => { const o = topOv(); o.keep = ($('#vnote') || {}).value || ''; o.out = el.dataset.k; o.redraw(); };
ACT.vsave = async el => {
  const o = topOv(); const pd = ($('#vpd') || {}).value || null, pa = +(($('#vpa') || {}).value || 0) || null;
  if (o.out === 'later' && !pd) return toast(t('Choose the promised date'));
  el.disabled = true;
  try {
    const note = $('#vnote').value.trim();
    await api.logVisit(o.party, o.out, note, pd, pa);
    if (S.v6 && o.out === 'later' && pd && pa > 0) await api.addPromise(o.party, pa, pd, note).catch(e => toast(errMsg(need08(e)), 4000));
    const ci = ls.get('am-checkin', null);
    if (ci && ci.party === o.party) { await geo('checkout', o.party, t(OUTCOME[o.out][1]) + (note ? ' – ' + note : '')); ls.del('am-checkin'); }
    else geo('visit', o.party, t(OUTCOME[o.out][1]));
    history.back(); toast(t('Visit saved')); setTimeout(() => { drawPlan(); refreshCheckinCard(o.party); }, 120);
  }
  catch (e) { el.disabled = false; toast(errMsg(e), 4000); }
};
ACT.visitsToday = async () => {
  const ov = pushOv(o => ovHead(t('Visits today'), S.meta.asof_label ? '' : '') + `<main>${o.body || spinner()}</main>`);
  try { const vs = await api.visits({ since: dayStart() }); ov.body = vs.length ? visitRows(vs, false) : `<div class="card empty">${t('No visits logged yet today.')}</div>`; ov.redraw(); }
  catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; ov.redraw(); }
};

/* ================= OWNER home & stock ================= */
VIEW.home = m => {
  const d = S.own; if (!d) { m.innerHTML = '<div class="card empty">No data yet.</div>'; return; }
  const [vs, cls] = vsLast(d.mtd, d.pm); const due = d.due.reduce((a, b) => a + b, 0);
  const mx = Math.max(1, ...d.days.map(x => x[1]));
  m.innerHTML = `${S.newCount ? `<button class="cartbar" style="position:static;width:100%;margin-bottom:12px;background:var(--amber)" data-act="tab" data-tab="orders"><span>📦 ${S.newCount} new order${S.newCount > 1 ? 's' : ''} waiting</span>Open ›</button>` : ''}
    <div class="kpis">${kpi('Sales today', inr(d.today), 'Yesterday ' + inr(d.yday))}${kpi('This month', inr(d.mtd), vs, cls)}${kpi('Collected today', inr(d.ctoday), 'Month ' + inr(d.cmtd))}${kpi('Customer dues', inr(due), '90+ days ' + inr(d.due[3]), 'down')}</div>
    <div id="gbx">${gbCache ? gbHomeHtml(gbCache.rows) : ''}</div>
    <div class="card"><h3>Sales – last 30 days<span class="r">${dmy(d.days[0][0])} – ${dmy(d.days[d.days.length - 1][0])}</span></h3><div class="bars">${d.days.map(x => `<div class="${new Date(x[0] + 'T00:00:00').getDay() === 0 ? 'sun' : ''}" style="height:${Math.round(x[1] / mx * 100)}%" title="${dmy(x[0])}: ${inr(x[1])}"></div>`).join('')}</div></div>
    <div class="btns" style="margin-bottom:8px"><button class="btn l" data-act="duelist">📋 ${t('Due list by track')}</button><button class="btn l" data-act="visitsToday">📍 ${t('Visits today')}</button><button class="btn l" data-act="po">📝 ${t('Purchase order')}</button></div>
    <div class="btns" style="margin-bottom:12px"><button class="btn l" data-act="track">🗺️ ${t('Salesman tracking')}</button><button class="btn l" data-act="reports">📈 ${t('App reports')}</button><button class="btn l" data-act="pobreport">🧾 MR POB</button><button class="btn l" data-act="tab" data-tab="scheme">🎁 ${t('Schemes')}</button></div>
    ${S.v6 ? `<div class="btns" style="margin:-4px 0 12px"><button class="btn l" data-act="promises">🤝 ${t('Payment promises')}</button><button class="btn l" data-act="bounces">📦 ${t('Bounced orders')}</button></div>` : ''}
    <div class="card"><h3>Dues by age</h3><div class="buckets"><div><small>0–30 d</small><b>${(d.due[0] / 1e5).toFixed(1)}L</b></div><div><small>31–60 d</small><b>${(d.due[1] / 1e5).toFixed(1)}L</b></div><div><small>61–90 d</small><b>${(d.due[2] / 1e5).toFixed(1)}L</b></div><div class="late"><small>90+ d</small><b>${(d.due[3] / 1e5).toFixed(1)}L</b></div></div></div>
    <div class="sec">Salesmen this month</div><div class="list">${d.sm.map(([n, mtd, pm, c]) => { const p = pct(mtd, pm); return `<div class="row"><div class="m"><b>${esc(n)}</b><small>collected ${inr(c)}</small></div><div class="v"><b>${inr(mtd)}</b><small class="${p === null ? '' : p >= 0 ? 'up' : 'down'}">${p === null ? '' : (p >= 0 ? '▲' : '▼') + Math.abs(p) + '%'}</small></div></div>`; }).join('')}</div>
    <div class="sec">Biggest 90+ day dues</div><div class="list">${d.top.slice(0, 10).map(([id, a]) => `<div class="row tap" data-act="party" data-id="${id}"><div class="m"><b>${esc(pname(id))}</b><small>${esc(ptown(id))} · ${esc(SMN[(S.pmap.get(id) || {}).sm_id] || '')}</small></div><div class="v"><b class="down">${inr(a)}</b></div></div>`).join('')}</div>
    <div class="card"><h3>Stock to watch</h3><p style="margin:0">Expiring in 90 days: <b>${inr(d.exp90)}</b><br>Already expired: <b class="down">${inr(d.exp0)}</b></p></div>`;
  drawGbHome();
};
VIEW.stock = m => {
  const k = S.f.sk || 'all';
  m.innerHTML = `${isMr() ? `<div class="card"><b>💊 ${t('Closing stock')} · ${esc((S.me.companies || []).join(', '))}</b><small style="display:block;color:var(--mut)">${t('As on')} ${esc(S.meta.asof_label)} · ${S.stock.size} ${t('items')}</small></div>` : ''}
    <div class="search"><input data-in="sq" placeholder="🔍 Search medicine or company…" value="${esc(S.f.sq || '')}" autocomplete="off"></div>
    <div class="btns" style="margin-bottom:10px"><button class="btn l" data-act="stockxls">📊 ${t('Closing stock')} Excel</button><button class="btn l" data-act="stockpdf">📄 ${t('Closing stock')} PDF</button></div>
    <button class="btn full l" style="margin:-2px 0 10px" data-act="shortexp">⏳ ${t('Short expiry list')} – ${t('next 4 months')}</button>
    <div class="chips">${[['all', 'All'], ['out', 'Out of stock'], ['low', 'Low'], ['exp', 'Expiring 90 d']].map(([a, l]) => `<button class="chip ${k === a ? 'on' : ''}" data-act="sk" data-k="${a}">${l}</button>`).join('')}</div><div id="sl">${stockRows()}</div>`;
};
function stockRows() {
  const q = (S.f.sq || '').trim().toUpperCase(), k = S.f.sk || 'all'; const w = q.split(/\s+/).filter(Boolean);
  let L = S.catList.filter(r => (!isMr() || S.stock.has(r.item_id)) && (!w.length || w.every(x => r._s.includes(x))) && (k === 'all' || (k === 'out' && r.avail === 'out' && (S.stock.get(r.item_id) || {}).per_month > 0) || (k === 'low' && r.avail === 'low') || (k === 'exp' && (S.stock.get(r.item_id) || {}).near_exp > 0)));
  if (k !== 'all') L.sort((a, b) => ((S.stock.get(b.item_id) || {}).per_month || 0) - ((S.stock.get(a.item_id) || {}).per_month || 0));
  if (!w.length && k === 'all' && !isMr()) return '<div class="card empty">Type a medicine or company name, or pick a filter. The download buttons export the searched list (or everything when empty).</div>';
  return `<div class="sec">${L.length} items</div><div class="list">${L.slice(0, 100).map(r => { const s = S.stock.get(r.item_id) || {}; const k = isOwner() && S.costs && S.costs.get(r.item_id);
    return `<div class="row tap" data-act="${isMr() ? 'mritem' : 'itemsheet'}" data-id="${r.item_id}"><div class="m"><b>${esc(r.name)}</b><small>${esc(r.pack)} · ${esc(r.company)}${s.near_exp > 0 ? ' · <span class="down">' + num(s.near_exp) + ' expiring</span>' : ''}</small>
    ${k && k.pur_rate ? `<small class="ownl">${t('Buy')} ₹${fix2(k.pur_rate)}${k.free ? ' (' + esc(k.free) + ')' : ''}${k.lc ? ' · ' + t('cost') + ' ₹' + fix2(k.lc) : ''}${k.sug ? ` · <b>${t('order')} ${num(k.sug)}</b>` : ''}</small>` : ''}</div>
    <div class="v"><b class="${(s.qty || 0) <= 0 ? 'down' : ''}">${num(s.qty)}</b><small>${num(s.per_month)}/month</small></div></div>`; }).join('')}</div>`;
}
INP.sq = el => { S.f.sq = el.value; $('#sl').innerHTML = stockRows(); };
// one item (owner and counter): stock, related items when it runs out; the owner also sees purchase details and can put it on a purchase order
ACT.itemsheet = async el => {
  const id = +el.dataset.id, c = S.cat.get(id); if (!c) return;
  if (isOwner() && S.costsP) await S.costsP.catch(() => {});
  const s = S.stock.get(id) || {}, k = isOwner() && S.costs ? S.costs.get(id) : null, rate = isOwner() && S.rates ? S.rates.get(id) : null;
  const R = relatedFor(id, 6, true);
  const rel = (lab, L) => L.length ? `<div class="sec">${t(lab)}</div><div class="list">${L.map(r => { const q = (S.stock.get(r.item_id) || {}).qty || 0; return `<div class="row tap" data-act="itemsheet" data-id="${r.item_id}"><div class="m"><b>${esc(r.name)}</b><small>${esc(r.pack)} · ${esc(r.company)}</small></div><div class="v"><b class="${q <= 0 ? 'down' : ''}">${num(q)}</b><small>${num((S.stock.get(r.item_id) || {}).per_month)}/m</small></div></div>`; }).join('')}</div>` : '';
  const mg = k && k.lc && rate ? Math.round((rate * 1.05 - k.lc) / (rate * 1.05) * 1000) / 10 : null;
  pushOv(() => ovHead(c.name, c.pack + (c.company ? ' · ' + c.company : '')) + `<main><div class="card">${c.salt ? `<small class="salt" style="display:block;margin-bottom:6px">${esc(c.salt)}</small>` : ''}
      <div class="kpis" style="margin:0">${kpi(t('Stock'), num(s.qty || 0), s.per_month ? Math.round(((s.qty || 0) / s.per_month) * 10) / 10 + ' ' + t('months of sale') : '', (s.qty || 0) > 0 ? '' : 'down')}${kpi(t('Sells per month'), num(s.per_month || 0), s.near_exp > 0 ? num(s.near_exp) + ' ' + t('expiring in 90 days') : '')}</div>
      <small style="color:var(--mut)">MRP ${c.mrp || '–'}${c.cat ? ' · ' + esc(c.cat) : ''}</small></div>
    ${isOwner() ? `<div class="card"><h3>${t('Purchase')}<span class="r">${t('owner only')}</span></h3>${k && k.pur_rate ? `<div class="crl"><span>${t('Last purchase rate')}</span><b>₹${fix2(k.pur_rate)}${k.free ? ' · ' + esc(k.free) : ''}</b></div>
        ${k.lc ? `<div class="crl"><span>${t('Net cost with GST')}</span><b>₹${fix2(k.lc)}</b></div>` : ''}
        <div class="crl"><span>${t('Bought on')}</span><b>${dmyY(k.pur_date)}</b></div><div class="crl"><span>${t('From')}</span><b style="text-align:right">${esc(k.supplier || '–')}</b></div>`
        : `<p class="mut" style="margin:0">${t('No purchase this year or last.')}</p>`}
        ${rate ? `<div class="crl"><span>${t('Usual selling rate')}</span><b>₹${fix2(rate)}${mg !== null ? ` · <span class="${mg < 0 ? 'down' : 'up'}">${t('margin')} ${mg}%</span>` : ''}</b></div>` : ''}
        ${k ? `<div class="crl tot"><span>${k.sug ? t('Suggested order') : t('Order needed')}</span><b>${k.sug ? num(k.sug) + ' ' + t('pcs') : (s.qty || 0) > 0 ? t('No – enough stock') : t('No sale in the last 3 months')}</b></div>
        <small style="color:var(--mut)">${t('Orders from')}: ${esc(k.cf || c.company)}</small>` : ''}
        <button class="btn full g" style="margin-top:10px" data-act="poadd" data-id="${id}">+ ${t('Add to purchase order')}</button></div>` : ''}
    ${rel('Same formula', R.f)}${rel('Same category', R.k)}
    ${!R.f.length && !R.k.length ? `<p class="mut" style="text-align:center">${t('No other item with the same formula or category.')}</p>` : ''}</main>`);
};
ACT.sk = el => { S.f.sk = el.dataset.k; render(); };

/* ================= EXCEL copies of bill and statement ================= */
ACT.billxls = el => {
  const b = topOv().bill; if (!b) return;
  busy(el, () => shareXlsx([['Bill ' + b.bill_no, [
    ['ARPIT MARKETINGS – bill details (copy from app records)'], ['Bill no.', b.bill_no, 'Date', d10(b.bill_date)], ['Party', pname(b.party_id), 'Code', b.party_id], [],
    ['#', 'Item', 'Pack', 'Batch', 'Exp', 'Qty', 'Free', 'MRP', 'Rate', 'Disc %', 'Net rate (with GST)', 'GST %', 'Amount'],
    ...(b.lines || []).map((l, i) => [i + 1, l[1], l[2], l[3], l[4], l[5], l[6], l[7], l[8], l[9], Math.round(netRate(l) * 1000) / 1000, l[10], l[11]]), [],
    ['', '', '', '', '', '', '', '', '', '', '', 'Gross', +b.gross], ['', '', '', '', '', '', '', '', '', '', '', 'Discount', +b.disc], ['', '', '', '', '', '', '', '', '', '', '', 'GST', +b.tax],
    ['', '', '', '', '', '', '', '', '', '', '', 'Items total', +b.lines_total], ['', '', '', '', '', '', '', '', '', '', '', 'Bill amount', +b.amount]],
    [4, 34, 10, 12, 7, 7, 6, 9, 9, 7, 9, 7, 11]]], `Bill_${b.bill_no}_${b.bill_date}.xlsx`, 'Bill ' + b.bill_no));
};
ACT.stxls = el => {
  const ov = topOv(); if (!ov || !ov.L) return; const d = stmtData(ov);
  busy(el, () => shareXlsx([['Statement', [
    ['ARPIT MARKETINGS – account statement'], ['Party', pname(ov.party), 'Code', ov.party], ['Period', d10(d.start) + ' to ' + d10(d.end)], [],
    ['Date', 'Type', 'Voucher no.', 'Narration', 'Debit', 'Credit', 'Balance (+ Dr / - Cr)'],
    ['', 'Opening balance', '', '', '', '', d.open],
    ...d.rows.map(e => [d10(e[0]), e[1], e[2], e[3], e[4] || '', e[5] || '', e[6]]),
    ['', 'Closing balance', '', '', d.dr, d.cr, d.close]], [11, 14, 11, 30, 12, 12, 16]]], `Statement_${ov.party}_${d.end}.xlsx`, 'Statement – ' + pname(ov.party)));
};

/* ================= STOCK downloads (MR: his companies only, as the database allows) ================= */
function stockExportRows() {
  const q = (S.f.sq || '').trim().toUpperCase(), w = q.split(/\s+/).filter(Boolean);
  return S.catList.filter(r => S.stock.has(r.item_id) && (!w.length || w.every(x => r._s.includes(x))))
    .sort((a, b) => (a.company || '').localeCompare(b.company || '') || a.name.localeCompare(b.name))
    .map(r => { const st = S.stock.get(r.item_id) || {}; return [r.name, r.pack, r.company, +st.qty || 0, +st.near_exp || 0, +st.per_month || 0]; });
}
ACT.stockxls = el => busy(el, () => {
  const aoa = [['ARPIT MARKETINGS – closing stock as on ' + S.meta.asof_label + (isMr() ? ' – ' + (S.me.companies || []).join(', ') : '')], [],
    ['Item', 'Pack', 'Company', 'Closing stock', 'Expiring in 90 days', 'Avg sale / month'], ...stockExportRows()];
  return shareXlsx([['Closing stock', aoa, [36, 12, 26, 13, 16, 15]]], `Closing_Stock_${safeName(isMr() ? (S.me.companies || []).join('_') : 'All')}_${S.meta.asof}.xlsx`, 'Closing stock');
});
ACT.stockpdf = el => busy(el, async () => {
  await loadPdfLibs(); const rows = stockExportRows();
  const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const sub = 'As on ' + S.meta.asof_label + (isMr() ? '  ·  ' + (S.me.companies || []).join(', ') : '');
  window.autoTable(doc, { startY: 33, margin: { top: 33, left: 10, right: 10, bottom: 14 }, head: [['ITEM', 'PACK', 'COMPANY', 'CLOSING', 'EXP ≤90 D', 'AVG/MONTH']],
    body: rows.map(r => [r[0], r[1], r[2], num2(r[3]), r[4] ? num2(r[4]) : '', num2(r[5])]),
    styles: { fontSize: 7.5, cellPadding: 1, lineColor: [226, 232, 236], lineWidth: 0.1 }, headStyles: { fillColor: [2, 51, 74], fontSize: 7.5 }, alternateRowStyles: { fillColor: [243, 248, 249] },
    columnStyles: { 3: { halign: 'right', fontStyle: 'bold' }, 4: { halign: 'right' }, 5: { halign: 'right' } }, didDrawPage: () => pdfHeader(doc, 'CLOSING STOCK', sub) });
  pdfPageNumbers(doc);
  await sharePdf(doc, `Closing_Stock_${safeName(isMr() ? (S.me.companies || []).join('_') : 'All')}_${S.meta.asof}.pdf`, 'Closing stock');
});

/* ================= MR: POB with drill-downs (period › shops / items / orders › shop / item / order) ================= */
const monthStart = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1).toISOString(); };
const MRP_ = { today: 'Today', month: 'This month', last: 'Last month', q: 'Last 3 months', all: 'All' };
function mrRange(k) {
  const d = new Date(), y = d.getFullYear(), m = d.getMonth();
  if (k === 'today') return [dayStart(), null];
  if (k === 'last') return [new Date(y, m - 1, 1).toISOString(), new Date(y, m, 1).toISOString()];
  if (k === 'q') return [new Date(y, m - 2, 1).toISOString(), null];
  if (k === 'all') return ['', null];
  return [monthStart(), null];
}
// POB of one order line: his own companies' items at the usual selling rate
const lineVal = l => (ownItem(l.item_id) ? (S.rates && S.rates.get(l.item_id)) || 0 : 0) * (+l.qty || 0);
// order values (owner's rule, 4 Dec 2026): POB = ordered qty x trade rate less the shop's discount; Billed = what FA.WIN billed for
// the order's items (bill rate less bill discount, no GST). Both filled every hour; before that, billed falls back to the POB.
function setVals(vals) {
  S.ovals = new Map(vals.map(v => [v.order_id, +v.value || 0]));
  S.obill = new Map(vals.filter(v => v.billed != null).map(v => [v.order_id, +v.billed]));
  S.odisc = new Map(vals.map(v => [v.order_id, +v.disc || 0]));
  return S.ovals;
}
const billedVal = (o, V) => o.status !== 'billed' ? 0 : S.obill && S.obill.has(o.id) ? S.obill.get(o.id) : ((V || S.ovals) && (V || S.ovals).get(o.id)) || 0;
const discOf = id => (S.odisc && S.odisc.get(id)) || 0;
async function mrLoad(force) {
  if (!force && S.mr && Date.now() - S.mr.at < 120000) return S.mr;
  const os = await api.orders({ limit: 1000 });
  const vals = setVals(await api.orderValues(os.map(o => o.id)).catch(() => []));
  const ls_ = await api.orderLinesFor(os.filter(o => o.status !== 'cancelled').map(o => o.id)).catch(() => []);
  const lines = new Map(); ls_.forEach(l => { if (!lines.has(l.order_id)) lines.set(l.order_id, []); lines.get(l.order_id).push(l); });
  S.mr = { at: Date.now(), os, vals, lines };
  return S.mr;
}
function mrSlice(D, k, party, item) {   // orders of the period (not cancelled), optionally one shop / one item
  const [a, b] = mrRange(k || 'month');
  let os = D.os.filter(o => o.status !== 'cancelled' && o.created_at >= a && (!b || o.created_at < b) && (!party || o.party_id === party));
  if (item) os = os.filter(o => (D.lines.get(o.id) || []).some(l => l.item_id === item));
  return os;
}
function mrAgg(D, os) {
  const shops = new Map(), items = new Map(); let pob = 0, billed = 0;
  os.forEach(o => { const v = D.vals.get(o.id) || 0; pob += v; billed += billedVal(o, D.vals); const dk = 1 - discOf(o.id) / 100;
    const sh = shops.get(o.party_id) || { id: o.party_id, pob: 0, n: 0, last: '' }; sh.pob += v; sh.n++; if (o.created_at > sh.last) sh.last = o.created_at; shops.set(o.party_id, sh);
    (D.lines.get(o.id) || []).forEach(l => { const it = items.get(l.item_id) || { id: l.item_id, name: l.item_name, pack: l.pack, qty: 0, pob: 0, shops: new Set() }; it.qty += +l.qty || 0; it.pob += lineVal(l) * dk; it.shops.add(o.party_id); items.set(l.item_id, it); }); });
  return { pob, billed, shops: [...shops.values()].sort((x, y) => y.pob - x.pob || y.n - x.n), items: [...items.values()].sort((x, y) => y.pob - x.pob || y.qty - x.qty) };
}
const kpiT = (label, val, sub, act, k) => `<div class="kpi tap" data-act="${act}" data-k="${k}">${'<small>' + label + '</small><b>' + val + '</b>' + (sub ? `<em>${sub}</em>` : '')}<i class="kgo">›</i></div>`;
const mrShopRows = L => `<div class="list">${L.map(x => `<div class="row tap" data-act="mrshop" data-id="${x.id}"><div class="m"><b>${esc(pname(x.id))}</b><small>${esc(ptown(x.id))} · ${x.n} ${t(x.n === 1 ? 'order' : 'orders')} · ${t('last')} ${ago(x.last)}</small></div><div class="v"><b>${inr(x.pob)}</b></div><span style="color:var(--mut)">›</span></div>`).join('')}</div>`;
const mrItemRows = L => `<div class="list">${L.map(x => `<div class="row tap" data-act="mritem" data-id="${x.id}"><div class="m"><b>${esc(x.name)}</b><small>${esc(x.pack)} · ${x.shops.size} ${t(x.shops.size === 1 ? 'shop' : 'shops')}${ownItem(x.id) ? '' : ' · ' + t('other company')}</small></div><div class="v"><b>${num(x.qty)}</b><small>${x.pob ? inr(x.pob) : ''}</small></div><span style="color:var(--mut)">›</span></div>`).join('')}</div>`;
VIEW.mrhome = async m => {
  const k = S.f.mrp || 'month';
  m.innerHTML = `<div class="card"><small style="color:var(--mut)">${esc((S.me.companies || []).join(', '))}</small>
      <div class="chips" style="margin:8px 0 0">${Object.entries(MRP_).map(([a, l]) => `<button class="chip ${k === a ? 'on' : ''}" data-act="mrp" data-k="${a}">${t(l)}</button>`).join('')}</div><div id="pobk">${spinner()}</div></div>
    <button class="btn full g" style="margin-bottom:12px" data-act="pickparty" data-for="order">+ ${t('New order (POB)')}</button>
    <div class="btns" style="margin-bottom:12px"><button class="btn l" data-act="tab" data-tab="mrshops">🏪 ${t('Shops')}</button><button class="btn l" data-act="tab" data-tab="stock">💊 ${t('My company stock')}</button><button class="btn l" data-act="tab" data-tab="scheme">🎁 ${t('Schemes')}</button></div>
    <div id="pobl">${spinner()}</div>`;
  try {
    const D = await mrLoad(); const os = mrSlice(D, k); const A = mrAgg(D, os);
    $('#pobk').innerHTML = `<div class="kpis" style="margin:10px 0 0">${kpiT(t('POB'), inr(A.pob), os.length + ' ' + t('orders'), 'mrdrill', 'shops')}${kpiT(t('Orders'), String(os.length), t('tap to see all'), 'mrdrill', 'orders')}${kpiT(t('Billed'), inr(A.billed), A.pob ? Math.round(A.billed / A.pob * 100) + '% ' + t('of POB') : '', 'mrdrill', 'billed')}${kpiT(t('Shops'), String(A.shops.length), A.items.length + ' ' + t('items booked'), 'mrdrill', 'shops')}</div>`;
    $('#pobl').innerHTML = !os.length ? `<div class="card empty">${t('No orders in this period yet.')}</div>` :
      `<div class="sec">${t('Top shops')}<button class="lnk" data-act="mrdrill" data-k="shops">${t('All')} ${A.shops.length} ›</button></div>${mrShopRows(A.shops.slice(0, 5))}
       <div class="sec">${t('Top items')}<button class="lnk" data-act="mrdrill" data-k="items">${t('All')} ${A.items.length} ›</button></div>${mrItemRows(A.items.slice(0, 5))}
       <div class="sec">${t('Latest orders')}<button class="lnk" data-act="mrdrill" data-k="orders">${t('All')} ${os.length} ›</button></div>${ordersList(os.slice(0, 8), false)}`;
  } catch (e) { $('#pobk').innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; $('#pobl').innerHTML = ''; }
};
ACT.mrp = el => { S.f.mrp = el.dataset.k; render(); };
// one list of the period: shops, items, orders or billed orders
ACT.mrdrill = async el => {
  const kind = el.dataset.k, k = S.f.mrp || 'month';
  const head = { shops: 'POB by shop', items: 'Items booked', orders: 'Orders', billed: 'Billed orders' }[kind] || 'POB';
  const ov = pushOv(o => ovHead(t(head), t(MRP_[k])) + `<main>${o.body || spinner()}</main>`);
  try {
    const D = await mrLoad(); let os = mrSlice(D, k); if (kind === 'billed') os = os.filter(o => o.status === 'billed'); const A = mrAgg(D, os);
    ov.body = `<div class="card"><small style="color:var(--mut)">${os.length} ${t('orders')} · ${A.shops.length} ${t('shops')} · ${A.items.length} ${t('items')}</small><div style="font-size:20px;font-weight:800">${inr(A.pob)}</div></div>`
      + (kind === 'items' ? mrItemRows(A.items) : kind === 'shops' ? mrShopRows(A.shops) : ordersList(os, false))
      + `<div class="btns" style="margin-top:12px"><button class="btn l" data-act="mrxls" data-k="${kind}">📊 Excel</button></div>`;
    ov.kind = kind; ov.os = os; ov.A = A; ov.redraw();
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; ov.redraw(); }
};
ACT.mrxls = el => { const o = topOv(); if (!o || !o.A) return; const k = S.f.mrp || 'month'; const ttl = 'POB ' + MRP_[k] + ' – ' + S.me.name;
  const rows = o.kind === 'items' ? [['Item', 'Pack', 'Qty', 'Shops', 'POB ₹'], ...o.A.items.map(x => [x.name, x.pack, x.qty, x.shops.size, Math.round(x.pob)])]
    : o.kind === 'shops' ? [['Shop', 'Town', 'Orders', 'POB ₹', 'Last order'], ...o.A.shops.map(x => [pname(x.id), ptown(x.id), x.n, Math.round(x.pob), d10(x.last.slice(0, 10))])]
    : [['Order', 'Date', 'Shop', 'Town', 'Items', 'Status', 'POB ₹'], ...o.os.map(x => ['#' + x.order_no, d10(x.created_at.slice(0, 10)), pname(x.party_id), ptown(x.party_id), x.lines, x.status, Math.round(S.mr.vals.get(x.id) || 0)])];
  busy(el, () => shareXlsx([['POB', [['ARPIT MARKETINGS – ' + ttl + ' (' + (S.me.companies || []).join(', ') + ')'], [], ...rows], [34, 14, 10, 10, 12, 12, 12]]], `POB_${safeName(S.me.name)}_${k}_${todayIso()}.xlsx`, ttl)); };
// all shops: the ones he has booked first
VIEW.mrshops = async m => {
  m.innerHTML = `<div class="search"><input data-in="mrsq" placeholder="🔍 ${t('Search shop or town…')}" value="${esc(S.f.mrsq || '')}" autocomplete="off"></div><div id="mrsl">${spinner()}</div>`;
  try { const D = await mrLoad(); S.mrAll = mrAgg(D, mrSlice(D, 'all')); $('#mrsl').innerHTML = mrShopsList(); } catch (e) { $('#mrsl').innerHTML = `<div class="card empty">${esc(errMsg(e))}</div>`; }
};
function mrShopsList() {
  const q = (S.f.mrsq || '').trim().toUpperCase(), by = new Map(((S.mrAll || {}).shops || []).map(x => [x.id, x]));
  const L = S.parties.filter(p => !q || (p.name + ' ' + p.town + ' ' + (p.track || '')).toUpperCase().includes(q))
    .sort((a, b) => ((by.get(b.party_id) || {}).pob || 0) - ((by.get(a.party_id) || {}).pob || 0) || a.name.localeCompare(b.name));
  return `<div class="sec">${L.length} ${t('shops')} · ${by.size} ${t('booked by you')}</div><div class="list">${L.slice(0, 120).map(p => { const x = by.get(p.party_id);
    return `<div class="row tap" data-act="mrshop" data-id="${p.party_id}"><div class="m"><b>${esc(p.name)}</b><small>${esc(p.town)}${p.track ? ' · ' + esc(p.track) : ''}${x ? ' · ' + x.n + ' ' + t(x.n === 1 ? 'order' : 'orders') + ' · ' + t('last') + ' ' + ago(x.last) : ''}</small></div><div class="v">${x ? `<b>${inr(x.pob)}</b>` : ''}</div><span style="color:var(--mut)">›</span></div>`; }).join('')}</div>${L.length > 120 ? `<p class="mut" style="text-align:center">${t('Search to find others')}</p>` : ''}`;
}
INP.mrsq = el => { S.f.mrsq = el.value; $('#mrsl').innerHTML = mrShopsList(); };
// one shop: his POB there, the items he books there, its orders, its scheme progress
ACT.mrshop = async el => {
  const id = +el.dataset.id;
  const ov = pushOv(o => ovHead(pname(id), ptown(id)) + `<main>${o.body || spinner()}</main>`);
  try {
    const D = await mrLoad(); const all_ = mrSlice(D, 'all', id), mon = mrSlice(D, 'month', id); const A = mrAgg(D, all_), M = mrAgg(D, mon);
    const sp = await api.schemeProgress({ party: id }).catch(() => []); const scs = sp.length ? await api.schemes().catch(() => []) : [];
    const p = S.pmap.get(id) || {};
    ov.body = `<div class="card"><small style="color:var(--mut)">${esc(p.town || '')}${p.track ? ' · ' + esc(p.track) : ''} · ${t('code')} ${id}</small>
      <div class="kpis" style="margin:10px 0 0">${kpi(t('POB this month'), inr(M.pob), mon.length + ' ' + t('orders'))}${kpi(t('POB all time'), inr(A.pob), all_.length + ' ' + t('orders'))}</div>
      ${all_.length ? `<small style="color:var(--mut)">${t('Last order')} ${ago(all_[0].created_at)}</small>` : `<small style="color:var(--mut)">${t('You have not booked an order here yet.')}</small>`}</div>
      <button class="btn full g" style="margin-bottom:12px" data-act="mrorder" data-id="${id}">+ ${t('New order for this shop')}</button>
      ${scs.map(sc => schemeCard(sc, sp.find(x => x.scheme_id === sc.id))).join('')}
      ${A.items.length ? `<div class="sec">${t('Items you book here')}</div>${mrItemRows(A.items.slice(0, 30))}` : ''}
      ${all_.length ? `<div class="sec">${t('Orders')}</div>${ordersList(all_.slice(0, 40), false)}` : ''}`;
    ov.redraw();
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; ov.redraw(); }
};
ACT.mrorder = el => orderFor(+el.dataset.id, +el.dataset.item || 0);
// one item: stock (own company only), POB rate, who he books it for, same-salt brands
ACT.mritem = async el => {
  const id = +el.dataset.id; const c = S.cat.get(id); if (!c) return toast(t('This item is no longer in the list'));
  const ov = pushOv(o => ovHead(c.name, c.pack + (c.company ? ' · ' + c.company : '')) + `<main>${o.body || spinner()}</main>`);
  try {
    const D = await mrLoad(); const own = ownItem(id), st = S.stock.get(id), rate = S.rates && S.rates.get(id);
    const k = S.f.mrp || 'month'; const os = mrSlice(D, k, null, id); const per = new Map();
    os.forEach(o => (D.lines.get(o.id) || []).filter(l => l.item_id === id).forEach(l => { const x = per.get(o.party_id) || { id: o.party_id, qty: 0, n: 0, last: '' }; x.qty += +l.qty || 0; x.n++; if (o.created_at > x.last) x.last = o.created_at; per.set(o.party_id, x); }));
    const shops = [...per.values()].sort((a, b) => b.qty - a.qty); const qty = shops.reduce((a, x) => a + x.qty, 0);
    const same = c.salt ? (S.salt.get(c.salt) || []).filter(r => r.item_id !== id).slice(0, 12) : [];
    ov.body = `<div class="card">${c.salt ? `<small class="salt" style="display:block;margin-bottom:6px">${esc(c.salt)}</small>` : ''}
      ${own ? `<div class="kpis" style="margin:0">${kpi(t('Stock'), num(st ? st.qty : 0), st && st.per_month ? Math.round((st.qty / st.per_month) * 10) / 10 + ' ' + t('months of sale') : '', st && st.qty > 0 ? '' : 'down')}${kpi(t('Sells per month'), num(st ? st.per_month : 0), st && st.near_exp > 0 ? num(st.near_exp) + ' ' + t('expiring in 90 days') : '')}</div>
        <small style="color:var(--mut)">MRP ${c.mrp || '–'}${rate ? ' · ' + t('POB rate') + ' ₹' + num2(rate) : ''}</small>`
      : `<small style="color:var(--mut)">MRP ${c.mrp || '–'} · ${t('Other company – stock is not shown. You can still book it for a shop.')}</small>`}</div>
      <button class="btn full g" style="margin-bottom:12px" data-act="pickparty" data-for="order" data-item="${id}">+ ${t('Order this for a shop')}</button>
      <div class="sec">${t('Booked by you')} · ${t(MRP_[k])}: ${num(qty)} ${t('pcs')}${rate && own ? ' · ' + inr(qty * rate) : ''}</div>
      ${shops.length ? `<div class="list">${shops.map(x => `<div class="row tap" data-act="mrshop" data-id="${x.id}"><div class="m"><b>${esc(pname(x.id))}</b><small>${esc(ptown(x.id))} · ${x.n} ${t(x.n === 1 ? 'order' : 'orders')} · ${t('last')} ${ago(x.last)}</small></div><div class="v"><b>${num(x.qty)}</b></div><span style="color:var(--mut)">›</span></div>`).join('')}</div>` : `<div class="card empty">${t('Not booked in this period.')}</div>`}
      ${same.length ? `<div class="sec">${t('Same salt – other brands')}</div><div class="list">${same.map(r => `<div class="row tap" data-act="mritem" data-id="${r.item_id}"><div class="m"><b>${esc(r.name)}</b><small>${esc(r.pack)} · ${esc(r.company)}</small></div><div class="v">${ownItem(r.item_id) ? `<b>${num((S.stock.get(r.item_id) || {}).qty || 0)}</b><small>${t('stock')}</small>` : ''}</div><span style="color:var(--mut)">›</span></div>`).join('')}</div>` : ''}`;
    ov.redraw();
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; ov.redraw(); }
};
ACT.pobmr = el => { const n = el.dataset.n, os = (topOv().os || []).filter(o => o.by_name === n);
  const by = new Map(); os.forEach(o => { const x = by.get(o.party_id) || { id: o.party_id, n: 0, pob: 0, last: '' }; x.n++; x.pob += S.ovals.get(o.id) || 0; if (o.created_at > x.last) x.last = o.created_at; by.set(o.party_id, x); });
  pushOv(() => ovHead(n + ' · MR', t('This month')) + `<main><div class="card"><div style="font-size:20px;font-weight:800">${inr(os.reduce((a, o) => a + (S.ovals.get(o.id) || 0), 0))}</div><small style="color:var(--mut)">${os.length} ${t('orders')} · ${by.size} ${t('shops')}</small></div>
    <div class="sec">${t('By shop')}</div><div class="list">${[...by.values()].sort((a, b) => b.pob - a.pob).map(x => `<div class="row tap" data-act="party" data-id="${x.id}"><div class="m"><b>${esc(pname(x.id))}</b><small>${esc(ptown(x.id))} · ${x.n} ${t('orders')} · ${t('last')} ${ago(x.last)}</small></div><div class="v"><b>${inr(x.pob)}</b></div></div>`).join('')}</div>
    <div class="sec">${t('Orders')}</div>${ordersList(os, false)}</main>`); };

/* ================= OWNER: purchase orders to any company / C&F, made on the phone ================= */
// groups: the C&F / supplier each company is ordered from (state/usermap via item_costs.cf), else the company itself
function poGroups() {
  const cfOf = new Map(); (S.costs || new Map()).forEach((k, id) => { const c = S.cat.get(id); if (c && k.cf && !cfOf.has(c.company)) cfOf.set(c.company, k.cf); });
  S.poKey = co => cfOf.get(co) || co || 'Other';
  const G = new Map();
  S.catList.forEach(r => { const key = S.poKey(r.company); let g = G.get(key); if (!g) G.set(key, g = { key, cos: new Set(), n: 0, need: 0, val: 0 });
    g.cos.add(r.company); g.n++; const k = S.costs && S.costs.get(r.item_id); if (k && k.sug > 0 && !(S.poOn && S.poOn.has(r.item_id))) { g.need++; g.val += k.sug * (k.pur_rate || 0); } });
  return [...G.values()].sort((a, b) => b.val - a.val || a.key.localeCompare(b.key));
}
// items already on a purchase order of the last 20 days that is not received or cancelled
function poOnOrder(hist) {
  const since = new Date(Date.now() - 20 * 864e5).toISOString(); S.poOn = new Map();
  hist.filter(p => (p.status === 'new' || p.status === 'sent') && p.created_at >= since).forEach(p => (p.lines || []).forEach(l => { if (!S.poOn.has(l.item_id)) S.poOn.set(l.item_id, p.po_no); }));
}
const POST = { new: ['New', 'a'], sent: ['Sent', 'g'], received: ['Received', 'g'], cancelled: ['Cancelled', 'r'] };
const poTag = st => `<span class="tag ${(POST[st] || POST.new)[1]}">${t((POST[st] || POST.new)[0])}</span>`;
const dLocal = iso => new Date(iso).toLocaleDateString('en-GB');
ACT.po = () => openPoHome();
ACT.pomenu = () => { history.back(); setTimeout(openPoHome, 80); };
async function openPoHome(tab) {
  const o = pushOv(o => ovHead(t('Purchase orders'), t('To any company or C&F')) + `<main>${o.G ? poHome(o) : spinner()}</main>`, { q: '', tab: tab || 'new' });
  if (S.costsP) await S.costsP.catch(() => {}); else S.costsP = loadCosts();
  o.hist = await api.purchaseOrders().catch(e => { o.err = errMsg(e); return []; }); poOnOrder(o.hist);
  o.G = poGroups(); if (OV.includes(o)) o.redraw();
}
function poHome(o) {
  const tabs = `<div class="chips"><button class="chip ${o.tab === 'new' ? 'on' : ''}" data-act="potab" data-k="new">${t('New order')}</button><button class="chip ${o.tab === 'past' ? 'on' : ''}" data-act="potab" data-k="past">${t('Past orders')} ${o.hist.length}</button></div>`;
  if (o.tab === 'past') return tabs + poHist(o);
  return tabs + `${!(S.costs && S.costs.size) ? `<div class="hold soft">${t('Purchase rates and order suggestions are not loaded yet. Run the database update (ARPIT_APP_owner_tools_update.sql) in Supabase; they appear after the next hourly refresh.')}</div>` : ''}
    <div class="search"><input data-in="poq" placeholder="🔍 ${t('Search C&F, supplier or company')}" value="${esc(o.q)}" autocomplete="off"></div>
    <p style="margin:2px 0 10px;color:var(--mut);font-size:12.5px">${t('Suggested quantities use the last 3 months of sales, delivery time and stock in hand, rounded to full boxes. Change anything before saving.')}</p>
    <div id="pogl">${poGroupRows(o)}</div>`;
}
function poGroupRows(o) {
  const q = o.q.trim().toUpperCase();
  const L = o.G.filter(g => !q || g.key.toUpperCase().includes(q) || [...g.cos].some(c => c.toUpperCase().includes(q)));
  if (!L.length) return `<div class="card empty">${t('Nothing matches')}</div>`;
  return `<div class="list">${L.slice(0, 150).map(g => `<div class="row tap" data-act="poopen" data-k="${esc(g.key)}"><div class="m"><b>${esc(g.key)}</b><small>${esc([...g.cos].slice(0, 4).join(', '))}${g.cos.size > 4 ? ' +' + (g.cos.size - 4) : ''} · ${num(g.n)} ${t('items')}</small></div>
    <div class="v">${g.need ? `<b>${g.need} ${t('to order')}</b><small>${inr(g.val)}</small>` : `<small>${t('nothing due')}</small>`}</div><span style="color:var(--mut)">›</span></div>`).join('')}</div>`;
}
INP.poq = el => { const o = topOv(); o.q = el.value; $('#pogl').innerHTML = poGroupRows(o); };
ACT.potab = el => { const o = topOv(); o.tab = el.dataset.k; o.redraw(); };
function poHist(o) {
  if (o.err) return `<div class="hold soft">${esc(/purchase_orders/.test(o.err) ? t('Run the database update (ARPIT_APP_owner_tools_update.sql) in Supabase first.') : o.err)}</div>`;
  if (!o.hist.length) return `<div class="card empty">${t('No purchase orders yet.')}</div>`;
  return `<div class="list">${o.hist.map(p => `<div class="row tap" data-act="podetail" data-id="${p.id}"><div class="m"><b>#${p.po_no} · ${esc(p.to_name)}</b><small>${dmyY(p.created_at)} · ${p.n_lines} ${t('items')}${p.note ? ' · ' + esc(p.note.slice(0, 40)) : ''}</small></div>
    <div class="v"><b>${inr(p.value)}</b>${poTag(p.status)}</div></div>`).join('')}</div>`;
}

// the order for one group: suggested items filled in; any item of its companies can be added
ACT.poopen = el => poOpen(el.dataset.k);
ACT.poadd = el => { const id = +el.dataset.id, c = S.cat.get(id); if (!c) return; if (!S.poKey) poGroups(); poOpen(S.poKey(c.company), id); };
function poOpen(key, add) {
  if (!S.poKey) poGroups();
  const items = S.catList.filter(r => S.poKey(r.company) === key);
  const sv = ls.get('am-po-' + key, null); let cart;
  if (sv && sv.cart && (Object.keys(sv.cart).length || sv.at === todayIso())) cart = sv.cart;
  else { cart = {}; items.forEach(r => { const k = S.costs && S.costs.get(r.item_id); if (k && k.sug > 0 && !(S.poOn && S.poOn.has(r.item_id))) cart[r.item_id] = k.sug; }); }
  const P = { key, to: key, items, cart, f: 'need', q: '', co: '' };
  if (add) { if (!P.cart[add]) { const k = S.costs && S.costs.get(add); P.cart[add] = (k && (k.sug || (k.box > 1 ? k.box : 0))) || 1; } P.f = 'cart'; }
  poSave(P); const prev = S.po;
  pushOv(() => ovHead(t('Purchase order'), key) + `<main>${poBody(P)}</main><div id="pobar">${poBar(P)}</div>`, { onClose: () => { S.po = prev; } });
  S.po = P;
}
const poSave = P => ls.set('am-po-' + P.key, { at: todayIso(), cart: P.cart });
const poNeed = id => { const k = S.costs && S.costs.get(id); return k && k.need > 0 ? 1 : 0; };
function poList(P) {
  const w = P.q.trim().toUpperCase().split(/\s+/).filter(Boolean);
  let L = P.items.filter(r => (!P.co || r.company === P.co) && (!w.length || w.every(x => r._s.includes(x))));
  if (P.f === 'need') L = L.filter(r => poNeed(r.item_id) || P.cart[r.item_id]);
  if (P.f === 'cart') L = L.filter(r => P.cart[r.item_id]);
  const pm = r => (S.stock.get(r.item_id) || {}).per_month || 0;
  return L.sort((a, b) => (poNeed(b.item_id) - poNeed(a.item_id)) || (pm(b) - pm(a)) || a.name.localeCompare(b.name));
}
const poStep = (id, q) => q ? `<div class="step has"><button data-act="podec" data-id="${id}">−</button><input type="number" inputmode="numeric" data-in="poqty" data-id="${id}" value="${q}"><button data-act="poinc" data-id="${id}">+</button></div>`
  : `<button class="add" data-act="poinc" data-id="${id}">${t('ADD')}</button>`;
function poRow(P, r) {
  const id = r.item_id, k = (S.costs && S.costs.get(id)) || {}, s = S.stock.get(id) || {}, on = S.poOn && S.poOn.get(id);
  return `<div class="item" data-prow="${id}"><div class="m"><b>${esc(r.name)}</b><small>${esc(r.pack)} · ${esc(r.company)} · ${t('stock')} <span class="${(s.qty || 0) <= 0 ? 'down' : ''}" style="font-weight:700;color:var(--navy)">${num(s.qty || 0)}</span> · ${num(s.per_month || 0)}/${t('month')}</small>
    ${k.pur_rate ? `<small class="ownl">₹${fix2(k.pur_rate)}${k.free ? ' (' + esc(k.free) + ')' : ''} · ${dmyY(k.pur_date)}${k.supplier ? ' · ' + esc(k.supplier.length > 26 ? k.supplier.slice(0, 25) + '…' : k.supplier) : ''}</small>` : ''}
    ${k.sug ? `<small class="sugl">${t('Suggested')} ${num(k.sug)}${k.box > 1 ? ' · ' + t('box of') + ' ' + k.box : ''}</small>` : ''}${on ? `<span class="tag a">${t('On PO')} #${on}</span>` : ''}</div>
    <div class="sx">${poStep(id, P.cart[id] || 0)}</div></div>`;
}
function poBody(P) {
  const cos = [...new Set(P.items.map(r => r.company))].sort(), nNeed = P.items.filter(r => poNeed(r.item_id)).length;
  return `<div class="search"><input data-in="poiq" placeholder="🔍 ${t('Search any item to add')}" value="${esc(P.q)}" autocomplete="off"></div>
    <div class="chips">${[['need', t('Suggested') + ' ' + nNeed], ['all', t('All items') + ' ' + P.items.length], ['cart', t('In this order') + ' ' + Object.keys(P.cart).length]].map(([k, l]) => `<button class="chip ${P.f === k ? 'on' : ''}" data-act="pof" data-k="${k}">${l}</button>`).join('')}</div>
    ${cos.length > 1 ? `<div class="field" style="margin:0 0 10px"><select data-in="poco"><option value="">${t('All companies')} (${cos.length})</option>${cos.map(c => `<option value="${esc(c)}" ${P.co === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>` : ''}
    <div id="poil">${poItems(P)}</div>`;
}
function poItems(P) {
  const L = poList(P);
  if (!L.length) return `<div class="card empty">${P.f === 'need' ? t('Nothing needs ordering now. Tap “All items” or search to add any item.') : P.f === 'cart' ? t('No items in this order yet.') : t('No item matches.')}</div>`;
  return `<div class="sec">${L.length > 80 ? t('First 80 of') + ' ' + L.length + ' – ' + t('search to find others') : L.length + ' ' + t('items')}</div><div class="list">${L.slice(0, 80).map(r => poRow(P, r)).join('')}</div>`;
}
const poVal = P => Object.entries(P.cart).reduce((a, [id, q]) => a + q * (((S.costs && S.costs.get(+id)) || {}).pur_rate || 0), 0);
function poBar(P) { const n = Object.keys(P.cart).length; return n ? `<button class="cartbar" data-act="poreview"><span>📝 ${n} ${t(n > 1 ? 'items' : 'item')} · ${inr(poVal(P))}</span>${t('Review ›')}</button>` : ''; }
function poSet(id, q) {
  const P = S.po; if (!P) return; id = +id; q = Math.max(0, Math.min(1000000, Math.round(+q || 0)));
  if (q) P.cart[id] = q; else delete P.cart[id]; poSave(P);
  $$(`[data-prow="${id}"] .sx`).forEach(el => { el.innerHTML = poStep(id, q); });
  const b = $('#pobar'); if (b) b.innerHTML = poBar(P); if (P.onChange) P.onChange();
}
const poStepOf = id => { const k = S.costs && S.costs.get(id); return k && k.box > 1 ? k.box : 0; };
ACT.poinc = el => { const P = S.po; if (!P) return; const id = +el.dataset.id, q = P.cart[id] || 0, bx = poStepOf(id), k = S.costs && S.costs.get(id);
  poSet(id, q ? q + (bx || step(q)) : ((k && k.sug) || bx || 1)); };
ACT.podec = el => { const P = S.po; if (!P) return; const id = +el.dataset.id, q = P.cart[id] || 0, bx = poStepOf(id); poSet(id, q - (bx && q > bx ? bx : bx ? q : step(Math.max(q - 1, 1)))); };
INP.poqty = el => { const P = S.po; if (!P) return; const id = +el.dataset.id, v = Math.max(0, Math.round(+el.value || 0)); if (v) P.cart[id] = Math.min(v, 1000000); else delete P.cart[id]; poSave(P); const b = $('#pobar'); if (b) b.innerHTML = poBar(P); if (P.onChange) P.onChange(); };
document.addEventListener('focusout', e => { if (e.target.matches && e.target.matches('input[data-in="poqty"]')) poSet(e.target.dataset.id, e.target.value); });
INP.poiq = el => { const P = S.po; if (!P) return; P.q = el.value; if (P.q.trim().length >= 2 && P.f !== 'all') { P.f = 'all'; $$('[data-act="pof"]').forEach(b => b.classList.toggle('on', b.dataset.k === 'all')); } $('#poil').innerHTML = poItems(P); };
INP.poco = el => { const P = S.po; if (!P) return; P.co = el.value; $('#poil').innerHTML = poItems(P); };
ACT.pof = el => { const P = S.po; if (!P) return; P.f = el.dataset.k; $$('[data-act="pof"]').forEach(b => b.classList.toggle('on', b.dataset.k === P.f)); $('#poil').innerHTML = poItems(P); };
INP.poto = el => { if (S.po) S.po.to = el.value; };
INP.ponote = el => { if (S.po) S.po.note = el.value; };
ACT.poreview = () => {
  const P = S.po; if (!P) return;
  const R = pushOv(() => {
    const ids = Object.keys(P.cart).map(Number).filter(id => S.cat.has(id));
    if (!ids.length) return `<h3>${t('Purchase order')}</h3><div class="empty">${t('No items in this order yet.')}</div><button class="btn full l" data-act="back">${t('Back')}</button>`;
    const rows = ids.map(id => S.cat.get(id)).sort((a, b) => a.company.localeCompare(b.company) || a.name.localeCompare(b.name));
    return `<h3>${t('Purchase order')} · ${ids.length} ${t(ids.length > 1 ? 'items' : 'item')}</h3>
      <div class="field"><label>${t('To (C&F / supplier / company)')}</label><input data-in="poto" value="${esc(P.to)}" maxlength="120"></div>
      <div class="list" style="box-shadow:none;border:1px solid var(--line)">${rows.map(r => poRow(P, r)).join('')}</div>
      <div class="crl tot" style="margin:10px 2px"><span>${t('About')} (${t('last purchase rates')})</span><b id="poval">${inr(poVal(P))}</b></div>
      <div class="field"><label>${t('Note (optional)')}</label><textarea data-in="ponote" rows="2" maxlength="400" placeholder="${t('e.g. send by Saturday')}">${esc(P.note || '')}</textarea></div>
      <button class="btn full g" data-act="posave">${t('Save purchase order')}</button>
      <p style="text-align:center;color:var(--mut);font-size:12.5px;margin:10px 0 0">${t('After saving, send it by WhatsApp, PDF or Excel. Rates are not printed on the copy you send.')}</p>`;
  }, { sheet: true, onClose: () => { if (S.po === P) { P.onChange = null; const el = $('#poil'); if (el) el.innerHTML = poItems(P); const b = $('#pobar'); if (b) b.innerHTML = poBar(P);
      $$('[data-act="pof"]').forEach(b => { if (b.dataset.k === 'cart') b.textContent = t('In this order') + ' ' + Object.keys(P.cart).length; }); } } });
  P.onChange = () => { if (!Object.keys(P.cart).length) R.redraw(); else { const v = $('#poval'); if (v) v.textContent = inr(poVal(P)); } };
};
function poText(po) {
  const L = [`*PURCHASE ORDER No. ${po.po_no}*`, 'From: Arpit Marketings, Rajnandgaon (C.G.)', `To: ${po.to_name}`, `Date: ${dLocal(po.created_at)}`, ''];
  const multi = new Set(po.lines.map(l => l.company)).size > 1; let co = null;
  po.lines.forEach((l, i) => { if (multi && l.company !== co) { co = l.company; L.push(`_${co}_`); } L.push(`${i + 1}. ${l.name}${l.pack ? ' (' + l.pack + ')' : ''} – ${l.qty}`); });
  L.push('', `Total ${po.lines.length} items`); if (po.note) L.push('Note: ' + po.note);
  L.push('', 'Please confirm. – Arpit Marketings, Ph. 93299 10818');
  return L.join('\n');
}
const poSendChoices = () => `<div class="list">
  <div class="row tap" data-act="powa"><div class="m"><b>💬 ${t('WhatsApp')}</b><small>${t('Pick the C&F, supplier or anyone')}</small></div><span style="color:var(--mut)">›</span></div>
  <div class="row tap" data-act="popdf"><div class="m"><b>📄 PDF</b><small>${t('Save on the phone, open or share')}</small></div><span style="color:var(--mut)">›</span></div>
  <div class="row tap" data-act="poxls"><div class="m"><b>📊 Excel</b><small>${t('Save on the phone, open or share')}</small></div><span style="color:var(--mut)">›</span></div>
  <div class="row tap" data-act="potxt"><div class="m"><b>📤 ${t('Other apps')}</b><small>SMS, Gmail, Telegram…</small></div><span style="color:var(--mut)">›</span></div></div>`;
function poMarkSent(po) { if (po && po.status === 'new') api.setPoStatus(po.id, 'sent').then(() => { po.status = 'sent'; }).catch(() => {}); }
ACT.posave = async el => {
  const P = S.po; if (!P) return; const ids = Object.keys(P.cart).map(Number).filter(id => S.cat.has(id)); if (!ids.length) return;
  const to = (P.to || P.key).trim(); if (!to) return toast(t('Write who the order goes to'));
  el.disabled = true; el.textContent = t('Saving…');
  try {
    const lines = ids.map(id => { const c = S.cat.get(id), k = (S.costs && S.costs.get(id)) || {}; return { item_id: id, name: c.name, pack: c.pack, company: c.company, qty: P.cart[id], rate: k.pur_rate || 0 }; })
      .sort((a, b) => a.company.localeCompare(b.company) || a.name.localeCompare(b.name));
    const r = await api.savePo(to, lines, P.note);
    const po = { id: r.id, po_no: r.po_no, to_name: to, lines, n_lines: lines.length, value: +r.value, note: P.note || '', status: 'new', created_at: r.created_at };
    lines.forEach(l => { if (S.poOn) S.poOn.set(l.item_id, po.po_no); });
    P.cart = {}; P.note = ''; poSave(P);
    const home = OV.find(o => o.hist); if (home) { home.hist.unshift(po); home.G = poGroups(); }
    const sh = topOv(); sh.po = po; sh.text = poText(po);
    sh.draw = () => `<div class="okbox"><div class="tick">✓</div><h3>${t('Purchase order')} #${po.po_no} ${t('saved')}</h3>
      <p style="color:var(--mut)">${po.n_lines} ${t('items')} · ${esc(to)}<br>${t('About')} ${inr(po.value)}</p></div>
      <div class="sec">${t('Send it')}</div>${poSendChoices()}<button class="btn full l" data-act="podone" style="margin-top:8px">${t('Done')}</button>`;
    sh.redraw();
  } catch (e) { el.disabled = false; el.textContent = t('Save purchase order'); toast(errMsg(e), 5000); }
};
ACT.podone = () => { const home = OV.find(o => o.hist); const n = OV.length - (home ? OV.indexOf(home) + 1 : 0); if (n) history.go(-n); setTimeout(() => { if (home && OV.includes(home)) { home.tab = 'past'; home.redraw(); } }, 120); };
const poOf = () => { const o = OV.slice().reverse().find(x => x.po); return o ? o.po : null; };
ACT.powa = () => { const po = poOf(); if (!po) return; openExt('https://wa.me/?text=' + encodeURIComponent(poText(po))); poMarkSent(po); };
ACT.potxt = async () => {
  const po = poOf(); if (!po) return; const text = poText(po), P = window.Capacitor && window.Capacitor.Plugins;
  try {
    if (isNative() && P && P.Share) await P.Share.share({ text, dialogTitle: t('Send purchase order') });
    else if (navigator.share) await navigator.share({ text });
    else { await navigator.clipboard.writeText(text); toast(t('Copied – paste it anywhere')); }
    poMarkSent(po);
  } catch (e) { if (!/cancel|abort/i.test(errMsg(e))) toast(errMsg(e), 3500); }
};
async function busyRow(el, fn) {   // like busy() for a list row: keeps its text, dims it while working
  if (el.classList.contains('wait')) return; el.classList.add('wait');
  try { await fn(); } catch (e) { if (!/cancel/i.test(errMsg(e))) toast(errMsg(e), 4500); }
  el.classList.remove('wait');
}
ACT.popdf = el => { const po = poOf(); if (!po) return; busyRow(el, async () => {
  await loadPdfLibs(); const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(2, 51, 74); doc.text('To: ' + po.to_name, 12, 36);
  window.autoTable(doc, { startY: 40, margin: { top: 33, left: 12, right: 12, bottom: 16 }, head: [['#', 'ITEM', 'PACK', 'COMPANY', 'QTY']],
    body: po.lines.map((l, i) => [i + 1, l.name, l.pack || '', l.company || '', num(l.qty)]),
    styles: { fontSize: 9, cellPadding: 1.4, lineColor: [226, 232, 236], lineWidth: 0.1 }, headStyles: { fillColor: [2, 51, 74], fontSize: 8.5 }, alternateRowStyles: { fillColor: [243, 248, 249] },
    columnStyles: { 0: { halign: 'right', cellWidth: 9 }, 4: { halign: 'right', fontStyle: 'bold', cellWidth: 18 } }, didDrawPage: () => pdfHeader(doc, 'PURCHASE ORDER', 'No. ' + po.po_no + '  ·  ' + dLocal(po.created_at)) });
  let y = doc.lastAutoTable.finalY + 8; if (y > 262) { doc.addPage(); pdfHeader(doc, 'PURCHASE ORDER', 'No. ' + po.po_no); y = 40; }
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(16, 35, 46); doc.text(`Total ${po.lines.length} items`, 12, y);
  if (po.note) doc.text(doc.splitTextToSize('Note: ' + po.note, 186), 12, y + 6);
  doc.setFont('helvetica', 'bold'); doc.text('For ARPIT MARKETINGS', 198, y + 22, { align: 'right' });
  pdfPageNumbers(doc);
  await sharePdf(doc, `PO_${po.po_no}_${safeName(po.to_name)}.pdf`, 'Purchase order ' + po.po_no); poMarkSent(po);
}); };
ACT.poxls = el => { const po = poOf(); if (!po) return; busyRow(el, async () => {
  await shareXlsx([['PO ' + po.po_no, [['ARPIT MARKETINGS – PURCHASE ORDER No. ' + po.po_no], ['To: ' + po.to_name], ['Date: ' + dLocal(po.created_at)], [],
    ['#', 'Item', 'Pack', 'Company', 'Qty'], ...po.lines.map((l, i) => [i + 1, l.name, l.pack || '', l.company || '', +l.qty]), [], ['', 'Total items', po.lines.length], ...(po.note ? [['', 'Note', po.note]] : [])],
    [5, 38, 12, 28, 9]]], `PO_${po.po_no}_${safeName(po.to_name)}.xlsx`, 'Purchase order ' + po.po_no);
  poMarkSent(po);
}); };
ACT.podetail = el => {
  const home = topOv(), po = (home.hist || []).find(p => p.id === +el.dataset.id); if (!po) return;
  pushOv(o => ovHead(t('Purchase order') + ' #' + po.po_no, po.to_name) + `<main>
    <div class="card"><div class="crl"><span>${t('Made on')}</span><b>${dmyY(po.created_at)}</b></div><div class="crl"><span>${t('Items')}</span><b>${po.n_lines}</b></div>
      <div class="crl tot"><span>${t('About')} (${t('last purchase rates')})</span><b>${inr(po.value)}</b></div>${po.note ? `<p style="margin:8px 0 0">${esc(po.note)}</p>` : ''}</div>
    <div class="chips">${Object.keys(POST).map(k => `<button class="chip ${po.status === k ? 'on' : ''}" data-act="post" data-k="${k}">${t(POST[k][0])}</button>`).join('')}</div>
    <div class="sec">${t('Send again')}</div>${poSendChoices()}
    <div class="sec">${t('Items')}</div><div class="list">${(po.lines || []).map((l, i) => `<div class="row"><div class="m"><b>${i + 1}. ${esc(l.name)}</b><small>${esc(l.pack || '')} · ${esc(l.company || '')}${+l.rate ? ' · ₹' + fix2(l.rate) : ''}</small></div><div class="v"><b>${num(l.qty)}</b>${+l.rate ? `<small>${inr(l.qty * l.rate)}</small>` : ''}</div></div>`).join('')}</div>
    <button class="btn full l" data-act="porepeat" style="margin:12px 0">↻ ${t('Order these again')}</button></main>`, { po, onClose: () => { if (OV.includes(home)) home.redraw(); } });
};
ACT.post = async el => { const o = topOv(), po = o.po, st = el.dataset.k; if (!po || po.status === st) return;
  try { await api.setPoStatus(po.id, st); po.status = st; o.redraw(); toast(t('Marked') + ': ' + t(POST[st][0])); } catch (e) { toast(errMsg(e), 4000); } };
ACT.porepeat = () => {
  const po = topOv().po; if (!po || !po.lines.length) return; if (!S.poKey) poGroups();
  const key = S.poKey((po.lines[0] || {}).company), cart = {}; po.lines.forEach(l => { if (S.cat.has(l.item_id)) cart[l.item_id] = +l.qty; });
  ls.set('am-po-' + key, { at: todayIso(), cart }); history.back(); setTimeout(() => poOpen(key), 90);
};

/* ================= payment promises, items not supplied, notifications (08_promises_bounces.sql) ================= */
const need08 = e => /promises|order_bounces|notifications|add_promise|set_bounce|order_not_billed|mark_read/.test(errMsg(e)) && /not find|does not exist|schema cache/i.test(errMsg(e))
  ? new Error('Run the database update (ARPIT_APP_promises_update.sql) in Supabase first') : e;
const isoD = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const plusDays = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return isoD(d); };
const nextDow = w => { const d = new Date(); d.setHours(12, 0, 0, 0); let k = (w - d.getDay() + 7) % 7; if (k === 0) k = 7; d.setDate(d.getDate() + k); return isoD(d); };

// ---- notifications (bell)
const NICON = { order_cancelled: '❌', late_orders: '⏳', promise_new: '🤝', promise_pre: '⏰', promise_due: '⏰', promise_kept: '✅', promise_broken: '⚠️', bounce: '📦', stock_back: '✅' };
async function loadNotes() {
  if (!S.me) return;
  const was = S.v6;
  try { S.notes = await api.notes({ limit: 80 }); S.v6 = true; }
  catch (e) { S.notes = S.notes || []; if (/not find|does not exist|schema cache|404|notifications/i.test(errMsg(e))) S.v6 = false; else S.v6 = !!was; }   // offline: keep what we had
  ls.set('am-v6', S.v6 ? 1 : 0);
  if (S.v6 !== was && !OV.length) render();
  S.unread = S.notes.filter(n => !n.read_at).length;
  updateBell();
  const last = +ls.get('am-note-last', 0) || 0, fresh = S.notes.find(n => !n.read_at && n.id > last);
  if (fresh && !OV.length) toast('🔔 ' + fresh.title, 4000);
  if (S.notes.length) ls.set('am-note-last', Math.max(last, ...S.notes.map(n => n.id)));
  if (S.v6) { if (isShop()) loadShopExtras(); schedulePromiseReminders(); }
}
function updateBell() {
  const b = $('#bell'); if (b) b.style.display = S.v6 ? '' : 'none';
  const n = $('#nbadge'); if (n) { n.textContent = S.unread || ''; n.style.display = S.unread ? '' : 'none'; }
}
setInterval(() => { if (S.me && document.visibilityState === 'visible') loadNotes(); }, 5 * 60e3);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.me) loadNotes(); });
ACT.notes = () => {
  pushOv(() => ovHead(t('Notifications'), '') + `<main>${(S.notes || []).length ? `<div class="list">${S.notes.map(n => `<div class="row tap nrow ${n.read_at ? '' : 'unread'}" data-act="note" data-id="${n.id}"><div class="m"><b>${NICON[n.kind] || '🔔'} ${esc(n.title)}</b><small>${esc(n.body)}</small><small class="when">${ago(n.created_at)}</small></div></div>`).join('')}</div>`
    : `<div class="card empty">${t('No notifications yet.')}</div>`}</main>`);
  if (S.unread) api.markRead().then(() => { S.notes.forEach(n => { n.read_at = n.read_at || new Date().toISOString(); }); S.unread = 0; updateBell(); }).catch(() => {});
};
ACT.note = el => {
  const n = (S.notes || []).find(x => x.id === +el.dataset.id); if (!n) return;
  if (/^promise/.test(n.kind)) { if (isShop()) { closeAll(); setTimeout(() => { S.tab = 'dues'; render(); }, 60); } else if (n.party_id && S.pmap.has(n.party_id) && !isMr()) openParty(n.party_id); else openPromises(); }
  else if (n.kind === 'order_cancelled' && n.ref_id) ACT.order({ dataset: { id: n.ref_id } });
  else if (n.kind === 'late_orders' || (!n.party_id && seesAll())) openBounceReport(n.kind === 'late_orders' ? 'late' : 'order');
  else openBounces(isShop() || isMr() ? null : n.party_id);
};

// ---- payment promises
const PST = { open: ['Pending', 'a'], kept: ['Kept', 'g'], part: ['Part paid', 'a'], broken: ['Not kept', 'r'], cancelled: ['Cancelled', 'x'] };
function promiseTag(p) {
  if (p.status !== 'open') return `<span class="tag ${PST[p.status][1]}">${t(PST[p.status][0])}</span>`;
  const T = todayIso(); return p.due_date === T ? `<span class="tag a">${t('Today')}</span>` : p.due_date < T ? `<span class="tag r">${t('Overdue')}</span>` : `<span class="tag">${t('Pending')}</span>`;
}
function promiseRows(ps, withParty) {
  return `<div class="list">${ps.map(p => { const canX = p.status !== 'cancelled' && (seesAll() || (p.status === 'open' && S.me && p.created_by === S.me.user_id));
    return `<div class="row ${withParty ? 'tap' : ''}" ${withParty ? `data-act="party" data-id="${p.party_id}"` : ''}><div class="m"><b>${withParty ? esc(pname(p.party_id)) : inr(p.amount) + ' · ' + dmyY(p.due_date)}</b>
      <small>${withParty ? inr(p.amount) + ' · ' + dmyY(p.due_date) + ' · ' : ''}${t('by')} ${esc(p.by_role === 'retailer' ? t('shop') : p.by_name)}${+p.paid ? ' · ' + t('received') + ' ' + inr(p.paid) : ''}${p.note ? ' · ' + esc(p.note) : ''}</small></div>
      <div class="v">${promiseTag(p)}${canX ? `<br><button class="chip" data-act="pcancel" data-id="${p.id}" style="margin-top:4px;padding:2px 9px;font-size:12px">${t('Cancel')}</button>` : ''}</div></div>`; }).join('')}</div>`;
}
const recentProm = ps => ps.filter(p => p.status === 'open' || (p.updated_at || p.created_at) >= plusDays(-30)).sort((a, b) => (a.status === 'open') === (b.status === 'open') ? b.due_date.localeCompare(a.due_date) : a.status === 'open' ? -1 : 1);
function partyPromBlock(ps) { const L = recentProm(ps).slice(0, 8); return L.length ? `<div class="sec">🤝 ${t('Payment promises')}</div>${promiseRows(L, false)}` : ''; }
function myPromBlock() {
  const L = recentProm(S.myProm || []).slice(0, 8);
  return `${L.length ? `<div class="sec">🤝 ${t('Payment promises')}</div>${promiseRows(L, false)}` : ''}<button class="btn full l" data-act="selfpromise" style="margin:8px 0 12px">🤝 ${t('Promise a payment date')}</button>`;
}
function promiseForm(party, after) {
  const p = S.pmap.get(party) || (isShop() ? S.party : null);
  const chips = [[plusDays(0), 'Today'], [plusDays(1), 'Tomorrow'], [nextDow(6), 'Saturday'], [nextDow(1), 'Monday'], [plusDays(7), 'In 7 days'], [plusDays(15), 'In 15 days']].filter((c, i, a) => a.findIndex(x => x[0] === c[0]) === i);
  pushOv(o => `<h3>🤝 ${t('Payment promise')}</h3><p style="margin:-6px 0 12px;color:var(--mut)">${esc(pname(party))}${p && +p.due_total ? ' · ' + t('due') + ' ' + inr(p.due_total) : ''}</p>
    <div class="field"><label>${t('Amount (₹)')}</label><input id="pam" type="number" inputmode="decimal" value="${esc(o.amt || '')}" placeholder="${p && +p.overdue ? Math.round(p.overdue) : ''}"></div>
    <label style="font-size:13px;color:var(--mut);font-weight:600">${t('Will pay on')}</label>
    <div class="chips" style="flex-wrap:wrap;margin-top:6px">${chips.map(([d, l]) => `<button class="chip ${o.date === d ? 'on' : ''}" data-act="pdate" data-d="${d}">${t(l)} · ${dmy(d)}</button>`).join('')}</div>
    <div class="field"><input id="pdt" type="date" min="${todayIso()}" value="${o.date || ''}" data-in="pdt"></div>
    <div class="field"><label>${t('Note (optional)')}</label><input id="pnote" maxlength="200" value="${esc(o.note || '')}" autocomplete="off"></div>
    <button class="btn full g" data-act="psave">${t('Save promise')}</button>
    <p style="text-align:center;color:var(--mut);font-size:12.5px;margin:8px 0 0">${t(isShop() ? 'Arpit Marketings and your salesman will see it.' : 'The shop, its salesman and the owner will see it and get a reminder on the day.')}</p>`,
    { sheet: true, party, after, date: '' });
}
ACT.pdate = el => { const o = topOv(); o.amt = $('#pam').value; o.note = $('#pnote').value; o.date = el.dataset.d; o.redraw(); };
INP.pdt = el => { const o = topOv(); o.date = el.value; $$('[data-act="pdate"]').forEach(b => b.classList.toggle('on', b.dataset.d === el.value)); };
ACT.psave = async el => {
  const o = topOv(), amt = +($('#pam').value || 0), date = o.date || ($('#pdt') || {}).value, note = (($('#pnote') || {}).value || '').trim();
  if (!(amt > 0)) return toast(t('Enter the amount')); if (!date) return toast(t('Choose the date'));
  el.disabled = true;
  try { await api.addPromise(o.party, amt, date, note); history.back(); toast(t('Promise saved')); if (o.after) setTimeout(o.after, 120); }
  catch (e) { el.disabled = false; toast(errMsg(need08(e)), 4500); }
};
ACT.ppromise = el => { const id = +el.dataset.id; promiseForm(id, async () => { const ps = await api.promises({ party: id, limit: 30 }).catch(() => null); const x = $('#pprom'); if (x && ps) x.innerHTML = partyPromBlock(ps); }); };
ACT.selfpromise = () => promiseForm(S.party.party_id, loadShopExtras);
ACT.pcancel = async el => {
  if (!confirm(t('Cancel this payment promise?'))) return;
  try { await api.cancelPromise(+el.dataset.id); const v = el.closest('.v'); if (v) v.innerHTML = `<span class="tag x">${t('Cancelled')}</span>`; toast(t('Cancelled')); }
  catch (e) { toast(errMsg(need08(e)), 4000); }
};
ACT.promises = () => openPromises();
ACT.mprom = () => { history.back(); setTimeout(openPromises, 80); };
async function openPromises() {
  const ov = pushOv(o => ovHead(t('Payment promises'), isSm() ? S.me.name : '') + `<main>${o.body || spinner()}</main>`, { f: 'due' });
  try { ov.all = await api.promises({ from: plusDays(-60), limit: 2000 }); ov.draw = drawPromises; ov.redraw(); }
  catch (e) { ov.body = `<div class="card empty">${esc(errMsg(need08(e)))}</div>`; ov.redraw(); }
}
function drawPromises(ov) {
  const T = todayIso(), A = ov.all;
  const G = { due: A.filter(p => p.status === 'open' && p.due_date <= T), up: A.filter(p => p.status === 'open' && p.due_date > T),
    broken: A.filter(p => p.status === 'broken' || p.status === 'part'), kept: A.filter(p => p.status === 'kept') };
  const L = ov.f === 'up' ? G.up : G[ov.f].slice().sort((a, b) => b.due_date.localeCompare(a.due_date));
  return ovHead(t('Payment promises'), isSm() ? S.me.name : '') + `<main>
    <div class="chips">${[['due', 'Due today / late'], ['up', 'Coming'], ['broken', 'Not kept'], ['kept', 'Kept']].map(([k, l]) => `<button class="chip ${ov.f === k ? 'on' : ''}" data-act="pf" data-k="${k}">${t(l)} ${G[k].length}</button>`).join('')}</div>
    ${L.length ? `<div class="sec">${L.length} · ${inr(L.reduce((a, p) => a + +p.amount, 0))}${ov.f === 'broken' ? ' · ' + t('received') + ' ' + inr(L.reduce((a, p) => a + +p.paid, 0)) : ''}</div>${promiseRows(L, true)}` : `<div class="card empty">${t('Nothing here.')}</div>`}
    <p style="text-align:center;color:var(--mut);font-size:12.5px">${t('Kept / not kept is checked every hour from FA.WIN receipts.')}</p></main>`;
}
ACT.pf = el => { const o = topOv(); o.f = el.dataset.k; o.redraw(); };

// ---- items not supplied (no stock at billing) and back in stock
const bounceTag = b => b.status === 'available' ? `<span class="tag g">${t('In stock now')}</span>` : b.status === 'open' ? `<span class="tag a">${t('No stock yet')}</span>`
  : `<span class="tag x">${t({ reordered: 'Ordered again', supplied: 'Supplied', dismissed: 'Not needed', expired: 'Closed' }[b.status] || b.status)}</span>`;
function bounceRows(bs) {
  return `<div class="list">${bs.map(b => `<div class="row" data-b="${b.id}"><div class="m"><b>${esc(b.item_name)}</b><small>${esc(b.pack)} · ${t('ordered')} ${num(b.ordered_qty)}${b.billed_qty ? ' · ' + t('got') + ' ' + num(b.billed_qty) : ''} · ${dmy(b.created_at)}</small></div>
    <div class="v">${bounceTag(b)}${b.status === 'open' || b.status === 'available' ? `<br><button class="chip" data-act="bdismiss" data-id="${b.id}" style="margin-top:4px;padding:2px 9px;font-size:12px">${t("Don't need")}</button>` : ''}</div></div>`).join('')}</div>`;
}
ACT.bounces = el => { const pid = el && el.dataset && +el.dataset.party || null; if (!pid && seesAll()) openBounceReport(); else openBounces(pid); };
ACT.mbounce = () => { history.back(); setTimeout(() => seesAll() ? openBounceReport() : openBounces(null), 80); };
async function openBounces(party) {
  const ov = pushOv(o => ovHead(t('Items not supplied'), party ? pname(party) : '') + `<main>${o.body || spinner()}</main>`);
  try {
    ov.bs = await api.bounces({ party: party || (isShop() && S.party ? S.party.party_id : null), status: ['open', 'available'] });
    ov.draw = drawBounces; ov.redraw();
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(need08(e)))}</div>`; ov.redraw(); }
}
function drawBounces(ov) {
  const by = new Map(); ov.bs.forEach(b => { if (!by.has(b.party_id)) by.set(b.party_id, []); by.get(b.party_id).push(b); });
  const av = L => L.filter(b => b.status === 'available').length;
  const parts = [...by.entries()].sort((a, b) => av(b[1]) - av(a[1]) || pname(a[0]).localeCompare(pname(b[0])));
  return ovHead(t('Items not supplied'), '') + `<main>${!ov.bs.length ? `<div class="card empty">${t('Nothing pending – every ordered item was supplied.')}</div>` : `
    <p style="margin:0 0 10px;color:var(--mut);font-size:13px">${t('Items ordered in the app that could not be billed for want of stock. When stock comes, they show "In stock now" and the shop is told.')}</p>
    ${parts.map(([pid, L]) => `${!isShop() ? `<div class="sec">${esc(pname(pid))} · ${L.length}</div>` : ''}
      ${av(L) ? `<button class="btn full g" style="margin-bottom:8px" data-act="breorder" data-party="${pid}">🛒 ${t('Order the items back in stock')} (${av(L)})</button>` : ''}${bounceRows(L)}`).join('')}`}</main>`;
}
// ---- owner / counter: bounce report - what FA.WIN billing could not supply, by order and by item, and orders with no bill yet
const istDay = ts => new Date(new Date(ts).getTime() + 5.5 * 36e5).toISOString().slice(0, 10);
const isoDaysAgo = n => { const d = new Date(Date.now() + 5.5 * 36e5 - n * 864e5); return d.toISOString().slice(0, 10); };
const shortOf = b => Math.max(0, (+b.ordered_qty || 0) - (+b.billed_qty || 0));
const bVal = b => (S.rates && S.rates.get(b.item_id) || 0) * shortOf(b);
async function openBounceReport(f) {
  const ov = pushOv(o => o.ready ? drawBounceReport(o) : ovHead(t('Bounced orders'), '') + `<main>${o.body || spinner()}</main>`, { f: f || 'order' });
  try {
    if (isOwner() && S.costsP) await S.costsP.catch(() => {});
    const [bs, open] = await Promise.all([api.bounces({ since: isoDaysAgo(45) + 'T00:00:00+05:30', limit: 3000 }), api.orders({ status: ['new', 'seen', 'pushed'], limit: 500 })]);
    const have = new Set(open.map(o => o.id)), need = [...new Set(bs.map(b => b.order_id))].filter(id => !have.has(id));
    const more = await api.ordersByIds(need);
    ov.om = new Map([...open, ...more].map(o => [o.id, o]));
    const cut = isoDaysAgo(2);
    ov.late = open.filter(o => istDay(o.created_at) <= cut).sort((a, b) => a.created_at.localeCompare(b.created_at));
    ov.bs = bs; ov.ready = true;
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(need08(e)))}</div>`; }
  ov.redraw();
}
function boHead(o, n, val) {
  if (!o) return `<div class="m"><b>${t('Order')}</b></div>`;
  return `<div class="row tap" data-act="order" data-id="${o.id}" style="background:var(--bg)"><div class="m"><b>#${o.order_no} · ${esc(pname(o.party_id))}</b>
    <small>${esc(byShort(o))} · ${dmyY(istDay(o.created_at))}${o.fawin_ref ? ' · ' + esc(o.fawin_ref) : ''}</small></div><div class="v"><b>${n} ${t(n === 1 ? 'item' : 'items')}</b>${val ? `<small>≈ ${inr(val)}</small>` : ''}</div><span style="color:var(--mut)">›</span></div>`;
}
function boItem(b, withShop) {
  const st = S.stock.get(b.item_id);
  return `<div class="row"><div class="m"><b>${esc(b.item_name)}</b><small>${withShop ? esc(pname(b.party_id)) + ' · ' : ''}${esc(b.pack)} · ${t('ordered')} ${num(b.ordered_qty)} · ${t('billed')} ${num(b.billed_qty || 0)}${st ? ' · ' + t('stock now') + ' ' + num(st.qty) : ''}</small></div>
    <div class="v">${bounceTag(b)}</div></div>`;
}
function byOrder(L) {
  const G = new Map(); L.forEach(b => { if (!G.has(b.order_id)) G.set(b.order_id, []); G.get(b.order_id).push(b); });
  return [...G.entries()].sort((a, b) => b[1][0].created_at.localeCompare(a[1][0].created_at));
}
function drawBounceReport(ov) {
  const open = ov.bs.filter(b => b.status === 'open' || b.status === 'available');
  const items = new Map(); open.forEach(b => { let x = items.get(b.item_id); if (!x) items.set(b.item_id, x = { id: b.item_id, name: b.item_name, pack: b.pack, short: 0, shops: new Set(), orders: new Set(), val: 0, bs: [] });
    x.short += shortOf(b); x.shops.add(b.party_id); x.orders.add(b.order_id); x.val += bVal(b); x.bs.push(b); });
  const nOrd = new Set(open.map(b => b.order_id)).size, back = open.filter(b => b.status === 'available').length, totVal = open.reduce((a, b) => a + bVal(b), 0);
  const C = { order: nOrd, item: items.size, late: ov.late.length, all: ov.bs.length };
  let body = '';
  if (ov.f === 'order' || ov.f === 'all') {
    const L = ov.f === 'order' ? open : ov.bs, G = byOrder(L);
    body = G.length ? G.map(([oid, bs]) => `<div class="card" style="padding:0;overflow:hidden">${boHead(ov.om.get(oid), bs.length, bs.reduce((a, b) => a + bVal(b), 0))}<div class="list" style="margin:0">${bs.map(b => boItem(b)).join('')}</div></div>`).join('')
      : `<div class="card empty">${t('Nothing here – every ordered item was billed.')}</div>`;
  } else if (ov.f === 'item') {
    const L = [...items.values()].sort((a, b) => b.short - a.short || b.shops.size - a.shops.size);
    body = L.length ? `<div class="list">${L.map(x => { const st = S.stock.get(x.id); return `<div class="row tap" data-act="itemsheet" data-id="${x.id}"><div class="m"><b>${esc(x.name)}</b>
      <small>${esc(x.pack)} · ${x.shops.size} ${t(x.shops.size === 1 ? 'shop' : 'shops')} · ${x.orders.size} ${t(x.orders.size === 1 ? 'order' : 'orders')}${st ? ' · ' + t('stock now') + ' ' + num(st.qty) : ''}</small>
      <small>${esc(x.bs.slice(0, 3).map(b => pname(b.party_id)).join(', '))}${x.bs.length > 3 ? ' …' : ''}</small></div>
      <div class="v"><b>${num(x.short)}</b><small>${t('short')}${x.val ? ' · ' + inr(x.val) : ''}</small></div></div>`; }).join('')}</div>` : `<div class="card empty">${t('Nothing here – every ordered item was billed.')}</div>`;
  } else {
    body = ov.late.length ? `<p style="margin:0 0 10px;color:var(--mut);font-size:13px">${t('No FA.WIN bill found for these orders 2 or more days after ordering. Open one: if it was not billed for want of stock, tap “Not billed – no stock” – the shop is told, and told again when stock comes.')}</p>
      <div class="list">${ov.late.map(o => { const d = Math.round((Date.parse(isoDaysAgo(0)) - Date.parse(istDay(o.created_at))) / 864e5); return `<div class="row tap" data-act="order" data-id="${o.id}"><div class="m"><b>#${o.order_no} · ${esc(pname(o.party_id))}</b>
        <small>${o.lines || ''} ${o.lines ? t(o.lines === 1 ? 'item' : 'items') + ' · ' : ''}${esc(byShort(o))} · ${dmyY(istDay(o.created_at))}</small></div><div class="v"><b class="down">${d} ${t('days')}</b><br>${stTag(o.status)}</div></div>`; }).join('')}</div>`
      : `<div class="card empty">${t('Every order of the last days has its bill.')}</div>`;
  }
  return ovHead(t('Bounced orders'), t('Not billed in FA.WIN · last 45 days')) + `<main>
    <div class="card"><div class="phs">
      <div><small>${t('No stock now')}</small><b>${open.length - back}</b><small>${nOrd} ${t(nOrd === 1 ? 'order' : 'orders')}</small></div>
      <div><small>${t('Back in stock')}</small><b>${back}</b><small>${t('shop is told')}</small></div>
      <div><small>${t('No bill 2+ days')}</small><b class="${ov.late.length ? 'down' : ''}">${ov.late.length}</b><small>${t(ov.late.length === 1 ? 'order' : 'orders')}</small></div></div>
      ${totVal ? `<div class="phl"><span>${t('Value not supplied')} ≈ <b>${inr(totVal)}</b></span></div>` : ''}</div>
    <div class="chips">${[['order', 'By order'], ['item', 'By item'], ['late', 'No bill 2+ days'], ['all', 'All 45 days']].map(([k, l]) => `<button class="chip ${ov.f === k ? 'on' : ''}" data-act="brf" data-k="${k}">${t(l)} ${C[k]}</button>`).join('')}</div>
    <button class="btn full l" style="margin-bottom:12px" data-act="brxls">📊 ${t('Download Excel')}</button>
    ${body}</main>`;
}
ACT.brf = el => { const o = topOv(); o.f = el.dataset.k; o.redraw(); };
ACT.brxls = el => {
  const ov = OV.slice().reverse().find(o => o.om); if (!ov) return;
  const own = isOwner(), oo = id => ov.om.get(id) || {};
  const rows = ov.bs.slice().sort((a, b) => b.created_at.localeCompare(a.created_at)).map(b => { const o = oo(b.order_id), st = S.stock.get(b.item_id);
    return [d10(istDay(b.created_at)), o.order_no || '', pname(b.party_id), b.party_id, o.order_no ? byShort(o) : '', b.item_name, b.pack, b.ordered_qty, b.billed_qty || 0, shortOf(b), b.bill_ref || '',
      ({ open: 'No stock yet', available: 'In stock now', reordered: 'Ordered again', supplied: 'Supplied later', dismissed: 'Not needed', expired: 'Closed (45 days)' })[b.status] || b.status, st ? st.qty : '', ...(own ? [Math.round(bVal(b))] : [])]; });
  busy(el, () => shareXlsx([
    ['Not supplied', [['ARPIT MARKETINGS – items ordered in the app but not billed (last 45 days)'], [],
      ['Date', 'Order no.', 'Party', 'Code', 'Ordered by', 'Item', 'Pack', 'Ordered', 'Billed', 'Short', 'Bill', 'Status', 'Stock now', ...(own ? ['Value (approx)'] : [])], ...rows],
      [11, 9, 30, 7, 16, 30, 10, 8, 7, 7, 16, 15, 9, 12]],
    ['No bill 2+ days', [['Order no.', 'Date', 'Party', 'Code', 'Ordered by', 'Items', 'Status', 'Days'],
      ...ov.late.map(o => [o.order_no, d10(istDay(o.created_at)), pname(o.party_id), o.party_id, byShort(o), o.lines || '', o.status, Math.round((Date.parse(isoDaysAgo(0)) - Date.parse(istDay(o.created_at))) / 864e5)])],
      [9, 11, 30, 7, 16, 7, 9, 6]]], `Bounced_orders_${isoDaysAgo(0)}.xlsx`, 'Bounced orders'));
};
ACT.breorder = el => {
  const pid = +el.dataset.party, ov = OV.slice().reverse().find(o => o.bs) || {};
  const av = (ov.bs || []).filter(b => b.party_id === pid && b.status === 'available' && S.cat.has(b.item_id));
  if (!av.length) return toast(t('These items are not in the list now'));
  const k = 'am-cart-' + pid, cart = ls.get(k, {});
  av.forEach(b => { cart[b.item_id] = Math.max(cart[b.item_id] || 0, (b.ordered_qty - (b.billed_qty || 0)) || b.ordered_qty); });
  ls.set(k, cart); ls.set('am-rebounce-' + pid, av.map(b => b.id));
  if (isShop()) { closeAll(); setTimeout(() => { S.tab = 'order'; render(); toast(t('Added to your order – check and place it')); }, 60); }
  else openBuilder(pid);
};
ACT.bdismiss = async el => {
  const id = +el.dataset.id;
  try { await api.setBounce([id], 'dismissed'); const r = el.closest('.row'); if (r) r.remove(); OV.forEach(o => { if (o.bs) o.bs = o.bs.filter(b => b.id !== id); }); toast(t('Removed')); if (isShop()) loadShopExtras(); }
  catch (e) { toast(errMsg(need08(e)), 4000); }
};
ACT.onotbilled = async () => {
  const ov = topOv(), o = ov.order;
  if (!confirm(t('Mark order') + ' #' + o.order_no + ' ' + t('as not billed (no stock)? The shop is told, and told again when the stock comes.'))) return;
  try { await api.orderNotBilled(o.id); o.status = 'cancelled'; o.fawin_ref = 'NOT BILLED - NO STOCK'; ov.bounces = await api.bounces({ order: o.id }).catch(() => []); ov.redraw(); toast(t('Saved')); }
  catch (e) { toast(errMsg(need08(e)), 4500); }
};

// ---- shop: banners on the order screen, promises on the dues screen
async function loadShopExtras() {
  if (!isShop() || !S.party || !S.v6) return;
  try {
    const [ps, bs] = await Promise.all([api.promises({ party: S.party.party_id, limit: 30 }), api.bounces({ party: S.party.party_id, status: ['open', 'available'] })]);
    S.myProm = ps; S.myBounce = bs;
  } catch (e) { return; }
  const a = $('#shopx'); if (a) a.innerHTML = shopExtras();
  const b = $('#myprom'); if (b) b.innerHTML = myPromBlock();
}
function shopExtras() {
  const bs = S.myBounce || [], av = bs.filter(b => b.status === 'available').length, wait = bs.filter(b => b.status === 'open').length;
  const due = (S.myProm || []).filter(p => p.status === 'open' && p.due_date <= plusDays(1));
  return `${av ? `<button class="cartbar" style="position:static;width:100%;margin-bottom:10px;background:var(--green)" data-act="bounces"><span>✅ ${av} ${t(av > 1 ? 'items you ordered are back in stock' : 'item you ordered is back in stock')}</span>${t('Order ›')}</button>` : ''}
    ${wait ? `<div class="hold soft" data-act="bounces" style="cursor:pointer">⏳ ${wait} ${t(wait > 1 ? 'items were not supplied (no stock). We will tell you when they come.' : 'item was not supplied (no stock). We will tell you when it comes.')} ›</div>` : ''}
    ${due.map(p => `<div class="hold soft" data-act="tab" data-tab="dues" style="cursor:pointer">🤝 ${t('You promised')} <b>${inr(p.amount)}</b> ${p.due_date === todayIso() ? t('today') : p.due_date > todayIso() ? t('tomorrow') : t('on') + ' ' + dmyY(p.due_date)}</div>`).join('')}`;
}

// ---- phone reminders on the promise day (Android app; works even when the app is closed)
async function schedulePromiseReminders() {
  const LN = isNative() && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications; if (!LN || isMr()) return;
  try {
    let ps = isShop() ? (S.myProm || []) : await api.promises({ status: 'open', from: todayIso() });
    ps = ps.filter(p => p.status === 'open' && p.due_date >= todayIso());
    const perm = await LN.checkPermissions();
    if (perm.display !== 'granted') { if (!ps.length || ls.get('am-ln-asked', 0)) return; ls.set('am-ln-asked', 1); const r = await LN.requestPermissions(); if (r.display !== 'granted') return; }
    const pend = await LN.getPending(), old = (pend.notifications || []).filter(n => n.id >= 700000 && n.id < 800000);
    if (old.length) await LN.cancel({ notifications: old.map(n => ({ id: n.id })) });
    const at = (d, h) => { const x = new Date(d + 'T00:00:00'); x.setHours(h, 0, 0, 0); return x; }, now = new Date(), list = [];
    if (seesAll()) {
      const byDay = new Map(); ps.forEach(p => { if (!byDay.has(p.due_date)) byDay.set(p.due_date, []); byDay.get(p.due_date).push(p); });
      [...byDay.entries()].forEach(([d, L], i) => { const w = at(d, 10); if (w > now) list.push({ id: 790000 + i, title: `🤝 ${L.length} ${t(L.length > 1 ? 'payment promises due today' : 'payment promise due today')}`, body: inr(L.reduce((a, p) => a + +p.amount, 0)) + ' · ' + L.slice(0, 4).map(p => pname(p.party_id)).join(', '), schedule: { at: w, allowWhileIdle: true } }); });
    } else ps.forEach(p => {
      const k = 700000 + (p.id % 40000) * 2, w = at(p.due_date, 10);
      if (w > now) list.push({ id: k, title: isShop() ? '🤝 ' + t('Payment due today') : '🤝 ' + t('Payment promise due') + ': ' + pname(p.party_id), body: isShop() ? `${t('You promised to pay')} ${inr(p.amount)} ${t('today')}.` : `${inr(p.amount)} ${t('promised for today')}.`, schedule: { at: w, allowWhileIdle: true } });
      const e = at(p.due_date, 18); e.setDate(e.getDate() - 1);
      if (isShop() && e > now) list.push({ id: k + 1, title: '⏰ ' + t('Payment due tomorrow'), body: `${t('You promised to pay')} ${inr(p.amount)} ${t('tomorrow')}.`, schedule: { at: e, allowWhileIdle: true } });
    });
    if (list.length) await LN.schedule({ notifications: list.slice(0, 60) });
  } catch (e) { /* reminders are only a help */ }
}
/* ================= OWNER: app reports – orders by MR / salesman / counter / shop, with drill-downs ================= */
const RROLE = { mr: 'MRs', salesman: 'Salesmen', counter: 'Counter & office', owner: 'Counter & office', retailer: 'Shops ordering themselves' };
ACT.reports = async () => {
  const ov = pushOv(o => ovHead(t('App reports'), t(MRP_[o.k])) + `<main><div class="chips">${Object.entries(MRP_).map(([a, l]) => `<button class="chip ${o.k === a ? 'on' : ''}" data-act="rpk" data-k="${a}">${t(l)}</button>`).join('')}</div>${o.R ? reportBody(o) : spinner()}</main>`, { k: S.f.rpk || 'month' });
  try {
    const os = await api.orders({ limit: 3000 }); const ids = os.map(o => o.id);
    const [vals, lines, rates, visits, colls] = await Promise.all([api.orderValues(ids).catch(() => []), api.orderLinesFor(ids).catch(() => []), api.itemRates().catch(() => []),
      api.visits({ limit: 3000 }).catch(() => []), api.collections({ limit: 3000 }).catch(() => [])]);
    const geo = await api.geo({ from: new Date(Date.now() - 100 * 86400e3).toISOString(), to: new Date(Date.now() + 86400e3).toISOString() }).catch(() => []);
    const L = new Map(); lines.forEach(l => { if (!L.has(l.order_id)) L.set(l.order_id, []); L.get(l.order_id).push(l); });
    const R = new Map(rates.map(r => [r.item_id, +r.rate])), V = new Map(setVals(vals));
    os.forEach(o => { if (!V.has(o.id)) V.set(o.id, (L.get(o.id) || []).reduce((a, l) => a + (+l.qty || 0) * (R.get(l.item_id) || 0), 0)); });
    S.ovals = V; ov.R = { os, V, L, visits, colls, geo }; ov.redraw();
  } catch (e) { ov.R = null; toast(errMsg(e), 4000); history.back(); }
};
ACT.rpk = el => { const o = topOv(); o.k = S.f.rpk = el.dataset.k; o.redraw(); };
function reportSlice(o) {
  const [a, b] = mrRange(o.k), inP = d => d >= a && (!b || d < b);
  const os = o.R.os.filter(x => inP(x.created_at)), live = os.filter(x => x.status !== 'cancelled');
  const P = new Map();
  os.forEach(x => { const k = x.created_by; const p = P.get(k) || { u: k, role: x.by_role, name: x.by_name, n: 0, cx: 0, val: 0, billed: 0, nb: 0, lines: 0, qty: 0, shops: new Set(), last: '', visits: 0, checkins: 0, pays: 0, payAmt: 0 };
    if (x.status === 'cancelled') p.cx++; else { const v = o.R.V.get(x.id) || 0; p.n++; p.val += v; p.lines += x.lines; p.qty += x.total_qty; p.shops.add(x.party_id); if (x.status === 'billed') { p.billed += billedVal(x, o.R.V); p.nb++; } }
    if (x.created_at > p.last) p.last = x.created_at; P.set(k, p); });
  const add = (k, role, name, f) => { const p = P.get(k) || { u: k, role, name, n: 0, cx: 0, val: 0, billed: 0, nb: 0, lines: 0, qty: 0, shops: new Set(), last: '', visits: 0, checkins: 0, pays: 0, payAmt: 0 }; f(p); P.set(k, p); };
  o.R.visits.filter(v => inP(v.created_at)).forEach(v => add(v.created_by, 'salesman', v.by_name, p => p.visits++));
  o.R.geo.filter(g => g.kind === 'checkin' && inP(g.at)).forEach(g => add(g.user_id, 'salesman', g.by_name, p => p.checkins++));
  o.R.colls.filter(c => c.status !== 'cancelled' && inP(c.created_at)).forEach(c => add(c.created_by, c.by_role, c.by_name, p => { p.pays++; p.payAmt += +c.amount; }));
  const items = new Map(); live.forEach(x => (o.R.L.get(x.id) || []).forEach(l => { const it = items.get(l.item_id) || { name: l.item_name, pack: l.pack, qty: 0, n: 0 }; it.qty += +l.qty || 0; it.n++; items.set(l.item_id, it); }));
  return { os, live, people: [...P.values()], items: [...items.values()].sort((x, y) => y.qty - x.qty) };
}
function reportBody(o) {
  const X = reportSlice(o); o.X = X;
  const val = X.live.reduce((a, x) => a + (o.R.V.get(x.id) || 0), 0), billed = X.live.filter(x => x.status === 'billed').reduce((a, x) => a + billedVal(x, o.R.V), 0);
  const fromShops = X.live.filter(x => x.by_role === 'retailer').length;
  const groups = ['mr', 'salesman', 'counter', 'retailer'].map(r => [r, X.people.filter(p => (r === 'counter' ? (p.role === 'counter' || p.role === 'owner') : p.role === r)).sort((a, b) => b.val - a.val || b.n - a.n || b.visits - a.visits)]).filter(([, L]) => L.length);
  const row = p => `<div class="row tap" data-act="rperson" data-u="${esc(p.u)}"><div class="m"><b>${esc(p.name)}</b><small>${p.n} ${t(p.n === 1 ? 'order' : 'orders')} · ${p.shops.size} ${t('shops')} · ${num(p.qty)} ${t('pcs')}${p.nb ? ' · ' + t('billed') + ' ' + p.nb : ''}${p.cx ? ' · ' + p.cx + ' ' + t('cancelled') : ''}${p.role === 'salesman' ? ` · ${p.checkins} ${t('check-ins')} · ${p.visits} ${t('visits')}` : ''}${p.pays ? ` · ${t('payments')} ${inr(p.payAmt)}` : ''}</small></div>
    <div class="v"><b>${inr(p.val)}</b>${p.val ? `<small>${Math.round(p.billed / p.val * 100)}% ${t('billed')}</small>` : ''}</div><span style="color:var(--mut)">›</span></div>`;
  return `<div class="kpis">${kpi(t('Orders'), String(X.live.length), X.os.length - X.live.length ? (X.os.length - X.live.length) + ' ' + t('cancelled') : '')}${kpi(t('POB / order value'), inr(val), t('trade rate less discount'))}${kpi(t('Billed'), inr(billed), val ? Math.round(billed / val * 100) + '%' : '')}${kpi(t('From shops themselves'), String(fromShops), X.live.length ? Math.round(fromShops / X.live.length * 100) + '% ' + t('of orders') : '')}</div>
    ${groups.length ? groups.map(([r, L]) => `<div class="sec">${t(RROLE[r])} (${L.length})</div><div class="list">${L.map(row).join('')}</div>`).join('') : `<div class="card empty">${t('No orders in this period yet.')}</div>`}
    ${X.items.length ? `<div class="sec">${t('Most ordered items')}</div><div class="list">${X.items.slice(0, 15).map(i => `<div class="row"><div class="m"><b>${esc(i.name)}</b><small>${esc(i.pack)} · ${i.n} ${t(i.n === 1 ? 'order' : 'orders')}</small></div><div class="v"><b>${num(i.qty)}</b></div></div>`).join('')}</div>` : ''}
    <div class="btns" style="margin-top:12px"><button class="btn l" data-act="rxls">📊 Excel</button></div>
    <p style="color:var(--mut);font-size:12px">${t('POB = ordered qty × trade rate, less the shop’s usual discount. Billed = what FA.WIN actually billed for those items (bill rate less discount, without GST). For MRs only their own companies’ items count.')}</p>`;
}
ACT.rperson = el => {
  const o = topOv(), u = el.dataset.u, p = o.X.people.find(x => x.u === u); if (!p) return;
  const os = o.X.os.filter(x => x.created_by === u), by = new Map();
  os.filter(x => x.status !== 'cancelled').forEach(x => { const s_ = by.get(x.party_id) || { id: x.party_id, n: 0, val: 0, last: '' }; s_.n++; s_.val += o.R.V.get(x.id) || 0; s_.billed = (s_.billed || 0) + billedVal(x, o.R.V); if (x.created_at > s_.last) s_.last = x.created_at; by.set(x.party_id, s_); });
  const items = new Map(); os.filter(x => x.status !== 'cancelled').forEach(x => (o.R.L.get(x.id) || []).forEach(l => { const it = items.get(l.item_id) || { name: l.item_name, pack: l.pack, qty: 0 }; it.qty += +l.qty || 0; items.set(l.item_id, it); }));
  pushOv(() => ovHead(p.name, t(ROLEN[p.role] || p.role) + ' · ' + t(MRP_[o.k])) + `<main>
    <div class="kpis">${kpi(t('Orders'), String(p.n), p.cx ? p.cx + ' ' + t('cancelled') : '')}${kpi(t(p.role === 'mr' ? 'POB' : 'Order value'), inr(p.val), p.val ? Math.round(p.billed / p.val * 100) + '% ' + t('billed') : '')}${p.role === 'salesman' ? kpi(t('Check-ins'), String(p.checkins), p.visits + ' ' + t('visits')) + kpi(t('Payments'), inr(p.payAmt), p.pays + ' ' + t('entries')) : kpi(t('Shops'), String(p.shops.size), num(p.qty) + ' ' + t('pcs'))}</div>
    ${by.size ? `<div class="sec">${t('By shop')}</div><div class="list">${[...by.values()].sort((a, b) => b.val - a.val).map(x => `<div class="row tap" data-act="party" data-id="${x.id}"><div class="m"><b>${esc(pname(x.id))}</b><small>${esc(ptown(x.id))} · ${x.n} ${t(x.n === 1 ? 'order' : 'orders')} · ${t('last')} ${ago(x.last)}</small></div><div class="v"><b>${inr(x.val)}</b></div></div>`).join('')}</div>` : ''}
    ${items.size ? `<div class="sec">${t('Items')}</div><div class="list">${[...items.values()].sort((a, b) => b.qty - a.qty).slice(0, 25).map(i => `<div class="row"><div class="m"><b>${esc(i.name)}</b><small>${esc(i.pack)}</small></div><div class="v"><b>${num(i.qty)}</b></div></div>`).join('')}</div>` : ''}
    ${os.length ? `<div class="sec">${t('Orders')}</div>${ordersList(os, false)}` : ''}</main>`);
};
ACT.rxls = el => { const o = topOv(); if (!o.X) return; const X = o.X, ttl = 'App report – ' + MRP_[o.k];
  busy(el, () => shareXlsx([
    ['By person', [['ARPIT MARKETINGS – ' + ttl + ' (as on ' + new Date().toLocaleDateString('en-IN') + ')'], [], ['Name', 'Role', 'Orders', 'Cancelled', 'Shops', 'Items (lines)', 'Qty', 'Value / POB ₹', 'Billed ₹', 'Billed %', 'Check-ins', 'Visits', 'Payments', 'Payments ₹', 'Last order'],
      ...X.people.sort((a, b) => a.role.localeCompare(b.role) || b.val - a.val).map(p => [p.name, ROLEN[p.role] || p.role, p.n, p.cx, p.shops.size, p.lines, p.qty, Math.round(p.val), Math.round(p.billed), p.val ? Math.round(p.billed / p.val * 100) : '', p.checkins, p.visits, p.pays, Math.round(p.payAmt), p.last ? d10(p.last.slice(0, 10)) : ''])],
      [24, 12, 8, 9, 7, 10, 8, 13, 11, 8, 9, 7, 9, 11, 11]],
    ['Orders', [['Order', 'Date', 'Time', 'Shop', 'Town', 'By', 'Role', 'Items', 'Qty', 'POB ₹', 'Billed ₹', 'Shop disc %', 'Status', 'FA.WIN ref'],
      ...X.os.map(x => ['#' + x.order_no, d10(x.created_at.slice(0, 10)), hm(x.created_at), pname(x.party_id), ptown(x.party_id), x.by_name, ROLEN[x.by_role] || x.by_role, x.lines, x.total_qty, Math.round(o.R.V.get(x.id) || 0), x.status === 'billed' ? Math.round(billedVal(x, o.R.V)) : '', discOf(x.id) || '', x.status, x.fawin_ref || ''])],
      [9, 11, 7, 30, 14, 18, 10, 6, 7, 11, 11, 9, 10, 14]],
    ['Order lines', [['Order', 'Date', 'Shop', 'By', 'Item', 'Pack', 'Qty'], ...X.live.flatMap(x => (o.R.L.get(x.id) || []).map(l => ['#' + x.order_no, d10(x.created_at.slice(0, 10)), pname(x.party_id), x.by_name, l.item_name, l.pack, l.qty]))], [9, 11, 30, 18, 30, 10, 7]],
    ['Items', [['Item', 'Pack', 'Orders', 'Qty'], ...X.items.map(i => [i.name, i.pack, i.n, i.qty])], [34, 12, 8, 9]]
  ], `App_Report_${o.k}_${todayIso()}.xlsx`, ttl)); };
// owner: POB of every MR this month
ACT.pobreport = async () => {
  const ov = pushOv(o => ovHead('MR POB', t('This month')) + `<main>${o.body || spinner()}</main>`);
  try {
    const os = (await api.orders({ limit: 1000 })).filter(o => o.by_role === 'mr' && o.created_at >= monthStart() && o.status !== 'cancelled');
    const vals = setVals(await api.orderValues(os.map(o => o.id)));
    const by = new Map();
    os.forEach(o => { const k = o.by_name; const x = by.get(k) || { n: 0, pob: 0, billed: 0, shops: new Set() }; x.n++; x.pob += vals.get(o.id) || 0; x.billed += billedVal(o, vals); x.shops.add(o.party_id); by.set(k, x); });
    ov.os = os;
    ov.body = by.size ? `<div class="list">${[...by.entries()].sort((a, b) => b[1].pob - a[1].pob).map(([k, x]) => `<div class="row tap" data-act="pobmr" data-n="${esc(k)}"><div class="m"><b>${esc(k)}</b><small>${x.n} ${t('orders')} · ${x.shops.size} ${t('shops')} · ${t('billed')} ${inr(x.billed)}</small></div><div class="v"><b>${inr(x.pob)}</b></div></div>`).join('')}</div>
      <div class="sec">${t('MR orders this month')}</div>${ordersList(os, false)}` : `<div class="card empty">${t('No MR orders this month yet.')}</div>`;
    ov.redraw();
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; ov.redraw(); }
};

/* ================= GPS: duty start/end, shop check-in/check-out (salesmen) ================= */
async function getPos(ask) {
  try {
    const G = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Geolocation;
    if (isNative() && G) {
      let p = await G.checkPermissions();
      if (p.location !== 'granted' && p.coarseLocation !== 'granted') { if (!ask) return null; p = await G.requestPermissions({ permissions: ['location', 'coarseLocation'] }); if (p.location !== 'granted' && p.coarseLocation !== 'granted') return null; }
      const r = await G.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }); return r.coords;
    }
    if (!navigator.geolocation) return null;
    return await new Promise(res => navigator.geolocation.getCurrentPosition(p => res(p.coords), () => res(null), { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }));
  } catch (e) { return null; }
}
async function geo(kind, party, note, ask) {
  if (!isSm()) return null;
  const c = await getPos(ask);
  try { await api.logGeo(kind, party || null, c ? c.latitude : null, c ? c.longitude : null, c ? Math.round(c.accuracy) : null, note || null); } catch (e) {}
  return c;
}
const hm = iso => new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
const mins = (a, b) => Math.max(0, Math.round((new Date(b) - new Date(a)) / 60000));
function drawDuty() {
  const el = $('#duty'); if (!el) return; const d = ls.get('am-duty-' + todayIso(), null);
  el.innerHTML = `<div class="card duty"><div style="flex:1"><b>🕘 ${t('Duty')}</b><small>${!d ? t('Not started today') : d.end ? `${hm(d.start)} – ${hm(d.end)} (${Math.floor(mins(d.start, d.end) / 60)} h ${mins(d.start, d.end) % 60} m)` : t('On duty since') + ' ' + hm(d.start)}</small></div>
    ${!d ? `<button class="btn g" data-act="dutyon">▶ ${t('Start duty')}</button>` : !d.end ? `<button class="btn r" data-act="dutyoff">■ ${t('End duty')}</button>` : ''}</div>`;
}
ACT.dutyon = el => busy(el, async () => { const c = await geo('duty_start', null, null, true); ls.set('am-duty-' + todayIso(), { start: new Date().toISOString() }); toast(c ? t('Duty started – location saved') : t('Duty started (location was not available)')); drawDuty(); });
ACT.dutyoff = el => busy(el, async () => { if (!confirm(t('End duty for today?'))) return; const ci = ls.get('am-checkin', null); if (ci) { await geo('checkout', ci.party, 'auto at end of duty'); ls.del('am-checkin'); } await geo('duty_end', null, null, true); const d = ls.get('am-duty-' + todayIso(), {}); d.end = new Date().toISOString(); ls.set('am-duty-' + todayIso(), d); drawDuty(); });
function checkinCard(id) {
  const ci = ls.get('am-checkin', null);
  if (ci && ci.party === id) return `<div class="card duty in"><div style="flex:1"><b>✅ ${t('Checked in')} ${hm(ci.at)}</b><small>${mins(ci.at, new Date())} ${t('min at this shop')}</small></div><button class="btn r" data-act="checkout" data-id="${id}">${t('Check out')}</button></div>`;
  return `<div class="card duty"><div style="flex:1"><b>📍 ${t('At this shop?')}</b><small>${ci ? t('Checked in at') + ' ' + esc(pname(ci.party)) + ' – ' + t('it will be checked out') : t('Check in to record arrival time and place')}</small></div><button class="btn g" data-act="checkin" data-id="${id}">${t('Check in')}</button></div>`;
}
ACT.checkin = el => busy(el, async () => {
  const id = +el.dataset.id; const prev = ls.get('am-checkin', null);
  if (prev && prev.party !== id) await geo('checkout', prev.party, 'auto: checked in elsewhere');
  const c = await geo('checkin', id, null, true);
  ls.set('am-checkin', { party: id, at: new Date().toISOString() });
  if (!ls.get('am-duty-' + todayIso(), null)) ls.set('am-duty-' + todayIso(), { start: new Date().toISOString() });
  toast(c ? t('Checked in – location saved') : t('Checked in (location was not available)'));
  refreshCheckinCard(id);
});
function refreshCheckinCard(id) {
  const ov = topOv(); if (!ov || !ov.el) return; const el = $('.card.duty', ov.el); if (!el) return;
  const html = checkinCard(id); if (ov.body) ov.body = ov.body.replace(el.outerHTML, html); el.outerHTML = html;
}
ACT.checkout = el => { const id = +el.dataset.id; ACT.visit({ dataset: { id: String(id), checkout: '1' } }); };

// owner: where each salesman was during a day
ACT.track = () => {
  pushOv(o => ovHead(t('Salesman tracking'), o.day === 0 ? t('Today') : dmyY(o.dayIso)) + `<main>
    <div class="chips">${[1, 2, 3].map(sm => `<button class="chip ${o.sm === sm ? 'on' : ''}" data-act="trsm" data-k="${sm}">${SMN[sm]}</button>`).join('')}</div>
    <div class="chips">${[0, 1, 2, 3].map(d => `<button class="chip ${o.day === d ? 'on' : ''}" data-act="trday" data-k="${d}">${d === 0 ? t('Today') : d === 1 ? t('Yesterday') : dmy(new Date(Date.now() - d * 864e5).toISOString())}</button>`).join('')}</div>
    <div id="map" class="map"></div><div id="trl">${o.body || spinner()}</div></main>`, { sm: 1, day: 0, after: loadTrack });
};
ACT.trsm = el => { const o = topOv(); o.sm = +el.dataset.k; o.body = ''; o.redraw(); };
ACT.trday = el => { const o = topOv(); o.day = +el.dataset.k; o.body = ''; o.redraw(); };
let leafletLib = null;
function loadLeaflet() {
  if (!leafletLib) leafletLib = new Promise((res, rej) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'lib/leaflet.css'; document.head.appendChild(l); loadScript('lib/leaflet.js').then(res, rej); }).catch(e => { leafletLib = null; throw e; });
  return leafletLib;
}
const KIND = { duty_start: ['▶', 'Duty start'], duty_end: ['■', 'Duty end'], checkin: ['📍', 'Check in'], checkout: ['🚪', 'Check out'], order: ['🛒', 'Order'], payment: ['💵', 'Payment'], visit: ['📝', 'Visit'] };
function distM(a, b) { const R = 6371000, r = x => x * Math.PI / 180; const d = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(d)); }
async function loadTrack(o) {
  if (o.body) { drawTrackMap(o); return; }
  const d0 = new Date(); d0.setHours(0, 0, 0, 0); d0.setDate(d0.getDate() - o.day); const d1 = new Date(d0.getTime() + 864e5); o.dayIso = d0.toISOString();
  try {
    const [ev, pg] = await Promise.all([api.geo({ sm: o.sm, from: d0.toISOString(), to: d1.toISOString() }), o.pg ? Promise.resolve(o.pg) : api.partyGeo().catch(() => [])]);
    o.pg = pg; o.ev = ev; const G = new Map(pg.map(x => [x.party_id, x]));
    const open = new Map(); const stays = [];
    ev.forEach(e => { if (e.kind === 'checkin') open.set(e.party_id, e); if (e.kind === 'checkout' && open.has(e.party_id)) { stays.push([open.get(e.party_id), e]); open.delete(e.party_id); } });
    const stayOf = new Map(stays.map(([a, b]) => [a.id, mins(a.at, b.at)]));
    const start = ev.find(e => e.kind === 'duty_start'), end = [...ev].reverse().find(e => e.kind === 'duty_end');
    const shops = new Set(ev.filter(e => e.kind === 'checkin').map(e => e.party_id));
    const totalStay = [...stayOf.values()].reduce((a, b) => a + b, 0);
    o.body = ev.length ? `<div class="kpis">${kpi(t('Duty'), start ? hm(start.at) + (end ? ' – ' + hm(end.at) : '') : '–')}${kpi(t('Shops visited'), String(shops.size), totalStay ? t('time in shops') + ' ' + Math.floor(totalStay / 60) + 'h ' + totalStay % 60 + 'm' : '')}</div>
      <div class="list">${ev.map(e => { const g = e.party_id ? G.get(e.party_id) : null; const far = g && e.lat != null ? distM({ lat: e.lat, lng: e.lng }, g) : null;
        return `<div class="row"><div style="width:44px;color:var(--mut);font-size:12.5px">${hm(e.at)}</div><div class="m"><b>${KIND[e.kind][0]} ${t(KIND[e.kind][1])}${e.party_id ? ' · ' + esc(pname(e.party_id)) : ''}</b>
          <small>${stayOf.has(e.id) ? stayOf.get(e.id) + ' ' + t('min at shop') + ' · ' : ''}${e.lat == null ? t('no location') : `<a href="#" data-act="maplink" data-lat="${e.lat}" data-lng="${e.lng}">${t('map')}</a> ±${Math.round(e.acc || 0)} m`}${far != null && far > 300 ? ` · <span class="down">${(far / 1000).toFixed(1)} km ${t('from the shop')}</span>` : ''}${e.note ? ' · ' + esc(e.note) : ''}</small></div></div>`; }).join('')}</div>`
      : `<div class="card empty">${t('Nothing recorded for this day.')}</div>`;
    o.redraw();
  } catch (e) { o.body = `<div class="card empty">${esc(errMsg(e))}</div>`; o.redraw(); }
}
async function drawTrackMap(o) {
  const el = $('#map', o.el); if (!el) return; const pts = (o.ev || []).filter(e => e.lat != null);
  if (!pts.length) { el.style.display = 'none'; return; }
  try {
    await loadLeaflet(); const L = window.L; const map = L.map(el, { zoomControl: true, attributionControl: true });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
    const ll = pts.map(e => [e.lat, e.lng]); L.polyline(ll, { color: '#E57917', weight: 3, opacity: .8 }).addTo(map);
    pts.forEach((e, i) => L.circleMarker([e.lat, e.lng], { radius: e.kind === 'checkin' ? 8 : 5, color: '#02334A', fillColor: e.kind === 'checkin' ? '#3AB6C2' : '#fff', fillOpacity: 1, weight: 2 })
      .addTo(map).bindPopup(`${hm(e.at)} ${KIND[e.kind][1]}${e.party_id ? '<br>' + esc(pname(e.party_id)) : ''}`));
    map.fitBounds(L.latLngBounds(ll).pad(0.2), { maxZoom: 16 });
  } catch (e) { el.innerHTML = '<div class="empty">Map not available</div>'; }
}
ACT.maplink = el => openExt(`https://www.google.com/maps/search/?api=1&query=${el.dataset.lat},${el.dataset.lng}`);

/* ================= SCHEMES (e.g. Aristo Generic) ================= */
/* ---------------- Growth Bonus 2026-27: grow over last year by 10% -> 0.5%, 15% -> 0.75%, 20% -> 1% of the full year's
   purchase (without GST, after scheme & discount, less returns; minimum Rs 2,00,000). Only the owner (every shop),
   a salesman (his own shops) and a shop (itself) see it - the database shows nobody else. Shown on their home screens. */
const GB = { end: '2027-03-31', min: 200000 };
let gbCache = null;
const gbOn = () => isOwner() || isSm() || isShop();
async function gbLoad(force) {
  if (!gbOn()) return [];
  if (!force && gbCache && Date.now() - gbCache.at < 10 * 60e3) return gbCache.rows;
  const rows = (await api.growth(isShop() ? { party: S.party ? S.party.party_id : -1 } : {})).filter(r => r && r.data);
  gbCache = { at: Date.now(), rows }; return rows;
}
const gbDaysLeft = () => Math.max(0, Math.ceil((new Date(GB.end + 'T23:59:59') - Date.now()) / 864e5));
// slabs that end on the same target (the Rs 2,00,000 minimum) show once, with the best rate
const gbSlabs = d => (d.slabs || []).filter((x, i, a) => !(a[i + 1] && a[i + 1].target === x.target));
const gbPct = v => (+v) + '%';
const gbBuy = x => LANG.v === 'hi' ? `और ${x} की खरीदी करें` : `Buy ${x} more`, gbMoreW = () => LANG.v === 'hi' ? 'और' : 'more';
const gbNext = d => gbSlabs(d).find(x => x.need > 0);
const gbL = v => '₹' + (v / 1e5).toFixed(2) + 'L';
const gbIn = d => !!(d && d.slabs && d.slabs.length);
const gbMinHit = (d, x) => x.target > Math.round(d.ly * (1 + x.g / 100)) + 1;
function gbPaceLine(d) {
  if (!(d.proj > 0)) return '';
  const sl = gbSlabs(d), reach = sl.filter(x => d.proj >= x.target).pop();
  return reach ? `📈 ${t('At this pace you will buy about')} <b>${inr(d.proj)}</b> ${t('by 31 March')} → <b>${gbPct(reach.pct)}</b> ${t('slab')} 👍`
    : `📈 ${t('At this pace you will buy about')} <b>${inr(d.proj)}</b> ${t('by 31 March')} – <b>${inr(sl[0].target - d.proj)}</b> ${t('short of the first slab')}`;
}
const gbRules = () => `<details class="gb-rules"><summary>${t('Scheme rules')}</summary><ul>
  <li>${t('Purchase is counted without GST, after scheme & discount, less returns.')}</li>
  <li>${t('Items of HMD (Hindustan Syringes), Wockhardt and Wings Pharmaceuticals are not counted – this year or last year.')}</li>
  <li>${t('Minimum purchase')} ${inr(GB.min)} ${t('in 2026-27 (1 Apr 2026 – 31 Mar 2027), compared with 2025-26.')}</li>
  <li>${t('Every bill paid within 90 days, and the full balance cleared by 31 Mar 2027.')}</li>
  <li>${t('The bonus % is on the full year’s purchase, given as a credit note in the first week of July 2027. TDS applies above ₹30,000.')}</li>
  <li>${t('Not for stockists, sub-stockists or special-rate billing.')}</li></ul></details>`;
function gbCard(d, p, staff) {
  const sl = gbSlabs(d), nx = sl.find(x => x.need > 0), tg = nx ? nx.target : (sl.length ? sl[sl.length - 1].target : GB.min);
  const fill = Math.max(0, Math.min(100, d.ty / tg * 100)), over = +(p && p.due_90p) || 0, got = sl.filter(x => x.need <= 0).pop();
  return `<div class="card gb"><h3>🚀 ${t('Growth Bonus 2026-27')}<span class="r">${gbDaysLeft()} ${t('days left')}</span></h3>
    <div class="gb-ab"><div><small>${t('Last year')} (25-26)</small><b>${inr(d.ly)}</b></div><div><small>${t('This year so far')}</small><b>${inr(d.ty)}</b>
      ${d.growth != null ? `<em class="${d.growth >= 0 ? 'up' : 'down'}">${d.growth >= 0 ? '▲' : '▼'} ${Math.abs(d.growth)}% ${t('vs same time last year')}</em>` : ''}</div></div>
    <div class="gb-bar"><i style="width:${fill.toFixed(1)}%"></i></div>
    <small class="gb-bl">${nx ? `${Math.floor(fill)}% ${t('of the way to the')} <b>${gbPct(nx.pct)}</b> ${t('target')}` : '🎉 ' + t('Top slab reached')}</small>
    ${got ? `<div class="gb-got">🎉 ${t('You have reached the')} <b>${gbPct(got.pct)}</b> ${t('slab')} – ${t('bonus')} <b>${inr(got.bonus)}+</b></div>` : ''}
    ${sl.map(x => `<div class="gb-sl ${x.need <= 0 ? 'ok' : ''}"><div class="gb-p">${gbPct(x.pct)}</div>
      <div class="m"><b>${x.need <= 0 ? '✅ ' + t('Reached') : gbBuy(inr(x.need))}</b>
        <small>${t('Year target')} ${inr(x.target)} · ${gbMinHit(d, x) ? t('minimum') + ' ' + inr(GB.min) : '+' + x.g + '% ' + t('over last year')}${x.need > 0 && x.per_month ? ` · ~${inr(x.per_month)}/${t('month')}` : ''}</small></div>
      <div class="v"><small>${t('bonus')}</small><b>${inr(x.bonus)}+</b></div></div>`).join('')}
    ${d.proj > 0 && !(got && got === sl[sl.length - 1]) ? `<p class="gb-pace">${gbPaceLine(d)}</p>` : ''}
    ${over > 0 ? `<div class="hold soft" style="margin:10px 0 0">⚠️ ${inr(over)} ${t('is over 90 days old. Every bill must be paid within 90 days to get the bonus.')}</div>` : ''}
    <small class="gb-asof">${t('Figures without GST, up to')} ${dmyY(d.asof)}${staff ? '' : ' · ' + t('ask your salesman for details')}</small>
    ${gbRules()}</div>`;
}
// the shop's own home screen (Order tab): only when it is in the plan
function gbShopHtml() {
  if (!gbCache || !S.party) return '';
  const r = gbCache.rows.find(x => x.party_id === S.party.party_id);
  return r && gbIn(r.data) ? gbCard(r.data, S.party, false) : '';
}
async function drawGbShop() {
  const el = $('#gbx'); if (!el || !isShop()) return;
  try { await gbLoad(); const h = gbShopHtml(); const e2 = $('#gbx'); if (e2 && e2.innerHTML !== h) e2.innerHTML = h; } catch (e) { /* not switched on yet */ }
}
// salesman Today / owner Home: summary + the shops closest to their next slab
const gbStatus = d => { if (!gbIn(d)) return d.out === 'stockist' ? t('Not in plan – stockist / also sells to us') : t('Not in plan – no purchase last year'); const n = gbNext(d); return n ? `${inr(n.need)} ${gbMoreW()} → ${gbPct(n.pct)}` : '✅ ' + t('Top slab reached'); };
function gbSum(rows) {
  const P = rows.filter(r => gbIn(r.data));
  const got = n => P.filter(r => r.data.got >= n).length, pace = P.filter(r => r.data.pace > 0);
  const cost = P.reduce((a, r) => a + Math.max(r.data.pace || 0, r.data.got || 0) / 100 * Math.max(r.data.proj || 0, r.data.ty), 0);
  return { P, got, pace, cost };
}
function gbHomeHtml(rows) {
  if (!rows || !rows.length) return '';
  const { P, got, pace, cost } = gbSum(rows);
  const close = P.filter(r => gbNext(r.data)).sort((a, b) => gbNext(a.data).need - gbNext(b.data).need).slice(0, 8);
  return `<div class="card gb"><h3>🚀 ${t('Growth Bonus 2026-27')}${isSm() ? ' · ' + t('my shops') : ''}<span class="r">${gbDaysLeft()} ${t('days left')}</span></h3>
    <div class="buckets" style="grid-template-columns:repeat(${isOwner() ? 4 : 3},1fr)"><div><small>${t('In the plan')}</small><b>${P.length}</b></div>
      <div><small>${t('Slab reached')}</small><b>${got(0.5)}</b></div><div><small>${t('On pace')}</small><b>${pace.length}</b></div>
      ${isOwner() ? `<div><small>${t('Bonus at this pace')}</small><b>${(cost / 1e5).toFixed(1)}L</b></div>` : ''}</div>
    <small class="gb-asof">${t('Reached')}: 0.5% ${got(0.5)} · 0.75% ${got(0.75)} · 1% ${got(1)} · ${t('Grow 10% → 0.5%, 15% → 0.75%, 20% → 1% · min')} ${inr(GB.min)}</small>
    ${close.length ? `<div class="sec" style="margin-top:10px">${t('Closest to the next slab')}</div><div class="list" style="box-shadow:none;border:1px solid var(--line)">${close.map(gbRow).join('')}</div>` : ''}
    <button class="btn full l" style="margin-top:10px" data-act="gblist">${isOwner() ? t('Every shop') : t('All my shops')} (${rows.length}) ›</button></div>`;
}
const gbRow = r => { const d = r.data, n = gbNext(d), inP = gbIn(d);
  return `<div class="row tap" data-act="gbshop" data-id="${r.party_id}"><div class="m"><b>${esc(pname(r.party_id))}</b><small>${esc(ptown(r.party_id))}${isOwner() ? ' · ' + esc(SMN[r.sm_id] || '') : ''}</small><small>${t('LY')} ${gbL(d.ly)} → ${t('now')} ${gbL(d.ty)}${d.growth != null && inP ? ` <span class="${d.growth >= 0 ? 'up' : 'down'}">${d.growth >= 0 ? '▲' : '▼'}${Math.abs(d.growth)}%</span>` : ''}</small></div>
    <div class="v">${inP ? (n ? `<b>${inr(n.need)}</b><small>${gbMoreW()} → ${gbPct(n.pct)}</small>` : `<b class="up">✅ 1%</b>`) : `<small>${t('Not in plan')}</small>`}</div></div>`; };
async function drawGbHome() {
  const el = $('#gbx'); if (!el || !(isOwner() || isSm())) return;
  if (gbCache) el.innerHTML = gbHomeHtml(gbCache.rows);
  try { const rows = await gbLoad(); const e2 = $('#gbx'); if (e2) e2.innerHTML = gbHomeHtml(rows); } catch (e) { const e2 = $('#gbx'); if (e2) e2.innerHTML = ''; }
}
// one shop (from the home-screen list): its card, WhatsApp it to the shop, open the shop
ACT.gbshop = el => {
  const id = +el.dataset.id, r = gbCache && gbCache.rows.find(x => x.party_id === id); if (!r) return;
  const p = S.pmap.get(id) || {}, d = r.data;
  pushOv(() => ovHead(pname(id), ptown(id) + (isOwner() ? ' · ' + (SMN[r.sm_id] || '') : '')) + `<main>
    ${gbIn(d) ? gbCard(d, p, true) : `<div class="card"><h3>🚀 ${t('Growth Bonus 2026-27')}</h3><p style="margin:0">${gbStatus(d)}</p><small class="gb-asof">${t('LY')} ${inr(d.ly)} · ${t('This year so far')} ${inr(d.ty)}</small></div>`}
    <div class="btns">${gbIn(d) && p.phone ? `<button class="btn wa" data-act="gbwa" data-id="${id}">💬 ${t('Send to shop')}</button>` : ''}<button class="btn l" data-act="party" data-id="${id}">🏪 ${t('Open shop')}</button></div></main>`);
};
ACT.gbwa = el => {
  const id = +el.dataset.id, r = gbCache && gbCache.rows.find(x => x.party_id === id), p = S.pmap.get(id); if (!r || !p) return;
  const d = r.data, sl = gbSlabs(d);
  const L = [`Namaste ${p.name} 🙏`, '', '*Arpit Marketings – Growth Bonus 2026-27*', `Last year (2025-26): ${inr(d.ly)}`, `This year so far: ${inr(d.ty)}` + (d.growth != null ? ` (${d.growth >= 0 ? '+' : ''}${d.growth}% vs same time last year)` : ''), ''];
  sl.forEach(x => L.push(x.need <= 0 ? `✅ ${gbPct(x.pct)} slab reached – bonus ${inr(x.bonus)}+` : `👉 Buy ${inr(x.need)} more → *${gbPct(x.pct)}* bonus (${inr(x.bonus)}+)`));
  L.push('', `Without GST, after scheme & discount, less returns. HMD, Wockhardt and Wings items not counted. Minimum ${inr(GB.min)}. Pay every bill within 90 days and clear the balance by 31 Mar 2027. Bonus as credit note in July 2027.`, `Figures up to ${dmyY(d.asof)}.`);
  waTo(phone91(p.phone), L.join('\n'));
};
// every shop (owner) / all his shops (salesman): filter, search, Excel
const gbOv = () => OV.slice().reverse().find(o => o.gb);
const GBF = { all: 'All', got: 'Slab reached', pace: 'On pace', close: 'Within ₹50,000', behind: 'Behind', out: 'Not in plan' };
function gbFilter(o) {
  const q = (o.q || '').trim().toUpperCase();
  return o.rows.filter(r => { const d = r.data, inP = gbIn(d), n = inP && gbNext(d);
    if (o.sm !== 'all' && r.sm_id !== +o.sm) return false;
    if (q && !(pname(r.party_id) + ' ' + ptown(r.party_id) + ' ' + r.party_id).toUpperCase().includes(q)) return false;
    return o.f === 'all' ? inP : o.f === 'got' ? inP && d.got > 0 : o.f === 'pace' ? inP && d.pace > 0 : o.f === 'close' ? !!n && n.need <= 50000 : o.f === 'behind' ? inP && !(d.pace > 0) && !(d.got > 0) : !inP; })
    .sort((a, b) => { const na = gbNext(a.data), nb = gbNext(b.data); return (na ? na.need : -1) - (nb ? nb.need : -1) || b.data.ty - a.data.ty; });
}
function drawGbList(o) {
  const L = gbFilter(o), sms = [...new Set(o.rows.map(r => r.sm_id))].sort();
  return ovHead(t('Growth Bonus 2026-27'), (isSm() ? t('my shops') + ' · ' : '') + t('up to') + ' ' + (o.rows[0] ? dmyY(o.rows[0].data.asof) : '')) + `<main>
    <div class="btns" style="margin-bottom:10px"><button class="btn l" data-act="gbxls">📊 Excel</button></div>
    <div class="search"><input data-in="gbq" placeholder="🔍 ${t('Shop, town or code…')}" value="${esc(o.q)}" autocomplete="off"></div>
    <div class="chips">${Object.entries(GBF).map(([k, l]) => `<button class="chip ${o.f === k ? 'on' : ''}" data-act="gbf" data-k="${k}">${t(l)}</button>`).join('')}</div>
    ${isOwner() && sms.length > 1 ? `<div class="chips">${['all', ...sms].map(k => `<button class="chip ${String(o.sm) === String(k) ? 'on' : ''}" data-act="gbsm" data-k="${k}">${k === 'all' ? t('All salesmen') : esc(SMN[k] || k)}</button>`).join('')}</div>` : ''}
    <div id="gbl">${gbListRows(L)}</div></main>`;
}
const gbListRows = L => L.length ? `<p class="mut" style="margin:0 0 6px">${L.length} ${t('shops')}</p><div class="list">${L.slice(0, 400).map(gbRow).join('')}</div>` : `<div class="card empty">${t('No shop here.')}</div>`;
ACT.gblist = async () => {
  const ov = pushOv(o => o.rows ? drawGbList(o) : ovHead(t('Growth Bonus 2026-27'), '') + `<main>${o.body || spinner()}</main>`, { gb: true, f: 'all', sm: 'all', q: '' });
  try { ov.rows = await gbLoad(); } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; }
  ov.redraw();
};
ACT.gbf = el => { const o = gbOv(); if (!o) return; o.f = el.dataset.k; o.redraw(); };
ACT.gbsm = el => { const o = gbOv(); if (!o) return; o.sm = el.dataset.k; o.redraw(); };
INP.gbq = el => { const o = gbOv(); if (!o) return; o.q = el.value; const l = $('#gbl'); if (l) l.innerHTML = gbListRows(gbFilter(o)); };
ACT.gbxls = el => {
  const o = gbOv(); if (!o || !o.rows) return;
  const L = o.rows.slice().sort((a, b) => (a.sm_id - b.sm_id) || pname(a.party_id).localeCompare(pname(b.party_id)));
  const sl = (d, g) => (d.slabs || []).find(x => x.g === g) || {};
  busy(el, () => shareXlsx([['Growth Bonus', [['ARPIT MARKETINGS – Growth Bonus 2026-27 (without GST, after scheme & discount, less returns; HMD, Wockhardt, Wings items not counted) – up to ' + (L[0] ? dmyY(L[0].data.asof) : '')], [],
    ['Party', 'Code', 'Town', 'Salesman', 'Last year 25-26', 'Same period last year', 'This year so far', 'Growth %', 'Target +10% (0.5%)', 'Need', 'Target +15% (0.75%)', 'Need', 'Target +20% (1%)', 'Need', 'Pace by 31 Mar', 'Slab at pace %', 'Slab reached %', '90+ days due', 'Status'],
    ...L.map(r => { const d = r.data, p = S.pmap.get(r.party_id) || {}, a = sl(d, 10), b = sl(d, 15), c = sl(d, 20);
      return [pname(r.party_id), r.party_id, ptown(r.party_id), SMN[r.sm_id] || '', d.ly, d.lysp || 0, d.ty, d.growth == null ? '' : d.growth, a.target || '', a.target ? a.need : '', b.target || '', b.target ? b.need : '', c.target || '', c.target ? c.need : '', d.proj || 0, d.pace || 0, d.got || 0, +p.due_90p || 0, gbIn(d) ? '' : gbStatus(d)]; })],
    [32, 7, 16, 11, 14, 14, 14, 9, 14, 12, 14, 12, 14, 12, 14, 9, 9, 12, 34]]], `Growth_Bonus_${todayIso()}.xlsx`, 'Growth Bonus 2026-27'));
};
function schemeCard(sc, pr) {
  const slabs = sc.slabs || [];
  // a shop with no purchase in the scheme yet has no progress row: nothing achieved, first slab is next
  const d = (pr && pr.data) || (slabs.length ? { achieved: 0, bills: 0, slab: null, next: slabs[0], balance: slabs[0].target } : null);
  const left = Math.ceil((new Date(sc.end_date + 'T23:59:59') - Date.now()) / 864e5);
  const tgt = d && d.next ? d.next.target : (slabs.length ? slabs[slabs.length - 1].target : 0);
  const pctv = tgt ? Math.min(100, Math.round((d ? d.achieved : 0) / tgt * 100)) : 0;
  const unit = sc.basis === 'qty' ? '' : '₹';
  const fmt = v => unit ? inr(v) : num(v);
  return `<div class="card scheme"><h3>🎁 ${esc(sc.name)}<span class="r">${left >= 0 ? left + ' ' + t('days left') : t('ended')}</span></h3>
    <small style="color:var(--mut)">${esc(sc.company)} · ${dmyY(sc.start_date)} – ${dmyY(sc.end_date)}${sc.basis === 'qty' ? ' · ' + t('counted on quantity') : ' · ' + t('purchase value without GST')}</small>
    ${isShop() ? `<div class="sch-ach"><div><small>${t('Achieved till date')}</small><b>${fmt(d ? d.achieved : 0)}</b></div><div><small>${d && d.next ? t('Balance for next slab') : t('Top slab reached')}</small><b class="${d && d.next ? 'down' : 'up'}">${d && d.next ? fmt(d.balance) : '🎉'}</b></div></div>
      <div class="bar"><i style="width:${pctv}%"></i></div>
      ${d && d.slab ? `<p style="margin:6px 0 0">✅ ${t('Slab reached')}: <b>${fmt(d.slab.target)} → ${esc(d.slab.reward)}</b></p>` : ''}
      ${d && d.next ? `<p style="margin:4px 0 0">➡️ ${t('Next')}: <b>${fmt(d.next.target)} → ${esc(d.next.reward)}</b></p>` : ''}` : `<button class="btn full l" style="margin-top:10px" data-act="scheme" data-id="${esc(sc.id)}">${t('See every shop')} ›</button>`}
    ${slabs.length ? `<details style="margin-top:8px"><summary style="color:var(--navy2);font-weight:600">${t('All slabs')}</summary>${slabs.map(x => `<div class="slab"><span>${fmt(x.target)}</span><b>${esc(x.reward)}</b></div>`).join('')}</details>` : ''}
    ${sc.details ? `<p style="color:var(--mut);font-size:12.5px;margin:8px 0 0">${esc(sc.details)}</p>` : ''}
    <img class="sch-img" src="img/schemes/${esc(sc.id)}.jpg" alt="${esc(sc.name)}" loading="lazy" onerror="this.remove()" data-act="schimg" data-id="${esc(sc.id)}" data-n="${esc(sc.name)}"></div>`;
}
ACT.schimg = el => pushOv(() => ovHead(el.dataset.n, t('Scheme circular')) + `<main style="padding:8px"><img src="img/schemes/${esc(el.dataset.id)}.jpg" alt="" style="width:100%;border-radius:12px;display:block"></main>`);
VIEW.scheme = async m => {
  m.innerHTML = spinner();
  try {
    const scs = await api.schemes();
    if (!scs.length) { m.innerHTML = `<div class="card empty">${t('No scheme is running right now.')}</div>`; return; }
    const mine = isShop() ? new Map((await api.schemeProgress({ party: S.party.party_id })).map(p => [p.scheme_id, p])) : new Map();
    m.innerHTML = `<div class="sec">${t('Running schemes')}</div>` + scs.map(sc => schemeCard(sc, mine.get(sc.id))).join('');
  } catch (e) { m.innerHTML = `<div class="card empty">${esc(errMsg(e))}</div>`; }
};
ACT.scheme = async el => {
  const id = el.dataset.id;
  const ov = pushOv(o => ovHead(o.sc ? o.sc.name : t('Scheme'), o.sc ? o.sc.company : '') + `<main>${o.body || spinner()}</main>`, { id });
  try {
    const [scs, rows] = await Promise.all([api.schemes(), api.schemeProgress({ scheme: id })]);
    ov.sc = scs.find(x => x.id === id); ov.rows = rows.sort((a, b) => b.data.achieved - a.data.achieved);
    const fmt = v => ov.sc && ov.sc.basis === 'qty' ? num(v) : inr(v);
    const tot = ov.rows.reduce((a, r) => a + r.data.achieved, 0);
    ov.body = `<div class="card"><small style="color:var(--mut)">${ov.rows.length} ${t('shops')} · ${t('total')} ${fmt(tot)} · ${t('reached a slab')}: ${ov.rows.filter(r => r.data.slab).length}</small>
      <div class="btns" style="margin-top:10px"><button class="btn g" data-act="schxls">📊 Excel</button></div></div>
      <div class="list">${ov.rows.map(r => `<div class="row ${isShop() ? '' : 'tap'}" ${isShop() ? '' : `data-act="${isMr() ? 'mrshop' : 'party'}" data-id="${r.party_id}"`}><div class="m"><b>${esc(pname(r.party_id))}</b><small>${esc(ptown(r.party_id))}${r.data.slab ? ' · ✅ ' + esc(r.data.slab.reward) : ''}${r.data.next ? ' · ' + t('needs') + ' ' + fmt(r.data.balance) + ' ' + t('more for') + ' ' + esc(r.data.next.reward) : ''}</small></div><div class="v"><b>${fmt(r.data.achieved)}</b><small>${r.data.bills} ${t('bills')}</small></div></div>`).join('')}</div>`;
    ov.redraw();
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; ov.redraw(); }
};
ACT.schxls = el => { const o = topOv(); if (!o.rows) return; busy(el, () => shareXlsx([['Scheme', [['ARPIT MARKETINGS – ' + o.sc.name + ' (' + o.sc.company + ')', '', d10(o.sc.start_date) + ' to ' + d10(o.sc.end_date)], [],
  ['Shop', 'Town', 'Achieved', 'Bills', 'Slab reached', 'Reward', 'Next slab', 'Next reward', 'Balance for next'],
  ...o.rows.map(r => [pname(r.party_id), ptown(r.party_id), r.data.achieved, r.data.bills, r.data.slab ? r.data.slab.target : '', r.data.slab ? r.data.slab.reward : '', r.data.next ? r.data.next.target : '', r.data.next ? r.data.next.reward : '', r.data.balance || ''])],
  [34, 16, 12, 6, 12, 20, 12, 20, 14]]], `Scheme_${safeName(o.sc.name)}_${S.meta.asof}.xlsx`, o.sc.name)); };

/* ---------------- go */
if (isNative()) { document.addEventListener('visibilitychange', () => { if (!document.hidden && S.me && Date.now() - (S.lastLoad || 0) > 15 * 60e3) boot(); }); }
S.lastLoad = Date.now();
/* web version (browser, iPhone, computer): small service worker so it can be installed like an app */
if (!isNative() && location.protocol === 'https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
/* phone app: tell the user when a newer version is on the download page */
const vnum = s => String(s).split('.').reduce((a, x) => a * 1000 + (parseInt(x, 10) || 0), 0);
async function checkUpdate() {
  if (!isNative() || !CFG.site) return;
  try {
    const r = await fetch(CFG.site + 'version.json', { cache: 'no-store' }); if (!r.ok) return;
    const v = await r.json(); if (!v.version || vnum(v.version) <= vnum(CFG.version) || ls.get('am-upd-skip', '') === v.version) return;
    S.upd = v; let el = $('#upd'); if (!el) { el = document.createElement('div'); el.id = 'upd'; document.body.appendChild(el); }
    el.innerHTML = `<span>🆕 ${t('New version')} ${esc(v.version)} ${t('is ready')}</span><button data-act="upd">${t('Update')}</button><button data-act="updx" aria-label="later">✕</button>`;
  } catch (e) { /* offline: try next time */ }
}
ACT.upd = () => openExt(CFG.site + ((S.upd && S.upd.apk) || 'download.html'));
ACT.updx = () => { if (S.upd) ls.set('am-upd-skip', S.upd.version); const el = $('#upd'); if (el) el.remove(); };
setTimeout(checkUpdate, 5000);

boot();
