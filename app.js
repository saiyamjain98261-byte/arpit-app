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
  version: '1.0.37', web: '2 Jan 17:30'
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
  'Who uses the app': 'ऐप कौन चला रहा है', 'Payment days': 'भुगतान के दिन', 'Dispatch': 'डिस्पैच', 'Case slips in Hindi, bus / transport no. – shops are told': 'हिंदी पेटी पर्ची, बस/ट्रांसपोर्ट नं. – दुकान को सूचना', 'Case slips · bus no.': 'पेटी पर्ची · बस नं.', 'To pack': 'पैक करना है', 'Packed': 'पैक हुआ', 'Sent': 'भेजा', 'Pack': 'पैक करें', 'printed': 'छपा', 'not printed': 'नहीं छपा', 'cases': 'पेटी', 'Print slips': 'पर्ची छापें', 'Party or town…': 'पार्टी या शहर…', 'All bills of this day are packed.': 'इस दिन के सभी बिल पैक हो गए।', 'Correct Hindi name': 'हिंदी नाम ठीक करें', 'Number of cases (पेटी)': 'पेटी की संख्या', 'How it goes (can be filled later)': 'कैसे जाएगा (बाद में भी भर सकते हैं)', 'Bus / transport name and number': 'बस / ट्रांसपोर्ट का नाम और नंबर', 'Save & print': 'सेव करें और छापें', 'Tick at least one bill': 'कम से कम एक बिल चुनें', 'Saved – print it from Packed': 'सेव हुआ – पैक हुआ में से छापें', 'How the goods went': 'माल कैसे गया', 'Goods sent – tell the shop': 'माल भेजा – दुकान को बताएं', 'Print slips again': 'पर्ची फिर छापें', 'Cancel slip': 'पर्ची रद्द करें', 'Choose how the goods went': 'माल कैसे गया चुनें', 'Write the bus name or number': 'बस का नाम या नंबर लिखें', 'Sent – the shop is told': 'भेजा – दुकान को सूचना गई', 'Cancel this slip? The bills go back to To pack.': 'यह पर्ची रद्द करें? बिल फिर से पैक करना है में आ जाएंगे।', 'Name in Hindi': 'हिंदी में नाम', 'Town in Hindi': 'हिंदी में शहर', 'Saved for all slips of this party from now on.': 'अब से इस पार्टी की सभी पर्चियों में यही आएगा।', 'Dispatch slips': 'डिस्पैच पर्चियाँ', 'Own vehicle': 'हमारी गाड़ी', 'Party collects': 'पार्टी ले गई', 'Courier': 'कूरियर', 'Transport': 'ट्रांसपोर्ट', 'Bus': 'बस', 'Please allow the microphone to order by voice.': 'आवाज़ से ऑर्डर के लिए माइक की अनुमति दें।', 'Say medicine and quantity…': 'दवा और मात्रा बोलें…', 'Voice is not available on this phone.': 'इस फ़ोन पर आवाज़ उपलब्ध नहीं है।', 'Speak now…': 'अब बोलें…', 'Did not hear anything. Tap 🎤 and speak again.': 'कुछ सुनाई नहीं दिया। 🎤 दबाकर फिर बोलें।', 'Check the order': 'ऑर्डर जाँचें', 'Heard': 'सुना', 'Not found – remove it or search by typing': 'नहीं मिला – हटाएं या टाइप करके खोजें', 'Speak more': 'और बोलें', 'Add to order': 'ऑर्डर में जोड़ें', 'Nothing understood. Speak the medicine name, then the quantity.': 'समझ नहीं आया। पहले दवा का नाम, फिर मात्रा बोलें।', 'items added to the order': 'आइटम ऑर्डर में जुड़े', 'Order by voice': 'आवाज़ से ऑर्डर', 'Remove': 'हटाएं', 'While you are on duty, your location is recorded every 10 minutes and shown to the owner. It stops when you tap End duty (or at 9 PM).': 'ड्यूटी के समय हर 10 मिनट में आपकी लोकेशन दर्ज होती है और मालिक को दिखती है। End duty दबाने पर (या रात 9 बजे) बंद हो जाती है।', 'Bills of last': 'पिछले', 'yesterday': 'कल', 'Other party / older bill': 'दूसरी पार्टी / पुराना बिल', 'Nothing waiting to be packed.': 'पैक करने को कुछ बाकी नहीं।', 'packed': 'पैक', 'Dispatched by (person)': 'भेजने वाले (व्यक्ति)', 'Name': 'नाम', 'Other bill numbers (optional)': 'और बिल नंबर (चाहें तो)', 'Type 2 letters of the party name': 'पार्टी के नाम के 2 अक्षर लिखें', 'Tick a bill or type the bill number': 'बिल चुनें या बिल नंबर लिखें', 'Write who dispatched it': 'भेजने वाले का नाम लिखें', 'Half A4 · 4 slips': 'आधा A4 · 4 पर्ची', 'Half A4 · 2 slips': 'आधा A4 · 2 पर्ची', 'Half A4 · 1 slip': 'आधा A4 · 1 पर्ची', 'A4 · 8 slips': 'A4 · 8 पर्ची', 'Email to party': 'पार्टी को ईमेल करें', 'Add the email address': 'ईमेल पता जोड़ें', 'Attach the file from Downloads': 'Downloads से फ़ाइल जोड़ें', 'Email address': 'ईमेल पता', 'send': 'भेजें', 'Kept for this party. Leave empty and save to remove it.': 'इस पार्टी के लिए रखा जाएगा। हटाने के लिए खाली छोड़कर सेव करें।', 'Check the email address': 'ईमेल पता जाँचें', 'Edit': 'बदलें', 'Change payment entry': 'भुगतान एंट्री बदलें', 'The office is told what was changed.': 'ऑफिस को बदलाव की सूचना जाएगी।', 'Payment entry changed': 'भुगतान एंट्री बदली गई', 'Changed': 'बदला गया', 'You can change or cancel your own entry on the same day, until the office enters it. After that, ask the office.': 'अपनी एंट्री उसी दिन बदल या रद्द कर सकते हैं, जब तक ऑफिस उसे दर्ज न करे। उसके बाद ऑफिस से कहें।', 'check': 'जाँचें', 'Enter adds': 'Enter दबाने पर जुड़ेगा', 'type a number at the end for another quantity': 'दूसरी मात्रा के लिए अंत में संख्या लिखें', 'Add all due items': 'सभी ड्यू आइटम जोड़ें', 'usual quantity': 'सामान्य मात्रा', 'items added – change or remove any': 'आइटम जुड़े – कोई भी बदलें या हटाएं', 'All due items are already in the order': 'सभी ड्यू आइटम पहले से ऑर्डर में हैं', 'Remark': 'टिप्पणी', 'How many days each party takes to pay': 'हर पार्टी कितने दिन में पैसा देती है', 'You pay in': 'आप औसतन', 'Pays in': 'औसतन', 'on average': 'में भुगतान करते हैं', 'early estimate': 'शुरुआती अनुमान', 'of this year': 'इस साल के', 'credit period': 'उधार अवधि', 'Over 90 days': '90 दिन से ज़्यादा', '61–90 days': '61–90 दिन', 'Up to 60 days': '60 दिन तक', 'They owe': 'इनका बकाया', 'Your parties': 'आपकी पार्टियाँ', 'All parties': 'सभी पार्टियाँ', 'Party, town or track…': 'पार्टी, शहर या रूट…', 'Not worked out yet. It comes with the next data refresh.': 'अभी तैयार नहीं। अगली डेटा रिफ्रेश में आएगा।', 'Average days from bill to payment, credit bills of this year at least 90 days old. Unpaid money counts its age today.': 'बिल से भुगतान तक औसत दिन – इस साल के कम से कम 90 दिन पुराने उधार बिल। बाकी पैसा आज तक के दिन गिनता है।', 'First 400 – search to find others': 'पहले 400 – बाकी के लिए खोजें', 'Only you can see this': 'यह सिर्फ आप देख सकते हैं', 'have logged in': 'ने लॉग इन किया', 'used in the last 7 days': 'ने पिछले 7 दिन में चलाया', '“Used” = opened the app, signed in, or entered an order, payment or visit. Opening is noted from version 1.0.29.': '“चलाया” = ऐप खोला, लॉग इन किया, या ऑर्डर, पेमेंट या विज़िट दर्ज की। ऐप खोलना वर्ज़न 1.0.29 से दर्ज होता है।', 'Used in 7 days': '7 दिन में चलाया', 'Not lately': 'हाल में नहीं', 'Never logged in': 'कभी लॉग इन नहीं', 'Name, code or town…': 'नाम, कोड या शहर…', 'used': 'चलाया', 'of last 30 days': 'पिछले 30 में से दिन', 'orders': 'ऑर्डर', 'payments': 'पेमेंट', 'Signed in': 'लॉग इन', 'Never': 'कभी नहीं', 'Yesterday': 'कल', 'days ago': 'दिन पहले', 'Shops and staff: logged in, last used, never used': 'दुकानें और स्टाफ: लॉग इन, आखिरी बार चलाया, कभी नहीं', 'phone app': 'फोन ऐप', 'computer app': 'कंप्यूटर ऐप', 'phone (installed)': 'फोन (इंस्टॉल)', 'phone browser': 'फोन ब्राउज़र', 'computer browser': 'कंप्यूटर ब्राउज़र', 'Unassigned': 'बिना सेल्समैन',
  'Reason (optional)': 'कारण (चाहें तो)', 'Or type the reason…': 'या कारण लिखें…', 'Keep it': 'रहने दें', 'FA.WIN had stock': 'FA.WIN में स्टॉक था', 'no stock': 'स्टॉक नहीं', 'Not billed': 'बिल नहीं हुआ', 'at purchase rate': 'खरीद दर पर', 'Not switched on yet. Please tell the office.': 'अभी चालू नहीं है। ऑफिस को बताएं।', 'Last purchase rate, before GST.': 'आखिरी खरीद दर, GST से पहले।', 'items have no purchase rate (value 0).': 'आइटम की खरीद दर नहीं है (मूल्य 0)।', 'Sales': 'बिक्री', 'Dates…': 'तारीखें…', 'billed, before GST': 'बिल हुआ, GST से पहले', 'Item and company totals only – no party names. Sales returns not taken off.': 'सिर्फ आइटम और कंपनी का जोड़ – पार्टी के नाम नहीं। सेल्स रिटर्न घटाए नहीं गए।', 'Company-wise': 'कंपनी-वार', 'No sales in these dates.': 'इन तारीखों में कोई बिक्री नहीं।', 'Order billing report': 'ऑर्डर बिलिंग रिपोर्ट', 'App orders vs FA.WIN bills': 'ऐप ऑर्डर बनाम FA.WIN बिल', 'Part billed': 'आधा बिल हुआ', 'Fully billed': 'पूरा बिल हुआ', 'An order counts as billed when FA.WIN bills of the next days carry its items. Checked every hour.': 'जब अगले दिनों के FA.WIN बिलों में ऑर्डर के आइटम आ जाएं तो ऑर्डर बिल माना जाता है। हर घंटे जाँच होती है।', 'Everyone': 'सब', 'Office': 'ऑफिस', 'Shop, order no. or who ordered…': 'दुकान, ऑर्डर नं. या किसने ऑर्डर किया…', 'items short': 'आइटम कम', 'Marked not billed – no stock': 'बिल नहीं – स्टॉक नहीं (मार्क किया)', 'No bill yet': 'अभी बिल नहीं', 'in stock now': 'अभी स्टॉक में', 'Reason': 'कारण', 'Any dates – items and companies, no party names': 'कोई भी तारीख – आइटम और कंपनी, पार्टी के नाम नहीं', 'Not billed, part billed, billed, cancelled': 'बिल नहीं, आधा बिल, बिल हुआ, रद्द', 'Billed qty from FA.WIN shown under each item.': 'हर आइटम के नीचे FA.WIN में बिल हुई मात्रा दिखाई है।', 'By party – all orders together': 'पार्टी-वार – सारे ऑर्डर एक साथ', 'Each order': 'हर ऑर्डर अलग', 'Wrong party': 'गलत पार्टी', 'Duplicate order': 'दोहरा ऑर्डर', 'Shop cancelled': 'दुकान ने रद्द किया', 'Wrong items / qty': 'गलत आइटम / मात्रा', 'Payment pending': 'पेमेंट बाकी', 'Wrong amount': 'गलत राशि', 'Entered twice': 'दो बार दर्ज', 'Cheque returned': 'चेक लौटा', 'Not received': 'मिला नहीं', 'Cancel payment': 'पेमेंट रद्द करें', 'Salesman': 'सेल्समैन', 'Shop': 'दुकान', 'No track': 'बिना ट्रैक',
  'Stock check is not switched on yet. Please tell the office.': 'स्टॉक चेक अभी चालू नहीं है। ऑफिस को बताएं।', 'Nothing to count here.': 'यहाँ गिनने को कुछ नहीं है।', 'Count again': 'फिर से गिनें', 'Count': 'गिनें', 'Type at least 2 letters of the medicine name.': 'दवा के नाम के कम से कम 2 अक्षर लिखें।', 'No item found.': 'कोई आइटम नहीं मिला।', 'No counts yet today.': 'आज अभी कोई गिनती नहीं।', 'replaced / cancelled': 'बदली / रद्द', 'Cancel this count': 'यह गिनती रद्द करें', 'Pick a company above: every item FA.WIN shows in stock comes in the list.': 'ऊपर कंपनी चुनें: FA.WIN में जिसका स्टॉक है वो हर आइटम सूची में आएगा।', 'Stock check': 'स्टॉक चेक', 'Count every strip / bottle of the item – rack, boxes and godown, all batches together. Do not look at the computer stock.': 'आइटम की हर स्ट्रिप / बोतल गिनें – रैक, डिब्बे और गोडाउन, सारे बैच मिलाकर। कंप्यूटर का स्टॉक न देखें।', 'of': 'में से', 'done': 'हो गए', 'By company': 'कंपनी से', 'Any item': 'कोई भी आइटम', 'Counts today': 'आज की गिनती', 'My counts': 'मेरी गिनती', 'Pick a company': 'कंपनी चुनें', 'Medicine name…': 'दवा का नाम…', 'Stock check – count': 'स्टॉक चेक – गिनती', 'Count what is on the rack': 'रैक पर जो है वो गिनें', 'How many are there? Count all batches together: rack + boxes + godown.': 'कितने हैं? सारे बैच मिलाकर गिनें: रैक + डिब्बे + गोडाउन।', 'Note (optional) – e.g. 2 strips damaged': 'नोट (चाहें तो) – जैसे 2 स्ट्रिप खराब', 'You counted': 'आपने गिना', 'at': 'पर', 'Saving again replaces it.': 'फिर से सेव करने पर पुरानी गिनती बदल जाएगी।', 'Save & next': 'सेव करें और अगला', 'Type the quantity you counted (0 if there is none).': 'जितना गिना वो लिखें (कुछ नहीं है तो 0)।', 'Saved': 'सेव हो गया', 'Every item in this list is counted. Thank you!': 'इस सूची का हर आइटम गिन लिया। धन्यवाद!', 'Cancel this count?': 'यह गिनती रद्द करें?', 'Stock check – results': 'स्टॉक चेक – नतीजे', 'Counted on the rack vs FA.WIN at the time of the count': 'रैक पर गिना बनाम गिनती के समय FA.WIN', 'Stock check is not switched on yet.': 'स्टॉक चेक अभी चालू नहीं है।', 'waiting for FA.WIN data': 'FA.WIN डेटा का इंतज़ार', 'too old to compare': 'मिलाने के लिए बहुत पुराना', 'waiting': 'इंतज़ार', 'looked into': 'देख लिया', 'matches': 'मिलता है', 'too old': 'बहुत पुराना', 'Counted': 'गिना', 'match': 'मिले', 'Short on rack': 'रैक पर कम', 'Extra on rack': 'रैक पर ज़्यादा', 'At landing cost. A count is compared after the next FA.WIN upload (within about 2 hours).': 'लैंडिंग लागत पर। गिनती अगले FA.WIN अपलोड के बाद मिलाई जाती है (लगभग 2 घंटे में)।', 'Count now': 'अभी गिनें', '7 days': '7 दिन', '30 days': '30 दिन', 'Differences': 'अंतर', 'Waiting': 'इंतज़ार', 'Looked into': 'देख लिया', 'Medicine, company or who counted…': 'दवा, कंपनी या किसने गिना…', 'No differences in this period.': 'इस समय में कोई अंतर नहीं।', 'Nothing here.': 'यहाँ कुछ नहीं।', 'Bill entered near the count time – FA.WIN shown as a range': 'गिनती के समय के पास बिल बना – FA.WIN को दायरे में दिखाया', 'Counted on the rack': 'रैक पर गिना', 'FA.WIN at that time': 'उस समय FA.WIN', 'A bill was entered near the count time, so FA.WIN is a range': 'गिनती के समय के पास बिल बना, इसलिए FA.WIN एक दायरा है', 'Stock after every bill and purchase entered before the count': 'गिनती से पहले बने हर बिल और खरीद के बाद का स्टॉक', 'Difference': 'अंतर', 'Less on the rack than in FA.WIN': 'FA.WIN से रैक पर कम', 'More on the rack than in FA.WIN': 'FA.WIN से रैक पर ज़्यादा', 'Rack and FA.WIN agree': 'रैक और FA.WIN बराबर', 'What you found (optional)': 'क्या मिला (चाहें तो)', 'It will be first in the next stock-check list.': 'यह अगली स्टॉक-चेक सूची में सबसे पहले आएगा।', 'Warnings': 'चेतावनी', 'From FA.WIN data': 'FA.WIN डेटा से', 'No warnings yet – they come with the next hourly update.': 'अभी कोई चेतावनी नहीं – अगले घंटे के अपडेट के साथ आएंगी।', 'Warnings are not switched on yet.': 'चेतावनी अभी चालू नहीं है।', 'series': 'सीरीज़', 'No.': 'नं.', 'Below zero': 'शून्य से नीचे', 'Expired': 'एक्सपायर', 'Bills changed': 'बदले बिल', 'Bill numbers': 'बिल नंबर', 'all': 'सब', 'more – in the Excel': 'और – Excel में', 'Items below zero': 'शून्य से नीचे आइटम', 'More billed than FA.WIN ever received: a purchase not entered yet, or goods billed that never came. Check these first.': 'FA.WIN में जितना आया उससे ज़्यादा बिल हुआ: खरीद की एंट्री बाकी है, या ऐसा माल बिल हुआ जो आया ही नहीं। पहले इन्हें देखें।', 'None': 'कोई नहीं', 'Batch below zero, stock in another batch': 'बैच शून्य से नीचे, स्टॉक दूसरे बैच में', 'Total stock is fine but the wrong batch was picked while billing. Correct the batch in FA.WIN so expiry and stock stay right.': 'कुल स्टॉक ठीक है पर बिलिंग में गलत बैच चुना गया। FA.WIN में बैच ठीक करें ताकि एक्सपायरी और स्टॉक सही रहें।', 'in stock': 'स्टॉक में', 'total': 'कुल', 'Expired stock still in FA.WIN': 'FA.WIN में अभी भी एक्सपायर स्टॉक', 'FA.WIN still counts these as stock. If they are already thrown away or sent back, make the entry in FA.WIN so the stock is right. Gift items are left out.': 'FA.WIN इन्हें अभी भी स्टॉक में गिनता है। अगर ये फेंक दिए या वापस भेज दिए, तो FA.WIN में एंट्री करें ताकि स्टॉक सही रहे। गिफ्ट आइटम शामिल नहीं।', 'Every bill is compared with the previous hourly data. A bill changed, cancelled or deleted after it was made shows here.': 'हर बिल को पिछले घंटे के डेटा से मिलाया जाता है। बनने के बाद बदला, रद्द या डिलीट हुआ बिल यहाँ दिखेगा।', 'Checking has just started – changes made before today cannot be seen (missing bill numbers show old deletions).': 'जाँच अभी शुरू हुई है – आज से पहले के बदलाव नहीं दिखेंगे (गायब बिल नंबर पुराने डिलीट दिखाते हैं)।', 'After the bill day': 'बिल के दिन के बाद', 'Also same-day changes': 'उसी दिन के बदलाव भी', 'Also small same-day changes': 'उसी दिन के छोटे बदलाव भी', 'bill deleted': 'बिल डिलीट', 'noticed': 'पता चला', 'more': 'और', 'No bill was changed or deleted.': 'कोई बिल बदला या डिलीट नहीं हुआ।', 'Missing bill numbers': 'गायब बिल नंबर', 'A number that is missing this year usually means the bill was deleted. Ask who deleted it and why.': 'इस साल का गायब नंबर मतलब आमतौर पर बिल डिलीट हुआ। पूछें किसने और क्यों डिलीट किया।', 'after': 'के बाद', 'before': 'से पहले', 'missing': 'गायब', 'No number is missing.': 'कोई नंबर गायब नहीं।', 'Bill numbers used twice': 'दो बार इस्तेमाल हुए बिल नंबर', 'Stock control': 'स्टॉक नियंत्रण', 'items below zero': 'आइटम शून्य से नीचे', 'expired in FA.WIN': 'FA.WIN में एक्सपायर', 'bills changed (7 days)': 'बिल बदले (7 दिन)', 'missing bill numbers': 'गायब बिल नंबर', 'Below zero, expired, bills changed or deleted, bill numbers': 'शून्य से नीचे, एक्सपायर, बदले या डिलीट बिल, बिल नंबर', 'Counted on the rack vs FA.WIN': 'रैक पर गिना बनाम FA.WIN', 'Count items on the rack': 'रैक पर आइटम गिनें', 'Due today, coming, kept, not kept': 'आज देय, आने वाले, निभाए, नहीं निभाए', 'Today\'s list': 'आज की सूची', 'Edited': 'बदला', 'Deleted': 'डिलीट', 'Save note': 'नोट सेव करें', 'Stock checkers': 'स्टॉक चेकर', 'Stock checker': 'स्टॉक चेकर',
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
  'Live': 'लाइव', 'Bill not printed yet': 'बिल अभी प्रिंट नहीं हुआ', 'Bills not printed': 'प्रिंट नहीं हुए बिल', 'bills not printed': 'बिल प्रिंट नहीं हुए', 'bill not printed': 'बिल प्रिंट नहीं हुआ',
  'over 1 hour': '1 घंटे से ज़्यादा', 'FA.WIN entries': 'FA.WIN एंट्री', 'Received – entered in FA.WIN': 'मिला – FA.WIN में दर्ज', 'Adjustment': 'समायोजन', 'All bills are printed.': 'सभी बिल प्रिंट हो गए।',
  'last 30 days': 'पिछले 30 दिन',
  'Purchase bills': 'खरीद बिल', 'New purchase bill': 'नया खरीद बिल', 'Take photo': 'फोटो लें', 'Next page': 'अगला पेज', 'From gallery': 'गैलरी से',
  'Send for reading': 'पढ़ने के लिए भेजें', 'Supplier': 'सप्लायर', 'Ready to check': 'जांच के लिए तैयार', 'Being read': 'पढ़ा जा रहा है', 'Waiting to be read': 'पढ़ने की प्रतीक्षा',
  'Could not read': 'पढ़ा नहीं जा सका', 'CSV ready': 'CSV तैयार', 'Batch': 'बैच', 'Exp': 'एक्सपायरी', 'Disc %': 'छूट %', 'Save & make CSV': 'सेव करें और CSV बनाएं',
  'Batch missing': 'बैच नहीं है', 'Expiry missing': 'एक्सपायरी नहीं है', 'Short expiry': 'कम एक्सपायरी', 'No FA.WIN item': 'FA.WIN आइटम नहीं', 'Check the item': 'आइटम जांचें',
  'Bill says': 'बिल में', 'Matches the bill total': 'बिल टोटल से मिलता है', 'Bill total': 'बिल टोटल', 'On the bill': 'बिल पर', 'Pick the FA.WIN item': 'FA.WIN आइटम चुनें',
  'Photos of the bill': 'बिल की फोटो', 'Remove line': 'लाइन हटाएं', 'Add a line': 'लाइन जोड़ें', 'Bill photo': 'बिल फोटो', 'Bill no.': 'बिल नं.', 'Bill date': 'बिल तारीख',
  'Due date': 'देय तारीख', 'Amount': 'राशि', 'lines': 'लाइन', 'to fix': 'ठीक करनी हैं', 'Quantity 0': 'मात्रा 0', 'Imported in FA.WIN': 'FA.WIN में एंट्री हो गई',
  'Sending': 'भेज रहे हैं', 'Type the supplier name': 'सप्लायर का नाम लिखें', 'change': 'बदलें',
  'Whole page, flat, in good light. Add every page of the bill.': 'पूरा पेज, सीधा रखकर, अच्छी रोशनी में। बिल के सभी पेज जोड़ें।',
  'Sent. It is read in about a minute – you get a notification.': 'भेज दिया। लगभग एक मिनट में पढ़ा जाएगा – आपको सूचना मिलेगी।',
 'A bill leaves this list once it is printed in FA.WIN.': 'FA.WIN में प्रिंट होते ही बिल इस सूची से हट जाता है।',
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
  'Cash in hand – to be handed over': 'हाथ में नकद – ऑफिस में जमा करना है', 'My cash in hand (not yet given to office)': 'मेरे पास नकद (अभी ऑफिस में जमा नहीं)', 'Me': 'मैं', 'Cash': 'नकद', 'Collection by track – date-wise': 'ट्रैक-वार कलेक्शन – तारीख़ से', 'Collection by track': 'ट्रैक-वार कलेक्शन', 'Days on this track': 'इस ट्रैक पर दिन', 'days': 'दिन', 'day': 'दिन', 'entry': 'एंट्री', 'shops paid': 'दुकानों ने पेमेंट दिया', 'shops visited': 'दुकानों पर गए', 'shop paid': 'दुकान ने पेमेंट दिया', 'shop visited': 'दुकान पर गए', 'Collected': 'कलेक्शन', 'All tracks': 'सभी ट्रैक', 'No collection in these dates.': 'इन तारीख़ों में कोई कलेक्शन नहीं।', 'Visited, no payment recorded': 'गए, पेमेंट दर्ज नहीं', 'Dates': 'तारीख़ें', 'To enter': 'दर्ज करना है', 'Entered': 'दर्ज हो गया', 'Cheques': 'चेक', 'Mark received': 'मिल गया',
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
  'Arpit Marketings and your salesman will see it.': 'अर्पित मार्केटिंग और आपके सेल्समैन इसे देखेंगे।', 'Overdue': 'तारीख़ निकल गई', 'Kept': 'पूरा हुआ', 'Not kept': 'पूरा नहीं हुआ', 'Part paid': 'कुछ भुगतान', 'day late': 'दिन देर से', 'days late': 'दिन देर से', 'paid late': 'देर से चुकाए', 'pending': 'बाकी', 'Still watched for 60 days: when the party pays the full amount it moves to Kept (paid late).': '60 दिन तक नज़र रहेगी: पार्टी पूरा पैसा दे देगी तो यह पूरा हुआ (देर से) में चला जाएगा।',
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
  'All slabs': 'सभी स्लैब', 'No scheme is running right now.': 'अभी कोई स्कीम नहीं चल रही।', 'Running schemes': 'चल रही स्कीम', 'Closing stock': 'क्लोज़िंग स्टॉक', 'Closing stock value': 'क्लोज़िंग स्टॉक मूल्य', 'As on': 'तारीख़',
  'Growth Bonus 2026-27': 'ग्रोथ बोनस 2026-27', 'Last year': 'पिछला साल', 'This year so far': 'इस साल अब तक', 'vs same time last year': 'पिछले साल इसी समय से', 'You have reached the': 'आपने हासिल कर लिया', 'slab': 'स्लैब', 'bonus': 'बोनस', 'Reached': 'हासिल', 'Year target': 'साल का टारगेट', 'minimum': 'न्यूनतम', 'over last year': 'पिछले साल से ज़्यादा', 'month': 'महीना', 'At this pace you will buy about': 'इसी रफ़्तार से आपकी खरीदी लगभग', 'by 31 March': '31 मार्च तक', 'short of the first slab': 'पहले स्लैब से कम', 'is over 90 days old. Every bill must be paid within 90 days to get the bonus.': '90 दिन से पुराना है। बोनस के लिए हर बिल 90 दिन में चुकाना ज़रूरी है।', 'Figures without GST, up to': 'राशि GST के बिना, तारीख़ तक', 'ask your salesman for details': 'ज़्यादा जानकारी के लिए अपने सेल्समैन से पूछें', 'Scheme rules': 'स्कीम के नियम', 'Purchase is counted without GST, after scheme & discount, less returns.': 'खरीदी GST के बिना, स्कीम और छूट के बाद, रिटर्न घटाकर गिनी जाएगी।', 'Minimum purchase': 'न्यूनतम खरीदी', 'in 2026-27 (1 Apr 2026 – 31 Mar 2027), compared with 2025-26.': '2026-27 में (1 अप्रैल 2026 – 31 मार्च 2027), 2025-26 से तुलना।', 'Every bill paid within 90 days, and the full balance cleared by 31 Mar 2027.': 'हर बिल 90 दिन में चुकाएँ, और 31 मार्च 2027 तक पूरा बकाया साफ़ करें।', 'The bonus % is on the full year’s purchase, given as a credit note in the first week of July 2027. TDS applies above ₹30,000.': 'बोनस % पूरे साल की खरीदी पर, जुलाई 2027 के पहले हफ़्ते में क्रेडिट नोट से मिलेगा। ₹30,000 से ऊपर TDS लगेगा।', 'Not for stockists, sub-stockists or special-rate billing.': 'स्टॉकिस्ट, सब-स्टॉकिस्ट या स्पेशल रेट बिलिंग पर लागू नहीं।', 'Not in plan – stockist / also sells to us': 'प्लान में नहीं – स्टॉकिस्ट / हमें भी माल बेचते हैं', 'Not in plan – no purchase last year': 'प्लान में नहीं – पिछले साल खरीदी नहीं', 'my shops': 'मेरी दुकानें', 'In the plan': 'प्लान में', 'On pace': 'रफ़्तार पर', 'Bonus at this pace': 'इस रफ़्तार पर बोनस', 'Grow 10% → 0.5%, 15% → 0.75%, 20% → 1% · min': 'बढ़त 10% → 0.5%, 15% → 0.75%, 20% → 1% · न्यूनतम', 'Closest to the next slab': 'अगले स्लैब के सबसे क़रीब', 'Every shop': 'हर दुकान', 'All my shops': 'मेरी सभी दुकानें', 'LY': 'पिछला साल', 'now': 'अभी', 'Not in plan': 'प्लान में नहीं', 'Send to shop': 'दुकान को भेजें', 'Open shop': 'दुकान खोलें', 'Within ₹50,000': '₹50,000 के अंदर', 'Behind': 'पीछे', 'up to': 'तक', 'Shop, town or code…': 'दुकान, शहर या कोड…', 'All salesmen': 'सभी सेल्समैन', 'No shop here.': 'यहाँ कोई दुकान नहीं।', 'Items of HMD (Hindustan Syringes), Wings Pharmaceuticals and Wockhardt’s Magenta & Merideca are not counted – this year or last year.': 'HMD (हिंदुस्तान सिरिंज), विंग्स फ़ार्मा और वॉकहार्ट की मैजेंटा व मेरिडेका नहीं गिनी जाएँगी – न इस साल, न पिछले साल।', 'of the way to the': 'पूरा हुआ –', 'target': 'टारगेट की ओर',
  'this month': 'इस महीने', 'batch': 'बैच', 'Qty: big → small': 'मात्रा: ज़्यादा → कम', 'Qty: small → big': 'मात्रा: कम → ज़्यादा', 'Value: high → low': 'राशि: ज़्यादा → कम', 'All months': 'सभी महीने', 'at landing cost': 'लैंडिंग लागत पर', 'At trade rate': 'ट्रेड रेट पर', 'Month by month – biggest quantity first': 'महीने-वार – सबसे ज़्यादा मात्रा पहले',
  'All items': 'सभी आइटम', 'All my companies': 'मेरी सभी कंपनियाँ', 'Cancel entry': 'एंट्री रद्द करें', 'Cancel this payment entry?': 'यह पेमेंट एंट्री रद्द करें?', 'Change quantities, add or remove items, then tap Review and Save changes. Everyone on this order is told what changed.': 'मात्रा बदलें, आइटम जोड़ें या हटाएँ, फिर Review और Save changes दबाएँ। इस ऑर्डर से जुड़े सभी को बदलाव बताया जाएगा।', 'Changed': 'बदला गया', 'Changes': 'बदलाव', 'Close': 'बंद करें', 'Closing stock by company': 'कंपनी-वार क्लोज़िंग स्टॉक', 'Companies': 'कंपनियाँ', 'Company…': 'कंपनी…', 'Edit order': 'ऑर्डर बदलें', 'Editing orders is not switched on yet. Please tell the office.': 'ऑर्डर बदलना अभी चालू नहीं है। ऑफ़िस को बताएँ।', 'Exp/P.ret': 'एक्सपायरी/वापसी', 'Expiring in the next 6 months': 'अगले 6 महीने में एक्सपायर', 'Expiring this month and the next 6 months': 'इस महीने और अगले 6 महीने में एक्सपायर', 'Free': 'फ़्री', 'Free goods: type the free quantity under the item if the scheme gives some (e.g. 9+1).': 'फ़्री माल: स्कीम में फ़्री मिलता हो तो आइटम के नीचे फ़्री मात्रा लिखें (जैसे 9+1)।', 'From': 'से', 'Items': 'आइटम', 'Items in stock': 'स्टॉक में आइटम', 'Lowest cost first': 'सबसे कम खरीद पहले', 'Lowest cost': 'सबसे कम खरीद', '2nd lowest': 'दूसरी सबसे कम', '3rd lowest': 'तीसरी सबसे कम', 'Medicine or company…': 'दवा या कंपनी…', 'Moved in these dates': 'इन तारीख़ों में लेन-देन', 'My payments': 'मेरे पेमेंट', 'No item matches.': 'कोई आइटम नहीं मिला।', 'No order matches': 'कोई ऑर्डर नहीं मिला', 'No payments recorded yet.': 'अभी कोई पेमेंट दर्ज नहीं।', 'Nothing matches': 'कुछ नहीं मिला', 'Opening, purchase, sale, closing – any dates': 'ओपनिंग, खरीद, बिक्री, क्लोज़िंग – किसी भी तारीख़', 'Order changed': 'ऑर्डर बदला गया', 'Payment entry cancelled': 'पेमेंट एंट्री रद्द', 'Payment received': 'पेमेंट मिला', 'Payments I recorded': 'मेरे दर्ज पेमेंट', 'Payments I recorded – cancel a wrong one the same day': 'मेरे दर्ज पेमेंट – गलत एंट्री उसी दिन रद्द करें', 'Purchase': 'खरीद', 'Purchase order': 'परचेज़ ऑर्डर', 'Not supplied in the last 15 days': 'पिछले 15 दिन में नहीं मिला माल', 'got none': 'कुछ नहीं मिला', 'not supplied on': 'नहीं मिला –', 'Add all in stock': 'स्टॉक वाले सभी जोड़ें', 'Cancelled by': 'रद्द किया', 'Paste WhatsApp order': 'WhatsApp ऑर्डर पेस्ट करें', 'In WhatsApp: long-press the order message → Copy. Then paste it here (long-press in the box → Paste).': 'WhatsApp में: ऑर्डर वाले मैसेज को दबाकर रखें → Copy. फिर यहाँ पेस्ट करें (बॉक्स में दबाकर रखें → Paste)।', 'Read the order': 'ऑर्डर पढ़ें', 'Paste the message first': 'पहले मैसेज पेस्ट करें', 'No medicine found in this message.': 'इस मैसेज में कोई दवा नहीं मिली।', 'lines read from the message': 'लाइनें मैसेज से पढ़ी गईं', 'lines without a medicine left out': 'बिना दवा वाली लाइनें छोड़ी गईं', 'WhatsApp order – choose the shop': 'WhatsApp ऑर्डर – दुकान चुनें', 'Looks like': 'शायद यह', 'Orders cannot be placed from this login.': 'इस लॉगिन से ऑर्डर नहीं हो सकता।', 'Sales of my companies': 'मेरी कंपनियों की बिक्री', 'Company-wise sales': 'कंपनी-वार बिक्री', 'All companies, any dates': 'सभी कंपनियाँ, कोई भी तारीख़', 'You have': 'आपके पास', 'Update now to get the latest changes – it takes a minute.': 'नए बदलाव पाने के लिए अभी अपडेट करें – एक मिनट लगता है।', 'Update now': 'अभी अपडेट करें', 'Later': 'बाद में', 'By C&F (all companies together)': 'C&F के हिसाब से (सभी कंपनियाँ साथ)', 'Company-wise': 'कंपनी-वार', 'Search company or C&F': 'कंपनी या C&F खोजें', 'no C&F': 'C&F नहीं', 'Qty': 'मात्रा', 'Return': 'वापसी', 'Save changes': 'बदलाव सेव करें', 'Search shop, town, order no. or who ordered': 'दुकान, शहर, ऑर्डर नं. या ऑर्डर करने वाला खोजें', 'Statement for dates': 'तारीख़ों का स्टेटमेंट', 'Stock statement': 'स्टॉक स्टेटमेंट', 'The stock statement is not switched on yet. Please tell the office.': 'स्टॉक स्टेटमेंट अभी चालू नहीं है। ऑफ़िस को बताएँ।', 'This financial year only (from 1 April). Worked back from today’s FA.WIN stock; stock corrections made in FA.WIN without a bill are not shown.': 'सिर्फ़ इस वित्त वर्ष (1 अप्रैल से)। आज के FA.WIN स्टॉक से पीछे गिना गया; बिना बिल के FA.WIN में किए स्टॉक सुधार नहीं दिखते।', 'To': 'तक', 'You can cancel your own entry on the same day, until the office enters it. After that, ask the office.': 'अपनी एंट्री उसी दिन रद्द कर सकते हैं, जब तक ऑफ़िस ने दर्ज न की हो। उसके बाद ऑफ़िस से कहें।', 'cheapest to buy first, in stock': 'स्टॉक में, सबसे सस्ती खरीद पहले', 'cost': 'लागत', 'entries': 'एंट्री', 'expiring in 90 days': '90 दिन में एक्सपायर', 'first 300 here – all in the PDF / Excel': 'यहाँ पहले 300 – सभी PDF / Excel में', 'next 6 months': 'अगले 6 महीने', 'qty': 'मात्रा', 'qty incl. free': 'मात्रा फ़्री सहित', 'value at landing cost': 'लैंडिंग लागत पर मूल्य',
  'Purch.': 'खरीद', 'S.Ret': 'वापसी', 'Exp/PR': 'एक्स./वा.', 'Purch. = purchase · S.Ret = sales return · Exp/PR = expiry, breakage or purchase return': 'खरीद · वापसी = बिक्री वापसी · एक्स./वा. = एक्सपायरी, टूट-फूट या कंपनी को वापसी',
  'entry': 'एंट्री', 'In this order': 'इस ऑर्डर में',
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
  async function all(build) {           // page through more than 1000 rows: first page, then 4 pages at a time (22 Dec: far fewer waits on mobile data)
    const P = 1000, N = 4; let out = chk(await build().range(0, P - 1));
    if (out.length < P) return out;
    for (let a = P; ; a += N * P) {
      const pages = await Promise.all([...Array(N)].map((_, k) => build().range(a + k * P, a + (k + 1) * P - 1).then(chk)));
      pages.forEach(r => { out = out.concat(r); });
      if (pages.some(r => r.length < P)) return out;
    }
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
    async meta() { const r = chk(await sb.from('app_meta').select('key,value').neq('key', 'csv_items')); return Object.fromEntries(r.map(x => [x.key, x.value])); },
    async metaKey(k) { const r = chk(await sb.from('app_meta').select('value').eq('key', k).maybeSingle()); return r ? r.value : null; },
    catalog: () => all(() => sb.from('catalog').select('*').eq('active', true).order('item_id')),
    catalogSince: ts => all(() => sb.from('catalog').select('*').gte('updated_at', ts).order('item_id')),   // changed rows only (switched-off ones too)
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
    // 12_edit_pay_stock.sql: edit an order, its change log, cancel a payment, stock statement, lowest-cost order
    async editOrder(id, lines, note) { return chk(await sb.rpc('edit_order', { p_id: id, p_lines: lines, p_note: note })); },
    async orderEdits(id) { return chk(await sb.from('order_edits').select('id,by_name,by_role,summary,at').eq('order_id', id).order('at')); },
    async cancelColl(id, reason) {
      const r = await sb.rpc('cancel_collection', reason ? { p_id: id, p_reason: reason } : { p_id: id });
      if (r.error && reason && /p_reason|Could not find the function|schema cache/i.test(r.error.message || '')) return chk(await sb.rpc('cancel_collection', { p_id: id }));
      return chk(r);
    },
    billLines: async ids => { const out = []; for (let i = 0; i < ids.length; i += 150) { const part = ids.slice(i, i + 150); if (!part.length) break;
      out.push(...await all(() => sb.from('order_bill_lines').select('order_id,item_id,ordered,billed,reason').in('order_id', part).order('order_id').order('item_id'))); } return out; },
    ordersSince: since => all(() => sb.from('orders').select('*').gte('created_at', since).order('created_at', { ascending: false }).order('id')),
    stockValue: () => all(() => sb.from('stock_value').select('item_id,company,item_name,pack,qty,pur_rate,value,asof').order('item_id')),
    async touchSeen(v, p) { chk(await sb.rpc('touch_seen', { p_version: v || '', p_platform: p || '' })); },
    appUsage: () => all(() => sb.rpc('app_usage')),
    salesSummary: (from, to, co) => all(() => sb.rpc('sales_summary', { p_from: from, p_to: to, p_company: co || null })),
    stockStatement: (from, to, co) => all(() => sb.rpc('stock_statement', { p_from: from, p_to: to, p_company: co || null })),
    costRank: () => all(() => sb.from('cost_rank').select('item_id,rk').order('item_id')),
    shortExpiry: money => all(() => sb.from('short_expiry').select('item_id,batch,company,item_name,pack,expiry,qty' + (money ? ',mrp,rate' : '')).order('expiry').order('item_name').order('batch')),
    countList: async n => chk(await sb.rpc('count_list', { p_n: n || 50 })) || [],
    countCompany: async co => chk(await sb.rpc('count_company', { p_company: co })) || [],
    async saveCount(item, qty, note) { return chk(await sb.rpc('save_count', { p_item: item, p_qty: qty, p_note: note || '' })); },
    async voidCount(id) { chk(await sb.rpc('void_count', { p_id: id })); },
    myCounts: async since => chk(await sb.from('stock_counts').select('id,item_id,item_name,pack,company,qty,note,counted_at,by_name,void').gte('counted_at', since).order('counted_at', { ascending: false }).limit(1000)),
    countResults: since => all(() => sb.from('stock_counts').select('id,item_id,item_name,pack,company,qty,note,counted_at,by_name,by_role,stock_count_res(status,exp_low,exp_high,diff,diff_value,near_moves,checked_at,owner_ok,owner_note)').eq('void', false).gte('counted_at', since).order('id')),
    async askRecount(item, note) { chk(await sb.rpc('ask_recount', { p_item: item, p_note: note || '' })); },
    async resOk(id, ok, note) { chk(await sb.rpc('res_ok', { p_count_id: id, p_ok: ok, p_note: note || '' })); },
    warnOwner: async () => { const r = chk(await sb.from('warn_owner').select('data,updated_at').eq('id', 1).maybeSingle()); return r ? r.data : null; },
    shortExpiryRates: () => all(() => sb.from('short_expiry_rate').select('item_id,batch,mrp,rate,cost').order('item_id').order('batch')),   // owner only (13)
    // MR: own companies' PURCHASE RATE (owner's choice 21 Dec; stock_value, 17) - landing cost stays owner-only
    mrStockCosts: async () => (await all(() => sb.from('stock_value').select('item_id,pur_rate').order('item_id'))).map(r => ({ item_id: r.item_id, lc: +r.pur_rate || 0 })),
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
    async trackKey() { return chk(await sb.rpc('track_key_new')); },   // 23: duty key for live location
    trackPoints: (sm, from, to) => all(() => sb.from('track_points').select('at,kind,lat,lng,acc,batt,by_name,sm_id').eq('sm_id', sm).gte('at', from).lt('at', to).order('at')),
    async trackLast(since) { const r = await sb.from('track_points').select('sm_id,by_name,at,kind,lat,lng,batt').gte('at', since).order('at', { ascending: false }).limit(1500); return r.error ? [] : r.data; },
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
    stock: () => all(() => sb.from('stock').select('item_id,qty,near_exp,per_month,updated_at').order('item_id')),
    // 25 (live FA.WIN data, 29 Dec 2026): null / [] when the database update is not run yet - the app then works as before
    async liveMeta() { const r = await sb.from('live_meta').select('key,data,updated_at'); return r.error ? null : r.data; },
    async liveReceipts(party) {
      let q = sb.from('live_receipts').select('voucher_id,party_id,rec_date,amount,kind,narration,by_user,at_time').gte('rec_date', plusDays(-1)).order('rec_date', { ascending: false }).order('voucher_id', { ascending: false }).limit(60);
      if (party) q = q.eq('party_id', party); const r = await q; return r.error ? [] : r.data;
    },
    // 27 purchase bills (photo -> AIOCD CSV): checker, counter, owner
    suppliers: () => all(() => sb.from('suppliers').select('supplier_id,name,town,igst').order('name')),
    supplierItems: sid => all(() => sb.from('supplier_items').select('item_id,code,n').eq('supplier_id', sid).order('item_id')),
    async pbList() { const r = await sb.from('purchase_scans').select('id,created_at,created_by,supplier_id,supplier_name,pages,status,error,inv_no,net,checked_by,server_saved_at').order('id', { ascending: false }).limit(80); if (r.error) throw r.error; return r.data; },
    async pbGet(id) { const r = await sb.from('purchase_scans').select('*').eq('id', id).single(); if (r.error) throw r.error; return r.data; },
    async pbPage(id, n) { const r = await sb.from('purchase_scan_pages').select('img').eq('scan_id', id).eq('page_no', n).maybeSingle(); if (r.error) throw r.error; return r.data ? r.data.img : null; },
    async pbUpdate(id, patch) { const r = await sb.from('purchase_scans').update(patch).eq('id', id); if (r.error) throw r.error; },
    async pbCreate(row, pages, prog) {   // the bill first ("sending"), then each page, then "new" - so the FA.WIN PC never reads half a bill
      const r = await sb.from('purchase_scans').insert(Object.assign({ status: 'uploading', pages: pages.length }, row)).select('id').single(); if (r.error) throw r.error;
      for (let i = 0; i < pages.length; i++) { if (prog) prog(i + 1, pages.length); const q = await sb.from('purchase_scan_pages').insert({ scan_id: r.data.id, page_no: i + 1, img: pages[i] }); if (q.error) throw q.error; }
      const u = await sb.from('purchase_scans').update({ status: 'new' }).eq('id', r.data.id); if (u.error) throw u.error; return r.data.id;
    },
    unprintedBills: () => all(() => sb.from('bills').select('bill_id,party_id,sm_id,bill_no,bill_date,amount,n_lines,bill_time,entered_by').eq('printed', false).gte('bill_date', plusDays(-30)).order('bill_date', { ascending: false }).order('bill_id', { ascending: false })),
    dispatchBills: (f, t_) => all(() => sb.rpc('dispatch_bills', { p_from: f, p_to: t_ })),
    dispatches: f => all(() => sb.from('dispatches').select('*').neq('status', 'cancelled').or(`status.eq.packed,bill_date.gte.${f},sent_at.gte.${f}T00:00:00+05:30,packed_at.gte.${f}T00:00:00+05:30`).order('id')),
    async dispatchPack(party, bills, day, cases, means, vehicle, note, by) {   // p_by needs 22; older database: without it
      const a = { p_party: party, p_bills: bills, p_bill_date: day, p_cases: cases, p_means: means || '', p_vehicle: vehicle || '', p_note: note || '' };
      const r = await sb.rpc('dispatch_pack', Object.assign({ p_by: by || '' }, a)); if (r.error && /p_by|Could not find the function|schema cache/i.test(r.error.message || '')) return chk(await sb.rpc('dispatch_pack', a)); return chk(r); },
    async dispatchEdit(id, cases, means, vehicle, note, by) {
      const a = { p_id: id, p_cases: cases, p_means: means || '', p_vehicle: vehicle || '', p_note: note || '' };
      const r = await sb.rpc('dispatch_edit', Object.assign({ p_by: by || '' }, a)); if (r.error && /p_by|Could not find the function|schema cache/i.test(r.error.message || '')) return chk(await sb.rpc('dispatch_edit', a)); return chk(r); },
    async dispatchSend(id, means, vehicle, note, by) {
      const a = { p_id: id, p_means: means, p_vehicle: vehicle || '', p_note: note || '' };
      const r = await sb.rpc('dispatch_send', Object.assign({ p_by: by || '' }, a)); if (r.error && /p_by|Could not find the function|schema cache/i.test(r.error.message || '')) return chk(await sb.rpc('dispatch_send', a)); return chk(r); },
    async dispatchCancel(id) { chk(await sb.rpc('dispatch_cancel', { p_id: id })); },
    async dispatchPrinted(ids) { chk(await sb.rpc('dispatch_printed', { p_ids: ids })); },
    partyHindi: () => all(() => sb.from('party_hindi').select('party_id,name_hi,town_hi').order('party_id')),
    async setPartyHindi(party, name, town) { chk(await sb.rpc('set_party_hindi', { p_party: party, p_name: name, p_town: town })); },
    stockSince: ts => all(() => sb.from('stock').select('item_id,qty,near_exp,per_month,updated_at').gte('updated_at', ts).order('item_id')),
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
    async cancelOrder(id, reason) {   // 15: with a reason; before 15 the function takes the id only
      const r = await sb.rpc('cancel_order', reason ? { p_id: id, p_reason: reason } : { p_id: id });
      if (r.error && reason && /p_reason|Could not find the function|schema cache/i.test(r.error.message || '')) return chk(await sb.rpc('cancel_order', { p_id: id }));
      return chk(r);
    },
    async setOrderStatus(id, st, ref) { chk(await sb.rpc('set_order_status', { p_id: id, p_status: st, p_ref: ref || null })); },
    async logCollection(party, amount, mode, ref, note) { return chk(await sb.rpc('log_collection', { p_party: party, p_amount: amount, p_mode: mode, p_ref: ref || null, p_note: note || null })); },
    partyEmails: () => all(() => sb.from('party_email').select('party_id,email,source').order('party_id')),
    async setPartyEmail(party, email) { chk(await sb.rpc('set_party_email', { p_party: party, p_email: email })); },
    async editColl(id, amount, mode, ref, note) { chk(await sb.rpc('edit_collection', { p_id: id, p_amount: amount, p_mode: mode, p_ref: ref || '', p_note: note || '' })); },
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
const isDispatch = () => S.me && S.me.role === 'dispatch';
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
  $('#app').innerHTML = spinner(); S.rmk = null; Object.assign(LIVE, { m: {}, beat: '', sig: '', at: 0 });
  try {
    if (!(await api.hasSession())) return showLogin();
    S.me = await api.me();
    if (S.me === undefined) return showLogin(t('Please log in again.'));
    if (S.me === null) { await new Promise(r => setTimeout(r, 1500)); S.me = await api.me(); }   // check twice before saying "not set up"
    if (S.me === undefined) return showLogin(t('Please log in again.'));
    if (!S.me || !S.me.active) return showInactive(!S.me);
    S.bootErr = false; seenTouch();
    S.meta = await api.meta();
    const catP = S.me.role === 'dispatch' ? Promise.resolve() : loadCatalog(force); catP.catch(() => {});   // item list downloads alongside the rest (awaited before the first screen)
    if (isShop()) {
      const ps = await api.parties(); S.party = ps[0] || null; S.pmap = new Map(ps.map(p => [p.party_id, p]));
      S.snap = S.party ? await api.snapParty(S.party.party_id) : null;
      S.tab = S.tab || 'order';
    } else if (isGodown()) {   // stock checker: only the counting screen (no stock, rates, parties or sales)
      S.parties = []; S.pmap = new Map(); S.tab = 'count';
    } else if (isChecker()) {   // purchase-bill checker (2 Jan 2027): only purchase bills - the item list to link lines, no stock, rates or parties
      S.parties = []; S.pmap = new Map(); S.tab = 'pbills'; PB.list = null;
    } else if (isDispatch()) {   // dispatch team: day's bills, Hindi case slips, bus no. (no rates, amounts, dues or stock)
      S.parties = await api.partyDir(); S.pmap = new Map(S.parties.map(p => [p.party_id, p])); S.tab = 'disp'; hiLoad().catch(() => {});
    } else if (isMr()) {
      const [pd, , rt] = await Promise.all([api.partyDir(), loadStock(force), api.itemRates().catch(() => [])]);
      S.parties = pd; S.pmap = new Map(S.parties.map(p => [p.party_id, p]));
      S.rates = new Map(rt.map(r => [r.item_id, +r.rate]));
      S.tab = S.tab || 'mrhome';
    } else {
      const [ps] = await Promise.all([api.parties(), loadStock(force)]);
      S.parties = ps; S.pmap = new Map(S.parties.map(p => [p.party_id, p]));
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
    if (!isShop() && !isMr() && !isGodown() && !isDispatch() && !isChecker()) api.costRank().then(r => { S.crank = new Map(r.map(x => [x.item_id, x.rk])); }).catch(() => { S.crank = null; });
    await catP; render(); loadNotes(); setTimeout(bgRefresh, 300); setTimeout(shareInCheck, 600); setTimeout(() => liveTick(true), 900);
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
/* 22 Dec 2026 (app was slow): every hourly refresh changes the data stamp, and the app used to download the whole item list
   and stock (about 3 MB, more for the owner) before showing anything. Now it opens at once with the copy saved on the phone
   and fetches the fresh lists in the background (bgRefresh). The first start on a phone, and ⟳ Refresh, still wait for fresh data. */
const userTag = () => '|' + ((S.me && S.me.code) || '');
const savedFor = (k, stamp) => { const c = ls.get(k, null); return c && c.rows && c.rows.length && String(c.stamp || '').endsWith(userTag()) ? c : null; };
const markStale = k => { (S.stale = S.stale || new Set()).add(k); };
async function fetchCatalog() {
  let rows = await api.catalog();
  if (isMr()) {   // his own companies' rows (with stock level) + every other item by name, for booking only
    try { const own = new Map(rows.map(r => [r.item_id, r])); rows = (await api.catalogAll()).map(r => own.get(r.item_id) || r); } catch (e) { /* database not updated yet: own items only */ }
  }
  return rows;
}
async function loadCatalog(force) {
  const stamp = (S.meta.built || '') + userTag();
  let c = force ? null : savedFor('am-cat');
  if (c) { if (c.stamp !== stamp) markStale('cat'); }
  else { const rows = await fetchCatalog(); c = { stamp, rows, ts: newestTs(rows), full: Date.now() }; ls.set('am-cat', c); }
  applyCatalog(c.rows);
}
function applyCatalog(rows) {
  const c = { rows };
  S.catList = c.rows; S.cat = new Map(c.rows.map(r => [r.item_id, r]));
  S.catList.forEach(r => { r._s = (r.name + ' ' + r.company + ' ' + r.pack + ' ' + (r.salt || '') + ' ' + (r.cat || '')).toUpperCase(); });
  // related items: same salt, same FA.WIN formula group, same category (stock is checked when suggesting)
  const grp = (m, k, r) => { if (!m.has(k)) m.set(k, []); m.get(k).push(r); };
  S.salt = new Map(); S.fk = new Map(); S.catG = new Map();
  S.catList.forEach(r => { if (r.salt) grp(S.salt, r.salt, r); if (r.fk) grp(S.fk, r.fk, r); if (r.cat) grp(S.catG, r.cat, r); });
}
// MR: purchase rate of his own companies' items, only to value his closing stock (never stored on the phone)
async function loadMrVal() {
  const k = await api.mrStockCosts().catch(() => []);
  S.mrVal = new Map(k.map(x => [x.item_id, +x.lc || 0]));
  const c = $('#mrval'); if (c) c.innerHTML = mrValCard();
  const l = $('#sl'); if (l && S.tab === 'stock') l.innerHTML = stockRows();
  return S.mrVal;
}
const mrValOf = id => { const s = S.stock.get(id) || {}, lc = S.mrVal && S.mrVal.get(id); return lc && +s.qty > 0 ? +s.qty * lc : 0; };
function mrValCard() {
  if (!S.mrVal) return `<small style="display:block;color:var(--mut)">${t('Closing stock value')}…</small>`;
  if (!S.mrVal.size) return '';
  const G = new Map(); let tot = 0;
  S.catList.forEach(r => { const v = mrValOf(r.item_id); if (!v) return; tot += v; G.set(r.company, (G.get(r.company) || 0) + v); });
  const cos = [...G.entries()].sort((a, b) => b[1] - a[1]);
  return `<div style="margin-top:6px"><small style="color:var(--mut)">${t('Closing stock value')} · ${t(isMr() ? 'at purchase rate' : 'at landing cost')}</small><b style="display:block;font-size:20px">${inr(tot)}</b>
    ${cos.length > 1 ? cos.map(([c, v]) => `<small style="display:block">${esc(c)}: <b>${inr(v)}</b></small>`).join('') : ''}</div>`;
}
// owner only: purchase rates and the usual selling rate, fetched in the background (never stored on the phone)
async function loadCosts() {
  const [k, r] = await Promise.all([api.itemCosts().catch(() => []), api.itemRates().catch(() => [])]);
  S.costs = new Map(k.map(x => [x.item_id, x])); S.rates = new Map(r.map(x => [x.item_id, +x.rate]));
  $$('[data-own]').forEach(el => { el.innerHTML = ownerInfo(S.builder, +el.dataset.own); });
  return S.costs;
}
async function loadStock(force) {
  const stamp = (S.meta.built || '') + userTag();
  let c = force ? null : savedFor('am-stock');
  if (c) { if (c.stamp !== stamp) markStale('stock'); }
  else { const rows = await api.stock(); c = { stamp, rows, ts: newestTs(rows), full: Date.now() }; ls.set('am-stock', c); }
  S.stock = new Map(c.rows.map(r => [r.item_id, r]));
}
// 23 Dec: the hourly sync now only touches rows that changed, so a phone asks just for rows changed since its newest one
// (a few hundred instead of 8,595). A full download still happens once a day, for MRs, and when nothing usable is saved.
const newestTs = rows => rows.reduce((a, r) => (r.updated_at && r.updated_at > a ? r.updated_at : a), '');
async function freshRows(key, full, since, isCat) {
  const c = ls.get(key, null);
  const ok = c && c.rows && c.rows.length && c.ts && c.full && Date.now() - c.full < 20 * 36e5 && String(c.stamp || '').endsWith(userTag()) && !isMr();
  if (!ok) { const rows = await full(); return { rows, ts: newestTs(rows), full: Date.now() }; }
  const ch = await since(c.ts), m = new Map(c.rows.map(r => [r.item_id, r]));
  ch.forEach(r => { if (isCat && r.active === false) m.delete(r.item_id); else m.set(r.item_id, r); });
  return { rows: [...m.values()].sort((a, b) => a.item_id - b.item_id), ts: newestTs(ch) > c.ts ? newestTs(ch) : c.ts, full: c.full, changed: ch.length };
}
// fetch the lists that were opened from the phone's saved copy; redraw only when it can't disturb the user
async function bgRefresh() {
  const todo = S.stale; S.stale = null; if (!todo || !todo.size) return;
  const me = S.me, stamp = (S.meta.built || '') + userTag();
  try {
    const [cat, st] = await Promise.all([todo.has('cat') ? freshRows('am-cat', fetchCatalog, api.catalogSince, true) : null, todo.has('stock') ? freshRows('am-stock', api.stock, api.stockSince) : null]);
    if (S.me !== me) return;   // logged out / another login meanwhile
    if (cat) { ls.set('am-cat', Object.assign(cat, { stamp })); applyCatalog(cat.rows); }
    if (st) { ls.set('am-stock', Object.assign(st, { stamp })); S.stock = new Map(st.rows.map(r => [r.item_id, r])); }
    const changed = [cat, st].some(x => x && x.changed !== 0);   // a delta with no rows: nothing to redraw (live checks every minute)
    if (changed && !uiBusy()) render();
  } catch (e) { todo.forEach(markStale); }   // offline: keep the saved lists, try again next time the app comes to the front
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.stale && S.me) bgRefresh(); });
const uiBusy = () => !!(OV.length || S.builder || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)));

/* ---------------- LIVE FA.WIN data (owner 29 Dec 2026 "CAN WE MAKE THE DATA LIVE": everything, every minute, 9 AM – 9 PM)
   The FA.WIN server sends new bills, receipts and stock every minute (server/live_sync.ps1 -> live_push, 25_live.sql).
   While the app is open AND on screen it reads a few small rows (live_meta) once a minute (shops every 5 minutes); when
   the server has sent something since, it asks only for the stock / items that changed (the same small delta as the
   hourly refresh) and redraws today's figures. Nothing runs in the background (battery, data). MRs and the stock checker
   keep the hourly data. */
const LIVE = { m: {}, beat: '', at: 0, busy: false, sig: '' };
const liveRole = () => !!S.me && !isMr() && !isGodown() && !isChecker();
const liveOn = () => { const b = LIVE.m.beat; return !!(b && Date.now() - new Date(b.updated_at).getTime() < 5 * 60e3); };
const liveDay = k => { const r = LIVE.m[k]; return liveOn() && r && r.data && r.data.day === todayIso() ? r.data : null; };
const liveMine = () => liveDay(isSm() ? 'sm:' + S.me.sm_id : 'owner');
const dataTag = () => liveOn() ? `<span class="livedot">●</span> ${t('Live')} · ${timeOnly(LIVE.m.beat.updated_at)}` : `${t('Data up to')} ${esc(S.meta.asof_label || '')}`;
const liveBadge = () => `<span class="livedot">●</span> ${t('Live')}`;
async function liveTick(force) {
  if (!liveRole() || LIVE.busy || document.visibilityState !== 'visible') return;
  if (!force && Date.now() - LIVE.at < (isShop() ? 5 * 60e3 : 55e3)) return;
  LIVE.busy = true; LIVE.at = Date.now(); const me = S.me;
  try {
    const rows = await api.liveMeta(); if (!rows || S.me !== me) return;   // not switched on yet / logged out meanwhile
    const was = liveOn(); LIVE.m = Object.fromEntries(rows.map(r => [r.key, r]));
    const tag = $('#dtag'); if (tag) tag.innerHTML = dataTag();
    const b = LIVE.m.beat; if (!b || !liveOn()) { if (was && !uiBusy()) render(); return; }
    if (b.updated_at === LIVE.beat) return;
    LIVE.beat = b.updated_at;
    // stock and the in-stock flag: only rows changed since this phone's newest one (usually none or a few)
    if (!isDispatch()) { markStale('cat'); if (!isShop()) markStale('stock'); bgRefresh(); }
    if (isDispatch() || OV.some(o => o.dsp)) dspLoad(true, true);
    const sig = JSON.stringify(liveMine() || '');   // today's sales / collected / bills not printed
    if (sig !== LIVE.sig) { LIVE.sig = sig; if (!uiBusy() && (S.tab === 'home' || S.tab === 'today' || !was)) render(); }
  } catch (e) { } finally { LIVE.busy = false; }
}
setInterval(() => liveTick(), 15e3);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.me) liveTick(); });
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
setInterval(() => { if (document.visibilityState === 'visible') checkStillActive(); }, 600000);   // not while the app is in the background (battery)
ACT.logout = async () => { if (!confirm('Log out of the app?')) return; await api.signOut().catch(() => {}); ls.del('am-cat'); ls.del('am-stock'); S.costs = null; S.costsP = null; S.rates = null; S.mrVal = null; S.mrValP = null; closeAll(); showLogin(); };
ACT.call = el => openExt('tel:+' + el.dataset.tel);

/* ---------------- shell */
const TABS = {
  retailer: [['order', '🛒', 'Order'], ['dues', '₹', 'Dues'], ['bills', '🧾', 'Bills'], ['myorders', '📦', 'My orders'], ['scheme', '🎁', 'Schemes']],
  counter: [['orders', '📦', 'Orders'], ['parties', '🏪', 'Parties'], ['stock', '💊', 'Stock'], ['coll', '💵', 'Payments']],
  mr: [['mrhome', '📊', 'My POB'], ['mrshops', '🏪', 'Shops'], ['orders', '📦', 'Orders'], ['stock', '💊', 'Stock'], ['scheme', '🎁', 'Schemes']],
  salesman: [['today', '📊', 'Today'], ['parties', '🏪', 'Parties'], ['orders', '📦', 'Orders'], ['coll', '💵', 'Payments']],
  godown: [['count', '📦', 'Stock check']],
  dispatch: [['disp', '📦', 'Dispatch']],
  checker: [['pbills', '📷', 'Purchase bills']],
  owner: [['home', '📊', 'Home'], ['orders', '📦', 'Orders'], ['parties', '🏪', 'Parties'], ['stock', '💊', 'Stock'], ['coll', '💵', 'Payments']]
};
const VIEW = {};
function render() {
  if (S.v6 === undefined) S.v6 = !!ls.get('am-v6', 0);
  const tabs = TABS[S.me.role]; const title = isShop() ? (S.party ? S.party.name : 'My shop') : isSm() ? S.me.name : isMr() ? S.me.name + ' · MR' : isCounter() ? 'Counter · Arpit Marketings' : isGodown() || isDispatch() || isChecker() ? S.me.name : 'Arpit Marketings';
  $('#app').innerHTML = `<div class="top"><div class="logo"><img src="img/logo-mark-96.png" alt=""></div><div class="t"><b>${esc(title)}</b><small id="dtag">${dataTag()}</small></div>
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
  ${isGodown() || isDispatch() || isChecker() ? '' : `<div class="row tap" data-act="waoffice"><div class="m"><b>💬 ${t('WhatsApp your order')}</b><small>${CFG.orderWaShow} · ${t('WhatsApp only, for orders')}</small></div></div>`}
  <div class="row tap" data-act="lang"><div class="m"><b>🌐 ${t('Language')}: ${LANG.v === 'hi' ? 'हिन्दी → English' : 'English → हिन्दी'}</b></div></div>
  ${isOwner() ? `<div class="row tap" data-act="logins"><div class="m"><b>🔐 ${t('Logins – stop or allow')}</b><small>${t('Shops, salesmen, MRs, counter')}</small></div></div>
  <div class="row tap" data-act="pomenu"><div class="m"><b>📝 ${t('Purchase orders')}</b><small>${t('Order from any company or C&F')}</small></div></div>` : ''}
  ${isOwner() ? `<div class="row tap" data-act="mwarn"><div class="m"><b>⚠ ${t('Warnings')}</b><small>${t('Below zero, expired, bills changed or deleted, bill numbers')}</small></div></div>
  <div class="row tap" data-act="mcres"><div class="m"><b>📦 ${t('Stock check – results')}</b><small>${t('Counted on the rack vs FA.WIN')}</small></div></div>` : ''}
  ${isOwner() ? `<div class="row tap" data-act="musage"><div class="m"><b>📱 ${t('Who uses the app')}</b><small>${t('Shops and staff: logged in, last used, never used')}</small></div></div>` : ''}
  ${isOwner() || isSm() ? `<div class="row tap" data-act="mpayd"><div class="m"><b>⏱ ${t('Payment days')}</b><small>${t('How many days each party takes to pay')}</small></div></div>` : ''}
  ${isOwner() || isMr() ? `<div class="row tap" data-act="msales"><div class="m"><b>📈 ${t('Sales')}</b><small>${t('Any dates – items and companies, no party names')}</small></div></div>
  <div class="row tap" data-act="msval"><div class="m"><b>💰 ${t('Closing stock value')}</b><small>${t('at purchase rate')}${isMr() ? ' – ' + esc((S.me.companies || []).join(', ')) : ''}</small></div></div>` : ''}
  ${seesAll() ? `<div class="row tap" data-act="mdisp"><div class="m"><b>🚚 ${t('Dispatch')}</b><small>${t('Case slips in Hindi, bus / transport no. – shops are told')}</small></div></div>` : ''}
  ${seesAll() ? `<div class="row tap" data-act="mbillrep"><div class="m"><b>📋 ${t('Order billing report')}</b><small>${t('Not billed, part billed, billed, cancelled')}</small></div></div>` : ''}
  ${isOwner() || isCounter() ? `<div class="row tap" data-act="mcount"><div class="m"><b>📦 ${t('Stock check – count')}</b><small>${t('Count items on the rack')}</small></div></div>` : ''}
  ${seesAll() ? `<div class="row tap" data-act="mpbills"><div class="m"><b>📷 ${t('Purchase bills')}</b><small>${t('Photo → AIOCD CSV for FA.WIN')}</small></div></div>` : ''}
  ${seesAll() ? `<div class="row tap" data-act="munprinted"><div class="m"><b>🖨 ${t('Bills not printed')}</b><small>[*] FA.WIN · ${t('last 30 days')}</small></div></div>` : ''}
  ${S.v6 && !isShop() && !isMr() && !isGodown() && !isDispatch() && !isChecker() ? `<div class="row tap" data-act="mprom"><div class="m"><b>🤝 ${t('Payment promises')}</b><small>${t('Due today, coming, kept, not kept')}</small></div></div>` : ''}
  ${!isShop() && !isGodown() && !isDispatch() && !isChecker() ? `<div class="row tap" data-act="mshortexp"><div class="m"><b>⏳ ${t('Short expiry list')}</b><small>${t('Expiring in the next 6 months')} · PDF / Excel${isMr() ? ' · ' + t('your companies') : ''}</small></div></div>` : ''}
  ${isOwner() || isCounter() || isMr() ? `<div class="row tap" data-act="mstkst"><div class="m"><b>📒 ${t('Stock statement')}</b><small>${t('Opening, purchase, sale, closing – any dates')}${isMr() ? ' · ' + t('your companies') : ''}</small></div></div>` : ''}
  ${isMr() ? `<div class="row tap" data-act="mypay"><div class="m"><b>💵 ${t('My payments')}</b><small>${t('Payments I recorded – cancel a wrong one the same day')}</small></div></div>` : ''}
  ${S.v6 && !isGodown() && !isDispatch() && !isChecker() ? `<div class="row tap" data-act="mbounce"><div class="m"><b>📦 ${t('Items not supplied')}</b><small>${t('No stock at billing – and back in stock')}</small></div></div>` : ''}
  <div class="row tap" data-act="reload"><div class="m"><b>⟳ ${t('Refresh data')}</b><small>${t('Data up to')} ${esc(S.meta.asof_label || '')}</small></div></div>
  <div class="row tap" data-act="logout"><div class="m"><b style="color:var(--red)">${t('Log out')}</b></div></div></div>
  <p style="text-align:center;color:var(--mut);font-size:12px">Arpit Marketings app v${CFG.version}${CFG.web ? ' · web ' + CFG.web : ''}</p>`, { sheet: true });
ACT.waoffice = () => waTo(CFG.orderWa, 'Order for Arpit Marketings: ');

/* ================= WHO USES THE APP (owner, 21 Dec 2026) =================
   The app notes when it is opened (and when someone comes back to it after 30 minutes): time, app version, phone or computer.
   Only the owner sees it (16_app_usage.sql), with each login's first sign-in and its latest order, payment or shop visit. */
let SEEN_AT = 0;
const appPlatform = () => isNative() ? 'phone app' : (matchMedia('(display-mode: standalone)').matches ? (isPhoneWeb() ? 'phone (installed)' : 'computer app') : (isPhoneWeb() ? 'phone browser' : 'computer browser'));
function seenTouch() { if (!S.me || !S.me.active || Date.now() - SEEN_AT < 30 * 60000) return; SEEN_AT = Date.now(); api.touchSeen(CFG.version, appPlatform()).catch(() => {}); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') seenTouch(); });
const usOv = () => OV.find(o => o.us);
const US_R = [['retailer', 'Shops'], ['salesman', 'Salesmen'], ['mr', 'MR'], ['counter', 'Counter'], ['godown', 'Stock checkers']];
const usLast = u => [u.last_at, u.signed_in_at, u.last_work_at].filter(Boolean).sort().pop() || null;   // latest sign of use
const usState = u => { const l = usLast(u); return !l ? 'never' : (Date.now() - new Date(l).getTime() <= 7 * 864e5 ? 'active' : 'idle'); };
ACT.usage = () => {
  const ov = pushOv(drawUsage, { us: true, r: 'retailer', st: '', trk: '', sm: '', q: '' });
  api.appUsage().then(L => { ov.L = L.filter(u => u.active && u.role !== 'owner'); })
    .catch(e => { ov.err = /app_usage|Could not find the function|schema cache/i.test(errMsg(e)) ? t('Not switched on yet. Please tell the office.') : errMsg(e); })
    .finally(() => { if (OV.includes(ov)) ov.redraw(); });
};
ACT.musage = () => { history.back(); setTimeout(() => ACT.usage(), 80); };
const usTrk = u => u.role === 'retailer' ? ptrack(u.party_id) : '';
const usSm = u => u.role === 'retailer' ? ((S.pmap.get(u.party_id) || {}).sm_id || 0) : null;
function usList(o) {
  const q = o.q.trim().toUpperCase();
  return o.L.filter(u => u.role === o.r && (!o.st || usState(u) === o.st) && (!o.trk || usTrk(u) === o.trk) && (o.sm === '' || String(usSm(u)) === o.sm)
      && (!q || (u.name + ' ' + u.code + ' ' + usTrk(u) + ' ' + ptown(u.party_id)).toUpperCase().includes(q)))
    .sort((a, b) => (usLast(b) || '').localeCompare(usLast(a) || '') || a.name.localeCompare(b.name));
}
const usWhen = l => { if (!l) return ''; const d = Math.floor((new Date(istDay(Date.now())) - new Date(istDay(l))) / 864e5); return d <= 0 ? t('Today') + ' ' + timeOnly(l) : d === 1 ? t('Yesterday') : d + ' ' + t('days ago'); };
function drawUsage(o) {
  const head = ovHead(t('Who uses the app'), t('Only you can see this'));
  if (!o.L) return head + `<main>${o.err ? `<div class="card empty">${esc(o.err)}</div>` : spinner()}</main>`;
  const by = r => o.L.filter(u => u.role === r), R = by(o.r), n = s => R.filter(u => usState(u) === s).length;
  const trks = o.r === 'retailer' ? [...new Set(R.map(usTrk))].sort() : [];
  return head + `<main>
    <div class="card"><div class="list wrap">${US_R.filter(([r]) => by(r).length).map(([r, l]) => { const A = by(r), ever = A.filter(u => usState(u) !== 'never').length, act = A.filter(u => usState(u) === 'active').length;
      return `<div class="row tap" data-act="usr" data-k="${r}"><div class="m"><b>${t(l)}${o.r === r ? ' ✓' : ''}</b><small>${ever} ${t('of')} ${A.length} ${t('have logged in')} · ${act} ${t('used in the last 7 days')}</small></div><div class="v"><b>${Math.round(ever / A.length * 100)}%</b></div></div>`; }).join('')}</div>
      <p class="mut" style="font-size:12px;margin:8px 0 0">${t('“Used” = opened the app, signed in, or entered an order, payment or visit. Opening is noted from version 1.0.29.')}</p></div>
    <div class="chips">${[['', t('All') + ' ' + R.length], ['active', t('Used in 7 days') + ' ' + n('active')], ['idle', t('Not lately') + ' ' + n('idle')], ['never', t('Never logged in') + ' ' + n('never')]].map(([k, l]) => `<button class="chip ${o.st === k ? 'on' : ''}" data-act="ust" data-k="${k}">${l}</button>`).join('')}</div>
    ${trks.length > 1 ? `<div class="btns" style="margin-bottom:10px"><div class="field" style="margin:0;flex:1"><select data-in="ustrk"><option value="">🛣 ${t('All tracks')}</option>${trks.map(k => `<option value="${esc(k)}" ${o.trk === k ? 'selected' : ''}>${esc(t(k))}</option>`).join('')}</select></div>
      <div class="field" style="margin:0;flex:1"><select data-in="ussm"><option value="">👤 ${t('All salesmen')}</option>${SMN.map((s_, i) => `<option value="${i}" ${o.sm === String(i) ? 'selected' : ''}>${esc(t(s_))}</option>`).join('')}</select></div></div>` : ''}
    <div class="btns" style="margin-bottom:10px"><button class="btn l" data-act="usxls">📊 Excel</button></div>
    <div class="search"><input data-in="usq" placeholder="🔍 ${t('Name, code or town…')}" value="${esc(o.q)}" autocomplete="off"></div>
    <div id="usl">${usRows(o)}</div></main>`;
}
function usRows(o) {
  const L = usList(o); if (!L.length) return `<div class="card empty">${t('Nothing here.')}</div>`;
  return `<div class="list wrap">${L.slice(0, 500).map(u => { const s = usState(u), l = usLast(u);
    const info = [u.version ? 'v' + u.version : '', u.platform ? t(u.platform) : '', u.days30 ? t('used') + ' ' + u.days30 + ' ' + t('of last 30 days') : '', u.orders30 ? u.orders30 + ' ' + t(u.orders30 === 1 ? 'order' : 'orders') : '', u.pays30 ? u.pays30 + ' ' + t('payments') : ''].filter(Boolean).join(' · ');
    return `<div class="row"><div class="m"><b>${esc(u.name)}</b><small>${esc(u.code)}${u.role === 'retailer' ? ' · ' + esc(ptown(u.party_id)) + ' · ' + esc(t(usTrk(u))) + ' · ' + esc(t(SMN[usSm(u)] || '')) : ''}</small>${info ? `<small>${esc(info)}</small>` : ''}${s !== 'never' && !u.last_at && u.signed_in_at ? `<small class="mut">${t('Signed in')} ${d10(u.signed_in_at.slice(0, 10))}</small>` : ''}</div>
      <div class="v">${s === 'never' ? `<span class="tag r">${t('Never')}</span>` : `<b style="color:${s === 'active' ? 'var(--tealT)' : 'var(--amber)'};font-size:13px">${usWhen(l)}</b>`}</div></div>`; }).join('')}${L.length > 500 ? `<p class="mut" style="text-align:center">${L.length - 500} ${t('more – in the Excel')}</p>` : ''}</div>`;
}
ACT.usr = el => { const o = usOv(); if (!o) return; o.r = el.dataset.k; o.trk = ''; o.sm = ''; o.redraw(); };
ACT.ust = el => { const o = usOv(); if (!o) return; o.st = el.dataset.k; o.redraw(); };
INP.ustrk = el => { const o = usOv(); if (!o) return; o.trk = el.value; o.redraw(); };
INP.ussm = el => { const o = usOv(); if (!o) return; o.sm = el.value; o.redraw(); };
INP.usq = el => { const o = usOv(); if (!o) return; o.q = el.value; const l = $('#usl'); if (l) l.innerHTML = usRows(o); };
ACT.usxls = el => { const o = usOv(); if (!o || !o.L) return; const ST = { active: 'Used in 7 days', idle: 'Not lately', never: 'Never logged in' };
  const dt_ = v => v ? whenShort(v) : '';
  busy(el, () => shareXlsx(US_R.filter(([r]) => o.L.some(u => u.role === r)).map(([r, l]) => [l, [['ARPIT MARKETINGS – who uses the app: ' + l + ' (' + istDay(Date.now()) + ')'], [],
    ['Code', 'Name', 'Town', 'Track', 'Salesman', 'Status', 'Last used', 'Last opened', 'Signed in', 'Last order / payment / visit', 'App version', 'Phone / computer', 'Days used (30)', 'Orders (30)', 'Payments (30)'],
    ...o.L.filter(u => u.role === r).sort((a, b) => usState(a).localeCompare(usState(b)) || a.name.localeCompare(b.name)).map(u => [u.code, u.name, r === 'retailer' ? ptown(u.party_id) : '', usTrk(u), r === 'retailer' ? SMN[usSm(u)] || '' : '',
      ST[usState(u)], dt_(usLast(u)), dt_(u.last_at), dt_(u.signed_in_at), dt_(u.last_work_at), u.version || '', u.platform || '', u.days30, u.orders30, u.pays30])],
    [10, 30, 16, 18, 12, 15, 16, 16, 16, 18, 9, 14, 9, 9, 9]]), `App_Users_${todayIso()}.xlsx`, 'Who uses the app')); };

/* ================= DISPATCH (owner 23 Dec 2026) =================
   2 dispatch logins (same work), owner and counter too: the day's bills party-wise -> number of cases (पेटी) -> Hindi slips,
   one per case, 8 on an A4 page (PDF, printed on the office printer) -> when the goods leave: how (bus / transport ...) and the
   bus or transport name & number -> the shop's app gets a Hindi notification. Party names are turned into Hindi with
   lib/hi_words.js (+ hiTranslit for new words); a wrong spelling is corrected once (party_hindi) and remembered. */
let hiP = null;
const hiLoad = () => (hiP = hiP || Promise.all([window.HI_WORDS ? null : loadScript('lib/hi_words.js'), api.partyHindi().catch(() => [])])
  .then(([, rows]) => { S.hiMap = new Map((rows || []).map(r => [r.party_id, r])); }).catch(e => { hiP = null; throw e; }));
function hiTranslit(w) {   // simple sound-alike spelling for a word not in HI_WORDS
  w = w.toLowerCase();
  const V = [['aa', 'आ', 'ा'], ['ai', 'ऐ', 'ै'], ['au', 'औ', 'ौ'], ['ee', 'ई', 'ी'], ['ii', 'ई', 'ी'], ['oo', 'ऊ', 'ू'], ['uu', 'ऊ', 'ू'], ['a', 'अ', ''], ['e', 'ए', 'े'], ['i', 'इ', 'ि'], ['o', 'ओ', 'ो'], ['u', 'उ', 'ु'], ['y', 'ई', 'ी']];
  const C = [['chh', 'छ'], ['ksh', 'क्ष'], ['kh', 'ख'], ['gh', 'घ'], ['ch', 'च'], ['jh', 'झ'], ['th', 'थ'], ['dh', 'ध'], ['ph', 'फ'], ['bh', 'भ'], ['sh', 'श'],
    ['k', 'क'], ['g', 'ग'], ['j', 'ज'], ['t', 'त'], ['d', 'द'], ['n', 'न'], ['p', 'प'], ['b', 'ब'], ['m', 'म'], ['y', 'य'], ['r', 'र'], ['l', 'ल'], ['v', 'व'], ['w', 'व'], ['s', 'स'], ['h', 'ह'], ['f', 'फ'], ['z', 'ज़'], ['q', 'क'], ['x', 'क्स'], ['c', 'क']];
  let out = '', i = 0, prev = false;
  while (i < w.length) {
    const atEndY = w[i] === 'y' && (i === w.length - 1);
    let m = (prev || atEndY || i === 0 && w[i] !== 'y') ? V.find(v => w.startsWith(v[0], i) && (v[0] !== 'y' || atEndY)) : V.find(v => v[0] !== 'y' && w.startsWith(v[0], i));
    if (m) { out += prev ? m[2] : m[1]; i += m[0].length; prev = false; continue; }
    m = C.find(c => w.startsWith(c[0], i));
    if (m) { if (prev) out += '्'; out += m[1]; i += m[0].length; prev = true; continue; }
    out += w[i]; i++; prev = false;
  }
  return out;
}
const hiConv = txt => String(txt || '').split(/([A-Za-z]+)/).map(x => /[A-Za-z]/.test(x) ? ((window.HI_WORDS || {})[x.toUpperCase()] ?? hiTranslit(x)) : x).join('').replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', ').trim();
const hiName = pid => { const o = S.hiMap && S.hiMap.get(pid); const p = S.pmap.get(pid) || {}; return (o && o.name_hi) || hiConv(p.name || ''); };
const hiTown = pid => { const o = S.hiMap && S.hiMap.get(pid); const p = S.pmap.get(pid) || {}; return (o && o.name_hi ? o.town_hi : '') || hiConv(p.town || ''); };
const D_MEANS = [['bus', 'Bus', 'बस'], ['transport', 'Transport', 'ट्रांसपोर्ट'], ['own', 'Own vehicle', 'हमारी गाड़ी'], ['party', 'Party collects', 'पार्टी ले गई'], ['courier', 'Courier', 'कूरियर'], ['salesman', 'Salesman', 'सेल्समैन'], ['other', 'Other', 'अन्य']];
const meansHi = k => (D_MEANS.find(m => m[0] === k) || [0, 0, k || ''])[2];
const meansEn = k => (D_MEANS.find(m => m[0] === k) || [0, k || ''])[1];
/* 23 Dec 2026 evening (owner): bills of ANY date wait in "To pack" (last 7 / 20 / 31 days) - goods often leave 2-15 days
   after billing; "+ Other party" makes a slip for any party; "Dispatched by" records the person who sent the goods (printed on
   the slip and told to the shop); slips print on half A4 (4, 2 or 1 per page) or A4 (8 per page). */
const dsp = () => (S.dsp = S.dsp || { days: +ls.get('am-disp-days', 20) || 20, f: 'pack', q: '', sday: todayIso() });
async function dspLoad(force, quiet) {   // quiet: live data came in - fetch again without the spinner, redraw only if it changed
  const D = dsp(), from = plusDays(-(D.days - 1)), key = D.days + '|' + todayIso(); if (D.L && !force && D.loaded === key) return;
  if (quiet && (!D.L || D.busy)) return;
  if (!quiet) { D.err = ''; D.L = null; dspRedraw(); }
  D.busy = true;
  try {
    await hiLoad();
    const [bills, ds] = await Promise.all([api.dispatchBills(from, todayIso()), api.dispatches(from)]);
    const sig = JSON.stringify([bills, ds]);
    if (quiet && sig === D.sig) return;
    D.bills = bills; D.ds = ds.filter(d => d.status !== 'cancelled'); D.L = true; D.loaded = key; D.sig = sig;
    if (quiet && (OV.some(o => !o.dsp) || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)))) return;   // packing sheet open / typing: shown at the next redraw
  } catch (e) { if (quiet) return; D.err = /dispatch_bills|Could not find the function|schema cache|dispatches/i.test(errMsg(e)) ? t('Not switched on yet. Please tell the office.') : errMsg(e); }
  finally { D.busy = false; }
  dspRedraw();
}
function dspRedraw() { const o = OV.find(x => x.dsp); if (o) o.redraw(); else if (S.tab === 'disp' && isDispatch()) { const m = $('#main'); if (m) m.innerHTML = dspBody(); } }   // main list redraws under an open sheet too
VIEW.disp = m => { m.innerHTML = dspBody(); dspLoad(); };
ACT.mdisp = () => { history.back(); setTimeout(() => { pushOv(() => ovHead(t('Dispatch'), t('Case slips · bus no.')) + `<main>${dspBody()}</main>`, { dsp: true }); dspLoad(); }, 80); };
const dspDone = D => { const done = new Set(); D.ds.forEach(d => String(d.bill_nos || '').split(/[,\s]+/).filter(Boolean).forEach(n => done.add(d.party_id + '|' + n))); return done; };
function dspGroups(D) {   // unpacked bills of the window, by party (newest bill first)
  const done = dspDone(D), g = new Map();
  D.bills.forEach(b => { if (done.has(b.party_id + '|' + b.bill_no)) return; if (!g.has(b.party_id)) g.set(b.party_id, []); g.get(b.party_id).push(b); });
  return [...g.entries()].map(([pid, bs]) => ({ pid, bs: bs.sort((a, b) => String(a.bill_date).localeCompare(String(b.bill_date)) || String(a.bill_no).localeCompare(String(b.bill_no), 'en', { numeric: true })) }))
    .sort((a, b) => String(a.bs[0].bill_date).localeCompare(String(b.bs[0].bill_date)));   // oldest waiting first
}
const dspMatch = (D, pid) => { const q = D.q.trim().toUpperCase(); if (!q) return true; const p = S.pmap.get(pid) || {}; return ((p.name || '') + ' ' + (p.town || '') + ' ' + hiName(pid)).toUpperCase().includes(q); };
const ageTag = d => { const n = Math.round((new Date(todayIso()) - new Date(String(d).slice(0, 10))) / 864e5); return n <= 0 ? t('today') : n === 1 ? t('yesterday') : n + ' ' + t('days ago'); };
const istD = ts => ts ? istDay(ts) : '';
function dspBody() {
  const D = dsp();
  if (!D.L) return (D.err ? `<div class="card empty">${esc(D.err)}</div>` : spinner());
  const G = dspGroups(D), packed = D.ds.filter(d => d.status === 'packed'), sentDay = D.ds.filter(d => d.status === 'sent' && istD(d.sent_at) === D.sday), unprinted = packed.filter(d => !d.printed);
  const tabs = [['pack', t('To pack'), G.length], ['packed', t('Packed'), packed.length], ['sent', t('Sent'), sentDay.length]];
  let head = '', list = '';
  if (D.f === 'pack') {
    head = `<div class="chips">${[7, 20, 31].map(n => `<button class="chip ${D.days === n ? 'on' : ''}" data-act="ddays" data-n="${n}">${t('Bills of last')} ${n} ${t('days')}</button>`).join('')}</div>
      <button class="btn full l" style="margin-bottom:10px" data-act="dother">＋ ${t('Other party / older bill')}</button>`;
    list = G.filter(x => dspMatch(D, x.pid)).map(({ pid, bs }) => `<div class="row tap" data-act="dpack" data-id="${pid}"><div class="m"><b class="hi">${esc(hiName(pid))}</b><small>${esc((S.pmap.get(pid) || {}).name || '')} · ${esc((S.pmap.get(pid) || {}).town || '')}</small>
      <small>${bs.map(b => `${t('Bill')} ${esc(b.bill_no)} (${dmy(b.bill_date)})`).join(', ')} · ${bs.reduce((a, b) => a + (b.n_lines || 0), 0)} ${t('items')}</small>${bs.some(b => b.printed === false) ? `<small class="down">⚠ ${t('Bill not printed yet')}: ${bs.filter(b => b.printed === false).map(b => esc(b.bill_no)).join(', ')}</small>` : ''}</div><div class="v"><span class="tag a">${t('Pack')}</span><small>${ageTag(bs[0].bill_date)}</small></div></div>`).join('');
  } else {
    if (D.f === 'packed') head = `<div class="chips">${SLIPF.map(([k, l]) => `<button class="chip ${slipFmt() === k ? 'on' : ''}" data-act="dslipf" data-k="${k}">🖨 ${t(l)}</button>`).join('')}</div>`
      + (unprinted.length ? `<button class="btn full g" style="margin-bottom:10px" data-act="dprintall">🖨 ${t('Print slips')} – ${unprinted.length} ${t('parties')}, ${unprinted.reduce((a, d) => a + d.cases, 0)} ${t('cases')}</button>` : '');
    else head = `<div class="chips">${[[todayIso(), t('Today')], [plusDays(-1), t('Yesterday')]].map(([d, l]) => `<button class="chip ${D.sday === d ? 'on' : ''}" data-act="dsday" data-d="${d}">${l}</button>`).join('')}
      <input type="date" class="chip" data-in="dsday" value="${D.sday}" max="${todayIso()}" style="padding:6px 10px"></div>`;
    list = (D.f === 'packed' ? packed : sentDay).filter(d => dspMatch(D, d.party_id)).sort((a, b) => String(b.sent_at || b.packed_at).localeCompare(String(a.sent_at || a.packed_at))).map(d => `<div class="row tap" data-act="dopen" data-id="${d.id}"><div class="m"><b class="hi">${esc(hiName(d.party_id))}</b>
      <small>${esc((S.pmap.get(d.party_id) || {}).name || '')} · ${t('Bill')} ${esc(d.bill_nos || '–')}</small>
      <small>${d.status === 'sent' ? '🚚 ' + esc(meansEn(d.means)) + (d.vehicle ? ' – ' + esc(d.vehicle) : '') + ' · ' + timeOnly(d.sent_at) + ' · ' + t('by') + ' ' + esc(d.dispatched_by || d.sent_by_name) : (d.printed ? '🖨 ' + t('printed') : '<span class="down">' + t('not printed') + '</span>') + ' · ' + t('packed') + ' ' + ageTag(d.packed_at) + (d.dispatched_by ? ' · ' + esc(d.dispatched_by) : '')}</small></div>
      <div class="v"><b style="font-size:18px">${d.cases}</b><small>${t('cases')}</small></div></div>`).join('');
  }
  return `<div class="chips">${tabs.map(([k, l, n]) => `<button class="chip ${D.f === k ? 'on' : ''}" data-act="df" data-k="${k}">${l} ${n}</button>`).join('')}</div>${head}
    <div class="search"><input data-in="dq" placeholder="🔍 ${t('Party or town…')}" value="${esc(D.q)}" autocomplete="off"></div>
    ${list ? `<div class="list">${list}</div>` : `<div class="card empty">${t(D.f === 'pack' ? 'Nothing waiting to be packed.' : 'Nothing here.')}</div>`}`;
}
ACT.ddays = el => { const D = dsp(); D.days = +el.dataset.n; ls.set('am-disp-days', D.days); dspLoad(true); };
ACT.dsday = el => { dsp().sday = el.dataset.d; dspRedraw(); };
INP.dsday = el => { if (el.value) { dsp().sday = el.value; dspRedraw(); } };
ACT.df = el => { dsp().f = el.dataset.k; dspRedraw(); };
INP.dq = el => { dsp().q = el.value; const pos = el.selectionStart; dspRedraw(); const n = $$('[data-in="dq"]').pop(); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } };
function meansChips(o) { return `<div class="chips">${D_MEANS.map(([k, en, hi]) => `<button class="chip ${o.means === k ? 'on' : ''}" data-act="dmeans" data-k="${k}">${hi} · ${t(en)}</button>`).join('')}</div>`; }
ACT.dmeans = el => { const o = topOv(); if (!o) return; o.means = o.means === el.dataset.k ? '' : el.dataset.k; o.redraw(); };
// "Dispatched by": the person who sends the goods - recent names one tap away
const byNames = () => { const L = ls.get('am-disp-by', []); return [...new Set([...L, S.me && S.me.name].filter(Boolean))].slice(0, 6); };
const byKeep = n => { n = String(n || '').trim(); if (!n) return; ls.set('am-disp-by', [n, ...ls.get('am-disp-by', []).filter(x => x !== n)].slice(0, 8)); };
const byField = o => `<div class="field"><label>${t('Dispatched by (person)')}</label><input data-in="dby" value="${esc(o.by || '')}" placeholder="${t('Name')}" autocomplete="off" maxlength="60">
  <div class="chips" style="margin-top:6px">${byNames().map(n => `<button class="chip ${o.by === n ? 'on' : ''}" data-act="dbyc" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>`;
INP.dby = el => { const o = topOv(); if (o) o.by = el.value; };
ACT.dbyc = el => { const o = topOv(); if (!o) return; o.by = el.dataset.n; o.redraw(); };
function packSheet(pid, bs, manual) {
  pushOv(o => `<h3 class="hi">${esc(hiName(pid))} <button class="icon-btn" data-act="dhi" data-id="${pid}" title="${t('Correct Hindi name')}" style="width:32px;height:32px;font-size:15px">✏</button></h3>
    <p style="margin:-6px 0 10px;color:var(--mut)">${esc((S.pmap.get(pid) || {}).name || '')} · <span class="hi">${esc(hiTown(pid))}</span></p>
    ${bs.length ? `<div class="field"><label>${t('Bills')}</label>${bs.map(b => `<label style="display:flex;gap:10px;align-items:center;padding:6px 0"><input type="checkbox" data-in="dbill" data-no="${esc(b.bill_no)}" ${o.sel.has(b.bill_no) ? 'checked' : ''} style="width:22px;height:22px"> ${t('Bill')} ${esc(b.bill_no)} · ${dmy(b.bill_date)} · ${b.n_lines} ${t('items')}${b.printed === false ? ` <span class="tag r">⚠ ${t('not printed')}</span>` : ''}</label>`).join('')}</div>` : ''}
    <div class="field"><label>${t(bs.length ? 'Other bill numbers (optional)' : 'Bill numbers')}</label><input data-in="dmanual" value="${esc(o.manual)}" placeholder="16101, 16105" autocomplete="off" inputmode="numeric"></div>
    <div class="field"><label>${t('Number of cases (पेटी)')}</label><div class="step big"><button data-act="dcase" data-d="-1">−</button><input type="number" inputmode="numeric" data-in="dcases" value="${o.cases}" min="1" max="99"><button data-act="dcase" data-d="1">+</button></div></div>
    ${byField(o)}
    <div class="field"><label>${t('How it goes (can be filled later)')}</label>${meansChips(o)}<input data-in="dveh" placeholder="${t('Bus / transport name and number')}" value="${esc(o.vehicle)}" autocomplete="off" style="margin-top:8px"></div>
    <div class="field"><label>${t('Note (optional)')}</label><input data-in="dnote" value="${esc(o.note)}" maxlength="200" autocomplete="off"></div>
    <div class="btns"><button class="btn l" data-act="dsave">${t('Save')}</button><button class="btn g" data-act="dsave" data-print="1">🖨 ${t('Save & print')}</button></div>`,
    { sheet: true, pid, bs, sel: new Set(bs.map(b => b.bill_no)), manual: manual || '', cases: 1, means: '', vehicle: '', note: '', by: byNames()[0] || '' });
}
ACT.dpack = el => { const pid = +el.dataset.id, g = dspGroups(dsp()).find(x => x.pid === pid); packSheet(pid, g ? g.bs : []); };
ACT.dother = () => {   // any party: pick from the list
  pushOv(o => `<h3>＋ ${t('Other party / older bill')}</h3><div class="search"><input data-in="dpq" placeholder="🔍 ${t('Party or town…')}" value="${esc(o.q)}" autocomplete="off"></div>
    <div class="list" id="dpl">${dpList(o.q)}</div>`, { sheet: true, q: '' });
};
const dpList = q => { q = String(q || '').trim().toUpperCase(); if (q.length < 2) return `<p class="mut" style="padding:8px">${t('Type 2 letters of the party name')}</p>`;
  return S.parties.filter(p => (p.name + ' ' + (p.town || '')).toUpperCase().includes(q)).slice(0, 40).map(p => `<div class="row tap" data-act="dpick" data-id="${p.party_id}"><div class="m"><b>${esc(p.name)}</b><small>${esc(p.town || '')} · <span class="hi">${esc(hiName(p.party_id))}</span></small></div></div>`).join('') || `<p class="mut" style="padding:8px">${t('Nothing here.')}</p>`; };
INP.dpq = el => { const o = topOv(); if (!o) return; o.q = el.value; const l = $('#dpl'); if (l) l.innerHTML = dpList(o.q); };
ACT.dpick = el => { const pid = +el.dataset.id, g = dspGroups(dsp()).find(x => x.pid === pid); history.back(); setTimeout(() => packSheet(pid, g ? g.bs : []), 80); };
INP.dbill = el => { const o = topOv(); if (!o || !o.sel) return; if (el.checked) o.sel.add(el.dataset.no); else o.sel.delete(el.dataset.no); };
INP.dmanual = el => { const o = topOv(); if (o) o.manual = el.value; };
INP.dcases = el => { const o = topOv(); if (o) o.cases = Math.max(1, Math.min(99, Math.round(+el.value || 1))); };
ACT.dcase = el => { const o = topOv(); if (!o) return; o.cases = Math.max(1, Math.min(99, (o.cases || 1) + +el.dataset.d)); o.redraw(); };
INP.dveh = el => { const o = topOv(); if (o) o.vehicle = el.value; };
INP.dnote = el => { const o = topOv(); if (o) o.note = el.value; };
ACT.dsave = el => { const o = topOv(); if (!o || !o.sel) return;
  const nos = [...o.sel, ...String(o.manual || '').split(/[,\s]+/).map(x => x.trim()).filter(Boolean)].filter((x, i, a) => a.indexOf(x) === i);
  if (!nos.length) { toast(t('Tick a bill or type the bill number')); return; }
  const day = o.bs.filter(b => o.sel.has(b.bill_no)).map(b => String(b.bill_date)).sort().pop() || todayIso();
  busy(el, async () => {
    const d = await api.dispatchPack(o.pid, nos.join(', '), day, o.cases, o.means, o.vehicle, o.note, o.by); byKeep(o.by);
    const D = dsp(); D.ds.push(d); history.back(); dspRedraw();
    if (el.dataset.print) await printSlips([d]); else toast('✓ ' + t('Saved – print it from Packed'), 2500);
  }); };
ACT.dopen = el => {
  const D = dsp(), d = D.ds.find(x => x.id === +el.dataset.id); if (!d) return;
  pushOv(o => `<h3 class="hi">${esc(hiName(d.party_id))} <button class="icon-btn" data-act="dhi" data-id="${d.party_id}" title="${t('Correct Hindi name')}" style="width:32px;height:32px;font-size:15px">✏</button></h3>
    <p style="margin:-6px 0 10px;color:var(--mut)">${esc((S.pmap.get(d.party_id) || {}).name || '')} · ${t('Bill')} ${esc(d.bill_nos)} · <b>${d.cases}</b> ${t('cases')}</p>
    ${d.status === 'sent' ? `<div class="card"><b>🚚 ${esc(meansEn(d.means))}${d.vehicle ? ' – ' + esc(d.vehicle) : ''}</b><br><small>${t('Sent')} ${whenShort(d.sent_at)} · ${t('by')} ${esc(d.dispatched_by || d.sent_by_name)}${d.note ? ' · ' + esc(d.note) : ''}</small></div>
      <button class="btn full l" data-act="dreprint" data-id="${d.id}">🖨 ${t('Print slips again')}</button>`
    : `${byField(o)}<div class="field"><label>${t('How the goods went')}</label>${meansChips(o)}<input data-in="dveh" placeholder="${t('Bus / transport name and number')}" value="${esc(o.vehicle)}" autocomplete="off" style="margin-top:8px"></div>
      <div class="field"><label>${t('Number of cases (पेटी)')}</label><div class="step big"><button data-act="dcase" data-d="-1">−</button><input type="number" inputmode="numeric" data-in="dcases" value="${o.cases}"><button data-act="dcase" data-d="1">+</button></div></div>
      <button class="btn full g" data-act="dsend" data-id="${d.id}">🚚 ${t('Goods sent – tell the shop')}</button>
      <div class="btns" style="margin-top:8px"><button class="btn l" data-act="dreprint" data-id="${d.id}">🖨 ${t('Print slips')}</button><button class="btn l" data-act="dupd" data-id="${d.id}">${t('Save changes')}</button><button class="btn l" data-act="dcancel" data-id="${d.id}">✕ ${t('Cancel slip')}</button></div>`}`,
    { sheet: true, cases: d.cases, means: d.means, vehicle: d.vehicle, note: d.note, by: d.dispatched_by || byNames()[0] || '' });
};
const dspSet = d => { const D = dsp(); const i = D.ds.findIndex(x => x.id === d.id); if (i >= 0) D.ds[i] = d; };
ACT.dsend = el => { const o = topOv(); if (!o) return; if (!o.means) { toast(t('Choose how the goods went')); return; }
  if (o.means === 'bus' && !String(o.vehicle || '').trim()) { toast(t('Write the bus name or number')); return; }
  if (!String(o.by || '').trim()) { toast(t('Write who dispatched it')); return; }
  busy(el, async () => { const id = +el.dataset.id; const D = dsp(), cur = D.ds.find(x => x.id === id);
    if (cur && o.cases !== cur.cases) dspSet(await api.dispatchEdit(id, o.cases, o.means, o.vehicle, o.note, o.by));
    dspSet(await api.dispatchSend(id, o.means, o.vehicle, o.note, o.by)); byKeep(o.by); D.sday = todayIso(); history.back(); dspRedraw(); toast('✓ ' + t('Sent – the shop is told'), 2500); }); };
ACT.dupd = el => { const o = topOv(); if (!o) return; busy(el, async () => { dspSet(await api.dispatchEdit(+el.dataset.id, o.cases, o.means, o.vehicle, o.note, o.by)); byKeep(o.by); history.back(); dspRedraw(); toast(t('Saved')); }); };
ACT.dcancel = el => { if (!confirm(t('Cancel this slip? The bills go back to To pack.'))) return;
  busy(el, async () => { const id = +el.dataset.id; await api.dispatchCancel(id); const D = dsp(); D.ds = D.ds.filter(x => x.id !== id); history.back(); dspRedraw(); }); };
ACT.dreprint = el => { const d = dsp().ds.find(x => x.id === +el.dataset.id); if (d) busy(el, () => printSlips([d])); };
ACT.dprintall = el => { const D = dsp(); const L = D.ds.filter(d => d.status === 'packed' && !d.printed); if (L.length) busy(el, () => printSlips(L)); };
ACT.dhi = el => { const pid = +el.dataset.id;
  pushOv(o => `<h3>✏ ${t('Correct Hindi name')}</h3><p style="margin:-6px 0 10px;color:var(--mut)">${esc((S.pmap.get(pid) || {}).name || '')}, ${esc((S.pmap.get(pid) || {}).town || '')}</p>
    <div class="field"><label>${t('Name in Hindi')}</label><input id="hin" class="hi" value="${esc(hiName(pid))}" autocomplete="off"></div>
    <div class="field"><label>${t('Town in Hindi')}</label><input id="hit" class="hi" value="${esc(hiTown(pid))}" autocomplete="off"></div>
    <button class="btn full g" data-act="dhisave" data-id="${pid}">${t('Save')}</button><p style="text-align:center;color:var(--mut);font-size:12px;margin-top:8px">${t('Saved for all slips of this party from now on.')}</p>`, { sheet: true }); };
ACT.dhisave = el => { const pid = +el.dataset.id, n = $('#hin').value.trim(), tw = $('#hit').value.trim();
  busy(el, async () => { await api.setPartyHindi(pid, n, tw); (S.hiMap = S.hiMap || new Map()).set(pid, { party_id: pid, name_hi: n, town_hi: tw }); history.back(); OV.forEach(x => x.redraw && x.redraw()); dspRedraw(); toast(t('Saved')); }); };
/* slips: drawn on a canvas (the phone's own Hindi font, correct matras), put into a PDF to print.
   Page sizes: half A4 (A5) with 4, 2 or 1 slips - for the rough-bill paper - or A4 with 8. */
const SLIPF = [['a5x4', 'Half A4 · 4 slips'], ['a5x2', 'Half A4 · 2 slips'], ['a5x1', 'Half A4 · 1 slip'], ['a4x8', 'A4 · 8 slips']];
const SLIPL = { a5x4: [210, 148, 2, 2], a5x2: [148, 210, 1, 2], a5x1: [210, 148, 1, 1], a4x8: [210, 297, 2, 4] };   // page w, h (mm), cols, rows
const slipFmt = () => { const f = ls.get('am-slipf', 'a5x4'); return SLIPL[f] ? f : 'a5x4'; };
ACT.dslipf = el => { ls.set('am-slipf', el.dataset.k); dspRedraw(); };
function slipCanvasPages(L, fmt) {
  const [wmm, hmm, cols, rows] = SLIPL[fmt || slipFmt()], PX = 1240 / 210, W = Math.round(wmm * PX), H = Math.round(hmm * PX);
  const mx = 30, my = 30, sw = (W - 2 * mx) / cols, sh = (H - 2 * my) / rows, k = Math.min(sw / 590, sh / 418);   // k: size against the A4 slip
  const slips = []; L.forEach(d => { for (let c = 1; c <= d.cases; c++) slips.push([d, c]); });
  const FONT = '"Noto Sans Devanagari","Mangal","Nirmala UI","Kohinoor Devanagari",sans-serif', pages = [];
  for (let pg = 0; pg < slips.length; pg += cols * rows) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.textBaseline = 'top';
    slips.slice(pg, pg + cols * rows).forEach(([d, n], i) => {
      const X = mx + (i % cols) * sw, Y = my + Math.floor(i / cols) * sh, pad = 22 * k, iw = sw - 2 * pad, F = v => Math.round(v * k);
      x.setLineDash([10, 8]); x.strokeStyle = '#999'; x.lineWidth = 2; x.strokeRect(X + 4, Y + 4, sw - 8, sh - 8); x.setLineDash([]);
      const fit = (txt, size, bold, maxW) => { let s_ = size; do { x.font = `${bold ? 'bold ' : ''}${s_}px ${FONT}`; s_ -= 2; } while (x.measureText(txt).width > maxW && s_ > 14); return txt; };
      const line = (txt, size, bold, y, color) => { x.fillStyle = color || '#111'; fit(txt, size, bold, iw); x.fillText(txt, X + pad, y); };
      let y = Y + pad;
      x.fillStyle = '#555'; x.font = `${F(22)}px ${FONT}`; x.fillText('अर्पित मार्केटिंग्स, राजनांदगांव', X + pad, y);
      const dt_ = 'दिनांक ' + d10((d.packed_at && istDay(d.packed_at)) || todayIso());   // the day it was packed x.fillText(dt_, X + sw - pad - x.measureText(dt_).width, y); y += F(38);
      const nm = hiName(d.party_id); x.font = `bold ${F(46)}px ${FONT}`;
      if (x.measureText(nm).width > iw) { const ws = nm.split(' '); let a = '', b = ''; x.font = `bold ${F(40)}px ${FONT}`; ws.forEach(w => { if (!b && x.measureText((a + ' ' + w).trim()).width <= iw) a = (a + ' ' + w).trim(); else b = (b + ' ' + w).trim(); });
        line(a, F(40), true, y); y += F(50); line(b, F(40), true, y); y += F(52); } else { line(nm, F(46), true, y); y += F(60); }
      line(hiTown(d.party_id), F(32), true, y, '#02334A'); y += F(48);
      x.fillStyle = '#111'; x.font = `bold ${F(34)}px ${FONT}`; x.fillText('पेटी', X + pad, y + F(10)); x.font = `bold ${F(60)}px ${FONT}`; x.fillText(String(d.cases), X + pad + F(90), y);   // owner: just the number of cases, not 1/5 2/5 y += F(76);
      line('बिल नं.: ' + (d.bill_nos || ''), F(26), false, y); y += F(38);
      line('साधन: ' + (d.means ? meansHi(d.means) + (d.vehicle ? ' – ' + d.vehicle : '') : '______________________'), F(26), false, y); y += F(38);
      line('भेजने वाले: ' + (d.dispatched_by ? hiConv(d.dispatched_by) : '______________'), F(24), false, y, '#444');
    });
    pages.push(c);
  }
  return { pages, n: slips.length, wmm, hmm };
}
async function printSlips(L) {
  await loadPdfLibs(); await hiLoad().catch(() => {});
  const { pages, n, wmm, hmm } = slipCanvasPages(L);
  const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: [wmm, hmm], orientation: wmm > hmm ? 'landscape' : 'portrait' });
  pages.forEach((c, i) => { if (i) doc.addPage([wmm, hmm], wmm > hmm ? 'landscape' : 'portrait'); doc.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, wmm, hmm); });
  await sharePdf(doc, `Dispatch_Slips_${todayIso()}_${n}.pdf`, t('Dispatch slips'));
  try { await api.dispatchPrinted(L.map(d => d.id)); L.forEach(d => { d.printed = (d.printed || 0) + 1; }); dspRedraw(); } catch (e) {}
}

/* ================= AVERAGE PAYMENT DAYS (owner 23 Dec 2026) =================
   Worked out hourly from FA.WIN (which payment cleared which bill) for credit bills of this year at least 90 days old;
   unpaid money counts its age. Shop: own figure on Dues. Salesman: his parties. Owner: all. Rules: app/build/pay_days.py */
const PD_C = d => d > 90 ? 'var(--red)' : d > 60 ? 'var(--amber)' : 'var(--tealT)';
function payLine(p, snap) {
  const pd = snap && snap.payd; if (!pd) return '';
  const [d, n, early] = pd, cr = +p.credit_days || 90;
  return `<p style="margin:8px 0 0;font-size:13px">⏱ ${t(isShop() ? 'You pay in' : 'Pays in')} <b style="color:${PD_C(d)}">${d} ${t('days')}</b> ${t('on average')}${early ? ' (' + t('early estimate') + ')' : ''}
    <br><small style="color:var(--mut)">${n} ${t(n === 1 ? 'bill' : 'bills')} ${t('of this year')} · ${t('credit period')} ${cr} ${t('days')}</small></p>`;
}
const pdOv = () => OV.find(o => o.pd);
ACT.mpayd = () => { history.back(); setTimeout(() => ACT.paydays(), 80); };
ACT.paydays = () => {
  const ov = pushOv(drawPayd, { pd: true, f: 'all', sm: '', q: '' });
  (isSm() ? Promise.resolve([{ sm_id: S.me.sm_id, data: S.smSnap || {} }]) : api.snapSmAll()).then(rows => {
    const m = new Map(); rows.forEach(r => Object.entries((r.data && r.data.payd) || {}).forEach(([k, v]) => m.set(+k, v)));
    ov.L = S.parties.filter(p => m.has(p.party_id)).map(p => ({ p, d: m.get(p.party_id) }));
  }).catch(e => { ov.err = errMsg(e); }).finally(() => { if (OV.includes(ov)) ov.redraw(); });
};
const PD_F = [['all', 'All'], ['slow', 'Over 90 days'], ['mid', '61–90 days'], ['ok', 'Up to 60 days']];
const pdBand = d => d > 90 ? 'slow' : d > 60 ? 'mid' : 'ok';
function pdList(o) {
  const q = o.q.trim().toUpperCase();
  return o.L.filter(x => (o.f === 'all' || pdBand(x.d) === o.f) && (o.sm === '' || String(x.p.sm_id || 0) === o.sm) && (!q || (x.p.name + ' ' + x.p.town + ' ' + (x.p.track || '')).toUpperCase().includes(q)))
    .sort((a, b) => b.d - a.d || a.p.name.localeCompare(b.p.name));
}
function drawPayd(o) {
  const head = ovHead(t('Payment days'), isSm() ? t('Your parties') : t('All parties'));
  if (!o.L) return head + `<main>${o.err ? `<div class="card empty">${esc(o.err)}</div>` : spinner()}</main>`;
  if (!o.L.length) return head + `<main><div class="card empty">${t('Not worked out yet. It comes with the next data refresh.')}</div></main>`;
  const base = o.L.filter(x => o.sm === '' || String(x.p.sm_id || 0) === o.sm), n = k => base.filter(x => k === 'all' || pdBand(x.d) === k).length;
  const slow = base.filter(x => x.d > 90), due = slow.reduce((a, x) => a + (+x.p.due_total || 0), 0);
  return head + `<main>
    <div class="card"><div class="buckets" style="grid-template-columns:repeat(3,1fr)"><div><small>${t('Parties')}</small><b>${base.length}</b></div>
      <div class="late"><small>${t('Over 90 days')}</small><b>${slow.length}</b></div><div><small>${t('They owe')}</small><b>${num(due)}</b></div></div>
      <p style="margin:8px 0 0;color:var(--mut);font-size:12px">${t('Average days from bill to payment, credit bills of this year at least 90 days old. Unpaid money counts its age today.')}</p></div>
    <div class="chips">${PD_F.map(([k, l]) => `<button class="chip ${o.f === k ? 'on' : ''}" data-act="pdf" data-k="${k}">${t(l)} ${n(k)}</button>`).join('')}</div>
    ${isOwner() ? `<div class="field" style="margin:0 0 10px"><select data-in="pdsm"><option value="">👤 ${t('All salesmen')}</option>${SMN.map((s_, i) => `<option value="${i}" ${o.sm === String(i) ? 'selected' : ''}>${esc(t(s_))}</option>`).join('')}</select></div>` : ''}
    <div class="btns" style="margin-bottom:10px"><button class="btn l" data-act="pdxls">📊 Excel</button></div>
    <div class="search"><input data-in="pdq" placeholder="🔍 ${t('Party, town or track…')}" value="${esc(o.q)}" autocomplete="off"></div>
    <div id="pdl">${pdRows(o)}</div></main>`;
}
function pdRows(o) {
  const L = pdList(o); if (!L.length) return `<div class="card empty">${t('Nothing here.')}</div>`;
  return `<div class="list">${L.slice(0, 400).map(({ p, d }) => `<div class="row tap" data-act="party" data-id="${p.party_id}"><div class="m"><b>${esc(p.name)}</b><small>${esc(p.town || '')}${p.track ? ' · ' + esc(t(p.track)) : ''}${isOwner() ? ' · ' + esc(t(SMN[p.sm_id || 0] || '')) : ''}</small>
    <small>${t('Due')} ${inr(p.due_total)}${+p.due_90p > 0 ? ' · <span class="down">' + t('90+ d') + ' ' + inr(p.due_90p) + '</span>' : ''}</small></div><div class="v"><b style="color:${PD_C(d)};font-size:17px">${d}</b><small>${t('days')}</small></div></div>`).join('')}</div>${L.length > 400 ? `<p class="mut" style="text-align:center;font-size:12px">${t('First 400 – search to find others')}</p>` : ''}`;
}
ACT.pdf = el => { const o = pdOv(); if (!o) return; o.f = el.dataset.k; o.redraw(); };
INP.pdsm = el => { const o = pdOv(); if (!o) return; o.sm = el.value; o.redraw(); };
INP.pdq = el => { const o = pdOv(); if (!o) return; o.q = el.value; const l = $('#pdl'); if (l) l.innerHTML = pdRows(o); };
ACT.pdxls = el => { const o = pdOv(); if (!o || !o.L) return;
  busy(el, () => shareXlsx([['Payment days', [['ARPIT MARKETINGS – average payment days (' + (S.meta.asof_label || '') + ')'], ['Credit bills of this year at least 90 days old; unpaid money counts its age.'], [],
    ['Party', 'Town', 'Track', 'Salesman', 'Avg payment days', 'Due now', 'Due over 90 days'],
    ...pdList(o).map(({ p, d }) => [p.name, p.town || '', p.track || '', SMN[p.sm_id || 0] || '', d, Math.round(+p.due_total || 0), Math.round(+p.due_90p || 0)])], [36, 16, 16, 12, 10, 12, 12]]], `Payment_Days_${todayIso()}.xlsx`, 'Payment days')); };

/* ================= OWNER'S LIST 21 DEC 2026 =================
   1 reason box when cancelling   2 item S.No. + billed qty in an order   3 closing stock value at purchase rate (MR own companies, owner all)
   4 sales by dates – items and companies, no party names (MR own companies, owner all)   5 track filter on orders   6 order billing report */
// ---- 1. cancel: optional reason (quick picks or typed). Resolves the reason text ('' = none) or null = not cancelled.
const CANCEL_R = { order: ['Wrong party', 'Duplicate order', 'Shop cancelled', 'Wrong items / qty', 'No stock', 'Payment pending'],
                   pay: ['Wrong amount', 'Wrong party', 'Entered twice', 'Cheque returned', 'Not received'] };
function askCancel(kind, title, sub) {
  return new Promise(res => {
    let done = false; const fin = v => { if (done) return; done = true; res(v); };
    pushOv(o => `<h3 style="margin-bottom:4px">${esc(title)}</h3>${sub ? `<p class="mut" style="margin:0 0 10px">${esc(sub)}</p>` : ''}
      <small class="mut">${t('Reason (optional)')}</small>
      <div class="chips" style="margin:6px 0 4px">${CANCEL_R[kind].map(r => `<button class="chip ${o.r === r ? 'on' : ''}" data-act="cxr" data-r="${esc(r)}">${t(r)}</button>`).join('')}</div>
      <div class="field" style="margin:4px 0 12px"><input id="cxn" placeholder="${t('Or type the reason…')}" maxlength="180" value="${esc(o.txt || '')}"></div>
      <div class="btns"><button class="btn l" data-act="back">${t('Keep it')}</button><button class="btn r" data-act="cxgo">✕ ${t(kind === 'order' ? 'Cancel order' : 'Cancel payment')}</button></div>`,
      { sheet: true, cx: true, r: '', txt: '', fin, onclose: () => fin(null) });
  });
}
const cxOv = () => OV.find(x => x.cx);
ACT.cxr = el => { const o = cxOv(); if (!o) return; o.txt = ($('#cxn') || {}).value || ''; o.r = o.r === el.dataset.r ? '' : el.dataset.r; o.redraw(); };
ACT.cxgo = () => { const o = cxOv(); if (!o) return; const v = [o.r, (($('#cxn') || {}).value || '').trim()].filter(Boolean).join(' – '); history.back(); setTimeout(() => o.fin(v), 180); };

// ---- 2. billed qty under each item of a billed order (staff see whether FA.WIN had stock)
function blLine(ov, l) {
  const r = ov.bl && ov.bl.get(l.item_id); if (!r) return '';
  const b = +r.billed, q = +r.ordered;
  if (b >= q - 0.001) return `<small style="color:var(--tealT)">✓ ${t('Billed')} ${qn(b)}</small>`;
  const why = isShop() ? '' : r.reason === 'had_stock' ? ' · ' + t('FA.WIN had stock') : r.reason === 'no_stock' ? ' · ' + t('no stock') : '';
  return `<small class="${b > 0 ? '' : 'down'}" style="${b > 0 ? 'color:var(--amber)' : ''}">${b > 0 ? t('Billed') + ' ' + qn(b) + ' ' + t('of') + ' ' + qn(q) : t('Not billed')}${why}</small>`;
}

// ---- 3. closing stock value at purchase rate
const svOv = () => OV.find(o => o.sv);
ACT.sval = () => {
  const ov = pushOv(o => ovHead(t('Closing stock value'), (isMr() ? (S.me.companies || []).join(', ') + ' · ' : '') + t('at purchase rate') + ' · ' + t('As on') + ' ' + (S.meta.asof_label || ''))
    + `<main>${o.L ? svBody(o) : o.err ? `<div class="card empty">${esc(o.err)}</div>` : spinner()}</main>`, { sv: true, q: '', co: '' });
  api.stockValue().then(L => { ov.L = L.map(r => ({ ...r, qty: +r.qty, pur_rate: +r.pur_rate, value: +r.value })).sort((a, b) => b.value - a.value || a.item_name.localeCompare(b.item_name)); })
    .catch(e => { ov.err = /stock_value|does not exist|schema cache/i.test(errMsg(e)) ? t('Not switched on yet. Please tell the office.') : errMsg(e); })
    .finally(() => { if (OV.includes(ov)) ov.redraw(); });
};
ACT.msval = () => { history.back(); setTimeout(() => ACT.sval(), 80); };
const svFilter = o => { const w = o.q.trim().toUpperCase().split(/\s+/).filter(Boolean); return o.L.filter(r => (!o.co || r.company === o.co) && w.every(x => (r.item_name + ' ' + r.company).toUpperCase().includes(x))); };
function svCos(L) { const m = new Map(); L.forEach(r => { const g = m.get(r.company) || { co: r.company, n: 0, value: 0 }; g.n++; g.value += r.value; m.set(r.company, g); }); return [...m.values()].sort((a, b) => b.value - a.value); }
function svBody(o) {
  const L = svFilter(o), cos = svCos(o.L), tot = L.reduce((a, r) => a + r.value, 0), nr = L.filter(r => !r.pur_rate).length;
  return `<div class="card"><div class="phs"><div><small>${t('Items in stock')}</small><b>${num(L.length)}</b></div><div><small>${t('Value')}</small><b>${inr(tot)}</b><small>${t('at purchase rate')}</small></div></div>
      <div class="phl"><span>${t('Last purchase rate, before GST.')}${nr ? ' ' + nr + ' ' + t('items have no purchase rate (value 0).') : ''}</span></div></div>
    <div class="btns" style="margin-bottom:10px"><button class="btn" data-act="svpdf">📄 PDF</button><button class="btn l" data-act="svxls">📊 Excel</button></div>
    ${cos.length > 1 ? `<div class="field" style="margin:0 0 10px"><select data-in="svco"><option value="">${t('All companies')} (${cos.length}) · ${inr(cos.reduce((a, g) => a + g.value, 0))}</option>${cos.map(g => `<option value="${esc(g.co)}" ${o.co === g.co ? 'selected' : ''}>${esc(g.co)} · ${inr(g.value)}</option>`).join('')}</select></div>` : ''}
    <div class="search"><input data-in="svq" placeholder="🔍 ${t('Medicine or company…')}" value="${esc(o.q)}" autocomplete="off"></div>
    <div id="svl">${svRows(L)}</div>`;
}
const svRows = L => L.length ? `<div class="list">${L.slice(0, 400).map(r => `<div class="row"><div class="m"><b>${esc(r.item_name)}</b><small>${esc(r.pack)} · ${esc(r.company)}</small><small>${qn(r.qty)} × ${r.pur_rate ? fix2(r.pur_rate) : '–'}</small></div><div class="v"><b>${inr(r.value)}</b></div></div>`).join('')}${L.length > 400 ? `<p class="mut" style="text-align:center">${L.length - 400} ${t('more – in the PDF / Excel')}</p>` : ''}</div>` : `<div class="card empty">${t('Nothing matches')}</div>`;
INP.svq = el => { const o = svOv(); if (!o) return; o.q = el.value; const l = $('#svl'); if (l) l.innerHTML = svRows(svFilter(o)); };
INP.svco = el => { const o = svOv(); if (!o) return; o.co = el.value; o.redraw(); };
const svTitle = o => 'Closing stock value' + (o.co ? ' – ' + o.co : isMr() ? ' – ' + (S.me.companies || []).join(', ') : '');
ACT.svxls = el => { const o = svOv(); if (!o || !o.L) return; const L = svFilter(o);
  busy(el, () => shareXlsx([['Stock value', [['ARPIT MARKETINGS – ' + svTitle(o) + ' at purchase rate, as on ' + (S.meta.asof_label || '')], [],
    ['Item', 'Pack', 'Company', 'Qty', 'Purchase rate', 'Value'], ...L.map(r => [r.item_name, r.pack, r.company, r.qty, r.pur_rate, Math.round(r.value * 100) / 100]), [],
    ['Total', '', '', L.reduce((a, r) => a + r.qty, 0), '', Math.round(L.reduce((a, r) => a + r.value, 0))]], [34, 10, 26, 9, 12, 12]],
    ['Companies', [['Company', 'Items', 'Value'], ...svCos(L).map(g => [g.co, g.n, Math.round(g.value)])], [30, 8, 14]]], `Stock_Value_${todayIso()}.xlsx`, svTitle(o))); };
ACT.svpdf = el => { const o = svOv(); if (!o || !o.L) return; const L = svFilter(o);
  busy(el, async () => {
    await loadPdfLibs(); const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' }), sub = 'at purchase rate · as on ' + (S.meta.asof_label || '');
    pdfHeader(doc, 'CLOSING STOCK VALUE', sub);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(2, 51, 74); doc.text(`${svTitle(o)}: ${L.length} items · Rs. ${fix2(L.reduce((a, r) => a + r.value, 0))}`, 12, 36);
    window.autoTable(doc, { startY: 40, margin: { top: 33, left: 10, right: 10, bottom: 16 }, head: [['Item', 'Pack', 'Company', 'Qty', 'Rate', 'Value']],
      body: L.map(r => [r.item_name, r.pack, r.company, qn(r.qty), fix2(r.pur_rate), fix2(r.value)]), styles: { fontSize: 7.6, cellPadding: 1.1, lineColor: [220, 225, 232], lineWidth: 0.1 },
      headStyles: { fillColor: [2, 51, 74] }, alternateRowStyles: { fillColor: [243, 248, 249] }, columnStyles: { 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' } }, didDrawPage: () => pdfHeader(doc, 'CLOSING STOCK VALUE', sub) });
    pdfPageNumbers(doc); await sharePdf(doc, `Stock_Value_${todayIso()}.pdf`, svTitle(o));
  }); };

// ---- 4. sales by dates (billed value after discount, before GST; no party names)
const slOv = () => OV.find(o => o.sl);
function slRange(k) {
  const td = istDay(Date.now()), fy = fy0();
  if (k === 'today') return [td, td];
  if (k === 'month') return [td.slice(0, 8) + '01' < fy ? fy : td.slice(0, 8) + '01', td];
  if (k === 'last') { const [y, m] = td.split('-').map(Number), py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1, ym = py + '-' + String(pm).padStart(2, '0');
    const end = ym + '-' + String(new Date(Date.UTC(py, pm, 0)).getUTCDate()).padStart(2, '0'); return [ym + '-01' < fy ? fy : ym + '-01', end < fy ? fy : end]; }
  return [fy, td];
}
ACT.sales = (k, co, from, to) => { k = typeof k === 'string' ? k : 'month'; let [f, t_] = slRange(k === 'custom' ? 'fy' : k); if (from) { f = from; t_ = to; }
  const ov = pushOv(drawSales, { sl: true, k, from: f, to: t_, co: co || '', q: '', by: co ? 'item' : 'co' }); loadSales(ov); };
ACT.cosales = () => ACT.sales('month');
// MR home / owner home: company-wise sales of a period (same dates as the sales screen)
const MRP_SL = { today: 'today', month: 'month', last: 'last', q: 'q', all: 'fy' };
function slRangeK(k) { if (k === 'q') { const td = istDay(Date.now()), [y, m] = td.split('-').map(Number), d = new Date(Date.UTC(y, m - 3, 1)).toISOString().slice(0, 10); return [d < fy0() ? fy0() : d, td]; } return slRange(k); }
const coSalesCache = new Map();
async function coSales(k) {   // [{co, n, qty, value}] for a period key; kept 10 minutes
  const [f, to] = slRangeK(k), key = f + '|' + to, c = coSalesCache.get(key);
  if (c && Date.now() - c.at < 10 * 60e3) return c;
  const L = (await api.salesSummary(f, to, null)).map(r => ({ ...r, qty: +r.qty, free: +r.free, value: +r.value }));
  const r = { at: Date.now(), f, to, G: slCos(L), tot: L.reduce((a, x) => a + x.value, 0) }; coSalesCache.set(key, r); return r;
}
function coSalesCard(R, k, max) {
  const rows = R.G.slice(0, max || 6).map(g => `<div class="row tap" data-act="coslpick" data-co="${esc(g.co)}" data-k="${k}"><div class="m"><b>${esc(g.co || '–')}</b><small>${num(g.n)} ${t(g.n === 1 ? 'item' : 'items')} · ${t('qty')} ${num(g.qty)}</small></div>
    <div class="v"><b>${inr(g.value)}</b><small>${R.tot ? Math.round(g.value * 100 / R.tot) : 0}%</small></div></div>`).join('');
  return `<div class="card" style="padding-bottom:6px"><h3>📈 ${t(isMr() ? 'Sales of my companies' : 'Company-wise sales')}<span class="r">${d10(R.f)} – ${d10(R.to)}</span></h3>
    <div style="font-size:20px;font-weight:800;margin:2px 0 6px">${inr(R.tot)} <small style="font-size:12px;font-weight:500;color:var(--mut)">${t('billed, before GST')}</small></div>
    ${R.G.length ? `<div class="list" style="box-shadow:none;margin:0 -4px">${rows}</div>` : `<p class="mut">${t('No sales in these dates.')}</p>`}
    <button class="btn full l" data-act="coslall" data-k="${k}" style="margin:8px 0 6px">${t('All companies, any dates')} ›</button></div>`;
}
ACT.coslpick = el => { const k = MRP_SL[el.dataset.k] || el.dataset.k || 'month'; const [f, to] = slRangeK(el.dataset.k); ACT.sales(k === 'q' ? 'custom' : k, el.dataset.co, f, to); };
ACT.coslall = el => { const k = MRP_SL[el.dataset.k] || el.dataset.k || 'month'; const [f, to] = slRangeK(el.dataset.k); ACT.sales(k === 'q' ? 'custom' : k, '', f, to); };
ACT.msales = () => { history.back(); setTimeout(() => ACT.sales('month'), 80); };
async function loadSales(o) {
  o.L = null; o.err = ''; if (OV.includes(o)) o.redraw();
  try { const L = await api.salesSummary(o.from, o.to, null); o.L = L.map(r => ({ ...r, qty: +r.qty, free: +r.free, value: +r.value })); }
  catch (e) { o.err = /sales_summary|sales_daily|does not exist|schema cache|Could not find the function/i.test(errMsg(e)) ? t('Not switched on yet. Please tell the office.') : errMsg(e); }
  if (OV.includes(o)) o.redraw();
}
const slFilter = o => { const w = o.q.trim().toUpperCase().split(/\s+/).filter(Boolean); return (o.L || []).filter(r => (!o.co || r.company === o.co) && w.every(x => (r.item_name + ' ' + r.company).toUpperCase().includes(x))); };
function slCos(L) { const m = new Map(); L.forEach(r => { const g = m.get(r.company) || { co: r.company, n: 0, qty: 0, value: 0 }; g.n++; g.qty += r.qty + r.free; g.value += r.value; m.set(r.company, g); }); return [...m.values()].sort((a, b) => b.value - a.value); }
function drawSales(o) {
  const head = ovHead(t('Sales'), (isMr() ? (S.me.companies || []).join(', ') + ' · ' : '') + d10(o.from) + ' – ' + d10(o.to));
  const chips = `<div class="chips">${[['today', t('Today')], ['month', t('This month')], ['last', t('Last month')], ['fy', t('This year')], ['custom', t('Dates…')]].map(([k, l]) => `<button class="chip ${o.k === k ? 'on' : ''}" data-act="slk" data-k="${k}">${l}</button>`).join('')}</div>
    ${o.k === 'custom' ? `<div class="btns" style="margin-bottom:10px"><div class="field" style="margin:0;flex:1"><small>${t('From')}</small><input type="date" data-in="slfrom" value="${o.from}" min="${fy0()}" max="${istDay(Date.now())}"></div><div class="field" style="margin:0;flex:1"><small>${t('To')}</small><input type="date" data-in="slto" value="${o.to}" min="${fy0()}" max="${istDay(Date.now())}"></div></div>` : ''}`;
  if (!o.L) return head + `<main>${chips}${o.err ? `<div class="card empty">${esc(o.err)}</div>` : spinner()}</main>`;
  const L = slFilter(o), cos = slCos(o.L), tot = L.reduce((a, r) => a + r.value, 0);
  return head + `<main>${chips}
    <div class="card"><div class="phs"><div><small>${t('Sales')}</small><b>${inr(tot)}</b><small>${t('billed, before GST')}</small></div><div><small>${t('Items')}</small><b>${num(L.length)}</b></div><div><small>${t('Qty')}</small><b>${num(L.reduce((a, r) => a + r.qty, 0))}</b><small>+${num(L.reduce((a, r) => a + r.free, 0))} ${t('free')}</small></div></div>
      <div class="phl"><span>${t('Item and company totals only – no party names. Sales returns not taken off.')}</span></div></div>
    <div class="btns" style="margin-bottom:10px"><button class="btn" data-act="slpdf">📄 PDF</button><button class="btn l" data-act="slxls">📊 Excel</button></div>
    ${cos.length > 1 ? `<div class="field" style="margin:0 0 10px"><select data-in="slco"><option value="">${t('All companies')} (${cos.length})</option>${cos.map(g => `<option value="${esc(g.co)}" ${o.co === g.co ? 'selected' : ''}>${esc(g.co)} · ${inr(g.value)}</option>`).join('')}</select></div>` : ''}
    <div class="chips">${[['item', t('Item-wise')], ['co', t('Company-wise')]].map(([k, l]) => `<button class="chip ${o.by === k ? 'on' : ''}" data-act="slby" data-k="${k}">${l}</button>`).join('')}</div>
    ${o.by === 'item' ? `<div class="search"><input data-in="slq" placeholder="🔍 ${t('Medicine or company…')}" value="${esc(o.q)}" autocomplete="off"></div>` : ''}
    <div id="sll">${slRows(o)}</div></main>`;
}
function slRows(o) {
  if (o.by === 'co') { const G = slCos(slFilter(o)), T = G.reduce((a, g) => a + g.value, 0); return G.length ? `<div class="list">${G.map((g, i) => `<div class="row tap" data-act="slpick" data-co="${esc(g.co)}"><div class="sno">${i + 1}</div><div class="m"><b>${esc(g.co || '–')}</b><small>${num(g.n)} ${t('items')} · ${t('qty')} ${num(g.qty)}</small></div><div class="v"><b>${inr(g.value)}</b><small>${T ? Math.round(g.value * 100 / T) : 0}%</small></div></div>`).join('')}</div>` : `<div class="card empty">${t('No sales in these dates.')}</div>`; }
  const L = slFilter(o);
  return L.length ? `<div class="list">${L.slice(0, 400).map(r => `<div class="row"><div class="m"><b>${esc(r.item_name)}</b><small>${esc(r.pack)} · ${esc(r.company)}</small></div><div class="v"><b>${inr(r.value)}</b><small>${qn(r.qty)}${r.free ? ' +' + qn(r.free) : ''}</small></div></div>`).join('')}${L.length > 400 ? `<p class="mut" style="text-align:center">${L.length - 400} ${t('more – in the PDF / Excel')}</p>` : ''}</div>` : `<div class="card empty">${t('No sales in these dates.')}</div>`;
}
ACT.slk = el => { const o = slOv(); if (!o) return; o.k = el.dataset.k; if (o.k === 'custom') { o.redraw(); return; } [o.from, o.to] = slRange(o.k); loadSales(o); };
INP.slfrom = el => { const o = slOv(); if (!o || !el.value) return; o.from = el.value < fy0() ? fy0() : el.value; if (o.to < o.from) o.to = o.from; clearTimeout(o.tm); o.tm = setTimeout(() => loadSales(o), 500); };
INP.slto = el => { const o = slOv(); if (!o || !el.value) return; o.to = el.value; if (o.to < o.from) o.from = o.to; clearTimeout(o.tm); o.tm = setTimeout(() => loadSales(o), 500); };
INP.slco = el => { const o = slOv(); if (!o) return; o.co = el.value; o.redraw(); };
INP.slq = el => { const o = slOv(); if (!o) return; o.q = el.value; const l = $('#sll'); if (l) l.innerHTML = slRows(o); };
ACT.slby = el => { const o = slOv(); if (!o) return; o.by = el.dataset.k; o.redraw(); };
ACT.slpick = el => { const o = slOv(); if (!o) return; o.co = el.dataset.co; o.by = 'item'; o.redraw(); };
const slTitle = o => 'Sales ' + d10(o.from) + ' to ' + d10(o.to) + (o.co ? ' – ' + o.co : isMr() ? ' – ' + (S.me.companies || []).join(', ') : '');
ACT.slxls = el => { const o = slOv(); if (!o || !o.L) return; const L = slFilter(o), r2 = n => Math.round(n * 100) / 100;
  busy(el, () => shareXlsx([['Items', [['ARPIT MARKETINGS – ' + slTitle(o) + ' (billed value after discount, before GST)'], [],
    ['Item', 'Pack', 'Company', 'Qty', 'Free', 'Value'], ...L.map(r => [r.item_name, r.pack, r.company, r.qty, r.free, r2(r.value)]), [],
    ['Total', '', '', L.reduce((a, r) => a + r.qty, 0), L.reduce((a, r) => a + r.free, 0), Math.round(L.reduce((a, r) => a + r.value, 0))]], [34, 10, 26, 9, 8, 12]],
    ['Companies', [['Company', 'Items', 'Qty incl. free', 'Value'], ...slCos(L).map(g => [g.co, g.n, g.qty, Math.round(g.value)])], [30, 8, 12, 14]]], `Sales_${o.from}_${o.to}.xlsx`, slTitle(o))); };
ACT.slpdf = el => { const o = slOv(); if (!o || !o.L) return; const L = slFilter(o), G = slCos(L);
  busy(el, async () => {
    await loadPdfLibs(); const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' }), sub = d10(o.from) + ' to ' + d10(o.to) + ' · billed value, before GST';
    pdfHeader(doc, 'SALES', sub);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(2, 51, 74); doc.text(`${slTitle(o)}: Rs. ${fix2(L.reduce((a, r) => a + r.value, 0))} · ${L.length} items`, 12, 36);
    const st = { styles: { fontSize: 7.6, cellPadding: 1.1, lineColor: [220, 225, 232], lineWidth: 0.1 }, headStyles: { fillColor: [2, 51, 74] }, alternateRowStyles: { fillColor: [243, 248, 249] }, margin: { top: 33, left: 10, right: 10, bottom: 16 }, didDrawPage: () => pdfHeader(doc, 'SALES', sub) };
    if (G.length > 1) window.autoTable(doc, { ...st, startY: 40, head: [['Company', 'Items', 'Qty incl. free', 'Value']], body: G.map(g => [g.co, g.n, num(g.qty), fix2(g.value)]), columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } } });
    window.autoTable(doc, { ...st, startY: G.length > 1 ? doc.lastAutoTable.finalY + 8 : 40, head: [['Item', 'Pack', 'Company', 'Qty', 'Free', 'Value']], body: L.map(r => [r.item_name, r.pack, r.company, qn(r.qty), qn(r.free), fix2(r.value)]), columnStyles: { 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' } } });
    pdfPageNumbers(doc); await sharePdf(doc, `Sales_${o.from}_${o.to}.pdf`, slTitle(o));
  }); };

// ---- 6. order billing report (owner, counter): not billed, part billed, billed, cancelled - from anyone
const brOv = () => OV.find(o => o.brep);
const WHO = { salesman: 'Salesman', mr: 'MR', retailer: 'Shop', counter: 'Office', owner: 'Office' };
ACT.billrep = () => { const ov = pushOv(drawBillRep, { brep: true, p: 7, tab: 'not', who: '', trk: '', q: '' }); loadBillRep(ov); };
ACT.mbillrep = () => { history.back(); setTimeout(() => ACT.billrep(), 80); };
async function loadBillRep(o) {
  o.os = null; o.err = ''; if (OV.includes(o)) o.redraw();
  try {
    const since = o.p === 1 ? istDay(Date.now()) + 'T00:00:00+05:30' : new Date(Date.now() - o.p * 864e5).toISOString();
    const os = await api.ordersSince(since), ids = os.map(x => x.id);
    const [bl, vals, lines] = await Promise.all([api.billLines(ids.filter((id, i) => os[i].status === 'billed')).catch(() => []), api.orderValues(ids).catch(() => []), api.orderLinesFor(ids.filter((id, i) => ['new', 'seen', 'pushed'].includes(os[i].status))).catch(() => [])]);
    const B = new Map(), V = new Map(vals.map(v => [v.order_id, v])), Ln = new Map();
    bl.forEach(r => { if (!B.has(r.order_id)) B.set(r.order_id, []); B.get(r.order_id).push(r); });
    lines.forEach(l => { if (!Ln.has(l.order_id)) Ln.set(l.order_id, []); Ln.get(l.order_id).push(l); });
    o.os = os.map(x => {
      const b = B.get(x.id) || [], short = b.filter(r => +r.billed < +r.ordered - 0.001), v = V.get(x.id) || {};
      const cat = x.status === 'cancelled' ? 'cxl' : x.status === 'billed' ? (short.length ? 'part' : 'full') : 'not';
      const open = Ln.get(x.id) || [], inst = open.filter(l => { const s_ = S.stock.get(l.item_id); return s_ && +s_.qty >= +l.qty; }).length;
      return { ...x, cat, bl: b, short, value: +v.value || 0, billed: v.billed == null ? null : +v.billed, nopen: open.length, inst };
    });
  } catch (e) { o.err = errMsg(e); }
  if (OV.includes(o)) o.redraw();
}
const brMatch = (o, x) => { const q = o.q.trim().toUpperCase(); return (!o.who || WHO[x.by_role] === o.who) && (!o.trk || ptrack(x.party_id) === o.trk)
  && (!q || (pname(x.party_id) + ' ' + ptown(x.party_id) + ' ' + x.order_no + ' ' + (x.by_name || '')).toUpperCase().includes(q)); };
function drawBillRep(o) {
  const head = ovHead(t('Order billing report'), t('App orders vs FA.WIN bills'));
  const per = `<div class="chips">${[[1, t('Today')], [7, t('7 days')], [30, t('30 days')]].map(([k, l]) => `<button class="chip ${o.p === k ? 'on' : ''}" data-act="brp" data-k="${k}">${l}</button>`).join('')}</div>`;
  if (!o.os) return head + `<main>${per}${o.err ? `<div class="card empty">${esc(o.err)}</div>` : spinner()}</main>`;
  const A = o.os.filter(x => brMatch(o, x)), n = k => A.filter(x => x.cat === k).length;
  const trks = [...new Set(o.os.map(x => ptrack(x.party_id)))].sort();
  return head + `<main>${per}
    <div class="card"><div class="phs"><div><small>${t('Orders')}</small><b>${A.length}</b></div><div><small>${t('Not billed')}</small><b class="${n('not') ? 'down' : ''}">${n('not')}</b></div><div><small>${t('Part billed')}</small><b>${n('part')}</b></div><div><small>${t('Fully billed')}</small><b>${n('full')}</b></div></div>
      <div class="phl"><span>${t('An order counts as billed when FA.WIN bills of the next days carry its items. Checked every hour.')}</span></div></div>
    <div class="chips">${[['not', t('Not billed')], ['part', t('Part billed')], ['full', t('Fully billed')], ['cxl', t('Cancelled')]].map(([k, l]) => `<button class="chip ${o.tab === k ? 'on' : ''}" data-act="brt" data-k="${k}">${l} ${n(k)}</button>`).join('')}</div>
    <div class="chips">${[['', t('Everyone')], ['Salesman', t('Salesmen')], ['MR', 'MR'], ['Shop', t('Shops')], ['Office', t('Office')]].map(([k, l]) => `<button class="chip ${o.who === k ? 'on' : ''}" data-act="brw" data-k="${k}">${l}</button>`).join('')}</div>
    ${trks.length > 1 ? `<div class="field" style="margin:0 0 10px"><select data-in="brtrk"><option value="">🛣 ${t('All tracks')}</option>${trks.map(k => `<option value="${esc(k)}" ${o.trk === k ? 'selected' : ''}>${esc(t(k))}</option>`).join('')}</select></div>` : ''}
    <div class="btns" style="margin-bottom:10px"><button class="btn l" data-act="brepxls">📊 Excel</button></div>
    <div class="search"><input data-in="brq" placeholder="🔍 ${t('Shop, order no. or who ordered…')}" value="${esc(o.q)}" autocomplete="off"></div>
    <div id="brl">${brRows(o)}</div></main>`;
}
const whyTxt = r => r.reason === 'had_stock' ? t('FA.WIN had stock') : r.reason === 'no_stock' ? t('no stock') : '';
function brRows(o) {
  const L = o.os.filter(x => x.cat === o.tab && brMatch(o, x));
  if (!L.length) return `<div class="card empty">${t('Nothing here.')}</div>`;
  const nm = (x, id) => { const l = (S.cat.get(id) || {}).name; return l || ('#' + id); };
  return `<div class="list">${L.slice(0, 400).map(x => {
    let info = '';
    if (x.cat === 'part') info = `<small style="white-space:normal">${x.short.length} ${t('of')} ${x.bl.length} ${t('items short')}: ${x.short.slice(0, 4).map(r => `${esc(nm(x, r.item_id))} ${qn(r.billed)}/${qn(r.ordered)}${whyTxt(r) ? ' (' + whyTxt(r) + ')' : ''}`).join(' · ')}${x.short.length > 4 ? ' …' : ''}</small>`;
    else if (x.cat === 'not') info = `<small style="white-space:normal"><span class="down">${/^NOT BILLED/.test(x.fawin_ref || '') ? t('Marked not billed – no stock') : t('No bill yet') + ' · ' + ago(x.created_at)}</span>${x.nopen ? ' · ' + t('in stock now') + ': ' + x.inst + ' ' + t('of') + ' ' + x.nopen + ' ' + t('items') : ''}</small>`;
    else if (x.cat === 'cxl') info = `<small style="white-space:normal">${t('Cancelled')}${x.cancelled_by ? ' ' + t('by') + ' ' + esc(x.cancelled_by) : ''}${x.cancel_reason ? ' · ' + t('Reason') + ': ' + esc(x.cancel_reason) : ''}</small>`;
    else if (x.fawin_ref) info = `<small>${esc(x.fawin_ref)}</small>`;
    return `<div class="row tap" data-act="order" data-id="${x.id}"><div class="m"><b>#${x.order_no} · ${esc(pname(x.party_id))}</b><small>${t('by')} ${esc(x.by_name || '')} (${t(WHO[x.by_role] || x.by_role)}) · ${whenShort(x.created_at)} · ${esc(t(ptrack(x.party_id)))}</small>${info}</div>
      <div class="v">${x.value ? `<b>${inr(x.value)}</b>` : ''}${x.billed != null && x.cat !== 'not' ? `<small>${t('billed')} ${inr(x.billed)}</small>` : ''}</div></div>`; }).join('')}${L.length > 400 ? `<p class="mut" style="text-align:center">${L.length - 400} ${t('more – in the Excel')}</p>` : ''}</div>`;
}
ACT.brp = el => { const o = brOv(); if (!o) return; o.p = +el.dataset.k; loadBillRep(o); };
ACT.brt = el => { const o = brOv(); if (!o) return; o.tab = el.dataset.k; o.redraw(); };
ACT.brw = el => { const o = brOv(); if (!o) return; o.who = el.dataset.k; o.redraw(); };
INP.brtrk = el => { const o = brOv(); if (!o) return; o.trk = el.value; o.redraw(); };
INP.brq = el => { const o = brOv(); if (!o) return; o.q = el.value; const l = $('#brl'); if (l) l.innerHTML = brRows(o); };
ACT.brepxls = el => { const o = brOv(); if (!o || !o.os) return;
  const L = o.os.filter(x => brMatch(o, x)), CAT = { not: 'Not billed', part: 'Part billed', full: 'Fully billed', cxl: 'Cancelled' }, nm = id => (S.cat.get(id) || {}).name || ('#' + id);
  const why = r => r.reason === 'had_stock' ? 'FA.WIN had stock' : r.reason === 'no_stock' ? 'no stock' : '';
  busy(el, () => shareXlsx([
    ['Orders', [['ARPIT MARKETINGS – Order billing report (' + ({ 1: 'today', 7: 'last 7 days', 30: 'last 30 days' }[o.p]) + ')'], [],
      ['Order no.', 'Date', 'Party', 'Track', 'By', 'Role', 'Result', 'POB value', 'Billed value', 'Bills / note', 'Cancel reason'],
      ...L.map(x => [x.order_no, whenShort(x.created_at), pname(x.party_id), ptrack(x.party_id), x.by_name || '', WHO[x.by_role] || x.by_role, CAT[x.cat], Math.round(x.value), x.billed == null ? '' : Math.round(x.billed), x.fawin_ref || '', x.cancel_reason || ''])],
      [9, 16, 30, 18, 16, 9, 12, 11, 11, 28, 24]],
    ['Short items', [['Items billed less than ordered'], [], ['Order no.', 'Party', 'Item', 'Ordered', 'Billed', 'Why'],
      ...L.filter(x => x.cat === 'part').flatMap(x => x.short.map(r => [x.order_no, pname(x.party_id), nm(r.item_id), +r.ordered, +r.billed, why(r)]))],
      [9, 30, 32, 9, 9, 18]]], `Order_Billing_${todayIso()}.xlsx`, 'Order billing report')); };

/* ================= STOCK CHECK + WARNINGS (owner, 16 Dec 2026) =================
   Stock checker (godown login), counter and owner count items on the rack WITHOUT seeing FA.WIN's stock.
   The hourly sync compares each count with FA.WIN's stock at the time of the count: ONLY the owner sees the result.
   Warnings (owner only): batches below zero, expired stock still in FA.WIN, bills edited / cancelled / deleted, bill numbers. */
const isGodown = () => S.me && S.me.role === 'godown';
const CNT = { m: 'list', list: null, co: '', coList: null, q: '', mine: null, err: '' };
const timeOnly = ts => new Date(ts).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
const qn = n => (+n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const scOff = e => /count_list|count_company|stock_count|save_count|warn_owner|does not exist|schema cache|Could not find the function/i.test(errMsg(e));
function cntRedraw() { const o = OV.find(x => x.cnt); if (o) o.redraw(); else if (isGodown() && S.tab === 'count') VIEW.count($('#main')); }
async function cntLoad(force) {
  try {
    if (CNT.m === 'list' && (force || !CNT.list)) CNT.list = await api.countList(50);
    if (CNT.m === 'co' && CNT.co && (force || !CNT.coList)) CNT.coList = await api.countCompany(CNT.co);
    if (CNT.m === 'mine' && (force || !CNT.mine)) CNT.mine = await api.myCounts(istDay(Date.now()) + 'T00:00:00+05:30');
    CNT.err = '';
  } catch (e) { CNT.err = scOff(e) ? t('Stock check is not switched on yet. Please tell the office.') : errMsg(e); }
  cntRedraw();
}
const cntFind = id => (CNT.list || []).find(r => r.item_id === id) || (CNT.coList || []).find(r => r.item_id === id);
function cntRows(L) {
  if (!L.length) return `<div class="card empty">${t('Nothing to count here.')}</div>`;
  return `<div class="list">${L.map(r => `<div class="row tap" data-act="cnt" data-id="${r.item_id}"><div class="m"><b>${esc(r.item_name)}</b><small>${esc(r.pack)} · ${esc(r.company)}${r.recount ? ` · <span class="tag a">${t('Count again')}</span>` : ''}</small></div>
    <div class="v">${r.done_qty != null ? `<b style="color:var(--tealT)">✓ ${qn(r.done_qty)}</b><small>${r.done_by && r.done_by !== S.me.name ? esc(r.done_by) : timeOnly(r.done_at)}</small>` : `<span class="tag">${t('Count')}</span>`}</div></div>`).join('')}</div>`;
}
function cntAnyRows() {
  const w = CNT.q.trim().toUpperCase().split(/\s+/).filter(Boolean);
  if (!w.length || CNT.q.trim().length < 2) return `<p class="mut">${t('Type at least 2 letters of the medicine name.')}</p>`;
  const L = S.catList.filter(r => w.every(x => r._s.includes(x))).slice(0, 40);
  return L.length ? `<div class="list">${L.map(r => `<div class="row tap" data-act="cnt" data-id="${r.item_id}"><div class="m"><b>${esc(r.name)}</b><small>${esc(r.pack)} · ${esc(r.company)}</small></div><div class="v"><span class="tag">${t('Count')}</span></div></div>`).join('')}</div>`
    : `<div class="card empty">${t('No item found.')}</div>`;
}
function cntMineRows() {
  if (!CNT.mine.length) return `<div class="card empty">${t('No counts yet today.')}</div>`;
  return `<div class="list">${CNT.mine.map(c => `<div class="row"><div class="m"><b class="${c.void ? 'strike' : ''}">${esc(c.item_name)}</b><small>${esc(c.pack)} · ${esc(c.company)} · ${timeOnly(c.counted_at)}${isOwner() ? ' · ' + esc(c.by_name) : ''}${c.note ? ' · ' + esc(c.note) : ''}</small></div>
    <div class="v"><b class="${c.void ? 'strike' : ''}">${qn(c.qty)}</b>${c.void ? `<small>${t('replaced / cancelled')}</small>` : (c.by_name === S.me.name ? `<button class="btn sm r" data-act="cntvoid" data-id="${c.id}" title="${t('Cancel this count')}">✕</button>` : '')}</div></div>`).join('')}</div>`;
}
function cntBody() {
  const L = CNT.m === 'list' ? CNT.list : CNT.m === 'co' ? CNT.coList : null;
  const tot = (CNT.list || []).length, done = (CNT.list || []).filter(r => r.done_qty != null).length;
  const cos = [...new Set(S.catList.map(r => r.company))].filter(Boolean).sort();
  let rows;
  if (CNT.err) rows = `<div class="card empty">${esc(CNT.err)}</div>`;
  else if (CNT.m === 'any') rows = cntAnyRows();
  else if (CNT.m === 'mine') rows = CNT.mine ? cntMineRows() : spinner();
  else if (CNT.m === 'co' && !CNT.co) rows = `<p class="mut">${t('Pick a company above: every item FA.WIN shows in stock comes in the list.')}</p>`;
  else rows = L ? cntRows(L) : spinner();
  return `<div class="card"><b>📦 ${t('Stock check')} · ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })}</b>
      <p class="mut" style="margin:6px 0 8px;font-size:13px">${t('Count every strip / bottle of the item – rack, boxes and godown, all batches together. Do not look at the computer stock.')}</p>
      ${tot ? `<div class="pbar"><i style="width:${Math.round(done / tot * 100)}%"></i></div><small>${t("Today's list")}: ${done} ${t('of')} ${tot} ${t('done')}</small>` : ''}</div>
    <div class="chips">${[['list', t("Today's list") + (tot ? ` (${tot})` : '')], ['co', t('By company')], ['any', t('Any item')], ['mine', isOwner() ? t('Counts today') : t('My counts')]].map(([k, l]) => `<button class="chip ${CNT.m === k ? 'on' : ''}" data-act="cntm" data-k="${k}">${l}</button>`).join('')}</div>
    ${CNT.m === 'co' ? `<div class="field" style="margin:0 0 10px"><select data-in="cntco"><option value="">${t('Pick a company')}</option>${cos.map(c => `<option ${CNT.co === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>` : ''}
    ${CNT.m === 'any' ? `<div class="search"><input data-in="cntq" placeholder="🔍 ${t('Medicine name…')}" value="${esc(CNT.q)}" autocomplete="off"></div>` : ''}
    <div id="cntl">${rows}</div>`;
}
VIEW.count = m => { m.innerHTML = cntBody(); if (!CNT.err && ((CNT.m === 'list' && !CNT.list) || (CNT.m === 'mine' && !CNT.mine))) cntLoad(); };
ACT.count = () => { pushOv(() => ovHead(t('Stock check – count'), t('Count what is on the rack')) + `<main>${cntBody()}</main>`, { cnt: true }); cntLoad(); };
ACT.mcount = () => { history.back(); setTimeout(() => ACT.count(), 80); };
ACT.cntm = el => { CNT.m = el.dataset.k; cntRedraw(); cntLoad(); };
INP.cntco = el => { CNT.co = el.value; CNT.coList = null; cntRedraw(); if (CNT.co) cntLoad(); };
INP.cntq = el => { CNT.q = el.value; const l = $('#cntl'); if (l) l.innerHTML = cntAnyRows(); };
ACT.cnt = el => {
  const id = +el.dataset.id, c = S.cat.get(id), r = cntFind(id);
  const it = c ? { name: c.name, pack: c.pack, company: c.company } : r ? { name: r.item_name, pack: r.pack, company: r.company } : null; if (!it) return;
  pushOv(() => `<h3 style="margin-bottom:2px">${esc(it.name)}</h3><p class="mut" style="margin:0 0 10px">${esc(it.pack)} · ${esc(it.company)}</p>
    <p style="margin:0 0 10px;font-size:13px">${t('How many are there? Count all batches together: rack + boxes + godown.')}</p>
    <div class="cntin"><button class="btn l" data-act="cntpm" data-d="-1">−</button><input id="cntv" type="number" inputmode="decimal" min="0" step="any" placeholder="0"><button class="btn l" data-act="cntpm" data-d="1">+</button></div>
    <div class="field" style="margin:10px 0"><input id="cntn" placeholder="${t('Note (optional) – e.g. 2 strips damaged')}" maxlength="200"></div>
    ${r && r.done_qty != null && r.done_by === S.me.name ? `<p class="mut" style="font-size:12.5px;margin:0 0 8px">${t('You counted')} ${qn(r.done_qty)} ${t('at')} ${timeOnly(r.done_at)}. ${t('Saving again replaces it.')}</p>` : ''}
    <div class="btns"><button class="btn l" data-act="cntsave" data-id="${id}">✓ ${t('Save')}</button><button class="btn" data-act="cntsave" data-id="${id}" data-next="1">${t('Save & next')} →</button></div>`,
    { sheet: true, after: () => { const i = $('#cntv'); if (i && !i.value) setTimeout(() => i.focus(), 50); } });
};
ACT.cntpm = el => { const i = $('#cntv'); if (i) i.value = Math.max(0, (+i.value || 0) + +el.dataset.d); };
ACT.cntsave = el => {
  const id = +el.dataset.id, v = ($('#cntv') || {}).value, note = (($('#cntn') || {}).value || '').trim();
  if (v === '' || v == null || isNaN(+v) || +v < 0) return toast(t('Type the quantity you counted (0 if there is none).'), 3000);
  busy(el, async () => {
    await api.saveCount(id, +v, note);
    const mark = r => { if (r.item_id === id) { r.done_qty = +v; r.done_by = S.me.name; r.done_at = new Date().toISOString(); } };
    (CNT.list || []).forEach(mark); (CNT.coList || []).forEach(mark); CNT.mine = null;
    toast('✓ ' + t('Saved'), 1500); history.back();
    const L = CNT.m === 'co' ? CNT.coList : CNT.m === 'list' ? CNT.list : null, next = !!el.dataset.next;
    setTimeout(() => {
      cntRedraw();
      if (next && L) { const nx = L.find(r => r.done_qty == null); if (nx) ACT.cnt({ dataset: { id: nx.item_id } }); else toast(t('Every item in this list is counted. Thank you!'), 3500); }
    }, 150);
  });
};
ACT.cntvoid = el => { if (!confirm(t('Cancel this count?'))) return; busy(el, async () => { await api.voidCount(+el.dataset.id); CNT.mine = null; CNT.list = null; CNT.coList = null; await cntLoad(true); toast(t('Cancelled')); }); };

// ---- owner: results of the stock check
const cresOv = () => OV.find(o => o.cres);
ACT.cres = () => {
  const o = pushOv(o => ovHead(t('Stock check – results'), t('Counted on the rack vs FA.WIN at the time of the count')) + `<main>${o.L ? cresBody(o) : o.err ? `<div class="card empty">${esc(o.err)}</div>` : spinner()}</main>`, { f: 'diff', p: 7, q: '', cres: true });
  api.countResults(new Date(Date.now() - 31 * 864e5).toISOString())
    .then(L => { o.L = L.map(r => ({ ...r, res: Array.isArray(r.stock_count_res) ? r.stock_count_res[0] || null : r.stock_count_res || null })); })
    .catch(e => { o.err = scOff(e) ? t('Stock check is not switched on yet.') : errMsg(e); })
    .finally(() => { if (OV.includes(o)) o.redraw(); });
};
ACT.mcres = () => { history.back(); setTimeout(() => ACT.cres(), 80); };
function cresPeriod(o) { const from = o.p === 1 ? istDay(Date.now()) + 'T00:00:00+05:30' : new Date(Date.now() - o.p * 864e5).toISOString(); return o.L.filter(r => new Date(r.counted_at) >= new Date(from)); }
function cresList(o) {
  const q = o.q.trim().toUpperCase();
  const L = cresPeriod(o).filter(r => !q || (r.item_name + ' ' + r.company + ' ' + r.by_name).toUpperCase().includes(q));
  const F = { diff: r => r.res && (r.res.status === 'short' || r.res.status === 'extra') && !r.res.owner_ok, wait: r => !r.res, ok: r => r.res && r.res.owner_ok, all: () => true }[o.f];
  const out = L.filter(F);
  return o.f === 'diff' ? out.sort((a, b) => Math.abs(b.res.diff_value) - Math.abs(a.res.diff_value) || Math.abs(b.res.diff) - Math.abs(a.res.diff)) : out.sort((a, b) => b.counted_at.localeCompare(a.counted_at));
}
const cresExp = r => !r.res ? t('waiting for FA.WIN data') : r.res.status === 'old' ? t('too old to compare') : (+r.res.exp_low === +r.res.exp_high ? qn(r.res.exp_low) : qn(r.res.exp_low) + '–' + qn(r.res.exp_high));
function cresVal(r) {
  if (!r.res) return `<span class="tag x">${t('waiting')}</span>`;
  const s = r.res.status, ok = r.res.owner_ok ? `<br><span class="tag x">${t('looked into')}</span>` : '';
  if (s === 'short') return `<b class="down">${qn(r.res.diff)}</b><small>−${inr(Math.abs(r.res.diff_value))}</small>${ok}`;
  if (s === 'extra') return `<b style="color:var(--tealT)">+${qn(r.res.diff)}</b><small>${inr(r.res.diff_value)}</small>${ok}`;
  if (s === 'match') return `<span class="tag g">✓ ${t('matches')}</span>`;
  return `<span class="tag x">${t('too old')}</span>`;
}
function cresBody(o) {
  const P = cresPeriod(o), R = P.filter(r => r.res), sh = R.filter(r => r.res.status === 'short'), ex = R.filter(r => r.res.status === 'extra');
  const n = k => P.filter({ diff: r => r.res && (r.res.status === 'short' || r.res.status === 'extra') && !r.res.owner_ok, wait: r => !r.res, ok: r => r.res && r.res.owner_ok, all: () => true }[k]).length;
  const L = cresList(o);
  return `<div class="card"><div class="phs"><div><small>${t('Counted')}</small><b>${P.length}</b><small>${R.filter(r => r.res.status === 'match').length} ${t('match')}</small></div>
      <div><small>${t('Short on rack')}</small><b class="down">${inr(-sh.reduce((a, r) => a + (+r.res.diff_value || 0), 0))}</b><small>${sh.length} ${t(sh.length === 1 ? 'item' : 'items')}</small></div>
      <div><small>${t('Extra on rack')}</small><b>${inr(ex.reduce((a, r) => a + (+r.res.diff_value || 0), 0))}</b><small>${ex.length} ${t(ex.length === 1 ? 'item' : 'items')}</small></div></div>
      <div class="phl"><span>${t('At landing cost. A count is compared after the next FA.WIN upload (within about 2 hours).')}</span></div></div>
    <div class="btns" style="margin-bottom:10px"><button class="btn" data-act="count">📦 ${t('Count now')}</button><button class="btn l" data-act="cresxls">📊 Excel</button></div>
    <div class="chips">${[[1, t('Today')], [7, t('7 days')], [30, t('30 days')]].map(([k, l]) => `<button class="chip ${o.p === k ? 'on' : ''}" data-act="cresp" data-k="${k}">${l}</button>`).join('')}</div>
    <div class="chips">${[['diff', t('Differences')], ['wait', t('Waiting')], ['ok', t('Looked into')], ['all', t('All')]].map(([k, l]) => `<button class="chip ${o.f === k ? 'on' : ''}" data-act="cresf" data-k="${k}">${l} ${n(k)}</button>`).join('')}</div>
    <div class="search"><input data-in="cresq" placeholder="🔍 ${t('Medicine, company or who counted…')}" value="${esc(o.q)}" autocomplete="off"></div>
    <div id="cresl">${cresRows(L, o)}</div>`;
}
function cresRows(L, o) {
  if (!L.length) return `<div class="card empty">${o.f === 'diff' ? t('No differences in this period.') : t('Nothing here.')}</div>`;
  return `<div class="list">${L.slice(0, 400).map(r => `<div class="row tap" data-act="cresrow" data-id="${r.id}"><div class="m"><b>${esc(r.item_name)}</b><small>${esc(r.pack)} · ${esc(r.company)}</small>
      <small style="white-space:normal">${t('Counted')} <b style="display:inline;color:var(--ink)">${qn(r.qty)}</b> · FA.WIN ${cresExp(r)} · ${esc(r.by_name)} ${whenShort(r.counted_at)}</small>
      ${r.res && r.res.near_moves && r.res.status !== 'old' ? `<small style="color:var(--amber)">${t('Bill entered near the count time – FA.WIN shown as a range')}</small>` : ''}${r.note ? `<small>📝 ${esc(r.note)}</small>` : ''}</div>
      <div class="v">${cresVal(r)}</div></div>`).join('')}</div>`;
}
ACT.cresp = el => { const o = cresOv(); if (o) { o.p = +el.dataset.k; o.redraw(); } };
ACT.cresf = el => { const o = cresOv(); if (o) { o.f = el.dataset.k; o.redraw(); } };
INP.cresq = el => { const o = cresOv(); if (!o) return; o.q = el.value; const l = $('#cresl'); if (l) l.innerHTML = cresRows(cresList(o), o); };
ACT.cresrow = el => {
  const o = cresOv(), r = o && o.L.find(x => x.id === +el.dataset.id); if (!r) return;
  const R = r.res;
  pushOv(() => `<h3 style="margin-bottom:2px">${esc(r.item_name)}</h3><p class="mut" style="margin:0 0 10px">${esc(r.pack)} · ${esc(r.company)}</p>
    <div class="list wrap">
      <div class="row"><div class="m"><b>${t('Counted on the rack')}</b><small>${esc(r.by_name)} · ${whenShort(r.counted_at)}${r.note ? ' · ' + esc(r.note) : ''}</small></div><div class="v"><b>${qn(r.qty)}</b></div></div>
      <div class="row"><div class="m"><b>${t('FA.WIN at that time')}</b><small>${R && R.near_moves ? t('A bill was entered near the count time, so FA.WIN is a range') : t('Stock after every bill and purchase entered before the count')}</small></div><div class="v"><b>${cresExp(r)}</b></div></div>
      ${R && R.status !== 'old' ? `<div class="row"><div class="m"><b>${t('Difference')}</b><small>${R.status === 'short' ? t('Less on the rack than in FA.WIN') : R.status === 'extra' ? t('More on the rack than in FA.WIN') : t('Rack and FA.WIN agree')}</small></div><div class="v">${cresVal(r)}</div></div>` : ''}
    </div>
    ${R ? `<div class="field" style="margin:10px 0"><input id="resnote" placeholder="${t('What you found (optional)')}" value="${esc(R.owner_note || '')}" maxlength="300"></div>` : ''}
    <div class="btns"><button class="btn l" data-act="recount" data-id="${r.item_id}">🔁 ${t('Count again')}</button>${R ? `<button class="btn" data-act="resok" data-id="${r.id}">✓ ${t(R.owner_ok ? 'Save note' : 'Looked into')}</button>` : ''}</div>`, { sheet: true });
};
ACT.recount = el => busy(el, async () => { await api.askRecount(+el.dataset.id, ($('#resnote') || {}).value || ''); toast(t('It will be first in the next stock-check list.'), 3000); history.back(); });
ACT.resok = el => busy(el, async () => {
  const id = +el.dataset.id, note = (($('#resnote') || {}).value || '').trim(); await api.resOk(id, true, note);
  const o = cresOv(), r = o && o.L.find(x => x.id === id); if (r && r.res) { r.res.owner_ok = true; r.res.owner_note = note; }
  history.back(); setTimeout(() => { if (o && OV.includes(o)) o.redraw(); }, 120);
});
ACT.cresxls = el => {
  const o = cresOv(); if (!o || !o.L) return; const L = cresList(o), r2 = n => n == null ? '' : Math.round(+n * 100) / 100;
  busy(el, () => shareXlsx([['Stock check', [['ARPIT MARKETINGS – Stock check (' + ({ 1: 'today', 7: 'last 7 days', 30: 'last 30 days' }[o.p]) + ')'], [],
    ['Counted at', 'Item', 'Pack', 'Company', 'Counted', 'FA.WIN (low)', 'FA.WIN (high)', 'Difference', 'Value (landing cost)', 'Status', 'Counted by', 'Note', 'Owner note'],
    ...L.map(r => [whenShort(r.counted_at), r.item_name, r.pack, r.company, r2(r.qty), r.res ? r2(r.res.exp_low) : '', r.res ? r2(r.res.exp_high) : '', r.res ? r2(r.res.diff) : '', r.res ? r2(r.res.diff_value) : '',
      r.res ? r.res.status + (r.res.owner_ok ? ' (looked into)' : '') + (r.res.near_moves ? ' – bill near count time' : '') : 'waiting', r.by_name, r.note || '', r.res ? r.res.owner_note || '' : ''])],
    [16, 32, 10, 24, 9, 11, 11, 10, 12, 22, 14, 24, 24]]], `Stock_Check_${todayIso()}.xlsx`, 'Stock check'));
};

// ---- owner: warnings
const warnOv = () => OV.find(o => o.warn);
ACT.warn = () => {
  const o = pushOv(o => ovHead(t('Warnings'), t('From FA.WIN data') + ' · ' + (S.meta.asof_label || '')) + `<main>${o.W ? warnBody(o) : o.err ? `<div class="card empty">${esc(o.err)}</div>` : spinner()}</main>`, { s: 'neg', q: '', sd: false, warn: true });
  api.warnOwner().then(W => { o.W = W; if (!W) o.err = t('No warnings yet – they come with the next hourly update.'); })
    .catch(e => { o.err = scOff(e) ? t('Warnings are not switched on yet.') : errMsg(e); }).finally(() => { if (OV.includes(o)) o.redraw(); });
};
ACT.mwarn = () => { history.back(); setTimeout(() => ACT.warn(), 80); };
const wMatch = (o, s) => { const q = o.q.trim().toUpperCase(); return !q || s.toUpperCase().includes(q); };
// same-day changes are hidden unless asked - except cancellations, deletions and big cuts (half the bill or Rs. 5,000+)
const bigCut = r => r.kind !== 'edited' || (r.before - r.after) >= Math.max(5000, 0.5 * r.before);
const wChanges = o => (o.W.changes || []).filter(r => o.sd || !r.same_day || bigCut(r));
const BKIND = { edited: ['Edited', 'a'], cancelled: ['Cancelled', 'r'], deleted: ['Deleted', 'r'] };
const billNo = (b, n) => (b === 1 ? '' : t('series') + ' ' + b + ' · ') + t('No.') + ' ' + n;
function warnBody(o) {
  const W = o.W, ch = wChanges(o);
  const tabs = [['neg', t('Below zero'), W.neg_items.length + W.neg_batches.length], ['exp', t('Expired'), W.expired.length], ['bill', t('Bills changed'), ch.length], ['no', t('Bill numbers'), W.gaps.length + W.dups.length]];
  return `<div class="chips">${tabs.map(([k, l, c]) => `<button class="chip ${o.s === k ? 'on' : ''}" data-act="wsec" data-k="${k}">${l} ${c}</button>`).join('')}</div>
    <div class="btns" style="margin-bottom:10px"><button class="btn" data-act="wpdf">📄 PDF</button><button class="btn l" data-act="wxls">📊 Excel (${t('all')})</button></div>
    ${o.s === 'neg' || o.s === 'exp' ? `<div class="search"><input data-in="wq" placeholder="🔍 ${t('Medicine or company…')}" value="${esc(o.q)}" autocomplete="off"></div>` : ''}
    <div id="wl">${warnRows(o)}</div>`;
}
function warnRows(o) {
  const W = o.W, cap = (L, n = 300) => L.slice(0, n), more = (L, n = 300) => L.length > n ? `<p class="mut" style="text-align:center">${L.length - n} ${t('more – in the Excel')}</p>` : '';
  if (o.s === 'neg') {
    const A = W.neg_items.filter(r => wMatch(o, r.name + ' ' + r.company)), B = W.neg_batches.filter(r => wMatch(o, r.name + ' ' + r.company));
    return `<div class="sec">🔻 ${t('Items below zero')} · ${A.length} · ${inr(A.reduce((a, r) => a + r.value, 0))}</div>
      <p class="mut" style="font-size:12.5px;margin:0 0 8px">${t('More billed than FA.WIN ever received: a purchase not entered yet, or goods billed that never came. Check these first.')}</p>
      ${A.length ? `<div class="list">${cap(A).map(r => `<div class="row"><div class="m"><b>${esc(r.name)}</b><small>${esc(r.pack)} · ${esc(r.company)}</small><small>${r.batches.map(([b, q]) => esc(b) + ' ' + qn(q)).join(' · ')}</small></div><div class="v"><b class="down">${qn(r.total)}</b><small>${inr(r.value)}</small></div></div>`).join('')}</div>${more(A)}` : `<div class="card empty">${t('None')}</div>`}
      <div class="sec">↔️ ${t('Batch below zero, stock in another batch')} · ${B.length}</div>
      <p class="mut" style="font-size:12.5px;margin:0 0 8px">${t('Total stock is fine but the wrong batch was picked while billing. Correct the batch in FA.WIN so expiry and stock stay right.')}</p>
      ${B.length ? `<div class="list">${cap(B).map(r => `<div class="row"><div class="m"><b>${esc(r.name)}</b><small>${esc(r.pack)} · ${esc(r.company)}</small><small><span class="down">${r.batches.map(([b, q]) => esc(b) + ' ' + qn(q)).join(' · ')}</span>${r.others.length ? ' · ' + t('in stock') + ': ' + r.others.map(([b, q]) => esc(b) + ' ' + qn(q)).join(' · ') : ''}</small></div><div class="v"><b>${qn(r.total)}</b><small>${t('total')}</small></div></div>`).join('')}</div>${more(B)}` : `<div class="card empty">${t('None')}</div>`}`;
  }
  if (o.s === 'exp') {
    const L = W.expired.filter(r => wMatch(o, r.name + ' ' + r.company + ' ' + r.batch));
    return `<div class="sec">⌛ ${t('Expired stock still in FA.WIN')} · ${L.length} ${t('batches')} · ${inr(L.reduce((a, r) => a + r.value, 0))}</div>
      <p class="mut" style="font-size:12.5px;margin:0 0 8px">${t('FA.WIN still counts these as stock. If they are already thrown away or sent back, make the entry in FA.WIN so the stock is right. Gift items are left out.')}</p>
      ${L.length ? `<div class="list">${cap(L).map(r => `<div class="row"><div class="m"><b>${esc(r.name)}</b><small>${esc(r.pack)} · ${esc(r.company)}</small><small>Batch <b style="display:inline;color:var(--ink)">${esc(r.batch)}</b> · Exp ${expMY(r.expiry)}</small></div><div class="v"><b>${qn(r.qty)}</b><small>${inr(r.value)}</small></div></div>`).join('')}</div>${more(L)}` : `<div class="card empty">${t('None')}</div>`}`;
  }
  if (o.s === 'bill') {
    const L = wChanges(o), nsd = (W.changes || []).filter(r => r.same_day && !bigCut(r)).length;
    return `<p class="mut" style="font-size:12.5px;margin:0 0 8px">${t('Every bill is compared with the previous hourly data. A bill changed, cancelled or deleted after it was made shows here.')}${W.first_change ? '' : ' ' + t('Checking has just started – changes made before today cannot be seen (missing bill numbers show old deletions).')}</p>
      <div class="chips"><button class="chip ${o.sd ? '' : 'on'}" data-act="wsd" data-k="0">${t('After the bill day')}</button><button class="chip ${o.sd ? 'on' : ''}" data-act="wsd" data-k="1">${t('Also small same-day changes')} (${nsd})</button></div>
      ${L.length ? `<div class="list">${L.slice(0, 300).map(r => `<div class="row"><div class="m"><b>${billNo(r.book, r.no)} · ${d10(r.date)}</b><small>${esc(r.party)}</small>
        <small>${inr(r.before)} → ${r.kind === 'deleted' ? t('bill deleted') : inr(r.after)} · ${t('noticed')} ${whenShort(r.seen)}</small>
        ${r.items.length ? `<small style="white-space:normal">${r.items.map(([n, a, b]) => esc(n) + ' ' + qn(a) + ' → ' + qn(b)).join(' · ')}${r.more ? ` · +${r.more} ${t('more')}` : ''}</small>` : ''}</div>
        <div class="v"><span class="tag ${BKIND[r.kind][1]}">${t(BKIND[r.kind][0])}</span></div></div>`).join('')}</div>` : `<div class="card empty">${t('No bill was changed or deleted.')}</div>`}`;
  }
  return `<div class="sec">🔢 ${t('Missing bill numbers')} · ${W.gaps.length}</div>
    <p class="mut" style="font-size:12.5px;margin:0 0 8px">${t('A number that is missing this year usually means the bill was deleted. Ask who deleted it and why.')}</p>
    ${W.gaps.length ? `<div class="list">${W.gaps.map(g => `<div class="row"><div class="m"><b>${billNo(g.book, g.no)}</b><small>${g.after ? t('after') + ' ' + g.after[0] + ' (' + d10(g.after[1]) + ')' : ''}${g.after && g.before ? ' · ' : ''}${g.before ? t('before') + ' ' + g.before[0] + ' (' + d10(g.before[1]) + ')' : ''}</small></div><div class="v"><span class="tag r">${t('missing')}</span></div></div>`).join('')}</div>` : `<div class="card empty">${t('No number is missing.')}</div>`}
    <div class="sec">🔁 ${t('Bill numbers used twice')} · ${W.dups.length}</div>
    ${W.dups.length ? `<div class="list">${W.dups.map(g => `<div class="row"><div class="m"><b>${billNo(g.book, g.no)} · ${g.bills.length} ${t('bills')}</b>${g.bills.map(([d, p, a]) => `<small>${d10(d)} · ${esc(p)} · ${inr(a)}</small>`).join('')}</div></div>`).join('')}</div>` : `<div class="card empty">${t('None')}</div>`}`;
}
ACT.wsec = el => { const o = warnOv(); if (o) { o.s = el.dataset.k; o.redraw(); } };
ACT.wsd = el => { const o = warnOv(); if (o) { o.sd = el.dataset.k === '1'; o.redraw(); } };
INP.wq = el => { const o = warnOv(); if (!o) return; o.q = el.value; const l = $('#wl'); if (l) l.innerHTML = warnRows(o); };
function warnSheets(W) {
  const bt = L => L.map(([b, q]) => b + ' ' + q).join(', ');
  return [
    ['Below zero', [['Items below zero (more billed than received)'], [], ['Item', 'Pack', 'Company', 'Total stock', 'Value (landing cost)', 'Batches below zero'], ...W.neg_items.map(r => [r.name, r.pack, r.company, r.total, r.value, bt(r.batches)])], [34, 10, 26, 11, 12, 40]],
    ['Wrong batch', [['Batch below zero while another batch has stock (wrong batch billed)'], [], ['Item', 'Pack', 'Company', 'Total stock', 'Batches below zero', 'Batches in stock'], ...W.neg_batches.map(r => [r.name, r.pack, r.company, r.total, bt(r.batches), bt(r.others)])], [34, 10, 26, 11, 30, 30]],
    ['Expired', [['Expired stock still in FA.WIN (gift items left out)'], [], ['Item', 'Pack', 'Company', 'Batch', 'Expiry', 'Qty', 'Value (landing cost)'], ...W.expired.map(r => [r.name, r.pack, r.company, r.batch, expMY(r.expiry), r.qty, r.value])], [34, 10, 26, 14, 8, 9, 12]],
    ['Bills changed', [['Bills edited, cancelled or deleted after they were made'], [], ['Noticed', 'Bill no.', 'Series', 'Bill date', 'Party', 'Change', 'Same day', 'Amount before', 'Amount after', 'Items changed (before -> after)'],
      ...(W.changes || []).map(r => [whenShort(r.seen), r.no, r.book, d10(r.date), r.party, r.kind, r.same_day ? 'yes' : '', r.before, r.kind === 'deleted' ? '' : r.after, r.items.map(([n, a, b]) => `${n} ${a} -> ${b}`).join('; ')])], [16, 9, 7, 11, 30, 10, 8, 12, 12, 60]],
    ['Missing numbers', [['Missing bill numbers this year (usually a deleted bill)'], [], ['Series', 'Missing no.', 'After', 'Before'], ...W.gaps.map(g => [g.book, g.no, g.after ? g.after[0] + ' (' + d10(g.after[1]) + ')' : '', g.before ? g.before[0] + ' (' + d10(g.before[1]) + ')' : ''])], [8, 12, 22, 22]],
    ['Used twice', [['Bill numbers used twice'], [], ['Series', 'No.', 'Date', 'Party', 'Amount'], ...W.dups.flatMap(g => g.bills.map(([d, p, a]) => [g.book, g.no, d10(d), p, a]))], [8, 8, 12, 34, 12]]
  ];
}
ACT.wxls = el => { const o = warnOv(); if (!o || !o.W) return; busy(el, () => shareXlsx(warnSheets(o.W), `Warnings_${todayIso()}.xlsx`, 'Warnings')); };
ACT.wpdf = el => {
  const o = warnOv(); if (!o || !o.W) return;
  const sh = warnSheets(o.W), pick = { neg: [0, 1], exp: [2], bill: [3], no: [4, 5] }[o.s];
  busy(el, async () => {
    await loadPdfLibs(); const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: o.s === 'bill' ? 'landscape' : 'portrait' });
    const sub = 'FA.WIN data ' + (S.meta.asof_label || ''); let y = 36, first = true;
    pdfHeader(doc, 'WARNINGS', sub);
    for (const i of pick) {
      const [name, rows] = sh[i], hi = rows.findIndex((r, k) => k > 0 && r.length > 2);
      if (!first) { y = (doc.lastAutoTable ? doc.lastAutoTable.finalY : y) + 10; if (y > 250) { doc.addPage(); y = 36; } }
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(2, 51, 74); doc.text(rows[0][0], 12, y);
      const head = rows[hi], body = rows.slice(hi + 1).filter(r => r.length === head.length);
      window.autoTable(doc, { startY: y + 3, margin: { top: 33, left: 10, right: 10, bottom: 16 }, head: [head], body: body.map(r => r.map(v => v == null ? '' : String(v))),
        styles: { fontSize: 7.2, cellPadding: 1, lineColor: [220, 225, 232], lineWidth: 0.1 }, headStyles: { fillColor: [2, 51, 74] }, alternateRowStyles: { fillColor: [243, 248, 249] },
        didDrawPage: () => pdfHeader(doc, 'WARNINGS', sub) });
      first = false;
    }
    pdfPageNumbers(doc); await sharePdf(doc, `Warnings_${o.s}_${todayIso()}.pdf`, 'Warnings');
  });
};

/* ================= OWNER: stop / allow logins ================= */
const ROLEN = { retailer: 'Shop', salesman: 'Salesman', mr: 'MR', counter: 'Counter', godown: 'Stock checker', owner: 'Owner' };
ACT.logins = () => { history.back(); setTimeout(async () => {
  const o = pushOv(o => ovHead(t('Logins'), t('Stop or allow any login')) + `<main>${o.rows ? loginsBody(o) : spinner()}</main>`, { f: 'all', q: '' });
  try { o.rows = (await api.appUsers()).filter(u => u.role !== 'owner'); } catch (e) { o.rows = []; toast(errMsg(e), 4000); }
  if (OV.includes(o)) o.redraw();
}, 60); };
function loginsBody(o) {
  const n = k => o.rows.filter(u => k === 'stopped' ? !u.active : u.role === k).length;
  const chips = [['all', 'All', o.rows.length], ['retailer', 'Shops', n('retailer')], ['salesman', 'Salesmen', n('salesman')], ['mr', 'MRs', n('mr')], ['counter', 'Counter', n('counter')], ['godown', 'Stock checkers', n('godown')], ['stopped', 'Stopped', n('stopped')]];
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
  const B = { party: partyId, snap, q: '', cart: ls.get('am-cart-' + partyId, {}), free: ls.get('am-free-' + partyId, {}), sug: {}, low: !!ls.get('am-low', 0) };
  (snap && snap.usual || []).forEach(u => { B.sug[u[0]] = u[1]; });
  return B;
}
function saveCart(B) {
  if (B.editOf) return;   // editing a placed order: nothing is kept on the phone
  const k = 'am-cart-' + B.party; if (Object.keys(B.cart).length) ls.set(k, B.cart); else ls.del(k);
  const f = {}; Object.keys(B.free || {}).forEach(id => { if (B.cart[id] && B.free[id] > 0) f[id] = B.free[id]; });
  if (Object.keys(f).length) ls.set('am-free-' + B.party, f); else ls.del('am-free-' + B.party);
}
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
// owner 28 Dec 2026: free goods typed right under the quantity while placing the order (before Review)
const freeBox = (B, id, q) => q && B ? `<label class="fq">+ ${t('Free')}<input type="number" inputmode="numeric" min="0" data-in="free" data-id="${id}" value="${(B.free && B.free[id]) || ''}" placeholder="0"></label>` : '';
const sxHtml = (B, id, q) => stepper(id, q) + freeBox(B, id, q);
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
    <small>${esc(c.pack)}${c.company ? ' · ' + esc(c.company) : ''}${c.mrp ? ' · MRP ' + c.mrp : ''}${info}</small>${B.q && c.salt ? `<small class="salt">${esc(c.salt)}</small>` : ''} ${availTag(id)}${B.rkTag ? lowTag(B.rkTag.get(id)) : ''}${isOwner() ? `<div class="own" data-own="${id}">${ownerInfo(B, id)}</div>` : ''}${!isShop() ? `<div data-prev="${id}">${prevNote(B, id)}</div>` : ''}${qp}${subH}</div>
    <div class="sx">${sxHtml(B, id, q)}</div></div>`;
}
// staff: open (not yet billed) orders of this party by anyone - so two people do not order the same item twice
const byShort = o => o.by_role === 'retailer' ? t('shop') : (o.by_name || '') + (o.by_role === 'mr' ? ' (MR)' : o.by_role === 'counter' ? ' (counter)' : '');
/* owner 28 Dec 2026: while placing a new order, the items this shop did not get in the last 15 days (with the order and the
   date it was not supplied) - one tap puts them back into the order; placing the order marks them "ordered again". */
async function loadBuilderBounces(B) {
  if (!S.v6 || B.editOf || !B.party) return;
  try {
    const since = new Date(Date.now() - 15 * 864e5).toISOString();
    const bs = (await api.bounces({ party: B.party, since, status: ['open', 'available'] })).filter(b => S.cat.has(b.item_id) && shortOf(b) > 0);
    if (!bs.length) return;
    const om = new Map((await api.ordersByIds([...new Set(bs.map(b => b.order_id))]).catch(() => [])).map(o => [o.id, o]));
    B.bnc = bs.map(b => ({ ...b, o: om.get(b.order_id) || null }));
    if (S.builder === B) { const el = $('#bbounce'); if (el) el.innerHTML = bncHtml(B); }
  } catch (e) { /* not shown */ }
}
function bncHtml(B) {
  const L = B.bnc || []; if (!L.length) return '';
  const inc = L.filter(b => !B.cart[b.item_id]), av = inc.filter(b => b.status === 'available' || ((S.stock.get(b.item_id) || {}).qty > 0));
  return `<div class="card" style="border-left:4px solid var(--amber);padding-bottom:6px"><h3 style="margin-bottom:4px">📦 ${t('Not supplied in the last 15 days')} (${L.length})</h3>
    <div class="list" style="box-shadow:none;margin:0 -4px">${L.map(b => { const o = b.o, inC = !!B.cart[b.item_id], st = S.stock.get(b.item_id);
      return `<div class="row"><div class="m"><b>${esc(b.item_name)}</b><small>${esc(b.pack)} · ${t('ordered')} ${num(b.ordered_qty)}${b.billed_qty ? ' · ' + t('got') + ' ' + num(b.billed_qty) : ' · ' + t('got none')}</small>
        <small>${o ? t('Order') + ' #' + o.order_no + ' (' + dmy(istDay(o.created_at)) + ') · ' : ''}<b style="color:var(--red)">${t('not supplied on')} ${dmy(istDay(b.created_at))}</b>${b.bill_ref ? ' · ' + esc(b.bill_ref) : ''}</small></div>
        <div class="v">${!isShop() && st ? `<small>${t('stock')} ${num(st.qty)}</small><br>` : ''}${inC ? `<span class="tag g">✓ ${t('In this order')}</span>` : `<button class="chip" data-act="bncadd" data-id="${b.id}" style="padding:4px 10px">＋ ${num(shortOf(b))}</button>`}</div></div>`; }).join('')}</div>
    ${av.length > 1 ? `<button class="btn full l" style="margin:8px 0 4px" data-act="bncall">＋ ${t('Add all in stock')} (${av.length})</button>` : ''}</div>`;
}
function bncAdd(B, b) {
  setQty(B, b.item_id, Math.max(B.cart[b.item_id] || 0, shortOf(b)));
  const k = 'am-rebounce-' + B.party, ids = ls.get(k, []); if (!ids.includes(b.id)) ls.set(k, [...ids, b.id]);   // marked "ordered again" when this order is placed
}
ACT.bncadd = el => { const B = S.builder; if (!B || !B.bnc) return; const b = B.bnc.find(x => x.id === +el.dataset.id); if (!b) return; bncAdd(B, b);
  const w = $('#bbounce'); if (w) w.innerHTML = bncHtml(B); refreshBuilderView(B); toast(t('Added') + ': ' + b.item_name); };
ACT.bncall = () => { const B = S.builder; if (!B || !B.bnc) return; let n = 0;
  B.bnc.forEach(b => { if (!B.cart[b.item_id] && (b.status === 'available' || (S.stock.get(b.item_id) || {}).qty > 0)) { bncAdd(B, b); n++; } });
  const w = $('#bbounce'); if (w) w.innerHTML = bncHtml(B); refreshBuilderView(B); toast('✓ ' + n + ' ' + t('items added to the order'), 2500); };
async function loadOpenOrders(B) {
  try {
    const os = (await api.orders({ party: B.party, status: ['new', 'seen', 'pushed'], limit: 20 })).filter(o => !B.editOf || o.id !== B.editOf.id); if (!os.length) return;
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
  const fr = ids.reduce((a, k) => a + ((B.free && B.free[k]) || 0), 0);
  return `<button class="cartbar" data-act="review"><span>🛒 ${ids.length} ${t(ids.length > 1 ? 'items' : 'item')} · ${num(qty)} ${t('pcs')}${fr ? ' + ' + num(fr) + ' ' + t('free') : ''}</span>${t('Review ›')}</button>`;
}
function builderBody(B) {
  const us = (B.snap && B.snap.usual || []).filter(u => S.cat.has(u[0]));
  const dueN = us.filter(u => u[3] === 1).length;
  return `<div id="bopen">${openOrdersNote(B)}</div><div id="bbounce">${bncHtml(B)}</div><div class="search${vAvail() ? ' withmic' : ''}"><input data-in="bsearch" placeholder="🔍 ${t('Search any medicine to add…')}" value="${esc(B.q)}" autocomplete="off" enterkeyhint="done">${vAvail() ? `<button class="mic" data-act="bvoice" title="${t('Order by voice')}">🎤</button>` : ''}</div>
    <div class="chips" style="margin:-4px 0 10px"><button class="chip" data-act="bpaste">📋 ${t('Paste WhatsApp order')}</button></div>
    <div id="bres">${searchResults(B)}</div>
    ${B.editOf ? `<div class="sec">${t('In this order')} (${Object.keys(B.cart).length})</div><div class="list num">${Object.keys(B.cart).map(id => itemRow(B, +id, null)).join('')}</div>` : ''}
    <div id="busual" class="${B.q ? 'hide' : ''}">
      <div class="sec">${t('Usual items')} (${us.length})${dueN ? ` · <span style="color:var(--amber)">${dueN} ${t('due now')}</span>` : ''}</div>
      ${dueN ? `<button class="btn full l" style="margin:0 0 8px" data-act="badddue">＋ ${t('Add all due items')} (${dueN}) – ${t('usual quantity')}</button>` : ''}
      ${us.length ? `<div class="list">${us.map(u => itemRow(B, u[0], u)).join('')}</div>` : `<div class="card empty">${t('No usual items yet. Search above to add medicines.')}</div>`}
    </div><div id="bcart">${cartBar(B)}</div>`;
}
function searchHits(text) {
  const words = text.trim().toUpperCase().split(/\s+/).filter(Boolean); if (!words.length) return [];
  const hits = [];
  for (const r of S.catList) {
    if (words.every(w => r._s.includes(w))) { hits.push(r); }
  }
  hits.sort((a, b) => (b.name.toUpperCase().startsWith(words[0]) - a.name.toUpperCase().startsWith(words[0])) || ((a.avail === 'out') - (b.avail === 'out')) || a.name.localeCompare(b.name));
  return hits;
}
/* 23 Dec 2026 (Chuman: 40-50 item orders are slow): type "dolo 650 10" + Enter -> DOLO 650 x 10 goes into the order and the
   box clears for the next item, keyboard stays open. The last number is the quantity unless it is part of a matching
   medicine's name (then the usual / suggested quantity is used). */
function quickPick(B, text) {
  const toks = text.trim().split(/\s+/).filter(Boolean); if (!toks.length || text.trim().length < 2) return null;
  const last = toks[toks.length - 1];
  if (/^\d+$/.test(last) && toks.length > 1) {
    const hits = searchHits(toks.slice(0, -1).join(' '));
    const inName = hits.slice(0, 5).some(r => new RegExp('(^|[^0-9])' + last + '([^0-9]|$)').test(r.name));
    if (hits.length && !inName) return { item: hits[0], qty: Math.min(+last, 100000), typed: true };
  }
  const hits = searchHits(text); if (!hits.length) return null;
  const u = (B.snap && B.snap.usual || []).find(x => x[0] === hits[0].item_id);
  return { item: hits[0], qty: (u && u[1]) || B.sug[hits[0].item_id] || 1, typed: false };
}
function quickHint(B) {
  const qp = quickPick(B, B.q); if (!qp) return '';
  return `<div class="qhint">↵ ${t('Enter adds')}: <b>${esc(qp.item.name)}</b> × <b>${qp.qty}</b>${qp.typed ? '' : ` <small>(${t('type a number at the end for another quantity')})</small>`}</div>`;
}
function quickAdd(B, el) {
  const qp = quickPick(B, el.value); if (!qp) { toast(t('No medicine found. Try a shorter word.')); return; }
  setQty(B, qp.item.item_id, qp.qty);
  toast('✓ ' + qp.item.name + ' × ' + qp.qty, 1500);
  el.value = ''; B.q = ''; $('#bres').innerHTML = ''; $('#busual').classList.remove('hide'); refreshBuilderView(B); el.focus();
}
/* ================= VOICE ORDER (23 Dec 2026, Chuman: shops say the order fast; matching rebuilt 23 Dec evening:
   sound-alike spellings, split words, '6 25' -> 625, Google's 5 guesses, usual items first) =================
   🎤 in the order screen: speak "Dolo 650 das, Pan 40 paanch, Azithral 3" -> list of matched medicines + quantities to check,
   then everything goes into the order in one tap. Phone app: @capacitor-community/speech-recognition (Google voice typing,
   en-IN); Chrome browser: Web Speech API. Hindi number words are understood. Matching prefers the party's usual items. */
const VNUM = { ek: 1, do: 2, teen: 3, tin: 3, char: 4, chaar: 4, paanch: 5, panch: 5, pach: 5, chhe: 6, che: 6, chhah: 6, chah: 6, saat: 7, sat: 7, aath: 8, aat: 8, nau: 9, das: 10, dus: 10,
  gyarah: 11, barah: 12, baarah: 12, terah: 13, chaudah: 14, pandrah: 15, solah: 16, satrah: 17, atharah: 18, unnis: 19, bees: 20, bis: 20, pachees: 25, pachchis: 25, tees: 30, tis: 30, chalis: 40, pachas: 50, pachaas: 50, saath: 60, sattar: 70, assi: 80, sau: 100,
  punch: 5, panch: 5, thus: 10, dus: 10, chay: 6, chai: 6, beas: 20, baras: 12, chaar: 4,
  one: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'छः': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10, 'बारह': 12, 'पंद्रह': 15, 'बीस': 20, 'पच्चीस': 25, 'तीस': 30, 'चालीस': 40, 'पचास': 50, 'सौ': 100 };
const VSEP = new Set(['aur', 'and', 'phir', 'next', 'comma', 'then', 'और', 'फिर', 'plus-sep']);
const VSKIP = new Set(['strip', 'strips', 'patta', 'patte', 'patti', 'box', 'boxes', 'dabba', 'dabbe', 'piece', 'pieces', 'pcs', 'nos', 'number', 'quantity', 'qty', 'wala', 'wali', 'ka', 'ki', 'ke', 'de', 'dena', 'chahiye', 'bhejo', 'bhej', 'dijiye', 'please']);
const VFORM = new Set(['TAB', 'TABS', 'TABLET', 'TABLETS', 'CAP', 'CAPS', 'CAPSULE', 'CAPSULES', 'SYP', 'SYRUP', 'SUSP', 'INJ', 'INJECTION', 'ML', 'MG', 'GM', 'G', 'NEW', 'OINT', 'GEL', 'CREAM', 'DROP', 'DROPS', 'SG', 'DT', 'LOTION', 'POWDER', 'SACHET', 'AMP', 'VIAL', 'BOTTLE', 'SPRAY', 'SOAP']);
function lev(a, b) { if (Math.abs(a.length - b.length) > 3) return 9; const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t_ = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t_; } } return d[b.length]; }
// sound-alike key: "BETHADOL" / "betha dol" / "bethadole" -> "btdl"
const vKey = w => { w = String(w).toLowerCase().replace(/[^a-z]/g, ''); if (!w) return '';
  w = w.replace(/ph/g, 'f').replace(/(th|dh|bh|kh|gh|sh|ch|jh)/g, m => ({ th: 't', dh: 'd', bh: 'b', kh: 'k', gh: 'g', sh: 's', ch: 'c', jh: 'j' })[m]).replace(/ck|q|c(?=[aou])|k/g, 'k').replace(/c/g, 's')
    .replace(/z/g, 'j').replace(/w/g, 'v').replace(/x/g, 'ks').replace(/y/g, 'i').replace(/(.)\1+/g, '$1');
  return w[0] + w.slice(1).replace(/[aeiouh]/g, ''); };
const vSim = (a, b) => {   // 0..1 likeness of two words (spelling and sound)
  if (!a || !b) return 0; a = a.toUpperCase(); b = b.toUpperCase(); if (a === b) return 1;
  const ka = vKey(a), kb = vKey(b), m = Math.max(a.length, b.length);
  let s = 1 - lev(a, b) / m;
  if (ka && ka === kb) s = Math.max(s, 0.9); else if (ka && kb && ka.length >= 3) s = Math.max(s, 0.85 * (1 - lev(ka, kb) / Math.max(ka.length, kb.length)));
  if (a.length >= 4 && b.startsWith(a)) s = Math.max(s, 0.6 + 0.3 * a.length / b.length);   // said only the start ("pantop" for PANTOPROM)
  return s;
};
const vTok = name => String(name).toUpperCase().replace(/([A-Z])(\d)/g, '$1 $2').replace(/(\d)([A-Z])/g, '$1 $2').split(/[^A-Z0-9]+/).filter(Boolean);
let VIDX = null;
function vIndex() {   // per item: brand word(s), strength numbers, other words
  if (VIDX && VIDX.n === S.catList.length) return VIDX;
  VIDX = { n: S.catList.length, L: S.catList.map(r => { const t = vTok(r.name); const words = t.filter(x => !/^\d+$/.test(x) && !VFORM.has(x));
    const brand = words[0] || '';
    return { r, brand, b2: brand + (words[1] || ''), rest: words.slice(1), nums: t.filter(x => /^\d+$/.test(x)), forms: t.filter(x => VFORM.has(x)), k0: vKey(brand)[0] || '', c0: brand[0] || '' }; }),
    strengths: new Set(), byId: new Map() };
  VIDX.L.forEach(x => VIDX.byId.set(x.r.item_id, x));
  VIDX.L.forEach(x => x.nums.forEach(n => { if (+n >= 100) VIDX.strengths.add(+n); }));
  return VIDX;
}
function vScore(x, ws, nums, usual) {   // ws: spoken words (upper, no numbers), nums: spoken strength numbers
  if (!ws.length) return 0;
  let best = 0, used = 1;
  for (let k = 1; k <= Math.min(3, ws.length); k++) {   // brand may have been spoken as 1-3 words
    const j = ws.slice(0, k).join('');
    const s = Math.max(vSim(j, x.brand), x.rest.length ? vSim(j, x.b2) * 0.97 : 0);
    if (s > best + 0.02) { best = s; used = k; }
  }
  if (best < 0.55) return 0;
  let sc = best * 2;
  const extra = ws.slice(used);   // "sp", "mr", "plus", "forte" ...
  extra.forEach(w => { if (VFORM.has(w)) { if (x.forms.includes(w)) sc += 0.1; return; } const m = Math.max(0, ...x.rest.map(r => vSim(w, r))); sc += m >= 0.75 ? 0.35 * m : -0.25; });
  x.rest.forEach(r => { if (!extra.some(w => vSim(w, r) >= 0.75) && !(used > 1 && vSim(ws.slice(0, used).join(''), x.b2) > vSim(ws.slice(0, used).join(''), x.brand))) sc -= 0.12; });
  if (nums.length) sc += nums.every(n => x.nums.includes(n)) ? 0.45 : x.nums.length ? -0.5 : -0.1;
  else if (x.nums.length) sc -= 0.04;
  if (usual.has(x.r.item_id)) sc += 0.45;
  if (x.r.avail === 'out') sc -= 0.08;
  return sc;
}
const VMC = new Map();
function vMatch(words, B, nums) {
  const ws = words.map(w => String(w).toUpperCase()).filter(w => /[A-Z]/.test(w)); if (!ws.length) return [];
  const ck = ws.join(' ') + '|' + (nums || []).join(',') + '|' + ((B.snap && B.snap.usual || []).length); if (VMC.has(ck)) return VMC.get(ck);
  const usual = new Set((B.snap && B.snap.usual || []).map(u => u[0]));
  const k0 = new Set([ws[0][0], vKey(ws[0])[0], vKey(ws.slice(0, 2).join(''))[0]]);
  const out = [];
  for (const x of vIndex().L) { if (!k0.has(x.k0) && !k0.has(x.c0)) continue; const s = vScore(x, ws, (nums || []).map(String), usual); if (s > 1.1) out.push([s, x.r]); }
  const res = out.sort((a, b) => b[0] - a[0]).slice(0, 4).map(x => { x[1]._vs = x[0]; return x[1]; });
  if (VMC.size > 500) VMC.clear(); VMC.set(ck, res); return res;
}
function vNums(toks) {   // words -> numbers; "six twenty five" -> 625, "five hundred" -> 500 (only real strengths)
  const st = vIndex().strengths, out = [];
  for (let i = 0; i < toks.length; i++) {
    const w = toks[i], n = /^\d+$/.test(w) ? +w : (w in VNUM ? VNUM[w] : null);
    if (n === null) { out.push(w); continue; }
    const n1 = i + 1 < toks.length ? (/^\d+$/.test(toks[i + 1]) ? +toks[i + 1] : VNUM[toks[i + 1]]) : undefined;
    const n2 = i + 2 < toks.length ? (/^\d+$/.test(toks[i + 2]) ? +toks[i + 2] : VNUM[toks[i + 2]]) : undefined;
    if (n >= 1 && n <= 9 && n1 === 100) { out.push(String(n * 100)); i++; continue; }
    if (n >= 1 && n <= 9 && n1 >= 10 && n1 <= 90 && n1 % 10 === 0 && n2 >= 1 && n2 <= 9 && st.has(n * 100 + n1 + n2)) { out.push(String(n * 100 + n1 + n2)); i += 2; continue; }
    if (n >= 1 && n <= 9 && n1 >= 10 && n1 <= 99 && st.has(n * 100 + n1)) { out.push(String(n * 100 + n1)); i++; continue; }
    if (n >= 20 && n <= 90 && n % 10 === 0 && n1 >= 1 && n1 <= 9 && !/^\d+$/.test(w) && !/^\d+$/.test(toks[i + 1])) { out.push(String(n + n1)); i++; continue; }   // "forty five" (words only: "pan 40 5" stays 40 + 5)
    out.push(String(n));
  }
  return out;
}
function vParse(text, B) {   // "telma heal 40 das, bethadol sp paanch" -> [{heard, alts, pick, qty}]
  const raw = String(text).toLowerCase().replace(/[,.;।]/g, ' , ').replace(/(\d)([a-z])/g, '$1 $2').replace(/([a-z])(\d)/g, '$1 $2').split(/\s+/).filter(Boolean);
  const toks = vNums(raw);
  const segs = []; let cur = [];
  const isN = w => /^\d+$/.test(w);
  const strengthFits = (ws, n) => { const m = vMatch(ws.filter(w => !isN(w)), B, []); return m.slice(0, 4).some(r => vIndex().byId.get(r.item_id).nums.includes(n)); };
  const close = q => { const ws = cur.filter(w => !VSKIP.has(w)); if (ws.some(w => !isN(w))) segs.push({ heard: cur.join(' ') + (q ? ' ' + q : ''), words: ws.filter(w => !isN(w)), nums: ws.filter(isN), qty: q ? +q : 0 }); cur = []; };
  for (let i = 0; i < toks.length; i++) {
    const w = toks[i];
    if (w === ',' || VSEP.has(w)) { close(null); continue; }
    if (isN(w)) {
      const nextNum = i + 1 < toks.length && isN(toks[i + 1]);
      if (cur.length && !nextNum && (cur.some(isN) || !strengthFits(cur, w))) { close(w); continue; }
      if (!cur.length && segs.length && !segs[segs.length - 1].qty) { segs[segs.length - 1].qty = +w; segs[segs.length - 1].heard += ' ' + w; continue; }
      cur.push(w); continue;
    }
    if (VSKIP.has(w) && !cur.length) continue;
    cur.push(w);
  }
  close(null);
  return segs.map(sg => { const m = vMatch(sg.words, B, sg.nums); const u = m[0] && (B.snap && B.snap.usual || []).find(x => x[0] === m[0].item_id);
    return { heard: sg.heard, alts: m, pick: m[0] ? m[0].item_id : null, conf: m[0] ? m[0]._vs : 0, qty: sg.qty || (u && u[1]) || (m[0] && B.sug[m[0].item_id]) || 1, asked: !!sg.qty }; });
}
const vParseBest = (texts, B) => {   // Google gives up to 5 guesses: use the one whose lines match best
  let best = null, bs = -1;
  (texts || []).filter(Boolean).forEach((tx, i) => { const L = vParse(tx, B); const s = L.reduce((a, l) => a + (l.conf || 0), 0) / Math.max(1, L.length) + L.filter(l => l.pick).length * 0.3 - i * 0.05;
    if (s > bs) { bs = s; best = { text: tx, lines: L }; } });
  return best || { text: '', lines: [] };
};
const vAvail = () => !!((isNative() && window.Capacitor.Plugins && window.Capacitor.Plugins.SpeechRecognition) || window.SpeechRecognition || window.webkitSpeechRecognition);
async function vListen() {   // -> Google's guesses (up to 5), best first ([] if nothing heard)
  const P = isNative() && window.Capacitor.Plugins && window.Capacitor.Plugins.SpeechRecognition;
  if (P) {
    let perm = await P.checkPermissions().catch(() => ({}));
    if (perm.speechRecognition !== 'granted') { perm = await P.requestPermissions(); if (perm.speechRecognition !== 'granted') throw new Error(t('Please allow the microphone to order by voice.')); }
    const r = await P.start({ language: 'en-IN', maxResults: 5, prompt: t('Say medicine and quantity…'), partialResults: false, popup: true });
    return ((r && r.matches) || []).filter(Boolean);
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) throw new Error(t('Voice is not available on this phone.'));
  return await new Promise((res, rej) => { const r = new SR(); r.lang = 'en-IN'; r.interimResults = false; r.maxAlternatives = 5; let alts = [];
    r.onresult = e => { const R = [...e.results]; const n = Math.max(1, ...R.map(x => x.length || 1)); alts = [...Array(n)].map((_, k) => R.map(x => (x[k] || x[0]).transcript).join(' ')); };
    r.onerror = e => (e.error === 'no-speech' ? res([]) : rej(new Error(e.error))); r.onend = () => res(alts); r.start(); });
}
ACT.bvoice = async () => {
  const B = S.builder; if (!B) return;
  let txts = []; try { toast('🎤 ' + t('Speak now…'), 1500); txts = await vListen(); } catch (e) { toast(errMsg(e), 3500); return; }
  if (!txts.length || !txts[0].trim()) { toast(t('Did not hear anything. Tap 🎤 and speak again.'), 2500); return; }
  vReview(B, txts);
};
function vReview(B, txts) {
  const best = vParseBest(txts, B);
  const prev = (OV.find(o => o.vr) || null); if (prev) { prev.lines.push(...best.lines); prev.heard.push(best.text); prev.redraw(); return; }
  pushOv(drawVoice, { vr: true, B, lines: best.lines, heard: [best.text], sheet: true });
}
function drawVoice(o) {
  const L = o.lines;
  const pa = o.src === 'paste';
  return `<h3>${pa ? '📋' : '🎤'} ${t('Check the order')}</h3>${pa ? `<p style="margin:-6px 0 10px;color:var(--mut);font-size:12.5px">${L.length} ${t('lines read from the message')}${o.skipped ? ' · ' + o.skipped + ' ' + t('lines without a medicine left out') : ''}</p>` : `<p style="margin:-6px 0 10px;color:var(--mut);font-size:12.5px">${t('Heard')}: “${esc(o.heard.join(' … '))}”</p>`}
    ${L.length ? `<div class="list">${L.map((l, i) => { const c = l.pick && S.cat.get(l.pick);
      return `<div class="item" style="display:block"><small style="color:var(--mut)">“${esc(l.heard)}”</small>
        ${c ? `<div style="display:flex;align-items:center;gap:8px;margin-top:4px"><div class="m" style="flex:1"><b>${esc(c.name)}</b>${l.conf && l.conf < 1.9 && l.pick === (l.alts[0] || {}).item_id ? ` <span class="tag a">${t('check')}</span>` : ''}<small>${esc(c.pack)} · ${esc(c.company || '')}</small> ${availTag(c.item_id)}</div>
          <div class="step"><button data-act="vq" data-i="${i}" data-d="-1">−</button><input type="number" inputmode="numeric" data-in="vqty" data-i="${i}" value="${l.qty}"><button data-act="vq" data-i="${i}" data-d="1">+</button></div></div>` : `<div class="card empty" style="margin:6px 0">${t('Not found – remove it or search by typing')}</div>`}
        <div class="chips" style="margin:6px 0 0">${l.alts.filter(a => a.item_id !== l.pick).slice(0, 3).map(a => `<button class="chip" data-act="valt" data-i="${i}" data-id="${a.item_id}">${esc(a.name)}</button>`).join('')}<button class="chip" data-act="vdel" data-i="${i}">✕ ${t('Remove')}</button></div></div>`; }).join('')}</div>`
      : `<div class="card empty">${t(pa ? 'No medicine found in this message.' : 'Nothing understood. Speak the medicine name, then the quantity.')}</div>`}
    <div class="btns" style="margin-top:12px">${pa ? `<button class="btn l" data-act="back">${t('Cancel')}</button>` : `<button class="btn l" data-act="vmore">🎤 ${t('Speak more')}</button>`}<button class="btn g" data-act="vadd" ${L.some(l => l.pick) ? '' : 'disabled'}>✓ ${t('Add to order')} (${L.filter(l => l.pick).length})</button></div>`;
}
const vOv = () => OV.find(o => o.vr);
/* owner 28 Dec 2026: an order a shop sent on WhatsApp goes into the app by copy-paste (📋 in the order screen) or by
   WhatsApp -> Share -> Arpit Marketings. Each line: medicine + quantity ("Dolo 650 - 10", "10 strip pan 40", "1. Azee 500 x 3");
   the same matching as voice (spelling mistakes, the shop's usual items first); everything is shown to check before adding. */
const WA_UNIT = 'strips?|stp|box(?:es)?|bx|pcs?|pieces?|nos?|no|bottles?|btl|pkts?|packets?|packs?|vials?|tubes?|jars?|patt[aei]|dabb[ae]';
const WA_STOP = /^(hi|hii|hello|hlo|sir|ji|bhaiya|bhai|order|orders|please|pls|plz|send|bhejo|bhejna|bhej|dena|dijiye|thanks|thank|thanku|thankyou|tq|you|regards|urgent|today|aaj|kal|from|for|the|medical|medicals|store|stores|agency|agencies|pharma|ok|okay|good|morning|evening|namaste|jai|shree|shri|list|ka|ki|ke|aur|and|bhi)$/i;
function waLines(text) {   // -> [{l: cleaned line, lead: number written before the name (quantity or serial)}]
  return String(text || '').replace(/\r/g, '').split(/\n|;/).flatMap(l => l.split(/,(?!\d)/)).map(l => {
    l = l.replace(/[*_~`"]/g, ' ').replace(/\s+/g, ' ').trim();
    l = l.replace(/^(?:\d{1,3}\s*[.)\]:]\s*(?=\D)|[-•●▪➡>#]+\s*)/, '');   // "1. " "2) " "- " "• " (a serial)
    l = l.replace(/(\d)\s*[x×*=:]\s*(?=\d)/gi, '$1 ').replace(/\s[x×*=:-]+\s*(?=\d)/gi, ' ').replace(/(\D)-(?=\d)/g, '$1 ').replace(/\b(?:qty|quantity)\s*[:=-]?\s*/gi, ' ');
    l = l.replace(new RegExp('(\\d+)\\s*(?:' + WA_UNIT + ')\\b\\.?', 'gi'), '$1').replace(/\s+/g, ' ').trim();
    let lead = null; const m = l.match(/^(\d{1,4})\s+(?=\S*[a-z])/i); if (m) { lead = +m[1]; l = l.slice(m[0].length); }
    return { l, lead };
  }).filter(x => /[a-z]{2}/i.test(x.l));
}
function waOne(x, B) {   // one line = one medicine: the last number is the quantity unless it is the medicine's strength
  const raw = x.l.toLowerCase().replace(/(\d)([a-z])/g, '$1 $2').replace(/([a-z])(\d)/g, '$1 $2').split(/[^a-z0-9.]+/).map(w => w.replace(/\.$/, '')).filter(Boolean);
  const lw = raw[raw.length - 1]; if (raw.length > 1 && lw in VNUM && !/^\d/.test(lw)) raw[raw.length - 1] = String(VNUM[lw]);   // "... das" / "... ten"
  const words = raw.filter(w => !/^[\d.]+$/.test(w) && !VSKIP.has(w) && !WA_STOP.test(w)), nums = raw.filter(w => /^\d+$/.test(w));
  if (!words.length) return null;
  let qty = null, sn = nums.slice();
  if (nums.length && /^\d+$/.test(raw[raw.length - 1])) {
    const q = sn.pop(), m = vMatch(words, B, sn), fits = m.slice(0, 2).some(r => vIndex().byId.get(r.item_id).nums.includes(q));
    if (!sn.length && (fits || (+q >= 100 && vIndex().strengths.has(+q)))) sn = [q]; else qty = +q;
  }
  if (qty === null && x.lead) qty = x.lead;
  const m = vMatch(words, B, sn); if (!m.length) return { heard: x.l, alts: [], pick: null, conf: 0, qty: qty || 1, asked: !!qty, words };
  const u = (B.snap && B.snap.usual || []).find(z => z[0] === m[0].item_id);
  return { heard: x.l, alts: m, pick: m[0].item_id, conf: m[0]._vs, qty: qty || (u && u[1]) || (B.sug && B.sug[m[0].item_id]) || 1, asked: !!qty, words };
}
function waParse(text, B) {
  const out = []; let skipped = 0;
  waLines(text).forEach(x => {
    const r = waOne(x, B), hasNum = /\d/.test(x.l) || !!x.lead;
    if (!r) { skipped++; return; }
    if (r.conf < 1.6) {   // weak as one medicine: maybe several on one line ("bethadol sp 10 omee 20")
      const many = vParse(x.l, B).filter(z => z.pick);
      if (many.length >= 2 && many.reduce((a, z) => a + z.conf, 0) / many.length > r.conf) { out.push(...many); return; }
    }
    if (!r.pick || (!hasNum && r.conf < 1.9)) { if (hasNum && x.l.length <= 60) out.push(r); else skipped++; return; }   // chat lines ("thanks", "order from ...") left out
    out.push(r);
  });
  return { lines: out, skipped };
}
ACT.bpaste = async () => {
  const B = S.builder; if (!B) return; let tx = '';
  try { if (navigator.clipboard && navigator.clipboard.readText) tx = await navigator.clipboard.readText(); } catch (e) {}
  pasteSheet(B, /[a-z]{3}/i.test(tx || '') && (tx || '').length < 20000 ? tx : '');
};
function pasteSheet(B, text) {
  pushOv(o => `<h3>📋 ${t('Paste WhatsApp order')}</h3>
    <p style="margin:-6px 0 10px;color:var(--mut);font-size:12.5px">${t('In WhatsApp: long-press the order message → Copy. Then paste it here (long-press in the box → Paste).')}</p>
    <div class="field"><textarea id="patext" rows="9" placeholder="${t('e.g.')}&#10;Dolo 650 - 10&#10;Pan 40 x 5&#10;Azee 500 3 strip">${esc(o.text || '')}</textarea></div>
    <button class="btn full g" data-act="paread">✓ ${t('Read the order')}</button>`, { sheet: true, pa: true, B, text });
}
ACT.paread = () => { const o = OV.find(x => x.pa); if (!o) return; const tx = ($('#patext') || {}).value || ''; if (!tx.trim()) { toast(t('Paste the message first')); return; }
  const B = o.B; history.back(); setTimeout(() => pasteReview(B, tx), 90); };
function pasteReview(B, text) {
  const R = waParse(text, B);
  if (!R.lines.length) { toast(t('No medicine found in this message.'), 3000); return; }
  pushOv(drawVoice, { vr: true, src: 'paste', B, lines: R.lines, heard: [], skipped: R.skipped, sheet: true });
}
// shared from WhatsApp (phone app): the shop's own order, or the office / salesman / MR picks the shop first
async function shareInCheck() {
  const P = isNative() && window.Capacitor.Plugins && window.Capacitor.Plugins.ShareIn; if (!P || !S.me) return;
  let tx = ''; try { tx = ((await P.take()) || {}).text || ''; } catch (e) { return; }
  if (!tx.trim()) return;
  if (isGodown() || isDispatch() || isChecker()) { toast(t('Orders cannot be placed from this login.'), 3000); return; }
  if (isShop()) { if (S.tab !== 'order') { S.tab = 'order'; render(); } setTimeout(() => { if (S.builder) pasteReview(S.builder, tx); }, 300); return; }
  shareInPick(tx);
}
function shareGuess(text) {   // shops whose name appears in the message (e.g. "Order - Shree Medical Dongargarh")
  const T = ' ' + String(text).toUpperCase().replace(/[^A-Z0-9]+/g, ' ') + ' ', skip = /^(MEDICAL|MEDICALS|STORE|STORES|MEDICOSE|PHARMACY|PHARMA|AGENCY|AGENCIES|CHEMIST|CHEMISTS|DRUG|HOUSE|CENTRE|CENTER|CLINIC|HOSPITAL|AND|THE|SHRI|SHREE|NEW|GENERAL|GEN|SHOP)$/;
  return S.parties.map(p => { const ws = String(p.name).toUpperCase().split(/[^A-Z0-9]+/).filter(w => w.length >= 4 && !skip.test(w));
    const n = ws.filter(w => T.includes(' ' + w + ' ')).length; return [n && n / ws.length + n * 0.2, p]; }).filter(x => x[0] >= 0.5).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
}
function shareInPick(text) {
  const g = shareGuess(text);
  pushOv(o => ovHead(t('WhatsApp order – choose the shop'), '') + `<main>
    <div class="card" style="white-space:pre-wrap;max-height:150px;overflow:auto;font-size:12.5px;color:var(--mut)">${esc(text.slice(0, 1500))}</div>
    ${g.length ? `<div class="sec">${t('Looks like')}</div><div class="list">${g.map(p => `<div class="row tap" data-act="sipick" data-id="${p.party_id}"><div class="m"><b>${esc(p.name)}</b><small>${esc(p.town)}</small></div></div>`).join('')}</div>` : ''}
    <div class="search" style="margin-top:12px"><input data-in="sipq" placeholder="🔍 ${t('Search party…')}" autocomplete="off"></div><div id="sipl">${siRows('')}</div></main>`, { si: true, text });
}
const siRows = q => { q = q.trim().toUpperCase(); return `<div class="list">${S.parties.filter(p => !q || (p.name + ' ' + p.town + ' ' + p.party_id).toUpperCase().includes(q)).slice(0, 60)
  .map(p => `<div class="row tap" data-act="sipick" data-id="${p.party_id}"><div class="m"><b>${esc(p.name)}</b><small>${esc(p.town)}</small></div></div>`).join('')}</div>`; };
INP.sipq = el => { const l = $('#sipl'); if (l) l.innerHTML = siRows(el.value); };
ACT.sipick = el => { const o = OV.find(x => x.si); if (!o) return; const id = +el.dataset.id, tx = o.text; history.back();
  setTimeout(async () => { await openBuilder(id, isMr() ? { usual: [] } : undefined); if (S.builder) pasteReview(S.builder, tx); }, 90); };
ACT.vq = el => { const o = vOv(); if (!o) return; const l = o.lines[+el.dataset.i]; l.qty = Math.max(1, (+l.qty || 0) + +el.dataset.d); o.redraw(); };
INP.vqty = el => { const o = vOv(); if (!o) return; o.lines[+el.dataset.i].qty = Math.max(0, Math.round(+el.value || 0)); };
ACT.valt = el => { const o = vOv(); if (!o) return; o.lines[+el.dataset.i].pick = +el.dataset.id; o.redraw(); };
ACT.vdel = el => { const o = vOv(); if (!o) return; o.lines.splice(+el.dataset.i, 1); o.redraw(); };
ACT.vmore = async () => { const o = vOv(); if (!o) return; let txts = []; try { txts = await vListen(); } catch (e) { toast(errMsg(e), 3500); return; } if (txts.length && txts[0].trim()) vReview(o.B, txts); };
ACT.vadd = () => { const o = vOv(); if (!o) return; const B = o.B; let n = 0;
  o.lines.forEach(l => { if (l.pick && l.qty > 0) { setQty(B, l.pick, (B.cart[l.pick] || 0) + l.qty); n++; } });
  history.back(); setTimeout(() => { refreshBuilderView(B); toast('✓ ' + n + ' ' + t('items added to the order'), 2500); }, 120); };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-in="bsearch"]') && S.builder) { e.preventDefault(); quickAdd(S.builder, e.target); } });
function searchResults(B) {
  const q = B.q.trim().toUpperCase(); if (q.length < 2) return '';
  const words = q.split(/\s+/);
  const qp = quickPick(B, B.q);
  const hits = qp && qp.typed ? searchHits(B.q.trim().split(/\s+/).slice(0, -1).join(' ')) : searchHits(B.q);
  B.rkTag = lowOn() && B.low ? lowSort(hits) : null;
  const lowChip = lowOn() ? `<div class="chips" style="margin:0 0 8px"><button class="chip ${B.low ? 'on' : ''}" data-act="blow">💲 ${t('Lowest cost first')}</button></div>` : '';
  if (!hits.length) return lowChip + '<div class="card empty">No medicine found. Try a shorter word.</div>';
  const hint = quickHint(B);
  const usual = new Map((B.snap && B.snap.usual || []).map(u => [u[0], u]));
  return hint + lowChip + `<div class="sec">${hits.length > 40 ? 'First 40 of ' + hits.length : hits.length} found${B.rkTag ? ' · ' + t('cheapest to buy first, in stock') : ''}</div><div class="list">${hits.slice(0, 40).map(r => itemRow(B, r.item_id, usual.get(r.item_id))).join('')}</div>`;
}
function setQty(B, id, q) {
  id = +id; q = Math.max(0, Math.min(100000, Math.round(+q || 0)));
  if (q) B.cart[id] = q; else { delete B.cart[id]; if (B.free) delete B.free[id]; }
  saveCart(B);
  $$(`[data-row="${id}"] .sx`).forEach(el => { const f = $('[data-in="free"]', el); if (f && f === document.activeElement && q) { const st = $('.step,.add', el); if (st) st.outerHTML = stepper(id, q); } else el.innerHTML = sxHtml(B, id, q); });
  const bc = $('#bcart'); if (bc) bc.innerHTML = cartBar(B);
  if (B.bnc && B.bnc.some(b => b.item_id === id)) { const w = $('#bbounce'); if (w) w.innerHTML = bncHtml(B); }
  if (B.onChange) B.onChange();
}
ACT.badddue = () => { const B = S.builder; if (!B) return; let n = 0;
  (B.snap && B.snap.usual || []).filter(u => u[3] === 1 && S.cat.has(u[0]) && !B.cart[u[0]]).forEach(u => { setQty(B, u[0], u[1] || B.sug[u[0]] || 1); n++; });
  refreshBuilderView(B); toast(n ? '✓ ' + n + ' ' + t('items added – change or remove any') : t('All due items are already in the order'), 2500); };
ACT.inc = el => { const B = S.builder; if (!B) return; const id = +el.dataset.id; const q = B.cart[id] || 0; setQty(B, id, q ? q + step(q) : (B.sug[id] || 1)); };
ACT.dec = el => { const B = S.builder; if (!B) return; const id = +el.dataset.id; const q = B.cart[id] || 0; setQty(B, id, q - step(Math.max(q - 1, 1))); };
ACT.setq = el => { const B = S.builder; if (B) setQty(B, el.dataset.id, +el.dataset.q); };
ACT.addsub = el => {
  const B = S.builder; if (!B) return; const id = +el.dataset.id, from = +el.dataset.for;
  const q = B.cart[from] || B.sug[from] || B.sug[id] || 1; setQty(B, id, (B.cart[id] || 0) + q); if (B.cart[from]) setQty(B, from, 0);
  toast(t('Added') + ': ' + S.cat.get(id).name); const r = $('#bres'); if (r && B.q) r.innerHTML = searchResults(B);
};
INP.free = el => { const B = S.builder; if (!B) return; const id = +el.dataset.id, v = Math.max(0, Math.min(100000, Math.round(+el.value || 0))); B.free = B.free || {}; if (v) B.free[id] = v; else delete B.free[id]; saveCart(B);
  $$(`[data-in="free"][data-id="${id}"]`).forEach(x => { if (x !== el) x.value = v || ''; }); const bc = $('#bcart'); if (bc) bc.innerHTML = cartBar(B); };
INP.qty = el => { const B = S.builder; if (!B) return; const id = +el.dataset.id; const v = Math.max(0, Math.round(+el.value || 0)); if (v) { B.cart[id] = Math.min(v, 100000); } else delete B.cart[id]; saveCart(B); const bc = $('#bcart'); if (bc) bc.innerHTML = cartBar(B); };
INP.bsearch = el => { const B = S.builder; if (!B) return; B.q = el.value; $('#bres').innerHTML = searchResults(B); $('#busual').classList.toggle('hide', B.q.trim().length >= 2); };
document.addEventListener('focusout', e => { if (e.target.matches && e.target.matches('.step input[data-in="qty"]')) { const B = S.builder; if (B) setQty(B, e.target.dataset.id, e.target.value); } });

const whenFull = ts => new Date(ts || Date.now()).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
const whenShort = ts => new Date(ts || Date.now()).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
function orderText(o, lines, partyName, town) {
  const t = [`*Order #${o.order_no}* (Arpit app)`, `Date: ${whenFull(o.created_at)}`, `Party: ${partyName}${town ? ', ' + town : ''} (code ${o.party_id})`,
             `By: ${o.by_name || S.me.name}${o.by_role === 'retailer' ? ' (shop)' : ''}`, ''];
  lines.forEach((l, i) => t.push(`${i + 1}. ${l.item_name} ${l.pack ? '(' + l.pack + ')' : ''} — ${l.qty}${l.free ? ' + ' + l.free + ' free' : ''}`));
  if (o.note) t.push('', 'Note: ' + o.note);
  return t.join('\n');
}
ACT.review = () => {
  const B = S.builder; if (!B) return;
  const prev = B;
  const R = pushOv(o => {
    const ids = Object.keys(B.cart).map(Number);
    if (!ids.length) return `<h3>${t('Your order')}</h3><div class="empty">${t('The order is empty.')}</div><button class="btn full l" data-act="back">${t('Back')}</button>`;
    const rows = ids.map(id => itemRow(B, id, null)).join('');
    return `<h3>${B.editOf ? t('Edit order') + ' #' + B.editOf.order_no : 'Order for ' + esc(pname(B.party))}</h3><div class="list num" style="box-shadow:none;border:1px solid var(--line)">${rows}</div>
      <p class="mut" style="margin:6px 0 0;font-size:12.5px">${t('Free goods: type the free quantity under the item if the scheme gives some (e.g. 9+1).')}</p>
      <div class="field"><label>${t('Note for the office (optional)')}</label><textarea id="onote" rows="2" maxlength="400" placeholder="e.g. send with today's delivery">${esc(B.note || '')}</textarea></div>
      <button class="btn full g" data-act="place">${B.editOf ? t('Save changes') : t('Place order')} · ${ids.length} ${t(ids.length > 1 ? 'items' : 'item')}</button>
      <p style="text-align:center;color:var(--mut);font-size:12.5px;margin:10px 0 0">${t('Goes straight to Arpit Marketings. A WhatsApp copy opens after placing.')}</p>`;
  }, { sheet: true, onClose: () => { S.builder = prev; refreshBuilderView(prev); } });
  B.onChange = () => { if (!Object.keys(B.cart).length) R.redraw(); };
};
function refreshBuilderView(B) {
  B.onChange = null;
  $$('[data-row]').forEach(el => { const id = +el.dataset.row; const sx = $('.sx', el); if (sx) sx.innerHTML = sxHtml(B, id, B.cart[id] || 0); });
  const bc = $('#bcart'); if (bc) bc.innerHTML = cartBar(B);
}
ACT.place = async el => {
  const B = S.builder; if (!B) return;
  const ids = Object.keys(B.cart).map(Number); if (!ids.length) return;
  B.note = ($('#onote') || {}).value || '';
  el.disabled = true; el.textContent = t('Placing order…');
  try {
    const lines = ids.map(id => (B.free && B.free[id] > 0 ? { item_id: id, qty: B.cart[id], free: B.free[id] } : { item_id: id, qty: B.cart[id] }));
    if (B.editOf) {
      let res; try { res = await api.editOrder(B.editOf.id, lines, B.note); }
      catch (e) { el.disabled = false; el.textContent = t('Save changes'); return toast(notOn(e) ? t('Editing orders is not switched on yet. Please tell the office.') : errMsg(e), 5000); }
      S.mr = null; return afterEdit(B, res);
    }
    const res = await api.placeOrder(B.party, lines, B.note); S.mr = null;
    const o = { order_no: res.order_no, party_id: B.party, by_name: S.me.name, by_role: S.me.role, note: B.note, created_at: res.created_at || new Date().toISOString() };
    const ln = ids.map(id => ({ item_name: S.cat.get(id).name, pack: S.cat.get(id).pack, qty: B.cart[id], free: (B.free && B.free[id]) || 0 }));
    const text = orderText(o, ln, pname(B.party), isShop() ? (S.party && S.party.town) : ptown(B.party)) + (isMr() && res.value ? `\nPOB value: ${inr(res.value)}` : '');
    geo('order', B.party, 'order #' + res.order_no);
    const rb = ls.get('am-rebounce-' + B.party, null); if (rb) { ls.del('am-rebounce-' + B.party); api.setBounce(rb, 'reordered').catch(() => {}); }
    B.cart = {}; B.free = {}; B.note = ''; saveCart(B);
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
  const p = S.party; const B = newBuilder(p.party_id, S.snap); S.builder = B; setTimeout(() => loadBuilderBounces(B), 50);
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
function duesCard(p, snap) {
  return `<div class="card"><small style="color:var(--mut)">${t('Total outstanding')}</small><div class="bigdue">${inr(p.due_total)}</div>
    <div class="buckets"><div><small>0–30 d</small><b>${num(p.due_0_30)}</b></div><div><small>31–60 d</small><b>${num(p.due_31_60)}</b></div>
    <div><small>61–90 d</small><b>${num(p.due_61_90)}</b></div><div class="${+p.due_90p > 0 ? 'late' : ''}"><small>90+ d</small><b>${num(p.due_90p)}</b></div></div>
    ${p.last_pay ? `<p style="margin:10px 0 0;color:var(--mut);font-size:13px">${t('Last payment')} ${inr(p.last_pay_amt)} ${t('on')} ${dmyY(p.last_pay)}</p>` : ''}${payLine(p, snap)}</div>`;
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
  if (liveRole()) api.liveReceipts(p.party_id).then(R => { const x = $('#lrc'); if (x) x.innerHTML = paidCard(R); }).catch(() => {});
  m.innerHTML = duesCard(p, S.snap) + `<div id="lrc"></div><div id="myprom">${S.v6 ? myPromBlock() : ''}</div><div class="card"><h3>${t('Pay by UPI')}</h3>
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
function billRows(rows, rmk) {
  if (!rows || !rows.length) return '<div class="card empty">No bills yet.</div>';
  return `<div class="list">${rows.map(r => `<div class="row tap" data-act="bill" data-id="${r.bill_id}"><div class="m"><b>Bill ${esc(r.bill_no)}</b><small>${dmyY(r.bill_date)} · ${r.n_lines} item${r.n_lines === 1 ? '' : 's'}${r.dispatch ? ' · 🚚 ' + esc(r.dispatch) : ''}</small>${rmk && rmk[String(r.bill_no)] ? `<small class="rmk">📝 ${esc(rmk[String(r.bill_no)])}</small>` : ''}</div><div class="v"><b>${inr(r.amount)}</b></div><span style="color:var(--mut)">›</span></div>`).join('')}</div>`;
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
    const rk = isShop() ? '' : (((await staffRemarks().catch(() => ({})))[String(b.party_id)] || {})[String(b.bill_no)] || '');   // FA.WIN bill remark, staff only
    ov.body = (rk ? `<div class="card" style="padding:10px 14px"><small class="rmk">📝 ${t('Remark')}: ${esc(rk)}</small></div>` : '') + billBody(b); ov.redraw();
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
    <div class="btns" style="margin-bottom:12px"><button class="btn" data-act="billpdf">📄 PDF</button><button class="btn l" data-act="billxls">📊 Excel</button>${L.some(l => Array.isArray(l[12])) ? '<button class="btn l" data-act="billcsv">🧾 CSV</button>' : ''}${isMr() ? '' : `<button class="btn g" data-act="billagain">🛒 ${t('Order again')}</button>`}</div>
    <div class="list num">${L.map(l => `<div class="row"><div class="m"><b>${esc(l[1])}</b><small>${esc(l[2])}${l[3] ? ' · Batch ' + esc(l[3]) : ''}${l[4] ? ' · Exp ' + esc(l[4]) : ''}</small>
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
  const pid = canEmail() ? fileParty() : null; if (pid) peLoad();   // ✉ Email to the party (23 Dec 2026)
  if (!(isNative() && P && P.Filesystem)) return webFile(b64, name, mime, title, preview, pid);
  const f = await saveOnPhone(b64, name);
  let opened = true; try { await openOnPhone(f, mime); } catch (e) { opened = false; }
  pushOv(() => `<h3>✅ ${t('Saved on your phone')}</h3>
    <p style="margin:-4px 0 10px;color:var(--mut);font-size:13px;word-break:break-all">${esc(f.name)}${f.folder ? `<br>${t('Folder')}: ${esc(f.folder)}` : ''}</p>
    ${opened ? '' : `<p style="margin:0 0 10px;font-size:13px;color:var(--red)">${t(mime === MIME_X ? 'No app on this phone opens Excel files. Install Google Sheets or WPS Office, or view it here.' : 'No app on this phone opens PDF files. Install Google Drive or a PDF reader, or share it.')}</p>`}
    <div class="list">
      <div class="row tap" data-act="fopen"><div class="m"><b>📂 ${t('Open')}</b><small>${t(mime === MIME_X ? 'In Excel / Sheets / WPS' : 'In the PDF viewer')}</small></div></div>
      ${preview ? `<div class="row tap" data-act="fview"><div class="m"><b>👁 ${t('View here')}</b><small>${t('Inside this app')}</small></div></div>` : ''}
      ${pid ? emailRow(pid) : ''}
      ${P.Share ? `<div class="row tap" data-act="fshare"><div class="m"><b>📤 ${t('Share')}</b><small>WhatsApp, Gmail, Drive…</small></div></div>` : ''}
    </div><button class="btn full l" data-act="back" style="margin-top:6px">${t('Done')}</button>`, { sheet: true, file: f, mime, title, preview, pid, b64, name });
}
/* web version (browser, iPhone "Add to Home Screen", computer). A computer downloads the file straight away.
   A phone browser - above all an iPhone, which ignores downloads - gets a sheet: the tap on "Open, save or share"
   is what lets the phone show its own share sheet (Save to Files, Print, WhatsApp...) */
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isPhoneWeb = () => !isNative() && (isIOS() || /Android/i.test(navigator.userAgent));
function b64Blob(b64, mime) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: mime }); }
function webFile(b64, name, mime, title, preview, pid) {
  const blob = b64Blob(b64, mime), url = URL.createObjectURL(blob);
  if (!isPhoneWeb()) {
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    toast(t('Saved in Downloads') + ' – ' + name, 3500); setTimeout(() => URL.revokeObjectURL(url), 120000);
    if (pid) pushOv(() => `<h3>✅ ${t('Saved in Downloads')}</h3><p style="margin:-4px 0 10px;color:var(--mut);font-size:13px;word-break:break-all">${esc(name)}</p><div class="list">${emailRow(pid)}${preview ? `<div class="row tap" data-act="fview"><div class="m"><b>👁 ${t('View here')}</b><small>${t('Inside this app')}</small></div></div>` : ''}</div><button class="btn full l" data-act="back" style="margin-top:6px">${t('Done')}</button>`, { sheet: true, pid, b64, name, title, preview });
    else if (preview) viewSheet(title, preview); return;
  }
  let file = null; try { file = new File([blob], name, { type: mime }); } catch (e) { file = null; }
  const canShare = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] }));
  const x = mime === MIME_X;
  pushOv(() => `<h3>✅ ${t('File ready')}</h3><p style="margin:-4px 0 10px;color:var(--mut);font-size:13px;word-break:break-all">${esc(name)}</p>
    <div class="list">
      ${canShare ? `<div class="row tap" data-act="wshare"><div class="m"><b>📤 ${t(isIOS() ? 'Open, save or share' : 'Share or save')}</b><small>${isIOS() ? t('Save to Files, Print, WhatsApp…') : 'WhatsApp, Gmail, Drive…'}</small></div></div>` : ''}
      ${pid ? emailRow(pid) : ''}
      ${preview ? `<div class="row tap" data-act="fview"><div class="m"><b>👁 ${t('View here')}</b><small>${t('Inside this app')}</small></div></div>` : ''}
      <div class="row tap" data-act="wopen"><div class="m"><b>📂 ${t('Open')}</b><small>${t(x ? 'In a new tab' : 'In the PDF viewer')}</small></div></div>
      ${!isIOS() ? `<div class="row tap" data-act="wdl"><div class="m"><b>⬇ ${t('Download')}</b><small>${t('To the Downloads folder')}</small></div></div>` : ''}
    </div><button class="btn full l" data-act="back" style="margin-top:6px">${t('Done')}</button>`,
    { sheet: true, wfile: file, url, name, title, preview, pid, b64, onClose: () => setTimeout(() => URL.revokeObjectURL(url), 120000) });
}
/* ================= EMAIL A FILE TO THE PARTY (owner 23 Dec 2026) =================
   Any bill PDF, CSV bill, statement, due list or other file made for one party gets "✉ Email to party": the phone's email app
   (Gmail etc.) opens with the party's address, subject, message and the file attached - you only tap Send (phone app:
   capacitor-email-composer). In a browser the email opens addressed, and the file is in Downloads to attach.
   Addresses: FA.WIN's party email, or one typed in the app (owner, counter, the party's salesman). Shops / MRs never see them. */
let peP = null;
const peLoad = () => (peP = peP || api.partyEmails().then(rows => { S.pemail = new Map(rows.map(r => [r.party_id, r.email])); })
  .catch(e => { peP = null; S.pemail = S.pemail || new Map(); }));
const canEmail = () => !!(S.me && (isOwner() || isCounter() || isSm()));
function fileParty() {   // the party the file was made for: the nearest open screen that belongs to one party
  for (let i = OV.length - 1; i >= 0; i--) { const o = OV[i];
    const p = typeof o.party === 'number' && o.party > 0 ? o.party : o.bill && o.bill.party_id ? o.bill.party_id : o.pid ? o.pid : (o.ps && o.ps.length === 1 ? o.ps[0].party_id : null);
    if (p) return p; }
  return null;
}
const pemailOf = pid => (S.pemail && S.pemail.get(pid)) || '';
const emailRow = pid => `<div class="row tap" data-act="femail"><div class="m"><b>✉ ${t('Email to party')}</b><small id="pem-${pid}">${esc(pemailOf(pid) || t('Add the email address'))}</small></div></div>`;
async function sendMail(pid, title, b64, name) {
  const to = pemailOf(pid), p = S.pmap.get(pid) || {};
  const subject = `${title || name} – Arpit Marketings`;
  const body = `Dear ${p.name || 'Sir'},\n\nPlease find attached: ${title || name}.\n\nRegards,\nArpit Marketings\n${CFG.firmLine}`;
  const E = isNative() && window.Capacitor.Plugins && window.Capacitor.Plugins.EmailComposer;
  if (E) { await E.open({ to: [to], subject, body, attachments: b64 ? [{ type: 'base64', path: b64, name }] : [] }); return; }
  window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body + '\n')}`;
  toast(t('Attach the file from Downloads') + ': ' + name, 5000);
}
ACT.femail = async () => {
  const o = topOv(); if (!o || !o.pid) return; await peLoad();
  if (!pemailOf(o.pid)) { emailAsk(o.pid, () => sendMail(o.pid, o.title, o.b64, o.name).catch(e => toast(errMsg(e), 4000))); return; }
  try { await sendMail(o.pid, o.title, o.b64, o.name); } catch (e) { toast(errMsg(e), 4000); }
};
function emailAsk(pid, then) {
  pushOv(o => `<h3>✉ ${t('Email address')}</h3><p style="margin:-6px 0 10px;color:var(--mut)">${esc(pname(pid))}</p>
    <div class="field"><input id="pemx" type="email" inputmode="email" autocomplete="off" placeholder="name@gmail.com" value="${esc(pemailOf(pid))}"></div>
    <button class="btn full g" data-act="pemsave" data-id="${pid}">${t('Save')}${then ? ' & ' + t('send') : ''}</button>
    <p style="text-align:center;color:var(--mut);font-size:12px;margin-top:8px">${t('Kept for this party. Leave empty and save to remove it.')}</p>`, { sheet: true, then });
}
ACT.pemsave = el => { const o = topOv(); const pid = +el.dataset.id, e = ($('#pemx').value || '').trim().toLowerCase();
  if (e && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { toast(t('Check the email address')); return; }
  busy(el, async () => { await api.setPartyEmail(pid, e); (S.pemail = S.pemail || new Map()); if (e) S.pemail.set(pid, e); else S.pemail.delete(pid);
    const then = o.then; history.back(); const sm = document.getElementById('pem-' + pid); if (sm) sm.textContent = e || t('Add the email address');
    toast(t('Saved')); if (then && e) setTimeout(then, 150); }); };
ACT.pemail = el => { const pid = +el.dataset.id; peLoad().then(() => emailAsk(pid, null)); };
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
/* ---------------- short expiry: batches in stock expiring this month or in the next 6 months
   Month by month (soonest first); inside each month the biggest quantity first (owner, 16 Dec 2026).
   Owner: MRP, trade rate, landing cost and value (short_expiry_rate, owner-only - 13). Counter, salesmen, MRs: items, batches
   and quantities only, no rates or value. An MR sees only his own companies - the database decides. */
const monLabel = m => new Date(m + '-01T00:00:00').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
const expMY = d => d ? d.slice(5, 7) + '/' + d.slice(2, 4) : '';
const seMoney = () => isOwner();
const seCur = () => String(S.meta.asof || todayIso()).slice(0, 7);
const seMon = k => monLabel(k) + (k === seCur() ? ' · ' + t('this month') : '');
ACT.shortexp = async () => {
  const ov = pushOv(o => o.L ? drawShortExp(o) : ovHead(t('Short expiry list'), '') + `<main>${o.body || spinner()}</main>`, { m: 'all', q: '', co: '', srt: 'qd', se: true });
  try {
    const L = (await api.shortExpiry(seMoney())).map(r => ({ ...r, qty: +r.qty || 0, mrp: +r.mrp || 0, rate: +r.rate || 0, cost: 0 }));
    if (seMoney()) {
      try {
        const R = new Map((await api.shortExpiryRates()).map(r => [r.item_id + '|' + r.batch, r]));
        L.forEach(r => { const x = R.get(r.item_id + '|' + r.batch); if (x) { r.mrp = +x.mrp || 0; r.rate = +x.rate || 0; r.cost = +x.cost || 0; } });
      } catch (e) { /* 13 not run yet: MRP and rate still come with the list */ }
      L.forEach(r => { r.val = r.qty * (r.cost || r.rate); r.tval = r.qty * r.rate; });
    }
    ov.L = L;
  } catch (e) { ov.body = `<div class="card empty">${esc(/short_expiry|does not exist|schema cache/i.test(errMsg(e)) ? t('The short-expiry list is not switched on yet. Please tell the office.') : errMsg(e))}</div>`; }
  ov.redraw();
};
ACT.mshortexp = () => { history.back(); setTimeout(() => ACT.shortexp(), 80); };
const seOv = () => OV.slice().reverse().find(o => o.se);
const SE_SORT = () => [['qd', t('Qty: big → small')], ['qa', t('Qty: small → big')], ['az', 'A–Z'], ...(seMoney() ? [['vd', t('Value: high → low')]] : [])];
function seFilter(o) {
  const q = (o.q || '').trim().toUpperCase(), w = q.split(/\s+/).filter(Boolean);
  const by = { qd: (a, b) => b.qty - a.qty, qa: (a, b) => a.qty - b.qty, az: () => 0, vd: (a, b) => (b.val || 0) - (a.val || 0) }[o.srt] || ((a, b) => b.qty - a.qty);
  return o.L.filter(r => (o.m === 'all' || r.expiry.slice(0, 7) === o.m) && (!o.co || r.company === o.co) && (!w.length || w.every(x => (r.item_name + ' ' + r.company + ' ' + r.batch).toUpperCase().includes(x))))
    .sort((a, b) => a.expiry.slice(0, 7).localeCompare(b.expiry.slice(0, 7)) || by(a, b) || a.item_name.localeCompare(b.item_name) || a.batch.localeCompare(b.batch));
}
const seSum = (L, k) => L.reduce((a, r) => a + (r[k] || 0), 0);
function seRows(o) {
  const L = seFilter(o); if (!L.length) return `<div class="card empty">${t('Nothing expiring in this period.')}</div>`;
  const G = new Map(); L.forEach(r => { const k = r.expiry.slice(0, 7); if (!G.has(k)) G.set(k, []); G.get(k).push(r); });
  const $m = seMoney();
  return [...G.entries()].map(([k, R]) => `<div class="sec">⏳ ${seMon(k)} · ${R.length} ${t(R.length === 1 ? 'batch' : 'batches')} · ${$m ? inr(seSum(R, 'val')) : t('qty') + ' ' + num(seSum(R, 'qty'))}</div>
    <div class="list">${R.slice(0, 300).map(r => `<div class="row"><div class="m"><b>${esc(r.item_name)}</b><small>${esc(r.pack)} · ${esc(r.company)}</small>
      <small>Batch <b style="display:inline;color:var(--ink)">${esc(r.batch)}</b> · Exp ${expMY(r.expiry)}</small>${$m ? `<small>MRP ${fix2(r.mrp)} · ${t('Rate')} ${fix2(r.rate)}${r.cost ? ` · ${t('cost')} ${fix2(r.cost)}` : ''}</small>` : ''}</div>
      <div class="v"><b>${num(r.qty)}</b><small>${$m ? inr(r.val) : t('qty')}</small></div></div>`).join('')}${R.length > 300 ? `<p class="mut" style="text-align:center">${R.length - 300} ${t('more – in the PDF / Excel')}</p>` : ''}</div>`).join('');
}
function seHead(o) {
  const L = seFilter(o), $m = seMoney();
  return `<div class="card"><div class="phs"><div><small>${t('Batches')}</small><b>${L.length}</b></div><div><small>${t('Items')}</small><b>${new Set(L.map(r => r.item_id)).size}</b></div>
      ${$m ? `<div><small>${t('Value')}</small><b>${inr(seSum(L, 'val'))}</b><small>${t('at landing cost')}</small></div>` : `<div><small>${t('Qty')}</small><b>${num(seSum(L, 'qty'))}</b></div>`}</div>
      <div class="phl"><span>${$m ? t('At trade rate') + ' ' + inr(seSum(L, 'tval')) + ' · ' : ''}${t('Month by month – biggest quantity first')}</span></div></div>`;
}
function drawShortExp(o) {
  const months = [...new Set(o.L.map(r => r.expiry.slice(0, 7)))].sort(), cos = [...new Set(o.L.map(r => r.company))].sort();
  return ovHead(t('Short expiry list'), (isMr() ? (S.me.companies || []).join(', ') : t('All companies')) + ' · ' + t('as on') + ' ' + (S.meta.asof_label || '')) + `<main>
    <div id="seh">${seHead(o)}</div>
    <div class="btns" style="margin-bottom:10px"><button class="btn" data-act="sepdf">📄 PDF</button><button class="btn l" data-act="sexls">📊 Excel</button></div>
    <div class="search"><input data-in="seq" placeholder="🔍 ${t('Medicine, company or batch…')}" value="${esc(o.q)}" autocomplete="off"></div>
    ${cos.length > 1 ? `<div class="field" style="margin:0 0 10px"><select data-in="seco"><option value="">${isMr() ? t('All my companies') : t('All companies')} (${cos.length})</option>${cos.map(c => `<option value="${esc(c)}" ${o.co === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>` : ''}
    <div class="chips">${[['all', t('All months')], ...months.map(m => [m, seMon(m)])].map(([k, l]) => `<button class="chip ${o.m === k ? 'on' : ''}" data-act="sem" data-k="${k}">${l}</button>`).join('')}</div>
    <div class="chips">${SE_SORT().map(([k, l]) => `<button class="chip ${o.srt === k ? 'on' : ''}" data-act="sesrt" data-k="${k}">${l}</button>`).join('')}</div>
    <div id="sel">${seRows(o)}</div></main>`;
}
const seRedraw = o => { const l = $('#sel'), h = $('#seh'); if (l) l.innerHTML = seRows(o); if (h) h.innerHTML = seHead(o); };
ACT.sem = el => { const o = seOv(); if (!o) return; o.m = el.dataset.k; o.redraw(); };
ACT.sesrt = el => { const o = seOv(); if (!o) return; o.srt = el.dataset.k; o.redraw(); };
INP.seq = el => { const o = seOv(); if (!o) return; o.q = el.value; seRedraw(o); };
INP.seco = el => { const o = seOv(); if (!o) return; o.co = el.value; seRedraw(o); };
const seTitle = o => 'Short expiry' + (o.m === 'all' ? '' : ' ' + monLabel(o.m)) + (o.co ? ' – ' + o.co : isMr() ? ' – ' + (S.me.companies || []).join(', ') : '');
const seCols = () => seMoney() ? ['Expiry', 'Item', 'Pack', 'Company', 'Batch', 'Qty', 'MRP', 'Rate', 'Cost', 'Value at cost', 'Value at rate'] : ['Expiry', 'Item', 'Pack', 'Company', 'Batch', 'Qty'];
const seLine = (r, f) => [monLabel(r.expiry.slice(0, 7)), r.item_name, r.pack, r.company, r.batch, f.q(r.qty), ...(seMoney() ? [f.m(r.mrp), f.m(r.rate), f.m(r.cost), f.m(r.val), f.m(r.tval)] : [])];
ACT.sexls = el => {
  const o = seOv(); if (!o || !o.L) return; const L = seFilter(o), $m = seMoney(), r2 = n => Math.round((n || 0) * 100) / 100;
  busy(el, () => shareXlsx([['Short expiry', [['ARPIT MARKETINGS – ' + seTitle(o) + ' (stock as on ' + (S.meta.asof_label || '') + ')'], ['Month by month, biggest quantity first'], [],
    seCols(), ...L.map(r => seLine(r, { q: n => n, m: r2 })), [],
    ['', 'Total', '', '', L.length + ' batches', seSum(L, 'qty'), ...($m ? ['', '', '', Math.round(seSum(L, 'val')), Math.round(seSum(L, 'tval'))] : [])]],
    $m ? [10, 34, 10, 26, 13, 8, 9, 9, 9, 12, 12] : [10, 38, 10, 30, 14, 9]]], `Short_Expiry_${todayIso()}.xlsx`, seTitle(o)));
};
ACT.sepdf = el => {
  const o = seOv(); if (!o || !o.L) return; const L = seFilter(o), $m = seMoney();
  busy(el, async () => {
    await loadPdfLibs(); const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' }), sub = (isMr() ? (S.me.companies || []).join(', ') + '  ·  ' : '') + 'stock as on ' + (S.meta.asof_label || '');
    pdfHeader(doc, 'SHORT EXPIRY', sub);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(2, 51, 74);
    doc.text(`${seTitle(o)}: ${L.length} batches · ` + ($m ? `Rs. ${fix2(seSum(L, 'val'))} at landing cost · Rs. ${fix2(seSum(L, 'tval'))} at trade rate` : `${new Set(L.map(r => r.item_id)).size} items · total qty ${num(seSum(L, 'qty'))}`), 12, 36);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(90); doc.text('Month by month, biggest quantity first', 12, 40.5); doc.setTextColor(16, 35, 46);
    const right = Object.fromEntries([5, 6, 7, 8, 9, 10].map(i => [i, { halign: 'right' }]));
    window.autoTable(doc, {
      startY: 44, margin: { top: 33, left: 10, right: 10, bottom: 16 },
      head: [seCols().map(c => c.replace('Value at ', 'Val. '))], body: L.map(r => seLine(r, { q: num, m: fix2 })),
      styles: { fontSize: $m ? 7 : 8, cellPadding: 1.1, lineColor: [220, 225, 232], lineWidth: 0.1 }, headStyles: { fillColor: [2, 51, 74] }, alternateRowStyles: { fillColor: [243, 248, 249] },
      columnStyles: $m ? { ...right, 0: { cellWidth: 15 }, 1: { cellWidth: 44 }, 3: { cellWidth: 28 } } : { ...right, 0: { cellWidth: 20 }, 1: { cellWidth: 70 }, 3: { cellWidth: 45 } },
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
    <small>${mine ? '' : esc(o.lines + (o.lines === 1 ? ' item · ' : ' items · '))}${o.by_role === 'retailer' ? (mine ? t('by you') : 'by shop') : 'by ' + esc(o.by_name) + (o.by_role === 'mr' ? ' (MR)' : o.by_role === 'counter' ? ' (counter)' : '')} · ${whenShort(o.created_at)}${o.status === 'cancelled' && o.cancelled_by ? `<br><span class="down">✕ ${t('Cancelled by')} ${esc(o.cancelled_by)}${o.cancelled_at ? ' · ' + whenShort(o.cancelled_at) : ''}</span>` : ''}</small></div><div class="v">${!isShop() && S.ovals && S.ovals.get(o.id) ? `<b>${inr(S.ovals.get(o.id))}</b><br>` : ''}${!isShop() && o.status === 'billed' && S.obill && S.obill.has(o.id) ? `<small style="color:var(--tealT);font-weight:700">${t('billed')} ${inr(S.obill.get(o.id))}</small><br>` : ''}${stTag(o.status)}${!isShop() && S.bmap && S.bmap.get(o.id) ? `<br><span class="tag a">📦 ${S.bmap.get(o.id)} ${t('not supplied')}</span>` : ''}${!isShop() && o.status !== 'billed' && o.status !== 'cancelled' && holdOf(S.pmap.get(o.party_id)) ? '<br><span class="tag r">HOLD</span>' : ''}</div></div>`).join('')}</div>`;
}
ACT.order = async el => {
  const id = +el.dataset.id;
  const ov = pushOv(o => ovHead('Order', '') + `<main>${o.body || spinner()}</main>`);
  try {
    const os = await api.orders({ limit: 200 }); let o = os.find(x => x.id === id);
    if (!o) { const more = await api.orders({ limit: 1000 }); o = more.find(x => x.id === id); }
    const lines = await api.orderLines(id);
    ov.bounces = S.v6 ? await api.bounces({ order: id }).catch(() => []) : [];
    ov.edits = await api.orderEdits(id).catch(() => null);   // null: editing not switched on yet
    if (o && o.status === 'billed') { const bl = await api.billLines([id]).catch(() => []); ov.bl = new Map(bl.map(r => [r.item_id, r])); }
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
    <small style="color:var(--mut)">${esc(ptown(o.party_id))} · code ${o.party_id}<br>By ${esc(o.by_name)}${o.by_role === 'retailer' ? ' (shop)' : ''} · 🕒 ${whenFull(o.created_at)} (${ago(o.created_at)})${o.edited_at ? '<br>✏️ ' + t('Changed') + ' ' + whenShort(o.edited_at) : ''}${o.fawin_ref ? '<br>FA.WIN ref: <b>' + esc(o.fawin_ref) + '</b>' : ''}</small>
    ${o.note ? `<p style="background:var(--amber2);padding:8px 10px;border-radius:10px;margin:10px 0 0">📝 ${esc(o.note)}</p>` : ''}</div>
    <div class="sec">${L.length} item${L.length === 1 ? '' : 's'} · ${num(o.total_qty)} pcs</div>
    ${isMr() ? `<div class="card"><small style="color:var(--mut)">${t('POB of this order')} (${esc((S.me.companies || []).join(', '))})</small><div style="font-size:20px;font-weight:800">${inr(L.reduce((a, l) => a + lineVal(l), 0))}</div></div>` : ''}
    ${o.status === 'cancelled' && (o.cancel_reason || o.cancelled_by) ? `<div class="hold soft">✕ ${t('Cancelled')}${o.cancelled_by ? ' ' + t('by') + ' ' + esc(o.cancelled_by) : ''}${o.cancelled_at ? ' · ' + whenShort(o.cancelled_at) : ''}${o.cancel_reason ? `<br><b>${t('Reason')}:</b> ${esc(o.cancel_reason)}` : ''}</div>` : ''}
    ${ov.bl && ov.bl.size ? `<p class="mut" style="font-size:12.5px;margin:0 0 6px">${t('Billed qty from FA.WIN shown under each item.')}</p>` : ''}
    <div class="list">${L.map((l, i) => `<div class="row ${isMr() ? 'tap' : ''}" ${isMr() ? `data-act="mritem" data-id="${l.item_id}"` : ''}><div class="sno">${i + 1}</div><div class="m"><b>${esc(l.item_name)}</b>${blLine(ov, l)}<small>${esc(l.pack)}${!isShop() && S.stock.get(l.item_id) ? ' · stock ' + num(S.stock.get(l.item_id).qty) : ''}${isMr() && !ownItem(l.item_id) ? ' · ' + t('other company') : ''}${l.remark ? ' · ' + esc(l.remark) : ''}</small></div><div class="v"><b>${num(l.qty)}</b>${l.free ? `<small class="freet">+${num(l.free)} ${t('free')}</small>` : ''}${isMr() && lineVal(l) ? `<small>${inr(lineVal(l))}</small>` : ''}</div></div>`).join('')}</div>
    ${editsHtml(ov)}
    ${(ov.bounces || []).length ? `<div class="sec">📦 ${t('Not supplied')} (${ov.bounces.length})</div><div class="list">${ov.bounces.map(b => `<div class="row"><div class="m"><b>${esc(b.item_name)}</b><small>${esc(b.pack)} · ${t('ordered')} ${num(b.ordered_qty)}${b.billed_qty ? ' · ' + t('got') + ' ' + num(b.billed_qty) : ''}${b.bill_ref ? ' · ' + esc(b.bill_ref) : ''}</small></div><div class="v">${bounceTag(b)}</div></div>`).join('')}</div>` : ''}
    <div class="btns">
      ${seesAll() && o.status !== 'cancelled' && o.status !== 'billed' ? `<button class="btn g" data-act="ostat" data-st="pushed">Entered in FA.WIN</button><button class="btn" data-act="ostat" data-st="billed">Billed</button>` : ''}
      ${seesAll() && S.v6 && ['new', 'seen', 'pushed'].includes(o.status) ? `<button class="btn r" data-act="onotbilled">${t('Not billed – no stock')}</button>` : ''}
      <button class="btn wa" data-act="oshare">💬 ${t('Send')}</button>
      ${p && p.phone && !isShop() ? `<button class="btn l" data-act="call" data-tel="${phone91(p.phone)}">📞 Call party</button>` : ''}
      ${canEditOrder(o, ov) ? `<button class="btn l" data-act="oedit">✏️ ${t('Edit order')}</button>` : ''}
      ${canCancel ? `<button class="btn r" data-act="ocancel">${t('Cancel order')}</button>` : ''}
    </div></main>`;
}
ACT.oshare = () => { const ov = topOv(); const o = ov.order; const text = orderText(o, ov.lines, pname(o.party_id), ptown(o.party_id));
  pushOv(() => `<h3>${t('Send order')} #${o.order_no}</h3>${sendChoices()}<button class="btn full l" data-act="back" style="margin-top:8px">${t('Close')}</button>`, { sheet: true, text }); };
ACT.ocancel = async () => {
  const ov = topOv(), o = ov.order, late = o.status === 'pushed' || o.status === 'billed';
  const sub = [late ? t(o.status === 'billed' ? 'It is already billed in FA.WIN.' : 'It is already entered in FA.WIN.') : '', o.created_by !== (S.me && S.me.user_id) ? t('Whoever placed it will be told.') : ''].filter(Boolean).join(' ');
  const reason = await askCancel('order', t('Cancel order') + ' #' + o.order_no + '?', sub); if (reason === null) return;
  try { await api.cancelOrder(o.id, reason); }
  catch (e) { if (!(seesAll() && /not your order|already taken/i.test(errMsg(e)))) return toast(errMsg(e), 4500); try { await api.setOrderStatus(o.id, 'cancelled'); } catch (e2) { return toast(errMsg(e2), 4500); } }
  o.status = 'cancelled'; o.cancel_reason = reason; o.cancelled_by = S.me.name; ov.redraw(); toast(t('Order cancelled'));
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
      + (seesAll() ? `<button class="btn full l" style="margin-bottom:10px" data-act="billrep">📋 ${t('Order billing report')}</button>` : '')
      + `<button class="btn full g" style="margin-bottom:12px" data-act="pickparty" data-for="order">+ ${t('New order')}${seesAll() ? ' – ' + t('any party') : ''}</button>`
      + (isMr() ? '' : `<div class="chips">${[['party', '🏪 ' + t('By party – all orders together')], ['each', t('Each order')]].map(([k, l]) => `<button class="chip ${(S.f.ogrp || 'party') === k ? 'on' : ''}" data-act="ogrp" data-k="${k}">${l}</button>`).join('')}</div>`)
      + `<div class="search"><input data-in="oq" placeholder="🔍 ${t('Search shop, town, order no. or who ordered')}" value="${esc(S.f.oq || '')}" autocomplete="off"></div>`
      + trackSelect(os)
      + `<div id="olist">${(S.olast = { os, f, grp }, ordersBody())}</div>`;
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
  const ov = pushOv(o => ovHead(p.name, p.town + (p.track ? ' · ' + p.track : '')) + `<main>${o.body || spinner()}</main>`, { pid: id });
  if (canEmail()) peLoad().then(() => { const x = document.getElementById('pem-' + id); if (x) x.textContent = pemailOf(id) || t('Add the email address'); });
  try {
    const [snap, os, bl, allR, prs, bos, lrec] = await Promise.all([api.snapParty(id), api.orders({ party: id, limit: 10 }), api.bills({ party: id, limit: 10 }).catch(() => []), staffRemarks(),
      S.v6 ? api.promises({ party: id, limit: 30 }).catch(() => null) : null, S.v6 ? api.bounces({ party: id, status: ['open', 'available'] }).catch(() => null) : null,
      liveRole() ? api.liveReceipts(id).catch(() => []) : []]);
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
      ${duesCard(p, snap)}${paidCard(lrec)}
      <div id="pprom">${prs ? partyPromBlock(prs) : ''}</div>
      ${bos && bos.length ? `<div class="sec">📦 ${t('Not supplied – no stock')} (${bos.length})</div>${bos.some(b => b.status === 'available') ? `<button class="btn full g" style="margin-bottom:8px" data-act="breorder" data-party="${id}">🛒 ${t('Order the items back in stock')} (${bos.filter(b => b.status === 'available').length})</button>` : ''}${bounceRows(bos)}` : ''}
      ${canEmail() ? `<div class="list" style="margin-bottom:10px"><div class="row tap" data-act="pemail" data-id="${id}"><div class="m"><b>✉ ${t('Email address')}</b><small id="pem-${id}">${esc(pemailOf(id) || t('Add the email address'))}</small></div><div class="v">✏</div></div></div>` : ''}
      <div class="btns" style="margin-bottom:12px">${p.phone ? `<button class="btn l" data-act="call" data-tel="${phone91(p.phone)}">📞 Call</button>` : ''}
        ${+p.due_total > 0 && p.phone ? `<button class="btn wa" data-act="remind" data-id="${id}">💬 Due reminder</button>` : ''}</div>
      <div class="card"><h3>Business<span class="r">${SMN[p.sm_id] || ''}</span></h3><div class="buckets" style="grid-template-columns:repeat(3,1fr)">
        <div><small>Last 30 d</small><b>${num(biz[0])}</b></div><div><small>Avg/month before</small><b>${num(biz[1])}</b></div><div><small>Last year</small><b>${num(biz[2])}</b></div></div>
        <p style="margin:8px 0 0;color:var(--mut);font-size:13px">Last bill ${p.last_bill ? dmyY(p.last_bill) : '–'}${p.cash_party ? ' · cash party' : ''}</p></div>
      ${us.length ? `<div class="sec">Due to order now (${us.length})</div><div class="list">${us.slice(0, 15).map(u => { const c = S.cat.get(u[0]); return `<div class="row"><div class="m"><b>${esc(c.name)}</b><small>${esc(c.pack)} · usually ${u[1]} · last ${dmy(u[4])}</small></div></div>`; }).join('')}</div>` : ''}
      ${stop.length ? `<div class="sec">Stopped buying</div><div class="list">${stop.slice(0, 10).map(s => { const c = S.cat.get(s[0]); return `<div class="row"><div class="m"><b>${esc(c.name)}</b><small>${esc(c.pack)} · ${s[1] ? 'last ' + dmy(s[1]) : 'bought last year (' + s[2] + ')'}</small></div></div>`; }).join('')}</div>` : ''}
      <div class="sec">Pending bills</div>${pendList(snap, 8, id, rmk)}
      <div class="sec">Recent bills</div>${billRows(bl.slice(0, 10), rmk)}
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
  loadBuilderBounces(B);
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
    ov.rmk = isShop() ? {} : ((await staffRemarks().catch(() => ({})))[String(id)] || {});   // FA.WIN bill remarks - staff only (23 Dec)
    ov.L = L; ov.draw = drawStmt; ov.redraw();
  } catch (e) { ov.body = `<div class="card empty">${esc(errMsg(e))}</div>`; ov.redraw(); }
};
const stRmk = (ov, e) => (e[1] === 'Sale' && ov.rmk && ov.rmk[String(e[2])]) || '';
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
      ${d.rows.map(e => `<tr ${e[1] === 'Sale' ? `class="tap" data-act="billno" data-no="${esc(e[2])}" data-party="${ov.party}"` : ''}><td>${dmy(e[0])}</td><td>${esc(partic(e))}${stRmk(ov, e) ? `<br><small class="rmk">📝 ${esc(stRmk(ov, e))}</small>` : ''}</td><td class="n">${e[4] ? num2(e[4]) : ''}</td><td class="n">${e[5] ? num2(e[5]) : ''}</td><td class="n">${drcr(e[6])}</td></tr>`).join('')}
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
    d.rows.forEach(e => body.push([d10(e[0]), `${e[1]}${e[3] && !/^Inv No\./i.test(e[3]) ? ' - ' + e[3] : ''}${stRmk(ov, e) ? '\nRemark: ' + stRmk(ov, e) : ''}`, e[2], e[4] ? fix2(e[4]) : '', e[5] ? fix2(e[5]) : '', drcr(e[6])]));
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
function collForm(partyId, ed) {   // ed: an entry to change (23 Dec 2026)
  const modes = isShop() ? [['upi', 'UPI'], ['neft', 'Bank / NEFT']] : [['cash', 'Cash'], ['cheque', 'Cheque'], ['upi', 'UPI'], ['neft', 'NEFT']];
  pushOv(o => `<h3>${ed ? '✏ ' + t('Change payment entry') : t(isShop() ? 'Tell the office about your payment' : 'Record payment')}</h3><p style="margin:-6px 0 12px;color:var(--mut)">${esc(pname(partyId))}</p>
    <div class="field"><label>${t('Amount (₹)')}</label><input id="ca" type="number" inputmode="decimal" placeholder="0"></div>
    <div class="field"><label>${t('Paid by')}</label><div class="chips">${modes.map(([k, l], i) => `<button class="chip ${o.mode === k ? 'on' : ''}" data-act="cmode" data-k="${k}">${l}</button>`).join('')}</div></div>
    <div class="field"><label>${o.mode === 'cheque' ? 'Cheque no.' : o.mode === 'cash' ? 'Receipt no. (optional)' : 'UPI / bank reference no.'}</label><input id="cr" autocomplete="off"></div>
    <div class="field"><label>${t('Note (optional)')}</label><input id="cn" autocomplete="off" maxlength="200"></div>
    <button class="btn full g" data-act="csave">${t('Save')}</button>
    <p style="text-align:center;color:var(--mut);font-size:12.5px;margin:10px 0 0">${t(ed ? 'The office is told what was changed.' : 'The office checks it and enters it in FA.WIN.')}</p>`,
    { sheet: true, party: partyId, ed, mode: ed ? ed.mode : modes[0][0], keep: ed ? { a: String(+ed.amount), r: ed.ref || '', n: String(ed.note || '').replace(/(^| · )(edited|cancelled) by .*$/, '') } : null,
      after: o => { const a = $('#ca'); if (o.keep) { a.value = o.keep.a; $('#cr').value = o.keep.r; $('#cn').value = o.keep.n; } } });
}
ACT.cmode = el => { const o = topOv(); o.keep = { a: $('#ca').value, r: $('#cr').value, n: $('#cn').value }; o.mode = el.dataset.k; o.redraw(); };
ACT.csave = async el => {
  const o = topOv(); const amt = +$('#ca').value;
  if (!(amt > 0)) return toast('Enter the amount');
  el.disabled = true; el.textContent = 'Saving…';
  try {
    if (o.ed) { await api.editColl(o.ed.id, amt, o.mode, $('#cr').value.trim(), $('#cn').value.trim()); Object.assign(o.ed, { amount: amt, mode: o.mode, ref: $('#cr').value.trim() }); history.back(); toast(t('Payment entry changed')); }
    else { await api.logCollection(o.party, amt, o.mode, $('#cr').value.trim(), $('#cn').value.trim());
    geo('payment', o.party, MODE[o.mode] + ' ' + amt);
    history.back(); toast(t('Saved – the office will see it')); }
    if (S.tab === 'coll' && OV.length <= 1) setTimeout(render, 100);
    setTimeout(() => { const mp = OV.find(x => x.mypay); if (mp) loadMyPay(mp); }, 150);
  } catch (e) { el.disabled = false; el.textContent = 'Save'; toast(errMsg(e), 4500); }
};
const MODE = { cash: 'Cash', cheque: 'Cheque', upi: 'UPI', neft: 'NEFT' };
const CST = { new: '<span class="tag a">To enter</span>', entered: '<span class="tag g">Entered</span>', cancelled: '<span class="tag x">Cancelled</span>' };
VIEW.coll = async m => {
  const f = S.f.cst || 'new';
  m.innerHTML = (isSm() ? '<button class="btn full g" style="margin-bottom:12px" data-act="pickparty" data-for="coll">+ Record payment</button>' : '') +
    (isSm() || seesAll() ? `<button class="btn full l" style="margin-bottom:12px" data-act="colltrack">🗺️ ${t('Collection by track – date-wise')}</button>` : '') +
    `<div class="chips">${[['new', 'To enter'], ['entered', 'Entered'], ['all', 'All']].map(([k, l]) => `<button class="chip ${f === k ? 'on' : ''}" data-act="cst" data-k="${k}">${l}</button>`).join('')}</div><div id="cl">${spinner()}</div>`;
  try {
    const cs = await api.collections({ status: f === 'all' ? null : [f], limit: 300 });
    const tot = cs.reduce((a, c) => a + (c.status !== 'cancelled' ? +c.amount : 0), 0);
    const hand = cashInHand(cs.filter(c => c.status === 'new'));
    $('#cl').innerHTML = hand + (cs.length ? `<div class="sec">${cs.length} entries · ${inr(tot)}</div>${collRows(cs)}` : '<div class="card empty">Nothing here.</div>');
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
    <div class="btns">${isOwner() && c.status !== 'entered' && c.status !== 'cancelled' ? `<button class="btn g" data-act="cstat" data-id="${c.id}" data-st="entered">Entered in FA.WIN</button>` : ''}
      ${canCancelColl(c) ? `<button class="btn l" data-act="cedit" data-id="${c.id}">✏ ${t('Edit')}</button><button class="btn r" data-act="ccancel" data-id="${c.id}">${t('Cancel entry')}</button>` : ''}<button class="btn l" data-act="back">${t('Close')}</button></div>
    ${c.edits ? `<p class="mut" style="font-size:12.5px;margin:8px 0 0">✏ ${t('Changed')} ${c.edits}× · ${esc(c.edited_by || '')}</p>` : ''}
    ${!seesAll() ? `<p class="mut" style="font-size:12.5px;margin:8px 0 0">${t('You can change or cancel your own entry on the same day, until the office enters it. After that, ask the office.')}</p>` : ''}`, { sheet: true });
};
ACT.cedit = el => { const c = (S.f.colls || []).find(x => x.id === +el.dataset.id); if (!c) return; history.back(); setTimeout(() => collForm(c.party_id, c), 80);
};
ACT.cstat = async el => { try { await api.setCollStatus(+el.dataset.id, el.dataset.st); history.back(); toast('Saved'); setTimeout(render, 100); } catch (e) { toast(errMsg(e), 4000); } };

/* ================= SALESMAN home ================= */
function kpi(label, val, sub, cls = '') { return `<div class="kpi"><small>${label}</small><b>${val}</b>${sub ? `<em class="${cls}">${sub}</em>` : ''}</div>`; }
function vsLast(a, b) { const p = pct(a, b); return p === null ? ['', ''] : [(p >= 0 ? '▲ ' : '▼ ') + Math.abs(p) + '% vs last month', p >= 0 ? 'up' : 'down']; }
VIEW.today = m => {
  const d = S.smSnap || { due: [0, 0, 0, 0], call: [], over: [], silent: [] }; const [vs, cls] = vsLast(d.mtd, d.pm);
  const due = d.due.reduce((a, b) => a + b, 0);
  const prow = (id, right) => { const p = S.pmap.get(id); return p ? `<div class="row tap" data-act="party" data-id="${id}"><div class="m"><b>${esc(p.name)}</b><small>${esc(p.town)}</small></div><div class="v">${right}</div></div>` : ''; };
  const L = liveMine();
  m.innerHTML = `<div class="kpis">${kpi(t('Sales today'), inr(L ? L.sales : d.today), L ? `${liveBadge()} · ${t('Collected')} ${inr(L.coll)}` : '')}${kpi(t('This month'), inr(d.mtd), vs, cls)}${kpi(t('Collected this month'), inr(d.cmtd))}${kpi(t('Dues of my parties'), inr(due), '90+ days ' + inr(d.due[3]), d.due[3] ? 'down' : '')}</div>
    <div class="btns" style="margin-bottom:6px"><button class="btn g" data-act="pickparty" data-for="order">🛒 ${t('New order')}</button><button class="btn" data-act="pickparty" data-for="coll">💵 ${t('Payment')}</button></div>
    <div id="duty"></div>
    <div class="btns" style="margin:4px 0 6px"><button class="btn l" data-act="duelist">📋 ${t('Due list by track')}</button><button class="btn l" data-act="tab" data-tab="scheme">🎁 ${t('Schemes')}</button></div>
    <button class="btn full l" style="margin:0 0 6px" data-act="shortexp">⏳ ${t('Short expiry list')} – ${t('next 6 months')}</button>
    <div id="gbx">${gbCache ? gbHomeHtml(gbCache.rows) : ''}</div>
    <div id="plan">${spinner()}</div>
    <div class="sec">${t('Call today – items due')} (${d.call.length})</div>${d.call.length ? `<div class="list">${d.call.slice(0, 25).map(([id, n]) => prow(id, `<b>${n}</b><small>${t('items due')}</small>`)).join('')}</div>` : `<div class="card empty">${t('Nothing due today.')}</div>`}
    <div class="sec">${t('Collect – over 90 days')}</div>${d.over.length ? `<div class="list">${d.over.slice(0, 15).map(([id, a]) => prow(id, `<b class="down">${inr(a)}</b>`)).join('')}</div>` : '<div class="card empty">No 90+ day dues 👍</div>'}
    <div class="sec">${t('No bill for 30+ days')}</div>${d.silent.length ? `<div class="list">${d.silent.slice(0, 20).map(([id, dt]) => prow(id, `<small>last ${dmyY(dt)}</small>`)).join('')}</div>` : '<div class="card empty">All parties active.</div>'}`;
  drawPlan(); drawDuty(); drawGbHome(); trackResume();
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

/* ================= PURCHASE BILLS (owner 2 Jan 2027: photo of a supplier's bill -> AIOCD CSV for FA.WIN) =================
   When goods come the checker photographs the supplier's bill (every page). The FA.WIN server program (live_sync.ps1) has
   it read by AI (Claude or Gemini - the key stays on that PC) within about a minute. The checker then checks each line
   against the goods: every line is linked to the FA.WIN item (from the name, pack, company and what this supplier sold us
   before, with FA.WIN's own supplier item codes), the maths of each line and the bill total are checked, and he corrects
   what the AI misread. Saving makes the CSV in the AIOCD layout FA.WIN imports - the same as the files some suppliers send
   (app/tests/purchase_test.py rebuilds Rajiv Lochan's 691/26/S/6300 exactly). It is saved in C:\ARPIT\purchase on the
   FA.WIN PC and owner / counter can download it here. Checker, counter and owner only (27_purchase.sql). */
const isChecker = () => !!S.me && S.me.role === 'checker';
const pbRole = () => isChecker() || seesAll();
const PB = { list: null, sup: null, si: new Map(), codes: new Map(), idx: null, sid: null };
const r2 = v => Math.round(((+v || 0) + Number.EPSILON) * 100) / 100;
const f2 = v => r2(v).toFixed(2);
const cTxt = v => String(v == null ? '' : v).replace(/[,\r\n"]+/g, ' ').replace(/[^\x20-\x7E]/g, '').replace(/\s+/g, ' ').trim();
const pbDmy = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? m[3] + m[2] + m[1] : ''; };
const MON3 = 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC';
function expIso(e) {   // "09/28", "9/2028", "SEP-28", "2028-09-01" -> "2028-09"
  const s = String(e || '').trim().toUpperCase(); let m;
  if ((m = /^(\d{4})-(\d{1,2})/.exec(s))) return m[1] + '-' + m[2].padStart(2, '0');
  if ((m = /^(\d{1,2})\s*[\/\-. ]\s*(\d{2}|\d{4})$/.exec(s)) && +m[1] >= 1 && +m[1] <= 12) return (m[2].length === 2 ? '20' + m[2] : m[2]) + '-' + m[1].padStart(2, '0');
  if ((m = /^([A-Z]{3})[A-Z]*\s*[\/\-. ']?\s*(\d{2}|\d{4})$/.exec(s)) && MON3.indexOf(m[1]) % 3 === 0) return (m[2].length === 2 ? '20' + m[2] : m[2]) + '-' + String(MON3.indexOf(m[1]) / 3 + 1).padStart(2, '0');
  if ((m = /^(\d{2})(\d{2})(\d{4})$/.exec(s))) return m[3] + '-' + m[2];   // 01092028 (AIOCD)
  return '';
}
const expC = e => { const x = expIso(e); return x ? '01' + x.slice(5, 7) + x.slice(0, 4) : ''; };
const expShow = e => { const x = expIso(e); return x ? x.slice(5, 7) + '/' + x.slice(2, 4) : String(e || ''); };
function dateIso(s) {   // "19/12/2026", "19-12-26", "2026-12-19" -> "2026-12-19"
  const t = String(s || '').trim(); let m;
  if ((m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t))) return m[1] + '-' + m[2] + '-' + m[3];
  if ((m = /^(\d{1,2})[\/\-. ](\d{1,2})[\/\-. ](\d{2}|\d{4})$/.exec(t))) return (m[3].length === 2 ? '20' + m[3] : m[3]) + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  return '';
}
// one bill line -> amounts; GST half CGST, half SGST (IGST for a supplier outside Chhattisgarh)
function pbCalc(l, igst) {
  const g = r2((+l.qty || 0) * (+l.rate || 0)), d = r2(g * (+l.disc || 0) / 100), tx = r2(g - d), gp = +l.gst || 0;
  const c = igst ? 0 : r2(tx * gp / 200), i = igst ? r2(tx * gp / 100) : 0;
  return { g, d, tx, c, s: c, i, net: r2(tx + c + c + i) };
}
function pbTotals(L, igst) {
  const T = { g: 0, d: 0, tx: 0, c: 0, s: 0, i: 0 };
  L.forEach(l => { const a = pbCalc(l, igst); Object.keys(T).forEach(k => { T[k] += a[k]; }); });
  Object.keys(T).forEach(k => { T[k] = r2(T[k]); }); T.net = r2(T.tx + T.c + T.s + T.i); return T;
}
// AIOCD purchase-invoice CSV: rows H (bill), T (one per line), F (totals); 31 fields each, no quotes, "\n" line ends.
// Tax pairs on a T row: 22/23 CGST, 26/27 SGST; IGST is put in 28/29 (no inter-state sample yet - to confirm in FA.WIN)
function aiocdCsv(h, L, igst) {
  const row = a => { a = a.slice(); while (a.length < 31) a.push(''); return a.join(','); };
  const num = v => (+v || 0) % 1 ? f2(v) : String(+v || 0);
  const sup = cTxt(h.supplier), d0 = pbDmy(h.inv_date);
  const out = [row(['H', '1', cTxt(h.inv_no), d0, '', d0, '', '0', '', pbDmy(h.due_date), cTxt(h.transport), '', pbDmy(h.lr_date) || d0, cTxt(h.lr_no) || '-', '0', '0'])];
  for (const l of L) {
    const a = pbCalc(l, igst), gp = +l.gst || 0;
    out.push(row(['T', 'SNF', sup, cTxt(l.code), '', cTxt(l.name), cTxt(l.pack), cTxt(l.company), cTxt(l.batch), expC(l.exp),
      '0.00', f2(l.rate), f2(l.mrp), '0', '', num(l.qty), num(l.free), '0', '0', f2(l.disc), f2(a.d), f2(a.tx),
      f2(igst ? 0 : gp / 2), f2(a.c), '0.00', '0.00', f2(igst ? 0 : gp / 2), f2(a.s), f2(igst ? gp : 0), f2(a.i), cTxt(l.hsn)]));
  }
  const T = pbTotals(L, igst), billNet = +h.net;
  const net = h.net != null && h.net !== '' && billNet > 0 && Math.abs(billNet - T.net) < 5 ? r2(billNet) : Math.round(T.net);
  out.push(row(['F', f2(T.g), '0', f2(T.d), f2(T.c), '0.00', f2(T.s), f2(T.i), '', '', '0.00', '', '0.00', '', '0', '', '0', '0.00', '0', '0', f2(net - T.net), f2(net)]));
  return out.join('\n') + '\n';
}
const pbFile = (sup, inv) => (String(sup || 'SUPPLIER').toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '').split('_').slice(0, 3).join('_') +
  '_' + (String(inv || 'BILL').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'BILL') + '.csv');

// ---- linking a bill line to the FA.WIN item
const PBW = { TABLET: 'TAB', TABLETS: 'TAB', TABS: 'TAB', CAPSULE: 'CAP', CAPSULES: 'CAP', CAPS: 'CAP', SYRUP: 'SYP', SYR: 'SYP', SUSPENSION: 'SUSP',
  INJECTION: 'INJ', OINTMENT: 'OINT', CREAM: 'CRM', DROPS: 'DROP', SOFTGEL: 'SG', SACHET: 'SACH', SACHETS: 'SACH', POWDER: 'PWD', LOTION: 'LOT',
  SOLUTION: 'SOL', SHAMPOO: 'SHAMP', GEL: 'GEL', SPRAY: 'SPRAY', JELLY: 'JELLY', SOAP: 'SOAP' };
const pbToks = s => String(s || '').toUpperCase().replace(/([A-Z])(\d)/g, '$1 $2').replace(/(\d)([A-Z])/g, '$1 $2').replace(/\.(?!\d)/g, ' ')
  .replace(/(^|[^0-9])\./g, '$1 ').replace(/[^A-Z0-9.]+/g, ' ').trim().split(/\s+/).filter(Boolean).map(w => PBW[w] || w);
const packKey = p => String(p || '').toUpperCase().replace(/\*/g, 'X').replace(/[^0-9X]/g, '');
const pbSq = T => T.join('');   // name without spaces: "DEMO GLOW FACEWASH" = "DEMOGLOW FACE WASH"
function pbBig(x) { const m = new Map(); for (let k = 0; k < x.length - 1; k++) { const b = x.substr(k, 2); m.set(b, (m.get(b) || 0) + 1); } return m; }
function pbDice(A, B) {   // letter-pair likeness 0..1: spacing and a misread letter or two do not matter much
  if (!A.n || !B.n) return 0; let hit = 0; for (const [b, c] of A.m) { const d = B.m.get(b); if (d) hit += Math.min(c, d); } return 2 * hit / (A.n + B.n);
}
function pbKey(r) { if (!r._pk) { const T = r._pt || (r._pt = pbToks(r.name)), q = pbSq(T); r._pk = { q, m: pbBig(q), n: Math.max(0, q.length - 1), nums: new Set(T.filter(w => /\d/.test(w))) }; } return r._pk; }
function pbIndex() {   // by first word and by the first 4 letters of the name without spaces
  if (PB.idx && PB.idxN === (S.catList || []).length) return PB.idx;
  const m = new Map(), add = (k, r) => { if (!k) return; if (!m.has(k)) m.set(k, new Set()); m.get(k).add(r); };
  for (const r of S.catList || []) { r._pt = pbToks(r.name); r._pk = null; add('w:' + (r._pt[0] || ''), r); add('p:' + pbSq(r._pt).slice(0, 4), r); }
  PB.idxN = (S.catList || []).length; return (PB.idx = m);
}
function pbScore(a, r) {
  const k = pbKey(r); let s = 6 * pbDice(a.k, k);
  if (a.k.nums.size && k.nums.size) { for (const w of a.k.nums) s += k.nums.has(w) ? 1.5 : -1.5; for (const w of k.nums) if (!a.k.nums.has(w)) s -= 1.5; }
  else s -= 0.5 * (a.k.nums.size + k.nums.size) * (a.k.nums.size && k.nums.size ? 1 : 0.5);
  if (a.pk && a.pk === packKey(r.pack)) s += 1.5;
  if (a.co && String(r.company || '').toUpperCase().split(/\s+/)[0] === a.co) s += 1;
  if (PB.si.has(r.item_id)) s += 1.5;
  if (r.active === false) s -= 1;
  return s;
}
function pbQuery(l) {
  const t = pbToks(l.name), q = pbSq(t);
  return { t, k: { q, m: pbBig(q), n: Math.max(0, q.length - 1), nums: new Set(t.filter(w => /\d/.test(w))) }, pk: packKey(l.pack), co: String(l.company || '').toUpperCase().split(/\s+/)[0] || '' };
}
function pbMatch(l) {
  const byCode = l.code && PB.codes.get(String(l.code).toUpperCase().trim());
  if (byCode && S.cat.has(byCode)) return { id: byCode, sc: 20, sure: true };
  const a = pbQuery(l); if (!a.t.length) return { id: null, sc: 0 };
  const idx = pbIndex(), pool = new Set([...(idx.get('w:' + a.t[0]) || []), ...(idx.get('p:' + a.k.q.slice(0, 4)) || [])]);
  let best = null, bs = -99, second = -99;
  for (const r of pool) { const s = pbScore(a, r); if (s > bs) { second = bs; bs = s; best = r; } else if (s > second) second = s; }
  if (!best || bs < 4) return { id: null, sc: bs };
  return { id: best.item_id, sc: bs, sure: bs >= 6.5 && bs - second >= 1.5 };
}
async function pbSupItems(sid) {
  if (PB.sid === sid) return;
  PB.sid = sid; PB.si = new Map(); PB.codes = new Map();
  if (!sid) return;
  try {
    const R = await api.supplierItems(sid);
    R.forEach(r => { PB.si.set(r.item_id, r); if (r.code) PB.codes.set(String(r.code).toUpperCase().trim(), r.item_id); });
  } catch (e) { }
}
const pbCode = id => { const si = PB.si.get(id); return si && si.code ? si.code : 'AM' + id; };   // supplier's own code FA.WIN knows, else a fixed one

// AI answer -> lines the checker works on
function pbFromAi(ai, scan) {
  const H = (ai && ai.header) || {}, T = (ai && ai.totals) || {};
  const nz = v => (v === null || v === undefined || v === '' ? null : +String(v).replace(/[^0-9.\-]/g, ''));
  const hdr = { supplier: scan.supplier_name, inv_no: H.invoice_no || '', inv_date: dateIso(H.invoice_date) || todayIso(), due_date: dateIso(H.due_date) || '',
    transport: H.transport || '', lr_no: H.lr_no || '', lr_date: dateIso(H.lr_date) || '', net: nz(T.net) };
  const L = ((ai && ai.lines) || []).map(x => {
    const qty = nz(x.qty) || 0, rate = nz(x.rate) || 0, g = qty * rate;
    let disc = nz(x.disc_pct); if (disc == null && nz(x.disc_amt) && g) disc = r2(nz(x.disc_amt) / g * 100);
    let gst = nz(x.gst_pct); if (gst == null) gst = (nz(x.cgst_pct) || 0) + (nz(x.sgst_pct) || 0) + (nz(x.igst_pct) || 0) || null;
    const tx = nz(x.taxable);
    if (gst == null && tx) gst = r2(((nz(x.cgst) || 0) + (nz(x.sgst) || 0) + (nz(x.igst) || 0)) / tx * 100);
    const l = { ai: [x.name, x.pack, x.company].filter(Boolean).join(' · '), aiName: x.name || '', aiPack: x.pack || '', aiCo: x.company || '', code: String(x.code || '').trim().slice(0, 40),
      batch: String(x.batch || '').trim(), exp: expShow(x.expiry), hsn: String(x.hsn || '').replace(/\D/g, ''), qty, free: nz(x.free) || 0, rate,
      mrp: nz(x.mrp) || 0, disc: disc || 0, gst: gst == null ? 5 : gst, billTx: tx, ok: false };
    const m = pbMatch({ name: l.aiName, pack: l.aiPack, company: l.aiCo, code: x.code });
    l.item = m.id; l.sure = !!m.sure;
    return l;
  });
  return { hdr, L };
}
// a line as it goes into the CSV: name, pack, quantity and rate exactly as on the supplier's bill (like a supplier's own file -
// FA.WIN's import turns the supplier's boxes into its own packs, e.g. 15 x 20X10 = 300 strips of 10); the item code is the
// supplier's code FA.WIN already knows for the linked item, else a fixed AM<item> code. Lines added by hand: the FA.WIN item.
function pbOut(l) {
  const r = l.item && S.cat.get(l.item);
  const code = l.code || (r ? pbCode(r.item_id) : '');
  return Object.assign({}, l, l.aiName ? { code, name: l.aiName, pack: l.aiPack, company: l.aiCo } : r ? { code, name: r.name, pack: r.pack, company: r.company } : { code });
}

// ---- photo -> small JPEG (long side 1600 px) for reading
async function pbShrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(t('Not a photo'))); i.src = url; });
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/jpeg', 0.85).split(',')[1];
  } finally { URL.revokeObjectURL(url); }
}

// ---- list
const PBST = { uploading: ['⏫', 'Sending'], new: ['⏳', 'Waiting to be read'], reading: ['🔎', 'Being read'], read: ['✏️', 'Ready to check'],
  failed: ['⚠', 'Could not read'], checked: ['✅', 'CSV ready'], imported: ['📥', 'Imported in FA.WIN'], cancelled: ['✖', 'Cancelled'] };
async function pbLoad() {
  try { PB.list = await api.pbList(); PB.err = ''; }
  catch (e) { PB.err = /purchase_scans|schema cache|does not exist/i.test(errMsg(e)) ? t('Not switched on yet. Please tell the office.') : errMsg(e); PB.list = PB.list || []; }
}
function pbListHtml() {
  if (PB.err) return `<div class="card empty">${esc(PB.err)}</div>`;
  if (!PB.list) return spinner();
  const L = PB.list.filter(s => s.status !== 'cancelled');
  const row = s => { const [i, l] = PBST[s.status] || ['', s.status];
    return `<div class="row tap" data-act="pbopen" data-id="${s.id}"><div class="m"><b>${esc(s.supplier_name || t('Supplier'))}</b>
      <small>${i} ${t(l)}${s.inv_no ? ' · ' + t('Bill') + ' ' + esc(s.inv_no) : ''} · ${esc(dmy(String(s.created_at).slice(0, 10)))} ${esc(timeOnly(s.created_at))}${s.pages > 1 ? ' · ' + s.pages + ' ' + t('pages') : ''}${s.status === 'failed' && s.error ? `<br><span class="down">${esc(s.error)}</span>` : ''}${s.status === 'checked' || s.status === 'imported' ? `<br>${t('Checked by')} ${esc(s.checked_by || '')}${s.server_saved_at ? ' · ' + t('on the FA.WIN PC') : ''}` : ''}</small></div>
      <div class="v">${s.net ? `<b>${inr(s.net)}</b>` : ''}${seesAll() && (s.status === 'checked' || s.status === 'imported') ? `<button class="btn sm" data-act="pbcsv" data-id="${s.id}">⬇ CSV</button>` : ''}</div></div>`; };
  return (L.length ? `<div class="list">${L.map(row).join('')}</div>` : `<div class="card empty">${t('No purchase bills yet. Tap “New purchase bill” when goods come.')}</div>`);
}
VIEW.pbills = m => {
  m.innerHTML = `<button class="btn full" data-act="pbnew" style="margin-bottom:12px">📷 ${t('New purchase bill')}</button><div id="pbl">${pbListHtml()}</div>`;
  if (!PB.list) pbLoad().then(pbRedraw);
};
function pbRedraw() {
  const x = $('#pbl'); if (x) x.innerHTML = pbListHtml();
  const o = OV.find(v => v.pbl); if (o) o.redraw();
}
ACT.mpbills = () => { history.back(); setTimeout(() => { pushOv(o => ovHead(t('Purchase bills'), t('Photo → AIOCD CSV for FA.WIN')) + `<main>${pbListHtml()}</main>`, { pbl: true }); pbLoad().then(pbRedraw); }, 80); };
// bills being read: look again every 15 seconds while the list is on screen
setInterval(() => {
  if (!S.me || !pbRole() || document.visibilityState !== 'visible' || !PB.list) return;
  const onList = (isChecker() && S.tab === 'pbills' && !OV.length) || (OV.length && topOv().pbl);
  if (onList && PB.list.some(s => ['uploading', 'new', 'reading'].includes(s.status))) pbLoad().then(pbRedraw);
}, 15000);

// ---- new bill: supplier + photos
ACT.pbnew = async () => {
  if (!PB.sup) { try { PB.sup = await api.suppliers(); } catch (e) { return toast(errMsg(e), 4000); } }
  const o = pushOv(o => `<h3>📷 ${t('New purchase bill')}</h3>
    <label class="lab">${t('Supplier')}</label>
    ${o.sup ? `<div class="row" style="padding:8px 0"><div class="m"><b>${esc(o.sup.name)}</b><small>${esc(o.sup.town || '')}${o.sup.igst ? ' · IGST' : ''}</small></div><div class="v"><button class="btn sm l" data-act="pbsupclr">${t('Change')}</button></div></div>`
      : `<input class="inp" data-in="pbsup" placeholder="${t('Type the supplier name')}" value="${esc(o.q || '')}" autocomplete="off"><div class="list" id="pbsupl">${pbSupRows(o.q)}</div>`}
    <label class="lab" style="margin-top:10px">${t('Photos of the bill')} (${o.pages.length})</label>
    <div class="pbthumbs">${o.pages.map((p, i) => `<div class="pbthumb"><img src="data:image/jpeg;base64,${p}" alt=""><button data-act="pbdelpg" data-i="${i}">✕</button></div>`).join('')}</div>
    <p class="mut" style="font-size:12.5px;margin:6px 0 8px">${t('Whole page, flat, in good light. Add every page of the bill.')}</p>
    <div style="display:flex;gap:8px;margin-bottom:10px">
      <label class="btn l" style="flex:1;text-align:center">📷 ${t(o.pages.length ? 'Next page' : 'Take photo')}<input type="file" accept="image/*" capture="environment" class="pbfile" hidden></label>
      <label class="btn l" style="flex:1;text-align:center">🖼 ${t('From gallery')}<input type="file" accept="image/*" multiple class="pbfile" hidden></label>
    </div>
    <button class="btn full" data-act="pbsend" ${o.sup && o.pages.length && !o.busy ? '' : 'disabled'}>${o.busy ? esc(o.busy) : t('Send for reading')}</button>`,
    { sheet: true, pages: [], sup: null, q: '', after: o => o.el.querySelectorAll('.pbfile').forEach(inp => { inp.onchange = () => pbAddFiles(o, inp.files); }) });
  return o;
};
function pbSupRows(q) {
  const w = String(q || '').toUpperCase().split(/\s+/).filter(Boolean);
  if (!w.length) return '';
  const R = (PB.sup || []).filter(s => w.every(x => (s.name + ' ' + s.town).toUpperCase().includes(x))).slice(0, 8);
  return R.map(s => `<div class="row tap" data-act="pbsuppick" data-id="${s.supplier_id}"><div class="m"><b>${esc(s.name)}</b><small>${esc(s.town || '')}</small></div></div>`).join('') || `<div class="row"><div class="m"><small>${t('No supplier found')}</small></div></div>`;
}
INP.pbsup = el => { const o = topOv(); o.q = el.value; const x = $('#pbsupl'); if (x) x.innerHTML = pbSupRows(o.q); };
ACT.pbsuppick = el => { const o = topOv(); o.sup = (PB.sup || []).find(s => s.supplier_id === +el.dataset.id) || null; o.redraw(); };
ACT.pbsupclr = () => { const o = topOv(); o.sup = null; o.redraw(); };
ACT.pbdelpg = el => { const o = topOv(); o.pages.splice(+el.dataset.i, 1); o.redraw(); };
async function pbAddFiles(o, files) {
  const F = Array.from(files || []); if (!F.length) return;
  o.busy = t('Preparing photo…'); o.redraw();
  try { for (const f of F) { if (o.pages.length >= 8) { toast(t('8 pages at most'), 3000); break; } o.pages.push(await pbShrink(f)); } }
  catch (e) { toast(errMsg(e), 3500); }
  o.busy = ''; o.redraw();
}
ACT.pbsend = async () => {
  const o = topOv(); if (!o.sup || !o.pages.length || o.busy) return;
  o.busy = t('Sending…'); o.redraw();
  try {
    await api.pbCreate({ supplier_id: o.sup.supplier_id, supplier_name: o.sup.name }, o.pages, (i, n) => { o.busy = t('Sending') + ` ${i}/${n}…`; o.redraw(); });
    history.back(); toast(t('Sent. It is read in about a minute – you get a notification.'), 4500);
    await pbLoad(); pbRedraw();
  } catch (e) { o.busy = ''; o.redraw(); toast(errMsg(e), 5000); }
};

// ---- open a bill
ACT.pbopen = async el => {
  const id = +el.dataset.id, s = (PB.list || []).find(x => x.id === id);
  if (s && ['uploading', 'new', 'reading'].includes(s.status)) return toast(t('Being read – it takes about a minute. The FA.WIN office PC must be on.'), 4000);
  let scan; try { scan = await api.pbGet(id); } catch (e) { return toast(errMsg(e), 4000); }
  if (scan.status === 'failed') return pbFailed(scan);
  await pbSupItems(scan.supplier_id);
  if (!PB.sup) { try { PB.sup = await api.suppliers(); } catch (e) { PB.sup = []; } }
  const sup = PB.sup.find(x => x.supplier_id === scan.supplier_id), igst = !!(sup && sup.igst);
  const d = scan.final && scan.final.L ? { hdr: scan.final.hdr, L: scan.final.L } : pbFromAi(scan.ai, scan);
  const ro = !['read', 'checked'].includes(scan.status) || !pbRole();
  pushOv(pbCheckHtml, { scan, d, igst, ro, pbchk: true });
};
function pbFailed(scan) {
  pushOv(() => `<h3>⚠ ${t('Could not read this bill')}</h3><p style="margin:-4px 0 10px">${esc(scan.error || '')}</p>
    <p class="mut" style="font-size:13px">${t('Try again, or take clearer photos (whole page, flat, good light) as a new bill.')}</p>
    <div class="list"><div class="row tap" data-act="pbretry" data-id="${scan.id}"><div class="m"><b>🔁 ${t('Try reading again')}</b></div></div>
    <div class="row tap" data-act="pbcancel" data-id="${scan.id}"><div class="m"><b>✖ ${t('Cancel this bill')}</b></div></div></div>`, { sheet: true });
}
ACT.pbretry = async el => { try { await api.pbUpdate(+el.dataset.id, { status: 'new', error: null }); history.back(); await pbLoad(); pbRedraw(); toast(t('Sent again.')); } catch (e) { toast(errMsg(e), 4000); } };
ACT.pbcancel = async el => { if (!confirm(t('Cancel this purchase bill?'))) return; try { await api.pbUpdate(+el.dataset.id, { status: 'cancelled' }); closeAll(); await pbLoad(); pbRedraw(); } catch (e) { toast(errMsg(e), 4000); } };

// line warnings: no FA.WIN item / item to check / batch, expiry / the line's amount differs from the bill's
function pbWarn(l, igst) {
  const w = [], a = pbCalc(l, igst);
  if (!l.item) w.push(['r', t('No FA.WIN item')]); else if (!l.sure && !l.ok) w.push(['y', t('Check the item')]);
  if (!l.batch) w.push(['r', t('Batch missing')]);
  const x = expIso(l.exp); if (!x) w.push(['r', t('Expiry missing')]);
  else { const mo = (+x.slice(0, 4) - new Date().getFullYear()) * 12 + (+x.slice(5, 7) - (new Date().getMonth() + 1)); if (mo < 6) w.push(['y', t('Short expiry')]); }
  if (!(+l.qty > 0)) w.push(['r', t('Quantity 0')]);
  if (l.billTx != null && Math.abs(a.tx - l.billTx) > 1) w.push(['r', t('Bill says') + ' ' + inr2(l.billTx)]);
  return w;
}
function pbLineHtml(o, l, i) {
  const r = l.item && S.cat.get(l.item), a = pbCalc(l, o.igst), W = pbWarn(l, o.igst), dis = o.ro ? 'disabled' : '';
  const inp = (k, lab, w, mode) => `<label class="pbf" style="flex:${w}"><span>${lab}</span><input ${dis} data-in="pbf" data-i="${i}" data-k="${k}" value="${esc(l[k] ?? '')}" ${mode ? `inputmode="${mode}"` : ''}></label>`;
  return `<div class="card pbline ${W.some(x => x[0] === 'r') ? 'bad' : W.length ? 'warn' : ''}" id="pbl${i}">
    <div style="display:flex;gap:8px;align-items:flex-start"><b style="min-width:22px">${i + 1}.</b><div style="flex:1">
      <small class="mut">${t('On the bill')}: ${esc(l.ai || l.aiName || '')}</small>
      <div class="pbitem ${o.ro ? '' : 'tap'}" ${o.ro ? '' : `data-act="pbitem" data-i="${i}"`}>${r ? `➜ <b>${esc(r.name)}</b> <small>${esc(r.pack)} · ${esc(r.company)}</small>` : `<b class="down">➜ ${t('Pick the FA.WIN item')}</b>`}${o.ro ? '' : ' <small class="lnk">' + t('change') + '</small>'}</div></div>
      ${o.ro ? '' : `<label class="pbok"><input type="checkbox" data-in="pbok" data-i="${i}" ${l.ok ? 'checked' : ''}> ${t('OK')}</label>`}</div>
    <div class="pbrow">${inp('batch', t('Batch'), 3)}${inp('exp', t('Exp'), 2)}${inp('qty', t('Qty'), 1.4, 'decimal')}${inp('free', t('Free'), 1.2, 'decimal')}</div>
    <div class="pbrow">${inp('rate', t('Rate'), 2, 'decimal')}${inp('mrp', 'MRP', 2, 'decimal')}${inp('disc', t('Disc %'), 1.5, 'decimal')}${inp('gst', 'GST %', 1.4, 'decimal')}</div>
    <div class="pbcalc" id="pbc${i}">${pbCalcHtml(l, a, W)}</div>
    ${o.ro ? '' : `<button class="lnk" data-act="pbdel" data-i="${i}" style="font-size:12px">${t('Remove line')}</button>`}</div>`;
}
const pbCalcHtml = (l, a, W) => `<small>${t('Amount')} ${inr2(a.tx)}${a.d ? ` (${t('disc')} ${inr2(a.d)})` : ''} + GST ${inr2(a.c + a.s + a.i)} = <b>${inr2(a.net)}</b></small>
  ${W.map(w => `<span class="tag ${w[0] === 'r' ? 'r' : 'y'}">${esc(w[1])}</span>`).join(' ')}`;
function pbTotHtml(o) {
  const T = pbTotals(o.d.L, o.igst), bill = +o.d.hdr.net, diff = bill ? r2(bill - T.net) : null, ok = diff != null && Math.abs(diff) <= 1;
  const bad = o.d.L.filter(l => pbWarn(l, o.igst).some(x => x[0] === 'r')).length;
  return `<div><b>${inr2(T.net)}</b> <small>(${o.d.L.length} ${t('lines')}${bad ? `, <span class="down">${bad} ${t('to fix')}</span>` : ''})</small><br>
    <small>${bill ? (ok ? `✅ ${t('Matches the bill total')} ${inr2(bill)}` : `<span class="down">⚠ ${t('Bill total')} ${inr2(bill)} · ${t('difference')} ${inr2(diff)}</span>`) : t('Type the bill total above to check')}</small></div>
    ${o.ro ? '' : `<button class="btn" data-act="pbsave">${t('Save & make CSV')}</button>`}`;
}
function pbCheckHtml(o) {
  const h = o.d.hdr, s = o.scan, dis = o.ro ? 'disabled' : '';
  const hin = (k, lab, type) => `<label class="pbf"><span>${lab}</span><input ${dis} data-in="pbh" data-k="${k}" type="${type || 'text'}" value="${esc(h[k] ?? '')}"></label>`;
  return ovHead(s.supplier_name || t('Purchase bill'), (PBST[s.status] ? t(PBST[s.status][1]) : s.status) + (s.model ? ' · ' + s.model : '')) + `<main style="padding-bottom:110px">
    <div class="card"><div class="pbrow">${hin('inv_no', t('Bill no.'))}${hin('inv_date', t('Bill date'), 'date')}</div>
      <div class="pbrow">${hin('due_date', t('Due date'), 'date')}${hin('net', t('Bill total ₹'), 'text')}</div>
      <div class="pbrow">${hin('transport', t('Transport'))}${hin('lr_no', 'LR no.')}</div>
      <div style="display:flex;gap:8px;margin-top:6px"><button class="btn sm l" data-act="pbphoto">📄 ${t('Bill photo')}</button>${o.igst ? '<span class="tag y">IGST</span>' : ''}
      ${seesAll() && s.csv ? `<button class="btn sm l" data-act="pbcsv" data-id="${s.id}">⬇ CSV</button>` : ''}
      ${seesAll() && s.status === 'checked' ? `<button class="btn sm l" data-act="pbimp" data-id="${s.id}">📥 ${t('Imported')}</button>` : ''}</div></div>
    ${o.d.L.map((l, i) => pbLineHtml(o, l, i)).join('')}
    ${o.ro ? '' : `<button class="btn full l" data-act="pbadd">+ ${t('Add a line')}</button>`}
    </main><div class="pbtot" id="pbtot">${pbTotHtml(o)}</div>`;
}
const pbO = () => OV.find(x => x.pbchk);
function pbRefresh(i) {   // one line and the totals, without redrawing the inputs being typed in
  const o = pbO(); if (!o) return;
  if (i != null) { const l = o.d.L[i], c = $('#pbc' + i), card = $('#pbl' + i); const W = pbWarn(l, o.igst);
    if (c) c.innerHTML = pbCalcHtml(l, pbCalc(l, o.igst), W);
    if (card) { card.classList.toggle('bad', W.some(x => x[0] === 'r')); card.classList.toggle('warn', !W.some(x => x[0] === 'r') && !!W.length); } }
  const tt = $('#pbtot'); if (tt) tt.innerHTML = pbTotHtml(o);
}
INP.pbf = el => { const o = pbO(); if (!o || o.ro) return; const l = o.d.L[+el.dataset.i], k = el.dataset.k;
  l[k] = ['qty', 'free', 'rate', 'mrp', 'disc', 'gst'].includes(k) ? (el.value.trim() === '' ? 0 : +el.value.replace(/[^0-9.]/g, '') || 0) : el.value.trim();
  pbRefresh(+el.dataset.i); };
INP.pbh = el => { const o = pbO(); if (!o || o.ro) return; const k = el.dataset.k; o.d.hdr[k] = k === 'net' ? (el.value.trim() === '' ? null : +el.value.replace(/[^0-9.]/g, '') || null) : el.value.trim(); pbRefresh(); };
INP.pbok = el => { const o = pbO(); if (!o) return; o.d.L[+el.dataset.i].ok = el.checked; pbRefresh(+el.dataset.i); };
ACT.pbdel = el => { const o = pbO(); if (!o || !confirm(t('Remove this line?'))) return; o.d.L.splice(+el.dataset.i, 1); o.redraw(); };
ACT.pbadd = () => { const o = pbO(); if (!o) return; o.d.L.push({ ai: t('added by hand'), aiName: '', aiPack: '', aiCo: '', batch: '', exp: '', hsn: '', qty: 0, free: 0, rate: 0, mrp: 0, disc: 0, gst: 5, billTx: null, item: null, sure: true, ok: false });
  o.redraw(); ACT.pbitem({ dataset: { i: o.d.L.length - 1 } }); };
ACT.pbphoto = async () => {
  const o = pbO(); if (!o) return;
  const v = pushOv(v => ovHead(t('Bill photo'), o.scan.supplier_name) + `<main>${v.imgs ? v.imgs.map(b => b ? `<img src="data:image/jpeg;base64,${b}" style="width:100%;margin-bottom:8px;border-radius:8px" alt="">` : `<div class="card empty">${t('Photo removed (older than 30 days)')}</div>`).join('') : spinner()}</main>`, {});
  try { v.imgs = []; for (let p = 1; p <= (o.scan.pages || 1); p++) v.imgs.push(await api.pbPage(o.scan.id, p)); } catch (e) { v.imgs = [null]; }
  v.redraw();
};
// pick / change the FA.WIN item of a line
ACT.pbitem = el => {
  const o = pbO(); if (!o || o.ro) return; const i = +el.dataset.i, l = o.d.L[i];
  pushOv(v => `<h3>${t('FA.WIN item')}</h3><small class="mut">${t('On the bill')}: ${esc(l.ai || '')}</small>
    <input class="inp" data-in="pbis" value="${esc(v.q)}" placeholder="${t('Type the item name')}" autocomplete="off" style="margin-top:8px"><div class="list" id="pbisl">${pbItemRows(v.q, l)}</div>`,
    { sheet: true, q: l.aiName ? pbToks(l.aiName)[0] || '' : '', li: i });
};
function pbItemRows(q, l) {
  const w = String(q || '').toUpperCase().split(/\s+/).filter(Boolean);
  let R = w.length ? (S.catList || []).filter(r => w.every(x => r._s.includes(x))) : [];
  const a = pbQuery({ name: l.aiName, pack: l.aiPack, company: l.aiCo });
  R = R.map(r => [r, a.t.length ? pbScore(a, r) : 0]).sort((x, y) => y[1] - x[1]).slice(0, 25).map(x => x[0]);
  return R.map(r => `<div class="row tap" data-act="pbpick" data-id="${r.item_id}"><div class="m"><b>${esc(r.name)}</b><small>${esc(r.pack)} · ${esc(r.company)}${PB.si.has(r.item_id) ? ' · ' + t('bought from this supplier') : ''}</small></div></div>`).join('')
    || `<div class="row"><div class="m"><small>${t(w.length ? 'No item found' : 'Type to search')}</small></div></div>`;
}
INP.pbis = el => { const v = topOv(), o = pbO(); v.q = el.value; const x = $('#pbisl'); if (x && o) x.innerHTML = pbItemRows(v.q, o.d.L[v.li]); };
ACT.pbpick = el => { const v = topOv(), o = pbO(); if (!o) return; const l = o.d.L[v.li]; l.item = +el.dataset.id; l.sure = true; l.ok = true; history.back(); setTimeout(() => o.redraw(), 60); };

// save: the checked lines and the CSV; the FA.WIN PC saves the CSV in C:\ARPIT\purchase
ACT.pbsave = async () => {
  const o = pbO(); if (!o || o.ro || o.saving) return;
  const h = o.d.hdr, L = o.d.L;
  if (!h.inv_no) return toast(t('Type the bill number'), 3000);
  if (!L.length) return toast(t('No lines'), 3000);
  const bad = L.map((l, i) => [i + 1, pbWarn(l, o.igst).filter(x => x[0] === 'r')]).filter(x => x[1].length);
  if (bad.length && !confirm(t('These lines still have a problem') + ':\n' + bad.slice(0, 8).map(x => x[0] + '. ' + x[1].map(w => w[1]).join(', ')).join('\n') + '\n\n' + t('Save anyway?'))) return;
  const T = pbTotals(L, o.igst), bill = +h.net;
  if (bill && Math.abs(bill - T.net) > 1 && !confirm(t('The total does not match the bill') + ` (${inr2(T.net)} / ${inr2(bill)}).\n` + t('Save anyway?'))) return;
  const out = L.map(pbOut), csv = aiocdCsv(h, out, o.igst), name = pbFile(o.scan.supplier_name, h.inv_no);
  o.saving = true;
  try {
    await api.pbUpdate(o.scan.id, { status: 'checked', final: { hdr: h, L }, csv, csv_name: name, inv_no: String(h.inv_no).slice(0, 40), inv_date: h.inv_date || null,
      net: Math.round(bill && Math.abs(bill - T.net) <= 5 ? bill : T.net), checked_at: new Date().toISOString(), checked_by: S.me.code });
    closeAll(); toast('✅ ' + t('Saved. The CSV goes to the FA.WIN PC in about a minute.'), 4500); await pbLoad(); pbRedraw();
  } catch (e) { toast(errMsg(e), 5000); } finally { o.saving = false; }
};
ACT.pbcsv = async el => {
  const id = +el.dataset.id; let s; try { s = await api.pbGet(id); } catch (e) { return toast(errMsg(e), 4000); }
  if (!s.csv) return toast(t('No CSV yet'), 3000);
  shareFile(btoa(s.csv), s.csv_name || pbFile(s.supplier_name, s.inv_no), 'text/csv', s.csv_name);
};
ACT.pbimp = async el => {
  if (!confirm(t('Mark this bill as imported in FA.WIN?'))) return;
  try { await api.pbUpdate(+el.dataset.id, { status: 'imported', imported_at: new Date().toISOString(), imported_by: S.me.code }); closeAll(); await pbLoad(); pbRedraw(); }
  catch (e) { toast(errMsg(e), 4000); }
};

/* 29 Dec 2026 (owner): bills with [*] in FA.WIN - saved but not printed yet (SSUS '*', cleared when printed). Last 30 days;
   one not printed an hour after billing usually means goods waiting or a bill made by mistake. Owner and counter. */
const billOld = b => {
  if (String(b.bill_date) < todayIso()) return true;
  const m = /^(\d{1,2}):(\d{2}) ?([AP])M$/i.exec(String(b.bill_time || '').trim()); if (!m) return false;
  const now = new Date(), h = (+m[1] % 12) + (m[3].toUpperCase() === 'P' ? 12 : 0);
  return now.getHours() * 60 + now.getMinutes() - (h * 60 + +m[2]) > 60;
};
ACT.unprinted = async () => {
  if (!seesAll()) return;
  const ov = pushOv(o => ovHead(t('Bills not printed'), '[*] FA.WIN · ' + t('last 30 days')) + `<main>${o.body || spinner()}</main>`);
  try {
    const L = await api.unprintedBills(), old = L.filter(billOld);
    ov.body = L.length ? `<div class="card"><p style="margin:0">${L.length} ${t('bills')} · <b>${inr(L.reduce((a, b) => a + +b.amount, 0))}</b>${old.length ? ` · <span class="down">${old.length} ${t('over 1 hour')}</span>` : ''}</p>
        <p class="mut" style="margin:6px 0 0;font-size:12.5px">${t('A bill leaves this list once it is printed in FA.WIN.')}</p></div>
      <div class="list num">${L.map(b => `<div class="row tap" data-act="party" data-id="${b.party_id}"><div class="m"><b>${esc(pname(b.party_id))}</b><small>${billOld(b) ? '<span class="down">⚠</span> ' : ''}${t('Bill')} ${esc(b.bill_no)} · ${dmy(b.bill_date)}${b.bill_time ? ' · ' + esc(b.bill_time) : ''}${b.entered_by ? ' · ' + t('by') + ' ' + esc(b.entered_by) : ''} · ${esc(SMN[b.sm_id] || ptown(b.party_id))}</small></div><div class="v"><b>${inr(b.amount)}</b><small>${b.n_lines} ${t('items')}</small></div></div>`).join('')}</div>`
      : `<div class="card empty">${t('All bills are printed.')}</div>`;
  } catch (e) { ov.body = `<div class="card empty">${esc(/printed|column|schema cache/i.test(errMsg(e)) ? t('Not switched on yet. Please tell the office.') : errMsg(e))}</div>`; }
  ov.redraw();
};
ACT.munprinted = () => { history.back(); setTimeout(ACT.unprinted, 80); };
// FA.WIN receipts of today and yesterday as the live server sent them - shows a payment before the hourly dues catch up
const RKIND = { 'cash receipt': 'Cash', bank: 'Bank', journal: 'Adjustment', payment: 'Payment' };
function paidCard(R) {
  if (!R || !R.length) return '';
  return `<div class="card"><h3>💵 ${t('Received – entered in FA.WIN')}</h3><div class="list">${R.map(r => `<div class="row"><div class="m"><b>${inr(r.amount)}</b><small>${r.rec_date === todayIso() ? t('Today') : t('Yesterday')}${r.at_time ? ' · ' + esc(r.at_time) : ''} · ${t(RKIND[r.kind] || r.kind)}${!isShop() && r.narration ? ' · ' + esc(r.narration) : ''}${seesAll() && r.by_user ? ' · ' + esc(r.by_user) : ''}</small></div></div>`).join('')}</div></div>`;
}

/* ================= OWNER home & stock ================= */
VIEW.home = m => {
  const d = S.own; if (!d) { m.innerHTML = '<div class="card empty">No data yet.</div>'; return; }
  const L = liveDay('owner');   // live FA.WIN figures of today (25), when the server is sending
  const [vs, cls] = vsLast(d.mtd, d.pm); const due = d.due.reduce((a, b) => a + b, 0);
  const mx = Math.max(1, ...d.days.map(x => x[1]));
  m.innerHTML = `${S.newCount ? `<button class="cartbar" style="position:static;width:100%;margin-bottom:12px;background:var(--amber)" data-act="tab" data-tab="orders"><span>📦 ${S.newCount} new order${S.newCount > 1 ? 's' : ''} waiting</span>Open ›</button>` : ''}
    <div class="kpis">${kpi('Sales today', inr(L ? L.sales : d.today), L ? `${liveBadge()} · ${L.bills} ${t('bills')}` : 'Yesterday ' + inr(d.yday))}${kpi('This month', inr(d.mtd), vs, cls)}${kpi('Collected today', inr(L ? L.coll : d.ctoday), L ? `${liveBadge()} · ${t('FA.WIN entries')}` : 'Month ' + inr(d.cmtd))}${kpi('Customer dues', inr(due), '90+ days ' + inr(d.due[3]), 'down')}</div>
    ${L && L.unprinted ? `<button class="cartbar" style="position:static;width:100%;margin-bottom:12px;background:${L.unprinted_old ? 'var(--red)' : 'var(--navy2)'}" data-act="unprinted"><span>🖨 ${L.unprinted} ${t(L.unprinted > 1 ? 'bills not printed' : 'bill not printed')}${L.unprinted_old ? ` · ${L.unprinted_old} ${t('over 1 hour')}` : ''}</span>${t('Open')} ›</button>` : ''}
    <div id="gbx">${gbCache ? gbHomeHtml(gbCache.rows) : ''}</div>
    <div class="card"><h3>Sales – last 30 days<span class="r">${dmy(d.days[0][0])} – ${dmy(d.days[d.days.length - 1][0])}</span></h3><div class="bars">${d.days.map(x => `<div class="${new Date(x[0] + 'T00:00:00').getDay() === 0 ? 'sun' : ''}" style="height:${Math.round(x[1] / mx * 100)}%" title="${dmy(x[0])}: ${inr(x[1])}"></div>`).join('')}</div></div>
    <div id="cosx"></div>
    <div class="btns" style="margin-bottom:8px"><button class="btn l" data-act="duelist">📋 ${t('Due list by track')}</button><button class="btn l" data-act="visitsToday">📍 ${t('Visits today')}</button><button class="btn l" data-act="po">📝 ${t('Purchase order')}</button></div>
    <div class="btns" style="margin-bottom:12px"><button class="btn l" data-act="track">🗺️ ${t('Salesman tracking')}</button><button class="btn l" data-act="reports">📈 ${t('App reports')}</button><button class="btn l" data-act="pobreport">🧾 MR POB</button><button class="btn l" data-act="tab" data-tab="scheme">🎁 ${t('Schemes')}</button></div>
    ${S.v6 ? `<div class="btns" style="margin:-4px 0 12px"><button class="btn l" data-act="promises">🤝 ${t('Payment promises')}</button><button class="btn l" data-act="bounces">📦 ${t('Bounced orders')}</button></div>` : ''}
    <div class="card"><h3>Dues by age</h3><div class="buckets"><div><small>0–30 d</small><b>${(d.due[0] / 1e5).toFixed(1)}L</b></div><div><small>31–60 d</small><b>${(d.due[1] / 1e5).toFixed(1)}L</b></div><div><small>61–90 d</small><b>${(d.due[2] / 1e5).toFixed(1)}L</b></div><div class="late"><small>90+ d</small><b>${(d.due[3] / 1e5).toFixed(1)}L</b></div></div></div>
    <div class="sec">Salesmen this month</div><div class="list">${d.sm.map(([n, mtd, pm, c]) => { const p = pct(mtd, pm); return `<div class="row"><div class="m"><b>${esc(n)}</b><small>collected ${inr(c)}</small></div><div class="v"><b>${inr(mtd)}</b><small class="${p === null ? '' : p >= 0 ? 'up' : 'down'}">${p === null ? '' : (p >= 0 ? '▲' : '▼') + Math.abs(p) + '%'}</small></div></div>`; }).join('')}</div>
    <div class="sec">Biggest 90+ day dues</div><div class="list">${d.top.slice(0, 10).map(([id, a]) => `<div class="row tap" data-act="party" data-id="${id}"><div class="m"><b>${esc(pname(id))}</b><small>${esc(ptown(id))} · ${esc(SMN[(S.pmap.get(id) || {}).sm_id] || '')}</small></div><div class="v"><b class="down">${inr(a)}</b></div></div>`).join('')}</div>
    <div class="card"><h3>Stock to watch</h3><p style="margin:0">Expiring in 90 days: <b>${inr(d.exp90)}</b><br>Already expired: <b class="down">${inr(d.exp0)}</b></p>
      <button class="btn full l" style="margin-top:10px" data-act="shortexp">⏳ ${t('Short expiry list')} – ${t('next 6 months')}</button></div>
    <div class="card"><h3>🛡 ${t('Stock control')}</h3><div class="list">
      <div class="row tap" data-act="warn"><div class="m"><b>⚠ ${t('Warnings')}</b><small style="white-space:normal">${d.warn ? `${d.warn.neg_items} ${t('items below zero')} · ${inr(d.warn.expired_value)} ${t('expired in FA.WIN')} · ${d.warn.changes7} ${t('bills changed (7 days)')} · ${d.warn.gaps} ${t('missing bill numbers')}` : t('Below zero, expired, bills changed or deleted, bill numbers')}</small></div><div class="v">›</div></div>
      <div class="row tap" data-act="cres"><div class="m"><b>📦 ${t('Stock check – results')}</b><small>${t('Counted on the rack vs FA.WIN')}</small></div><div class="v">›</div></div></div>
      <button class="btn full l" style="margin-top:10px" data-act="count">📦 ${t('Count now')}</button></div>`;
  drawGbHome();
  coSales('month').then(R => { const el = $('#cosx'); if (el) el.innerHTML = coSalesCard(R, 'month', 6); }).catch(() => {});   // owner 28 Dec: company-wise sales on home
};
VIEW.stock = m => {
  const k = S.f.sk || 'all';
  m.innerHTML = `${isMr() ? `<div class="card"><b>💊 ${t('Closing stock')} · ${esc((S.me.companies || []).join(', '))}</b><small style="display:block;color:var(--mut)">${t('As on')} ${esc(S.meta.asof_label)} · ${S.stock.size} ${t('items')}</small><div id="mrval">${mrValCard()}</div></div>` : ''}
    <div class="search"><input data-in="sq" placeholder="🔍 Search medicine or company…" value="${esc(S.f.sq || '')}" autocomplete="off"></div>
    <div class="btns" style="margin-bottom:10px"><button class="btn l" data-act="stockxls">📊 ${t('Closing stock')} Excel</button><button class="btn l" data-act="stockpdf">📄 ${t('Closing stock')} PDF</button></div>
    <button class="btn full l" style="margin:-2px 0 10px" data-act="shortexp">⏳ ${t('Short expiry list')} – ${t('next 6 months')}</button>
    <div class="btns" style="margin:-2px 0 10px"><button class="btn l" data-act="stkst">📒 ${t('Stock statement')}</button>${isOwner() ? `<button class="btn l" data-act="costock">🏭 ${t('Closing stock by company')}</button>` : ''}</div>
    <div class="chips">${[['all', 'All'], ['out', 'Out of stock'], ['low', 'Low'], ['exp', 'Expiring 90 d']].map(([a, l]) => `<button class="chip ${k === a ? 'on' : ''}" data-act="sk" data-k="${a}">${l}</button>`).join('')}${lowOn() ? `<button class="chip ${S.f.low ? 'on' : ''}" data-act="slow">💲 ${t('Lowest cost first')}</button>` : ''}</div><div id="sl">${stockRows()}</div>`;
  if (isMr() && !S.mrValP) S.mrValP = loadMrVal();
};
function stockRows() {
  const q = (S.f.sq || '').trim().toUpperCase(), k = S.f.sk || 'all'; const w = q.split(/\s+/).filter(Boolean);
  let L = S.catList.filter(r => (!isMr() || S.stock.has(r.item_id)) && (!w.length || w.every(x => r._s.includes(x))) && (k === 'all' || (k === 'out' && r.avail === 'out' && (S.stock.get(r.item_id) || {}).per_month > 0) || (k === 'low' && r.avail === 'low') || (k === 'exp' && (S.stock.get(r.item_id) || {}).near_exp > 0)));
  if (k !== 'all') L.sort((a, b) => ((S.stock.get(b.item_id) || {}).per_month || 0) - ((S.stock.get(a.item_id) || {}).per_month || 0));
  const rkT = lowOn() && S.f.low && w.length ? lowSort(L) : null;
  if (!w.length && k === 'all' && !isMr()) return '<div class="card empty">Type a medicine or company name, or pick a filter. The download buttons export the searched list (or everything when empty).</div>';
  return `<div class="sec">${L.length} items</div><div class="list">${L.slice(0, 100).map(r => { const s = S.stock.get(r.item_id) || {}; const k = isOwner() && S.costs && S.costs.get(r.item_id);
    return `<div class="row tap" data-act="${isMr() ? 'mritem' : 'itemsheet'}" data-id="${r.item_id}"><div class="m"><b>${esc(r.name)}</b><small>${esc(r.pack)} · ${esc(r.company)}${s.near_exp > 0 ? ' · <span class="down">' + num(s.near_exp) + ' expiring</span>' : ''}${isMr() && mrValOf(r.item_id) ? ' · ' + inr(mrValOf(r.item_id)) : ''}</small>${rkT ? lowTag(rkT.get(r.item_id)) : ''}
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
/* ---- CSV bill (owner 21 Dec 2026): the bill in FA.WIN's CSV import layout (H / T / F lines), so a shop can load it into its
   own billing software. Each line carries FA.WIN's own discount and GST figures (bills of the last 60 days); FA.WIN company code,
   company name, short code and HSN of the items come from app_meta "csv_items". */
let CSVMAP = null;
async function csvMap() { if (!CSVMAP) { const v = await api.metaKey('csv_items'); CSVMAP = v ? JSON.parse(v) : { i: {}, c: {} }; } return CSVMAP; }
const cnum = (v, d = 2) => String(Math.round((+v || 0) * 10 ** d) / 10 ** d);
const ctxt = v => String(v == null ? '' : v).replace(/[,\r\n"']/g, ' ').trim();   // FA.WIN writes ' as a space
const dmyC = iso => iso.slice(8, 10) + iso.slice(5, 7) + iso.slice(0, 4);
function billCsv(b, M) {
  const D = dmyC(b.bill_date), rows = [['H', '1.0', b.bill_no, D, '-', D, '-', '0', '-', D, '-', '-', D, '-', '0', '0']], T = { g: 0, d1: 0, d2: 0, t1: 0, t2: 0 };
  (b.lines || []).forEach(l => {
    const x = l[12]; if (!Array.isArray(x)) return;
    const [d1p, d1a, d2p, d2a, t1p, t1a, t2p, t2a, gross, exp] = x, it = M.i[l[0]] || [0, ''], co = M.c[it[0]] || ['', ''];
    T.g += +gross; T.d1 += +d1a; T.d2 += +d2a; T.t1 += +t1a; T.t2 += +t2a;
    rows.push(['T', it[0], ctxt(co[0]), l[0], l[0], ctxt(l[1]), ctxt(l[2]), ctxt(co[1]), ctxt(l[3]), exp || '', cnum(l[8], 3), cnum(l[8], 3), cnum(l[7]), '0', '0',
      cnum(l[5]), cnum(l[6]), cnum(d1p), cnum(d1a), cnum(d2p), cnum(d2a), cnum(gross - d1a - d2a), cnum(t1p), cnum(t1a), '0', '0', cnum(t2p), cnum(t2a), '0', '0', ctxt(it[1])]);
  });
  rows.push(['F', cnum(T.g), cnum(T.d1), cnum(T.d2), '0', '0', cnum(T.t1), cnum(T.t2), ...Array(15).fill('0'), cnum(b.amount, 0)]);
  return rows.map(r => r.join(',')).join('\r\n') + '\r\n';
}
ACT.billcsv = el => {
  const b = topOv().bill; if (!b) return;
  busy(el, async () => {
    const txt = billCsv(b, await csvMap()), d = b.bill_date;
    await shareFile(btoa(unescape(encodeURIComponent(txt))), `Sales-${d.slice(8, 10)}-${d.slice(5, 7)}-${d.slice(2, 4)}-${b.bill_no}.CSV`, 'text/csv', 'Bill ' + b.bill_no + ' CSV');
  });
};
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
    ['Date', 'Type', 'Voucher no.', 'Narration', 'Debit', 'Credit', 'Balance (+ Dr / - Cr)', ...(isShop() ? [] : ['Remark'])],
    ['', 'Opening balance', '', '', '', '', d.open],
    ...d.rows.map(e => [d10(e[0]), e[1], e[2], e[3], e[4] || '', e[5] || '', e[6], ...(isShop() ? [] : [stRmk(ov, e)])]),
    ['', 'Closing balance', '', '', d.dr, d.cr, d.close]], [11, 14, 11, 30, 12, 12, 16, 22]]], `Statement_${ov.party}_${d.end}.xlsx`, 'Statement – ' + pname(ov.party)));
};

/* ================= STOCK downloads (MR: his companies only, as the database allows) ================= */
function stockExportRows() {
  const q = (S.f.sq || '').trim().toUpperCase(), w = q.split(/\s+/).filter(Boolean);
  return S.catList.filter(r => S.stock.has(r.item_id) && (!w.length || w.every(x => r._s.includes(x))))
    .sort((a, b) => (a.company || '').localeCompare(b.company || '') || a.name.localeCompare(b.name))
    .map(r => { const st = S.stock.get(r.item_id) || {}, vf = stockValFn(); return [r.name, r.pack, r.company, +st.qty || 0, +st.near_exp || 0, +st.per_month || 0, ...(vf ? [Math.round(vf(r.item_id) * 100) / 100] : [])]; });
}
// value at landing cost in the downloads: MR (own companies, 15_mr_stock_value.sql) and owner (item_costs); others none
const stockValFn = () => isMr() ? (S.mrVal && S.mrVal.size ? mrValOf : null) : (isOwner() && S.costs && S.costs.size ? (id => +(S.stock.get(id) || {}).qty > 0 ? coVal(id) : 0) : null);
const stockValReady = async () => { if (isMr()) await (S.mrValP || (S.mrValP = loadMrVal())).catch(() => {}); };
ACT.stockxls = el => busy(el, async () => {
  await stockValReady(); const rows = stockExportRows(), hasV = !!stockValFn();
  const aoa = [['ARPIT MARKETINGS – closing stock as on ' + S.meta.asof_label + (isMr() ? ' – ' + (S.me.companies || []).join(', ') : '')], [],
    ['Item', 'Pack', 'Company', 'Closing stock', 'Expiring in 90 days', 'Avg sale / month', ...(hasV ? [(isMr() ? 'Value at purchase rate (₹)' : 'Value at landing cost (₹)')] : [])], ...rows,
    ...(hasV ? [[], ['Total', '', '', '', '', '', Math.round(rows.reduce((a, r) => a + (r[6] || 0), 0))]] : [])];
  return shareXlsx([['Closing stock', aoa, [36, 12, 26, 13, 16, 15, ...(hasV ? [18] : [])]]], `Closing_Stock_${safeName(isMr() ? (S.me.companies || []).join('_') : 'All')}_${S.meta.asof}.xlsx`, 'Closing stock');
});
ACT.stockpdf = el => busy(el, async () => {
  await loadPdfLibs(); await stockValReady(); const rows = stockExportRows(), hasV = !!stockValFn(), totV = rows.reduce((a, r) => a + (r[6] || 0), 0);
  const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const sub = 'As on ' + S.meta.asof_label + (isMr() ? '  ·  ' + (S.me.companies || []).join(', ') : '');
  window.autoTable(doc, { startY: 33, margin: { top: 33, left: 10, right: 10, bottom: 14 }, head: [['ITEM', 'PACK', 'COMPANY', 'CLOSING', 'EXP ≤90 D', 'AVG/MONTH', ...(hasV ? ['VALUE ₹'] : [])]],
    body: [...rows.map(r => [r[0], r[1], r[2], num2(r[3]), r[4] ? num2(r[4]) : '', num2(r[5]), ...(hasV ? [r[6] ? Math.round(r[6]).toLocaleString('en-IN') : ''] : [])]),
      ...(hasV ? [['TOTAL', '', '', '', '', '', Math.round(totV).toLocaleString('en-IN')]] : [])],
    styles: { fontSize: 7.5, cellPadding: 1, lineColor: [226, 232, 236], lineWidth: 0.1 }, headStyles: { fillColor: [2, 51, 74], fontSize: 7.5 }, alternateRowStyles: { fillColor: [243, 248, 249] },
    columnStyles: { 3: { halign: 'right', fontStyle: 'bold' }, 4: { halign: 'right' }, 5: { halign: 'right' }, 6: { halign: 'right' } }, didDrawPage: () => pdfHeader(doc, 'CLOSING STOCK', sub + (hasV ? '  ·  value at landing cost ₹' + Math.round(totV).toLocaleString('en-IN') : '')) });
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
    <div id="mrcos"></div>
    <div class="btns" style="margin-bottom:12px"><button class="btn g" data-act="pickparty" data-for="order">+ ${t('New order (POB)')}</button><button class="btn" data-act="pickparty" data-for="coll">💵 ${t('Payment received')}</button></div>
    <div class="btns" style="margin-bottom:12px"><button class="btn l" data-act="tab" data-tab="mrshops">🏪 ${t('Shops')}</button><button class="btn l" data-act="tab" data-tab="stock">💊 ${t('My company stock')}</button><button class="btn l" data-act="tab" data-tab="scheme">🎁 ${t('Schemes')}</button></div>
    <div id="pobl">${spinner()}</div>`;
  coSales(k).then(R => { const el = $('#mrcos'); if (el) el.innerHTML = coSalesCard(R, k, 8); }).catch(() => {});   // owner 28 Dec: billed sales of his companies, same period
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
// owner 25 Dec 2026: order one company at a time (not the whole C&F together)
function poCoGroups() {
  if (!S.poKey) poGroups(); const G = new Map();
  S.catList.forEach(r => { const co = r.company || 'Other'; let g = G.get(co); if (!g) G.set(co, g = { key: co, cf: S.poKey(r.company) !== co ? S.poKey(r.company) : '', cos: new Set([co]), n: 0, need: 0, val: 0 });
    g.n++; const k = S.costs && S.costs.get(r.item_id); if (k && k.sug > 0 && !(S.poOn && S.poOn.has(r.item_id))) { g.need++; g.val += k.sug * (k.pur_rate || 0); } });
  return [...G.values()].sort((a, b) => b.val - a.val || a.key.localeCompare(b.key));
}
const poMode = () => ls.get('am-po-mode', 'cf') === 'co' ? 'co' : 'cf';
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
  o.G = poGroups(); o.GC = poCoGroups(); if (OV.includes(o)) o.redraw();
}
function poHome(o) {
  const tabs = `<div class="chips"><button class="chip ${o.tab === 'new' ? 'on' : ''}" data-act="potab" data-k="new">${t('New order')}</button><button class="chip ${o.tab === 'past' ? 'on' : ''}" data-act="potab" data-k="past">${t('Past orders')} ${o.hist.length}</button></div>`;
  if (o.tab === 'past') return tabs + poHist(o);
  return tabs + `${!(S.costs && S.costs.size) ? `<div class="hold soft">${t('Purchase rates and order suggestions are not loaded yet. Run the database update (ARPIT_APP_owner_tools_update.sql) in Supabase; they appear after the next hourly refresh.')}</div>` : ''}
    <div class="chips">${[['cf', t('By C&F (all companies together)')], ['co', t('Company-wise')]].map(([k, l]) => `<button class="chip ${poMode() === k ? 'on' : ''}" data-act="pomode" data-k="${k}">${l}</button>`).join('')}</div>
    <div class="search"><input data-in="poq" placeholder="🔍 ${t(poMode() === 'co' ? 'Search company or C&F' : 'Search C&F, supplier or company')}" value="${esc(o.q)}" autocomplete="off"></div>
    <p style="margin:2px 0 10px;color:var(--mut);font-size:12.5px">${t('Suggested quantities use the last 3 months of sales, delivery time and stock in hand, rounded to full boxes. Change anything before saving.')}</p>
    <div id="pogl">${poGroupRows(o)}</div>`;
}
function poGroupRows(o) {
  const q = o.q.trim().toUpperCase(), m = poMode(), G = m === 'co' ? (o.GC || (o.GC = poCoGroups())) : o.G;
  const L = G.filter(g => !q || g.key.toUpperCase().includes(q) || (g.cf || '').toUpperCase().includes(q) || [...g.cos].some(c => c.toUpperCase().includes(q)));
  if (!L.length) return `<div class="card empty">${t('Nothing matches')}</div>`;
  return `<div class="list">${L.slice(0, 150).map(g => `<div class="row tap" data-act="poopen" data-k="${esc(g.key)}" data-m="${m}"><div class="m"><b>${esc(g.key)}</b><small>${m === 'co' ? (g.cf ? 'C&F: ' + esc(g.cf) : esc(t('no C&F'))) : esc([...g.cos].slice(0, 4).join(', ')) + (g.cos.size > 4 ? ' +' + (g.cos.size - 4) : '')} · ${num(g.n)} ${t('items')}</small></div>
    <div class="v">${g.need ? `<b>${g.need} ${t('to order')}</b><small>${inr(g.val)}</small>` : `<small>${t('nothing due')}</small>`}</div><span style="color:var(--mut)">›</span></div>`).join('')}</div>`;
}
INP.poq = el => { const o = topOv(); o.q = el.value; $('#pogl').innerHTML = poGroupRows(o); };
ACT.potab = el => { const o = topOv(); o.tab = el.dataset.k; o.redraw(); };
ACT.pomode = el => { ls.set('am-po-mode', el.dataset.k); const o = topOv(); o.q = ''; o.redraw(); };
function poHist(o) {
  if (o.err) return `<div class="hold soft">${esc(/purchase_orders/.test(o.err) ? t('Run the database update (ARPIT_APP_owner_tools_update.sql) in Supabase first.') : o.err)}</div>`;
  if (!o.hist.length) return `<div class="card empty">${t('No purchase orders yet.')}</div>`;
  return `<div class="list">${o.hist.map(p => `<div class="row tap" data-act="podetail" data-id="${p.id}"><div class="m"><b>#${p.po_no} · ${esc(p.to_name)}</b><small>${dmyY(p.created_at)} · ${p.n_lines} ${t('items')}${p.note ? ' · ' + esc(p.note.slice(0, 40)) : ''}</small></div>
    <div class="v"><b>${inr(p.value)}</b>${poTag(p.status)}</div></div>`).join('')}</div>`;
}

// the order for one group: suggested items filled in; any item of its companies can be added
ACT.poopen = el => poOpen(el.dataset.k, null, el.dataset.m);
ACT.poadd = el => { const id = +el.dataset.id, c = S.cat.get(id); if (!c) return; if (!S.poKey) poGroups(); if (poMode() === 'co') poOpen(c.company, id, 'co'); else poOpen(S.poKey(c.company), id); };
// saved order on this phone: a company with no C&F of its own shares one order in both views
const poSKey = (key, mode) => mode === 'co' && S.poKey(key) !== key ? 'am-po-co-' + key : 'am-po-' + key;
function poOpen(key, add, mode) {
  if (!S.poKey) poGroups(); mode = mode === 'co' ? 'co' : 'cf';
  const items = S.catList.filter(r => mode === 'co' ? r.company === key : S.poKey(r.company) === key), skey = poSKey(key, mode);
  const sv = ls.get(skey, null); let cart;
  if (sv && sv.cart && (Object.keys(sv.cart).length || sv.at === todayIso())) cart = sv.cart;
  else { cart = {}; items.forEach(r => { const k = S.costs && S.costs.get(r.item_id); if (k && k.sug > 0 && !(S.poOn && S.poOn.has(r.item_id))) cart[r.item_id] = k.sug; }); }
  const P = { key, skey, mode, to: key, items, cart, f: 'need', q: '', co: '' };
  if (add) { if (!P.cart[add]) { const k = S.costs && S.costs.get(add); P.cart[add] = (k && (k.sug || (k.box > 1 ? k.box : 0))) || 1; } P.f = 'cart'; }
  poSave(P); const prev = S.po;
  const sub = mode === 'co' && S.poKey(key) !== key ? key + ' · C&F: ' + S.poKey(key) : key;
  pushOv(() => ovHead(t('Purchase order'), sub) + `<main>${poBody(P)}</main><div id="pobar">${poBar(P)}</div>`, { onClose: () => { S.po = prev; } });
  S.po = P;
}
const poSave = P => ls.set(P.skey || ('am-po-' + P.key), { at: todayIso(), cart: P.cart });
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
      <div class="list num" style="box-shadow:none;border:1px solid var(--line)">${rows.map(r => poRow(P, r)).join('')}</div>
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
    const home = OV.find(o => o.hist); if (home) { home.hist.unshift(po); home.G = poGroups(); home.GC = poCoGroups(); }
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
  const cos = new Set(po.lines.map(l => l.company)), mode = cos.size === 1 ? 'co' : 'cf', co0 = (po.lines[0] || {}).company, key = mode === 'co' ? co0 : S.poKey(co0), cart = {};
  po.lines.forEach(l => { if (S.cat.has(l.item_id)) cart[l.item_id] = +l.qty; });
  ls.set(poSKey(key, mode), { at: todayIso(), cart }); history.back(); setTimeout(() => poOpen(key, null, mode), 90);
};

/* ================= payment promises, items not supplied, notifications (08_promises_bounces.sql) ================= */
const need08 = e => /promises|order_bounces|notifications|add_promise|set_bounce|order_not_billed|mark_read/.test(errMsg(e)) && /not find|does not exist|schema cache/i.test(errMsg(e))
  ? new Error('Run the database update (ARPIT_APP_promises_update.sql) in Supabase first') : e;
const isoD = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const plusDays = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return isoD(d); };
const nextDow = w => { const d = new Date(); d.setHours(12, 0, 0, 0); let k = (w - d.getDay() + 7) % 7; if (k === 0) k = 7; d.setDate(d.getDate() + k); return isoD(d); };

// ---- notifications (bell)
const NICON = { track_gap: '📡', duty_late: '🕘', order_edited: '✏️', payment_cancelled: '💵', order_cancelled: '❌', late_orders: '⏳', promise_new: '🤝', promise_pre: '⏰', promise_due: '⏰', promise_kept: '✅', promise_broken: '⚠️', bounce: '📦', stock_back: '✅', stock_check: '📦', warnings: '⚠️' };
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
  if (n.kind === 'pbill' && n.ref_id && pbRole()) { closeAll(); setTimeout(() => ACT.pbopen({ dataset: { id: n.ref_id } }), 80); return; }
  if (n.kind === 'stock_check' && isOwner()) return ACT.cres();
  if (n.kind === 'warnings' && isOwner()) return ACT.warn();
  if ((n.kind === 'track_gap' || n.kind === 'duty_late') && isOwner()) return ACT.track();
  if (/^promise/.test(n.kind)) { if (isShop()) { closeAll(); setTimeout(() => { S.tab = 'dues'; render(); }, 60); } else if (n.party_id && S.pmap.has(n.party_id) && !isMr()) openParty(n.party_id); else openPromises(); }
  else if ((n.kind === 'order_cancelled' || n.kind === 'order_edited') && n.ref_id) ACT.order({ dataset: { id: n.ref_id } });
  else if (n.kind === 'payment_cancelled') { if (isMr()) ACT.mypay(); else { closeAll(); setTimeout(() => { S.tab = 'coll'; S.f.cst = 'all'; render(); }, 60); } }
  else if (n.kind === 'late_orders' || (!n.party_id && seesAll())) openBounceReport(n.kind === 'late_orders' ? 'late' : 'order');
  else openBounces(isShop() || isMr() ? null : n.party_id);
};

// ---- payment promises
const PST = { open: ['Pending', 'a'], kept: ['Kept', 'g'], part: ['Part paid', 'a'], broken: ['Not kept', 'r'], cancelled: ['Cancelled', 'x'] };
const PROM_WATCH = 60;   // days after its date a missed promise is still watched (same as the hourly sync)
const lateDays = p => p.status === 'kept' && p.paid_on && p.paid_on > p.due_date ? Math.round((new Date(p.paid_on) - new Date(p.due_date)) / 864e5) : 0;
const promWatching = p => (p.status === 'broken' || p.status === 'part') && p.due_date >= plusDays(-PROM_WATCH);
function promiseTag(p) {
  if (p.status === 'kept') { const l = lateDays(p); return l ? `<span class="tag g">${t('Kept')}</span><br><small style="color:var(--mut)">${l} ${t(l === 1 ? 'day late' : 'days late')}</small>` : `<span class="tag g">${t('Kept')}</span>`; }
  if (promWatching(p)) return `<span class="tag ${PST[p.status][1]}">${t(PST[p.status][0])}</span><br><small style="color:var(--mut)">${t('pending')}</small>`;
  if (p.status !== 'open') return `<span class="tag ${PST[p.status][1]}">${t(PST[p.status][0])}</span>`;
  const T = todayIso(); return p.due_date === T ? `<span class="tag a">${t('Today')}</span>` : p.due_date < T ? `<span class="tag r">${t('Overdue')}</span>` : `<span class="tag">${t('Pending')}</span>`;
}
function promiseRows(ps, withParty) {
  return `<div class="list">${ps.map(p => { const canX = p.status !== 'cancelled' && (seesAll() || (p.status === 'open' && S.me && p.created_by === S.me.user_id));
    return `<div class="row ${withParty ? 'tap' : ''}" ${withParty ? `data-act="party" data-id="${p.party_id}"` : ''}><div class="m"><b>${withParty ? esc(pname(p.party_id)) : inr(p.amount) + ' · ' + dmyY(p.due_date)}</b>
      <small>${withParty ? inr(p.amount) + ' · ' + dmyY(p.due_date) + ' · ' : ''}${t('by')} ${esc(p.by_role === 'retailer' ? t('shop') : p.by_name)}${+p.paid ? ' · ' + t('received') + ' ' + inr(p.paid) : ''}${p.status === 'kept' && p.paid_on ? ' ' + t('on') + ' ' + dmy(p.paid_on) : ''}${p.note ? ' · ' + esc(p.note) : ''}</small></div>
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
    ${L.length ? `<div class="sec">${L.length} · ${inr(L.reduce((a, p) => a + +p.amount, 0))}${ov.f === 'broken' ? ' · ' + t('received') + ' ' + inr(L.reduce((a, p) => a + +p.paid, 0)) : ''}${ov.f === 'kept' && L.some(lateDays) ? ' · ' + L.filter(lateDays).length + ' ' + t('paid late') : ''}</div>${ov.f === 'broken' ? `<p style="margin:-2px 0 8px;color:var(--mut);font-size:12.5px">${t('Still watched for 60 days: when the party pays the full amount it moves to Kept (paid late).')}</p>` : ''}${promiseRows(L, true)}` : `<div class="card empty">${t('Nothing here.')}</div>`}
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
ACT.dutyon = el => busy(el, async () => { const c = await geo('duty_start', null, null, true); ls.set('am-duty-' + todayIso(), { start: new Date().toISOString() }); await trackStart(true); toast(c ? t('Duty started – location saved') : t('Duty started (location was not available)')); drawDuty(); });
ACT.dutyoff = el => busy(el, async () => { if (!confirm(t('End duty for today?'))) return; const ci = ls.get('am-checkin', null); if (ci) { await geo('checkout', ci.party, 'auto at end of duty'); ls.del('am-checkin'); } await geo('duty_end', null, null, true); await trackStop(); const d = ls.get('am-duty-' + todayIso(), {}); d.end = new Date().toISOString(); ls.set('am-duty-' + todayIso(), d); drawDuty(); });
/* live location on duty (owner 24 Dec 2026): the phone's own tracker (DutyTrack) sends a reading every 10 minutes from
   Start duty to End duty (or 9 PM), even with the app closed. Owner only sees it. No tracker on the web / older apps. */
const DT = () => isNative() && window.Capacitor.Plugins && window.Capacitor.Plugins.DutyTrack;
const TRK_STOP_H = 21;
async function trackStart(fresh) {
  const P = DT(); if (!P || !isSm() || new Date().getHours() >= TRK_STOP_H) return;
  try {
    if (!ls.get('am-trk-told', false)) { alert(t('While you are on duty, your location is recorded every 10 minutes and shown to the owner. It stops when you tap End duty (or at 9 PM).')); ls.set('am-trk-told', true); }
    let k = ls.get('am-trk-key', null);
    if (fresh || !k || k.day !== todayIso()) { k = { k: await api.trackKey(), day: todayIso() }; ls.set('am-trk-key', k); }
    await P.start({ url: CFG.url, apikey: CFG.key, key: k.k, day: todayIso(), stopHour: TRK_STOP_H });
    if (!ls.get('am-trk-batt', false)) { ls.set('am-trk-batt', true); setTimeout(() => P.batteryExempt({ ask: true }).catch(() => {}), 1200); }
  } catch (e) { console.log('duty tracker:', errMsg(e)); }   // database not ready / no permission: duty works as before
}
async function trackStop() { const P = DT(); if (P) try { await P.stop(); } catch (e) {} }
let trkChecked = 0;
async function trackResume() {   // app opened during duty: start the tracker again if the phone stopped it
  const P = DT(); if (!P || !isSm() || Date.now() - trkChecked < 60e3) return; trkChecked = Date.now();
  const d = ls.get('am-duty-' + todayIso(), null); if (!d || d.end) return;
  try { const st = await P.status(); if (!st.running) await trackStart(false); } catch (e) {}
}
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
// live route (24 Dec 2026): readings within 150 m accuracy; a jump faster than 120 km/h is a bad reading
function trkRoute(P) {
  const out = [];
  P.filter(p => p.lat != null && (p.acc == null || p.acc <= 150)).forEach(p => { const q = out[out.length - 1];
    if (q) { const h = (new Date(p.at) - new Date(q.at)) / 36e5; if (h > 0 && distM(q, p) / 1000 / h > 120) return; } out.push(p); });
  return out;
}
const trkKm = R => R.reduce((m, p, i) => { if (!i) return 0; const d = distM(R[i - 1], p); return m + (d > Math.max(60, (p.acc || 0) + (R[i - 1].acc || 0)) ? d : 0); }, 0) / 1000;
function trkStops(R, minMin = 15) {   // stayed within 150 m for 15+ minutes
  const out = []; let i = 0;
  while (i < R.length) { let j = i; while (j + 1 < R.length && distM(R[i], R[j + 1]) <= 150) j++;
    const m = mins(R[i].at, R[j].at); if (j > i && m >= minMin) out.push({ from: R[i].at, to: R[j].at, mins: m, lat: R[i].lat, lng: R[i].lng }); i = j + 1; }
  return out;
}
function trkGaps(P, endIso) {   // no reading for 30+ minutes while the tracker was on, and "location off" readings
  const out = []; let on = false, prev = null;
  P.forEach(p => { if (p.kind === 'start') on = true; if (prev && on && mins(prev.at, p.at) >= 30) out.push({ from: prev.at, to: p.at, mins: mins(prev.at, p.at), why: 'gap' });
    if (p.kind === 'no_gps') out.push({ from: p.at, to: p.at, mins: 0, why: 'off' }); if (p.kind === 'stop') on = false; else on = on || p.kind === 'gps'; prev = p; });
  if (prev && on && endIso && mins(prev.at, endIso) >= 30) out.push({ from: prev.at, to: endIso, mins: mins(prev.at, endIso), why: 'now' });
  return out;
}
const nearShop = (pt, pg) => { let best = null; (pg || []).forEach(g => { const d = distM(pt, g); if (d <= 200 && (!best || d < best.d)) best = { d, id: g.party_id }; }); return best ? pname(best.id) : ''; };
const agoTxt = iso => { const m = mins(iso, new Date()); return m < 60 ? m + ' ' + t('min ago') : Math.floor(m / 60) + 'h ' + (m % 60) + 'm ' + t('ago'); };
async function loadTrack(o) {
  if (o.body) { drawTrackMap(o); return; }
  const d0 = new Date(); d0.setHours(0, 0, 0, 0); d0.setDate(d0.getDate() - o.day); const d1 = new Date(d0.getTime() + 864e5); o.dayIso = d0.toISOString();
  try {
    const [ev, pg, tp, live] = await Promise.all([api.geo({ sm: o.sm, from: d0.toISOString(), to: d1.toISOString() }), o.pg ? Promise.resolve(o.pg) : api.partyGeo().catch(() => []),
      api.trackPoints(o.sm, d0.toISOString(), d1.toISOString()).catch(() => []), o.day === 0 ? api.trackLast(d0.toISOString()).catch(() => []) : Promise.resolve([])]);
    o.tp = tp; o.R = trkRoute(tp);
    const tEnd = o.day === 0 ? new Date(Math.min(Date.now(), new Date(d0.getTime() + TRK_STOP_H * 36e5).getTime())).toISOString() : null;
    const km = trkKm(o.R), stops = trkStops(o.R), gaps = trkGaps(tp, tEnd && !tp.some(p => p.kind === 'stop') ? tEnd : null), lastP = tp[tp.length - 1];
    const lastBy = new Map(); live.forEach(p => { if (!lastBy.has(p.sm_id)) lastBy.set(p.sm_id, p); });
    const liveCard = o.day === 0 && lastBy.size ? `<div class="card"><b>📡 ${t('Live – last location')}</b>${[1, 2, 3].map(sm => { const p = lastBy.get(sm); return `<div style="display:flex;justify-content:space-between;padding:4px 0"><span>${SMN[sm]}</span><small>${p ? (p.kind === 'stop' ? '■ ' + t('duty ended') + ' ' + hm(p.at) : p.kind === 'no_gps' ? '<span class="down">⚠ ' + t('location off') + '</span> ' + agoTxt(p.at) : agoTxt(p.at)) + (p.batt != null ? ' · 🔋' + p.batt + '%' : '') : t('not on duty')}</small></div>`; }).join('')}</div>` : '';
    const trkHtml = tp.length ? `<div class="kpis">${kpi(t('Distance'), '≈ ' + km.toFixed(1) + ' km', t('between 10-min readings'))}${kpi(t('Last seen'), lastP ? hm(lastP.at) : '–', lastP ? (lastP.batt != null ? '🔋 ' + lastP.batt + '%' : '') : '')}${kpi(t('Gaps'), String(gaps.length), gaps.length ? t('no location 30+ min / location off') : '', gaps.length ? 'down' : '')}</div>
      ${stops.length || gaps.length ? `<div class="sec">${t('Stops & gaps')}</div><div class="list">${[...stops.map(x => ({ ...x, k: 's' })), ...gaps.map(x => ({ ...x, k: 'g' }))].sort((a, b) => String(a.from).localeCompare(String(b.from))).map(x => x.k === 's'
        ? `<div class="row"><div style="width:44px;color:var(--mut);font-size:12.5px">${hm(x.from)}</div><div class="m"><b>⏸ ${t('Stopped')} ${x.mins} ${t('min')}${nearShop(x, pg) ? ' · ' + esc(nearShop(x, pg)) : ''}</b><small>${hm(x.from)} – ${hm(x.to)} · <a href="#" data-act="maplink" data-lat="${x.lat}" data-lng="${x.lng}">${t('map')}</a></small></div></div>`
        : `<div class="row"><div style="width:44px;color:var(--mut);font-size:12.5px">${hm(x.from)}</div><div class="m"><b class="down">⚠ ${x.why === 'off' ? t('Location switched off / not available') : t('No location for') + ' ' + x.mins + ' ' + t('min')}</b><small>${x.why === 'off' ? '' : hm(x.from) + ' – ' + (x.why === 'now' ? t('now') : hm(x.to)) + ' · ' + t('phone off, no signal or tracking stopped')}</small></div></div>`).join('')}</div>` : ''}` : '';
    o.pg = pg; o.ev = ev; const G = new Map(pg.map(x => [x.party_id, x]));
    const open = new Map(); const stays = [];
    ev.forEach(e => { if (e.kind === 'checkin') open.set(e.party_id, e); if (e.kind === 'checkout' && open.has(e.party_id)) { stays.push([open.get(e.party_id), e]); open.delete(e.party_id); } });
    const stayOf = new Map(stays.map(([a, b]) => [a.id, mins(a.at, b.at)]));
    const start = ev.find(e => e.kind === 'duty_start'), end = [...ev].reverse().find(e => e.kind === 'duty_end');
    const shops = new Set(ev.filter(e => e.kind === 'checkin').map(e => e.party_id));
    const totalStay = [...stayOf.values()].reduce((a, b) => a + b, 0);
    o.body = liveCard + trkHtml + (ev.length ? `<div class="sec">${t('Duty, shops and orders')}</div><div class="kpis">${kpi(t('Duty'), start ? hm(start.at) + (end ? ' – ' + hm(end.at) : '') : '–')}${kpi(t('Shops visited'), String(shops.size), totalStay ? t('time in shops') + ' ' + Math.floor(totalStay / 60) + 'h ' + totalStay % 60 + 'm' : '')}</div>
      <div class="list">${ev.map(e => { const g = e.party_id ? G.get(e.party_id) : null; const far = g && e.lat != null ? distM({ lat: e.lat, lng: e.lng }, g) : null;
        return `<div class="row"><div style="width:44px;color:var(--mut);font-size:12.5px">${hm(e.at)}</div><div class="m"><b>${KIND[e.kind][0]} ${t(KIND[e.kind][1])}${e.party_id ? ' · ' + esc(pname(e.party_id)) : ''}</b>
          <small>${stayOf.has(e.id) ? stayOf.get(e.id) + ' ' + t('min at shop') + ' · ' : ''}${e.lat == null ? t('no location') : `<a href="#" data-act="maplink" data-lat="${e.lat}" data-lng="${e.lng}">${t('map')}</a> ±${Math.round(e.acc || 0)} m`}${far != null && far > 300 ? ` · <span class="down">${(far / 1000).toFixed(1)} km ${t('from the shop')}</span>` : ''}${e.note ? ' · ' + esc(e.note) : ''}</small></div></div>`; }).join('')}</div>`
      : tp.length ? '' : `<div class="card empty">${t('Nothing recorded for this day.')}</div>`);
    o.redraw();
  } catch (e) { o.body = `<div class="card empty">${esc(errMsg(e))}</div>`; o.redraw(); }
}
async function drawTrackMap(o) {
  const el = $('#map', o.el); if (!el) return; const pts = (o.ev || []).filter(e => e.lat != null), R = o.R || [];
  if (!pts.length && !R.length) { el.style.display = 'none'; return; }
  try {
    await loadLeaflet(); const L = window.L; const map = L.map(el, { zoomControl: true, attributionControl: true });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
    const ll = pts.map(e => [e.lat, e.lng]), rl = R.map(p => [p.lat, p.lng]);
    if (rl.length > 1) L.polyline(rl, { color: '#3AB6C2', weight: 4, opacity: .85 }).addTo(map);   // live route (every 10 min)
    else if (ll.length > 1) L.polyline(ll, { color: '#E57917', weight: 3, opacity: .8 }).addTo(map);
    R.forEach(p => L.circleMarker([p.lat, p.lng], { radius: 3, color: '#3AB6C2', fillColor: '#3AB6C2', fillOpacity: 1, weight: 1 }).addTo(map).bindPopup(hm(p.at) + (p.batt != null ? ' · 🔋' + p.batt + '%' : '')));
    if (R.length) { const z = R[R.length - 1]; L.circleMarker([z.lat, z.lng], { radius: 9, color: '#B8282E', fillColor: '#B8282E', fillOpacity: .9, weight: 2 }).addTo(map).bindPopup(t('Last location') + ' ' + hm(z.at)); }
    pts.forEach((e, i) => L.circleMarker([e.lat, e.lng], { radius: e.kind === 'checkin' ? 8 : 5, color: '#02334A', fillColor: e.kind === 'checkin' ? '#3AB6C2' : '#fff', fillOpacity: 1, weight: 2 })
      .addTo(map).bindPopup(`${hm(e.at)} ${KIND[e.kind][1]}${e.party_id ? '<br>' + esc(pname(e.party_id)) : ''}`));
    map.fitBounds(L.latLngBounds(ll.concat(rl)).pad(0.2), { maxZoom: 16 });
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
  <li>${t('Items of HMD (Hindustan Syringes), Wings Pharmaceuticals and Wockhardt’s Magenta & Merideca are not counted – this year or last year.')}</li>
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
  L.push('', `Without GST, after scheme & discount, less returns. HMD, Wings and Wockhardt's Magenta & Merideca not counted. Minimum ${inr(GB.min)}. Pay every bill within 90 days and clear the balance by 31 Mar 2027. Bonus as credit note in July 2027.`, `Figures up to ${dmyY(d.asof)}.`);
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
  busy(el, () => shareXlsx([['Growth Bonus', [['ARPIT MARKETINGS – Growth Bonus 2026-27 (without GST, after scheme & discount, less returns; HMD, Wings, Wockhardt Magenta & Merideca not counted) – up to ' + (L[0] ? dmyY(L[0].data.asof) : '')], [],
    ['Party', 'Code', 'Town', 'Salesman', 'Last year 25-26', 'Same period last year', 'This year so far', 'Growth %', 'Target +10% (0.5%)', 'Need', 'Target +15% (0.75%)', 'Need', 'Target +20% (1%)', 'Need', 'Pace by 31 Mar', 'Slab at pace %', 'Slab reached %', '90+ days due', 'Status'],
    ...L.map(r => { const d = r.data, p = S.pmap.get(r.party_id) || {}, a = sl(d, 10), b = sl(d, 15), c = sl(d, 20);
      return [pname(r.party_id), r.party_id, ptown(r.party_id), SMN[r.sm_id] || '', d.ly, d.lysp || 0, d.ty, d.growth == null ? '' : d.growth, a.target || '', a.target ? a.need : '', b.target || '', b.target ? b.need : '', c.target || '', c.target ? c.need : '', d.proj || 0, d.pace || 0, d.got || 0, +p.due_90p || 0, gbIn(d) ? '' : gbStatus(d)]; })],
    [32, 7, 16, 11, 14, 14, 14, 9, 14, 12, 14, 12, 14, 12, 14, 9, 9, 12, 34]]], `Growth_Bonus_${todayIso()}.xlsx`, 'Growth Bonus 2026-27'));
};
/* ================= owner's list of 5 Dec 2026 (12_edit_pay_stock.sql) ================= */
const fy0 = () => { const d = new Date(Date.now() + 5.5 * 36e5); const y = d.getUTCMonth() >= 3 ? d.getUTCFullYear() : d.getUTCFullYear() - 1; return y + '-04-01'; };
const notOn = e => /does not exist|schema cache|could not find the function|stock_statement|stock_close/i.test(errMsg(e));
const fmtQ = v => { v = +v || 0; return (Math.round(v * 100) / 100).toLocaleString('en-IN'); };

/* ---- 1. stock statement: opening, purchase, sales return, sale, purchase return / expiry, closing for any dates this year */
const stOv = () => OV.slice().reverse().find(o => o.stk);
function stCompanies() {
  if (isMr()) return (S.me.companies || []).slice().sort();
  return [...new Set(S.catList.map(r => r.company).filter(Boolean))].sort();
}
function openStockStatement(co) {
  const today = istDay(Date.now()), from = today.slice(0, 8) + '01' < fy0() ? fy0() : today.slice(0, 8) + '01';
  const ov = pushOv(drawStk, { stk: true, from, to: today, co: co || (isMr() && (S.me.companies || []).length === 1 ? S.me.companies[0] : ''), q: '', mv: 'moved' });
  loadStk(ov);
}
ACT.stkst = el => openStockStatement(el && el.dataset ? el.dataset.co || '' : '');
ACT.mstkst = () => { history.back(); setTimeout(() => openStockStatement(''), 80); };
async function loadStk(o) {
  o.L = null; o.err = ''; if (OV.includes(o)) o.redraw();
  try {
    const rows = await api.stockStatement(o.from, o.to, o.co || null);
    o.L = rows.map(r => ({ ...r, opening: +r.opening, purchase: +r.purchase, sales_return: +r.sales_return, sale: +r.sale, purchase_return: +r.purchase_return, closing: +r.closing,
      _s: (r.item_name + ' ' + r.company + ' ' + r.pack).toUpperCase() }));
  } catch (e) { o.err = notOn(e) ? t('The stock statement is not switched on yet. Please tell the office.') : errMsg(e); }
  if (OV.includes(o)) o.redraw();
}
function stFilter(o) {
  const w = (o.q || '').trim().toUpperCase().split(/\s+/).filter(Boolean);
  return (o.L || []).filter(r => (o.mv === 'all' || r.purchase || r.sales_return || r.sale || r.purchase_return) && (!w.length || w.every(x => r._s.includes(x))));
}
const stSum = L => L.reduce((a, r) => { ['opening', 'purchase', 'sales_return', 'sale', 'purchase_return', 'closing'].forEach(k => { a[k] += r[k]; }); return a; },
  { opening: 0, purchase: 0, sales_return: 0, sale: 0, purchase_return: 0, closing: 0 });
function stRows(o) {
  if (o.err) return `<div class="card empty">${esc(o.err)}</div>`;
  if (!o.L) return spinner();
  const L = stFilter(o);
  if (!L.length) return `<div class="card empty">${t('No item matches.')}</div>`;
  return `<p class="mut" style="margin:0 0 6px">${L.length} ${t('items')}${L.length > 300 ? ' · ' + t('first 300 here – all in the PDF / Excel') : ''}<br><small>${t('Purch. = purchase · S.Ret = sales return · Exp/PR = expiry, breakage or purchase return')}</small></p><div class="list">${L.slice(0, 300).map(r => `<div class="row stk"><div class="m"><b>${esc(r.item_name)}</b><small>${esc(r.pack)}${o.co ? '' : ' · ' + esc(r.company)}</small>
    <div class="stg"><span><i>${t('Opening')}</i>${fmtQ(r.opening)}</span><span class="in"><i>${t('Purch.')}</i>${r.purchase ? '+' + fmtQ(r.purchase) : '–'}</span><span class="in"><i>${t('S.Ret')}</i>${r.sales_return ? '+' + fmtQ(r.sales_return) : '–'}</span>
      <span class="out"><i>${t('Sale')}</i>${r.sale ? '−' + fmtQ(r.sale) : '–'}</span><span class="out"><i>${t('Exp/PR')}</i>${r.purchase_return ? '−' + fmtQ(r.purchase_return) : '–'}</span><span class="cl"><i>${t('Closing')}</i>${fmtQ(r.closing)}</span></div></div></div>`).join('')}</div>`;
}
function drawStk(o) {
  const cos = stCompanies(), min = fy0(), max = istDay(Date.now());
  return ovHead(t('Stock statement'), (o.co || (isMr() ? (S.me.companies || []).join(', ') : t('All companies'))) + ' · ' + t('qty incl. free')) + `<main>
    <div class="card"><div class="stdates"><div class="field"><label>${t('From')}</label><input type="date" data-in="stfrom" value="${o.from}" min="${min}" max="${max}"></div>
      <div class="field"><label>${t('To')}</label><input type="date" data-in="stto" value="${o.to}" min="${min}" max="${max}"></div></div>
      <div class="field" style="margin:0"><select data-in="stco"><option value="">${isMr() ? t('All my companies') : t('All companies')} (${cos.length})</option>${cos.map(c => `<option value="${esc(c)}" ${o.co === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
      <small class="mut" style="display:block;margin-top:8px">${t('This financial year only (from 1 April). Worked back from today’s FA.WIN stock; stock corrections made in FA.WIN without a bill are not shown.')}</small></div>
    <div class="btns" style="margin-bottom:10px"><button class="btn" data-act="sstpdf">📄 PDF</button><button class="btn l" data-act="sstxls">📊 Excel</button></div>
    <div class="search"><input data-in="stq" placeholder="🔍 ${t('Medicine or company…')}" value="${esc(o.q)}" autocomplete="off"></div>
    <div class="chips">${[['moved', t('Moved in these dates')], ['all', t('All items')]].map(([k, l]) => `<button class="chip ${o.mv === k ? 'on' : ''}" data-act="stmv" data-k="${k}">${l}</button>`).join('')}</div>
    <div id="stl">${stRows(o)}</div></main>`;
}
INP.stfrom = el => { const o = stOv(); if (!o || !el.value) return; o.from = el.value < fy0() ? fy0() : el.value; if (o.to < o.from) o.to = o.from; loadStk(o); };
INP.stto = el => { const o = stOv(); if (!o || !el.value) return; o.to = el.value; if (o.to < o.from) o.from = o.to < fy0() ? fy0() : o.to; loadStk(o); };
INP.stco = el => { const o = stOv(); if (!o) return; o.co = el.value; loadStk(o); };
INP.stq = el => { const o = stOv(); if (!o) return; o.q = el.value; const l = $('#stl'); if (l) l.innerHTML = stRows(o); };
ACT.stmv = el => { const o = stOv(); if (!o) return; o.mv = el.dataset.k; o.redraw(); };
const stTitle = o => 'Stock statement ' + dmyY(o.from) + ' to ' + dmyY(o.to) + (o.co ? ' – ' + o.co : isMr() ? ' – ' + (S.me.companies || []).join(', ') : '');
ACT.sstxls = el => {   // stock statement (stpdf / stxls belong to the party account statement)
  const o = stOv(); if (!o || !o.L) return; const L = stFilter(o), T = stSum(L);
  busy(el, () => shareXlsx([['Stock statement', [['ARPIT MARKETINGS – ' + stTitle(o) + ' (qty incl. free)'], [],
    ['Item', 'Pack', 'Company', 'Opening', 'Purchase', 'Sales return', 'Sale', 'Purchase return / expiry', 'Closing'],
    ...L.map(r => [r.item_name, r.pack, r.company, r.opening, r.purchase, r.sales_return, r.sale, r.purchase_return, r.closing]), [],
    ['Total', '', '', T.opening, T.purchase, T.sales_return, T.sale, T.purchase_return, T.closing]],
    [34, 10, 24, 10, 10, 11, 10, 13, 10]]], `Stock_Statement_${o.from}_${o.to}.xlsx`, stTitle(o)));
};
ACT.sstpdf = el => {
  const o = stOv(); if (!o || !o.L) return; const L = stFilter(o), T = stSum(L);
  busy(el, async () => {
    await loadPdfLibs(); const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const sub = dmyY(o.from) + ' to ' + dmyY(o.to) + (o.co ? '  ·  ' + o.co : isMr() ? '  ·  ' + (S.me.companies || []).join(', ') : '');
    pdfHeader(doc, 'STOCK STATEMENT', sub);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(2, 51, 74); doc.text(`${L.length} items · quantities include free goods`, 12, 36); doc.setTextColor(16, 35, 46);
    window.autoTable(doc, {
      startY: 40, margin: { top: 33, left: 8, right: 8, bottom: 16 },
      head: [['Item', 'Pack', ...(o.co ? [] : ['Company']), 'Opening', 'Purchase', 'S.Return', 'Sale', 'P.Ret/Exp', 'Closing']],
      body: [...L.map(r => [r.item_name, r.pack, ...(o.co ? [] : [r.company]), fmtQ(r.opening), fmtQ(r.purchase), fmtQ(r.sales_return), fmtQ(r.sale), fmtQ(r.purchase_return), fmtQ(r.closing)]),
        ['TOTAL', '', ...(o.co ? [] : ['']), fmtQ(T.opening), fmtQ(T.purchase), fmtQ(T.sales_return), fmtQ(T.sale), fmtQ(T.purchase_return), fmtQ(T.closing)]],
      styles: { fontSize: 7.2, cellPadding: 1, lineColor: [220, 225, 232], lineWidth: 0.1 }, headStyles: { fillColor: [2, 51, 74] }, alternateRowStyles: { fillColor: [243, 248, 249] },
      columnStyles: Object.fromEntries([...Array(6)].map((_, i) => [i + (o.co ? 2 : 3), { halign: 'right' }])),
      didParseCell: d => { if (d.section === 'body' && d.row.index === L.length) d.cell.styles.fontStyle = 'bold'; },
      didDrawPage: () => pdfHeader(doc, 'STOCK STATEMENT', sub)
    });
    pdfPageNumbers(doc);
    await sharePdf(doc, `Stock_Statement_${o.from}_${o.to}.pdf`, stTitle(o));
  });
};

/* ---- 11. owner: closing stock company by company, then the items of one company */
const coVal = id => { const s = S.stock.get(id) || {}, k = S.costs && S.costs.get(id); return (+s.qty || 0) * ((k && (k.lc || k.pur_rate)) || 0); };
function coGroups() {
  const G = new Map();
  S.catList.forEach(r => { const s = S.stock.get(r.item_id); if (!s || !(+s.qty > 0)) return; let g = G.get(r.company); if (!g) G.set(r.company, g = { co: r.company, n: 0, qty: 0, val: 0, exp: 0 });
    g.n++; g.qty += +s.qty; g.val += coVal(r.item_id); g.exp += +s.near_exp || 0; });
  return [...G.values()].sort((a, b) => b.val - a.val || a.co.localeCompare(b.co));
}
const coOv = () => OV.slice().reverse().find(o => o.cos);
ACT.costock = async () => {
  const ov = pushOv(o => ovHead(t('Closing stock by company'), t('As on') + ' ' + (S.meta.asof_label || '') + ' · ' + t('value at landing cost')) + `<main>${o.G ? coHome(o) : spinner()}</main>`, { cos: true, q: '' });
  if (S.costsP) await S.costsP.catch(() => {}); else { S.costsP = loadCosts(); await S.costsP.catch(() => {}); }
  ov.G = coGroups(); if (OV.includes(ov)) ov.redraw();
};
function coHome(o) {
  const tot = o.G.reduce((a, g) => a + g.val, 0);
  return `<div class="card"><div class="phs"><div><small>${t('Companies')}</small><b>${o.G.length}</b></div><div><small>${t('Items in stock')}</small><b>${num(o.G.reduce((a, g) => a + g.n, 0))}</b></div><div><small>${t('Value')}</small><b>${S.costs && S.costs.size ? inr(tot) : '–'}</b></div></div></div>
    <div class="btns" style="margin-bottom:10px"><button class="btn l" data-act="coxls">📊 Excel</button><button class="btn l" data-act="stkst">📒 ${t('Stock statement')}</button></div>
    <div class="search"><input data-in="coq" placeholder="🔍 ${t('Company…')}" value="${esc(o.q)}" autocomplete="off"></div><div id="col">${coRows(o)}</div>`;
}
function coRows(o) {
  const q = o.q.trim().toUpperCase(), L = o.G.filter(g => !q || g.co.toUpperCase().includes(q));
  if (!L.length) return `<div class="card empty">${t('Nothing matches')}</div>`;
  return `<div class="list">${L.slice(0, 300).map(g => `<div class="row tap" data-act="coopen" data-co="${esc(g.co)}"><div class="m"><b>${esc(g.co || '–')}</b><small>${num(g.n)} ${t('items')} · ${t('qty')} ${num(g.qty)}${g.exp ? ' · <span class="down">' + num(g.exp) + ' ' + t('expiring in 90 days') + '</span>' : ''}</small></div><div class="v"><b>${S.costs && S.costs.size ? inr(g.val) : num(g.qty)}</b></div><span style="color:var(--mut)">›</span></div>`).join('')}</div>`;
}
INP.coq = el => { const o = coOv(); if (!o) return; o.q = el.value; const l = $('#col'); if (l) l.innerHTML = coRows(o); };
ACT.coxls = el => { const o = coOv(); if (!o || !o.G) return;
  busy(el, () => shareXlsx([['By company', [['ARPIT MARKETINGS – Closing stock by company, as on ' + (S.meta.asof_label || '') + ' (value at landing cost)'], [], ['Company', 'Items in stock', 'Qty', 'Expiring in 90 days', 'Value'],
    ...o.G.map(g => [g.co, g.n, g.qty, g.exp, Math.round(g.val)])], [34, 12, 12, 14, 14]]], `Closing_Stock_By_Company_${todayIso()}.xlsx`, 'Closing stock by company')); };
ACT.coopen = el => {
  const co = el.dataset.co, L = S.catList.filter(r => r.company === co && +(S.stock.get(r.item_id) || {}).qty > 0).sort((a, b) => coVal(b.item_id) - coVal(a.item_id) || a.name.localeCompare(b.name));
  const tot = L.reduce((a, r) => a + coVal(r.item_id), 0);
  pushOv(() => ovHead(co, t('Closing stock') + ' · ' + t('As on') + ' ' + (S.meta.asof_label || '')) + `<main>
    <div class="card"><div class="phs"><div><small>${t('Items')}</small><b>${L.length}</b></div><div><small>${t('Qty')}</small><b>${num(L.reduce((a, r) => a + +(S.stock.get(r.item_id) || {}).qty, 0))}</b></div><div><small>${t('Value')}</small><b>${inr(tot)}</b></div></div></div>
    <div class="btns" style="margin-bottom:10px"><button class="btn l" data-act="coixls" data-co="${esc(co)}">📊 Excel</button><button class="btn l" data-act="stkst" data-co="${esc(co)}">📒 ${t('Statement for dates')}</button><button class="btn l" data-act="copo" data-co="${esc(co)}">📝 ${t('Purchase order')}</button></div>
    <div class="list">${L.map(r => { const s = S.stock.get(r.item_id) || {}, k = S.costs && S.costs.get(r.item_id);
      return `<div class="row tap" data-act="itemsheet" data-id="${r.item_id}"><div class="m"><b>${esc(r.name)}</b><small>${esc(r.pack)}${k && (k.lc || k.pur_rate) ? ' · ' + t('cost') + ' ₹' + fix2(k.lc || k.pur_rate) : ''} · ${num(s.per_month || 0)}/${t('month')}${s.near_exp > 0 ? ' · <span class="down">' + num(s.near_exp) + ' ' + t('expiring in 90 days') + '</span>' : ''}</small></div>
      <div class="v"><b>${num(s.qty)}</b><small>${inr(coVal(r.item_id))}</small></div></div>`; }).join('')}</div></main>`);
};
ACT.coixls = el => { const co = el.dataset.co, L = S.catList.filter(r => r.company === co && +(S.stock.get(r.item_id) || {}).qty > 0);
  busy(el, () => shareXlsx([['Closing stock', [['ARPIT MARKETINGS – ' + co + ' – closing stock as on ' + (S.meta.asof_label || '')], [], ['Item', 'Pack', 'Qty', 'Sells per month', 'Expiring in 90 days', 'Landing cost', 'Value'],
    ...L.map(r => { const s = S.stock.get(r.item_id) || {}, k = S.costs && S.costs.get(r.item_id) || {}; return [r.name, r.pack, +s.qty || 0, +s.per_month || 0, +s.near_exp || 0, k.lc || k.pur_rate || '', Math.round(coVal(r.item_id) * 100) / 100]; })],
    [34, 10, 10, 12, 14, 12, 12]]], `Closing_Stock_${co.replace(/[^A-Za-z0-9]+/g, '_')}_${todayIso()}.xlsx`, co + ' – closing stock')); };

/* ---- 4. lowest cost first (owner, counter, salesmen): place in purchase cost only - never the rate */
const lowOn = () => !isShop() && !isMr() && S.crank && S.crank.size > 0;
function lowSort(L) {
  const rk = id => S.crank.get(id) || 1e9, out = r => (r.avail === 'out' || !(+(S.stock.get(r.item_id) || {}).qty > 0)) ? 1 : 0;
  L.sort((a, b) => out(a) - out(b) || rk(a.item_id) - rk(b.item_id) || a.name.localeCompare(b.name));
  const tag = new Map(); let n = 0;
  for (const r of L) { if (n >= 3 || out(r) || !S.crank.has(r.item_id)) break; tag.set(r.item_id, ++n); }
  return tag;
}
const lowTag = n => n ? `<span class="tag lowc">💲 ${t(n === 1 ? 'Lowest cost' : n === 2 ? '2nd lowest' : '3rd lowest')}</span>` : '';
ACT.blow = () => { const B = S.builder; if (!B) return; B.low = !B.low; ls.set('am-low', B.low ? 1 : 0); const r = $('#bres'); if (r) r.innerHTML = searchResults(B); };
ACT.slow = () => { S.f.low = !S.f.low; const l = $('#sl'); if (l) l.innerHTML = stockRows(); $$('[data-act="slow"]').forEach(b => b.classList.toggle('on', !!S.f.low)); };

/* ---- 15. search in the Orders tab */
function orderMatch(o, q) {
  if (!q) return true;
  return q.split(/\s+/).filter(Boolean).every(w => (pname(o.party_id) + ' ' + ptown(o.party_id) + ' ' + o.party_id + ' #' + o.order_no + ' ' + o.order_no + ' ' + (o.by_name || '') + (o.by_role === 'retailer' ? ' SHOP' : '')).toUpperCase().includes(w));
}
function ordersBody() {
  const X = S.olast; if (!X) return '';
  const q = (S.f.oq || '').trim().toUpperCase(), os = X.os.filter(o => orderMatch(o, q) && (!S.f.otrack || ptrack(o.party_id) === S.f.otrack));
  if (q && !os.length) return `<div class="card empty">${t('No order matches')} “${esc(S.f.oq)}”.</div>`;
  return X.grp ? partyGroups(os, X.f) : ordersList(os, false);
}
INP.oq = el => { S.f.oq = el.value; const b = $('#olist'); if (b) b.innerHTML = ordersBody(); };
// 5 (owner 21 Dec): pending orders track by track
function trackSelect(os) {
  if (isShop()) return '';
  const m = new Map(); os.forEach(o => { const k = ptrack(o.party_id); m.set(k, (m.get(k) || 0) + 1); });
  if (m.size < 2 && !S.f.otrack) return '';
  if (S.f.otrack && !m.has(S.f.otrack)) m.set(S.f.otrack, 0);
  return `<div class="field" style="margin:0 0 10px"><select data-in="otrack"><option value="">🛣 ${t('All tracks')} (${os.length})</option>${[...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, n]) => `<option value="${esc(k)}" ${S.f.otrack === k ? 'selected' : ''}>${esc(t(k))} (${n})</option>`).join('')}</select></div>`;
}
INP.otrack = el => { S.f.otrack = el.value; const b = $('#olist'); if (b) b.innerHTML = ordersBody(); };

/* ---- 10. payments: cancel rights (whoever entered it: same day while not entered; owner / counter: any time) */
const canCancelColl = c => c.status !== 'cancelled' && (seesAll() || (S.me && c.created_by === S.me.user_id && c.status === 'new' && istDay(c.created_at) === istDay(Date.now())));
const collTap = c => isOwner() || canCancelColl(c);
/* ================= COLLECTION BY TRACK (owner 16 Dec 2026): each salesman's payments split by the shop's FA.WIN track,
   date by date - on which day he worked a track (payment recorded, shop visit or check-in) and what he collected there ============ */
const ldate = iso => { const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const wday = d => new Date(d + 'T00:00:00').toLocaleDateString(LANG.v === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: '2-digit' });
const ptrack = id => { const p = S.pmap.get(id); return (p && p.track) || 'No track'; };
const ctOv = () => OV.slice().reverse().find(o => o.ct);
ACT.colltrack = async () => {
  const ov = pushOv(o => ovHead(t('Collection by track'), ctSub(o)) + `<main>${o.R ? ctBody(o) : spinner()}</main>`, { ct: true, k: S.f.ctk || 'month', from: '', to: '', who: isSm() ? '' : (S.f.ctwho || ''), track: '' });
  try {
    const from = new Date(Date.now() - 400 * 86400e3).toISOString(), to = new Date(Date.now() + 86400e3).toISOString();
    const [cs, vs, gs] = await Promise.all([api.collections({ limit: 5000 }), api.visits({ limit: 5000 }).catch(() => []), api.geo({ from, to }).catch(() => [])]);
    ov.R = { cs: cs.filter(c => c.status !== 'cancelled'),
      seen: [...vs.map(v => ({ who: v.by_name, party_id: v.party_id, at: v.created_at })), ...gs.filter(g => g.kind === 'checkin' && g.party_id).map(g => ({ who: g.by_name, party_id: g.party_id, at: g.at }))] };
    if (OV.includes(ov)) ov.redraw();
  } catch (e) { ov.R = null; toast(errMsg(e), 4000); history.back(); }
};
function ctInP(o, iso) {
  if (o.k === 'dates') { const d = ldate(iso); return (!o.from || d >= o.from) && (!o.to || d <= o.to); }
  const [a, b] = mrRange(o.k); return iso >= a && (!b || iso < b);
}
const ctSub = o => o.k === 'dates' ? `${o.from ? dmyY(o.from) : '…'} – ${o.to ? dmyY(o.to) : '…'}` : t(MRP_[o.k] || '');
// who -> track -> date -> { amt, cash, cheque, other, paid:Set, seen:Set, rows:[] }
function ctGroup(o) {
  const W = new Map(), get = (who, tr, d) => { let w = W.get(who); if (!w) W.set(who, w = new Map()); let x = w.get(tr); if (!x) w.set(tr, x = new Map());
    let y = x.get(d); if (!y) x.set(d, y = { amt: 0, cash: 0, cheque: 0, other: 0, paid: new Set(), seen: new Set(), rows: [] }); return y; };
  o.R.cs.filter(c => ctInP(o, c.created_at)).forEach(c => { const y = get(c.by_name || '?', ptrack(c.party_id), ldate(c.created_at));
    y.amt += +c.amount; y[c.mode === 'cash' ? 'cash' : c.mode === 'cheque' ? 'cheque' : 'other'] += +c.amount; y.paid.add(c.party_id); y.rows.push(c); });
  o.R.seen.filter(v => ctInP(o, v.at)).forEach(v => { get(v.who || '?', ptrack(v.party_id), ldate(v.at)).seen.add(v.party_id); });
  return W;
}
const ctSum = dm => { let amt = 0, n = 0; const days = dm.size; dm.forEach(y => { amt += y.amt; n += y.rows.length; }); return { amt, n, days }; };
function ctBody(o) {
  const W = ctGroup(o), whos = [...W.keys()].sort();
  const chips = `<div class="chips">${Object.entries(MRP_).map(([a, l]) => `<button class="chip ${o.k === a ? 'on' : ''}" data-act="ctk" data-k="${a}">${t(l)}</button>`).join('')}<button class="chip ${o.k === 'dates' ? 'on' : ''}" data-act="ctk" data-k="dates">📅 ${t('Dates')}</button></div>
    ${o.k === 'dates' ? `<div class="card"><div class="stdates"><div class="field"><label>${t('From')}</label><input type="date" data-in="ctfrom" value="${o.from}" max="${todayIso()}"></div><div class="field"><label>${t('To')}</label><input type="date" data-in="ctto" value="${o.to}" max="${todayIso()}"></div></div></div>` : ''}`;
  if (o.track) return chips + ctTrack(o, W);
  const who = whos.length > 1 && !isSm() ? `<div class="chips"><button class="chip ${!o.who ? 'on' : ''}" data-act="ctwho" data-k="">${t('All')}</button>${whos.map(w => `<button class="chip ${o.who === w ? 'on' : ''}" data-act="ctwho" data-k="${esc(w)}">${esc(w)}</button>`).join('')}</div>` : '';
  const L = whos.filter(w => !o.who || o.who === w);
  if (!L.length) return chips + who + `<div class="card empty">${t('No collection in these dates.')}</div>`;
  return chips + who + `<div class="btns" style="margin-bottom:10px"><button class="btn l" data-act="ctxls">📊 Excel</button></div>` + L.map(w => {
    const tr = [...W.get(w).entries()].map(([k, dm]) => [k, ctSum(dm)]).sort((a, b) => b[1].amt - a[1].amt), tot = tr.reduce((a, [, x]) => a + x.amt, 0);
    return `<div class="card"><h3>👤 ${esc(isSm() ? t('Me') : w)}<span class="r"><b>${inr(tot)}</b></span></h3><div class="list">${tr.map(([k, x]) => `<div class="row tap" data-act="cttr" data-w="${esc(w)}" data-t="${esc(k)}"><div class="m"><b>🗺️ ${esc(k)}</b>
      <small>${x.days} ${t(x.days === 1 ? 'day' : 'days')} · ${x.n} ${t(x.n === 1 ? 'entry' : 'entries')}</small></div><div class="v"><b>${inr(x.amt)}</b><small>›</small></div></div>`).join('')}</div></div>`; }).join('');
}
function ctTrack(o, W) {
  const dm = (W.get(o.trWho) || new Map()).get(o.track) || new Map(), days = [...dm.entries()].sort((a, b) => b[0].localeCompare(a[0])), s = ctSum(dm);
  return `<div class="card"><b>🗺️ ${esc(o.track)}</b><small style="display:block;color:var(--mut)">${esc(isSm() ? t('Me') : o.trWho)} · ${ctSub(o)}</small>
    <div class="phs" style="margin-top:8px"><div><small>${t('Collected')}</small><b>${inr(s.amt)}</b></div><div><small>${t('Days on this track')}</small><b>${s.days}</b></div><div><small>${t('entries')}</small><b>${s.n}</b></div></div></div>
    <button class="btn full l" style="margin-bottom:10px" data-act="ctback">← ${t('All tracks')}</button>
    ${days.length ? days.map(([d, y]) => `<div class="sec">${esc(wday(d))}${y.rows.length ? ` · <b>${inr(y.amt)}</b> · ${y.paid.size} ${t(y.paid.size === 1 ? 'shop paid' : 'shops paid')}` : ''}${y.seen.size ? ' · ' + y.seen.size + ' ' + t(y.seen.size === 1 ? 'shop visited' : 'shops visited') : ''}</div>
      <div class="list">${y.rows.length ? y.rows.sort((a, b) => b.amount - a.amount).map(c => `<div class="row"><div class="m"><b>${esc(pname(c.party_id))}</b><small>${esc(ptown(c.party_id))} · ${t(MODE[c.mode])}${c.ref ? ' · ' + esc(c.ref) : ''} · ${c.status === 'new' ? t('To enter') : t('Entered')}</small></div><div class="v"><b>${inr(c.amount)}</b></div></div>`).join('')
        : `<div class="row"><div class="m"><small>${t('Visited, no payment recorded')}</small></div></div>`}</div>`).join('') : `<div class="card empty">${t('No collection in these dates.')}</div>`}`;
}
ACT.ctk = el => { const o = ctOv(); if (!o) return; o.k = el.dataset.k; if (o.k !== 'dates') S.f.ctk = o.k; else if (!o.from) { o.from = todayIso().slice(0, 8) + '01'; o.to = todayIso(); } o.redraw(); };
ACT.ctwho = el => { const o = ctOv(); if (!o) return; o.who = S.f.ctwho = el.dataset.k; o.redraw(); };
ACT.cttr = el => { const o = ctOv(); if (!o) return; o.track = el.dataset.t; o.trWho = el.dataset.w; o.redraw(); window.scrollTo(0, 0); };
ACT.ctback = () => { const o = ctOv(); if (!o) return; o.track = ''; o.redraw(); };
INP.ctfrom = el => { const o = ctOv(); if (!o) return; o.from = el.value; o.redraw(); };
INP.ctto = el => { const o = ctOv(); if (!o) return; o.to = el.value; o.redraw(); };
ACT.ctxls = el => { const o = ctOv(); if (!o || !o.R) return; busy(el, () => {
  const rows = []; ctGroup(o).forEach((w, who) => { if (o.who && o.who !== who) return; w.forEach((dm, tr) => dm.forEach((y, d) => y.rows.forEach(c =>
    rows.push([d, who, tr, pname(c.party_id), ptown(c.party_id), +c.amount, MODE[c.mode], c.ref || '', c.status === 'new' ? 'To enter' : 'Entered'])))); });
  rows.sort((a, b) => a[1].localeCompare(b[1]) || a[2].localeCompare(b[2]) || b[0].localeCompare(a[0]));
  const aoa = [['ARPIT MARKETINGS – collection by track · ' + ctSub(o)], [], ['Date', 'Salesman', 'Track', 'Party', 'Town', 'Amount', 'Mode', 'Ref', 'Status'], ...rows, [], ['Total', '', '', '', '', rows.reduce((a, r) => a + r[5], 0)]];
  const by = new Map(); rows.forEach(r => { const k = r[1] + '|' + r[2] + '|' + r[0]; const x = by.get(k) || [r[0], r[1], r[2], 0, new Set()]; x[3] += r[5]; x[4].add(r[3]); by.set(k, x); });
  const sum = [['Date-wise by track · ' + ctSub(o)], [], ['Date', 'Salesman', 'Track', 'Collected', 'Shops paid'], ...[...by.values()].sort((a, b) => a[1].localeCompare(b[1]) || a[2].localeCompare(b[2]) || b[0].localeCompare(a[0])).map(x => [x[0], x[1], x[2], x[3], x[4].size])];
  return shareXlsx([['Track-date summary', sum, [12, 14, 30, 13, 11]], ['Entries', aoa, [12, 14, 30, 34, 16, 12, 9, 14, 10]]], `Collection_by_Track_${safeName(o.who || 'All')}_${todayIso()}.xlsx`, t('Collection by track'));
}); };
function collRows(cs) {
  return `<div class="list">${cs.map(c => `<div class="row ${collTap(c) ? 'tap' : ''}" ${collTap(c) ? `data-act="coll" data-id="${c.id}"` : ''}><div class="m"><b>${esc(pname(c.party_id))}</b>
      <small>${MODE[c.mode]}${c.ref ? ' · ' + esc(c.ref) : ''} · ${t('by')} ${esc(c.by_name)}${c.by_role === 'mr' ? ' (MR)' : ''} · ${ago(c.created_at)}${c.note ? ' · ' + esc(c.note) : ''}${c.cancel_reason ? ' · ' + t('Reason') + ': ' + esc(c.cancel_reason) : ''}</small></div><div class="v"><b class="${c.status === 'cancelled' ? 'strike' : ''}">${inr(c.amount)}</b><small>${CST[c.status] || ''}</small></div></div>`).join('')}</div>`;
}
ACT.ccancel = async el => {
  const c = (S.f.colls || []).find(x => x.id === +el.dataset.id); if (!c) return;
  const reason = await askCancel('pay', t('Cancel this payment entry?'), inr(c.amount) + ' · ' + pname(c.party_id)); if (reason === null) return;
  try { await api.cancelColl(c.id, reason); }
  catch (e) { if (!(isOwner() && notOn(e))) return toast(errMsg(e), 4500); try { await api.setCollStatus(c.id, 'cancelled'); } catch (e2) { return toast(errMsg(e2), 4500); } }
  c.status = 'cancelled'; c.cancel_reason = reason; history.back(); toast(t('Payment entry cancelled'));
  setTimeout(() => { const o = OV.slice().reverse().find(x => x.mypay); if (o) loadMyPay(o); else render(); }, 120);
};
// an MR's own payment entries
ACT.mypay = () => { history.back(); setTimeout(() => { const ov = pushOv(o => ovHead(t('My payments'), t('Payments I recorded')) + `<main><button class="btn full g" style="margin-bottom:12px" data-act="pickparty" data-for="coll">+ ${t('Record payment')}</button>${o.body || spinner()}</main>`, { mypay: true }); loadMyPay(ov); }, 80); };
async function loadMyPay(o) {
  try { const cs = await api.collections({ limit: 200 }); S.f.colls = cs;
    o.body = cs.length ? `<div class="sec">${cs.length} ${t(cs.length === 1 ? 'entry' : 'entries')} · ${inr(cs.reduce((a, c) => a + (c.status !== 'cancelled' ? +c.amount : 0), 0))}</div>` + collRows(cs) : `<div class="card empty">${t('No payments recorded yet.')}</div>`;
  } catch (e) { o.body = `<div class="card empty">${esc(errMsg(e))}</div>`; }
  if (OV.includes(o)) o.redraw();
}

/* ---- 3. edit an order until it is billed: whoever placed it, or the office */
const canEditOrder = (o, ov) => ov.edits !== null && ov.edits !== undefined && ['new', 'seen', 'pushed'].includes(o.status) && (seesAll() || (S.me && o.created_by === S.me.user_id));
function editsHtml(ov) {
  const E = ov.edits || []; if (!E.length) return '';
  return `<div class="sec">✏️ ${t('Changes')} (${E.length})</div><div class="list">${E.map(e => `<div class="row"><div class="m"><b>${esc(e.by_name)}${e.by_role === 'mr' ? ' (MR)' : ''} · ${whenShort(e.at)}</b><small style="white-space:normal">${esc(e.summary)}</small></div></div>`).join('')}</div>`;
}
ACT.oedit = async () => {
  const ov = topOv(), o = ov.order; if (!o) return;
  const snap = isMr() ? { usual: [] } : await api.snapParty(o.party_id).catch(() => null);
  const B = newBuilder(o.party_id, snap); B.cart = {}; B.free = {}; B.editOf = o; B.ordOv = ov; B.note = o.note || '';
  (ov.lines || []).forEach(l => { B.cart[l.item_id] = l.qty; if (l.free) B.free[l.item_id] = l.free; });
  const prev = S.builder;
  pushOv(() => ovHead(t('Edit order') + ' #' + o.order_no, pname(o.party_id)) + `<main><div class="hold soft" style="margin-bottom:10px">✏️ ${t('Change quantities, add or remove items, then tap Review and Save changes. Everyone on this order is told what changed.')}</div>${builderBody(B)}</main>`, { onClose: () => { S.builder = prev; } });
  S.builder = B; if (isOwner()) loadPartyRates(B); if (!isShop()) loadOpenOrders(B);
};
async function afterEdit(B, res) {
  const ov = B.ordOv; B.cart = {}; B.free = {};
  history.go(-2); toast(t('Order changed') + ': ' + (res.summary || '').slice(0, 80), 4000);
  setTimeout(async () => { if (!ov || !OV.includes(ov)) return;
    try { ov.lines = await api.orderLines(ov.order.id); ov.edits = await api.orderEdits(ov.order.id).catch(() => ov.edits); ov.order.edits = (ov.order.edits || 0) + 1;
      ov.order.total_qty = ov.lines.reduce((a, l) => a + l.qty, 0); ov.order.lines = ov.lines.length; } catch (e) { /* shows the old lines until reopened */ }
    ov.redraw(); }, 250);
}
ACT.copo = el => { if (!S.poKey) poGroups(); poOpen(el.dataset.co, null, 'co'); };   // from a company's page: that company only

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
/* owner 28 Dec 2026: the update is offered every time the app is opened (and when it comes back after 5+ minutes away)
   until it is updated; "Later" only hides it until the next opening - never for the whole day or for good. */
let updFetchAt = 0, updAway = 0;
async function checkUpdate(popup) {
  if (!isNative() || !CFG.site) return;
  try {
    if (Date.now() - updFetchAt > 3 * 60e3) {
      const r = await fetch(CFG.site + 'version.json', { cache: 'no-store' }); if (!r.ok) return; updFetchAt = Date.now();
      const v = await r.json(); S.upd = v.version && vnum(v.version) > vnum(CFG.version) ? v : null;
    }
    const v = S.upd, old = $('#upd'); if (!v) { if (old) old.remove(); return; }
    let el = old; if (!el) { el = document.createElement('div'); el.id = 'upd'; document.body.appendChild(el); }
    el.innerHTML = `<span>🆕 ${t('New version')} ${esc(v.version)} ${t('is ready')}</span><button data-act="upd">${t('Update')}</button><button data-act="updx" aria-label="later">✕</button>`;
    if (popup && S.me && !OV.some(o => o.upd)) pushOv(() => `<div class="okbox"><div class="tick">🆕</div><h3>${t('New version')} ${esc(v.version)} ${t('is ready')}</h3>
      <p style="color:var(--mut)">${t('You have')} ${esc(CFG.version)}. ${t('Update now to get the latest changes – it takes a minute.')}</p></div>
      <button class="btn full g" data-act="upd">⬇ ${t('Update now')}</button><button class="btn full l" data-act="back" style="margin-top:8px">${t('Later')}</button>`, { sheet: true, upd: true });
  } catch (e) { /* offline: try next time */ }
}
ACT.upd = () => { const o = OV.find(x => x.upd); if (o) history.back(); openExt(CFG.site + ((S.upd && S.upd.apk) || 'download.html')); };
ACT.updx = () => { const el = $('#upd'); if (el) el.remove(); };   // hidden until the app is opened again
document.addEventListener('visibilitychange', () => {
  if (!isNative()) return;
  if (document.hidden) { updAway = Date.now(); return; }
  if (updAway && Date.now() - updAway > 5 * 60e3) { updFetchAt = 0; setTimeout(() => checkUpdate(true), 1500); } else setTimeout(() => checkUpdate(false), 1500);
});
setTimeout(() => checkUpdate(true), 5000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.me) setTimeout(shareInCheck, 300); });
try { const P = isNative() && window.Capacitor.Plugins && window.Capacitor.Plugins.ShareIn; if (P && P.addListener) P.addListener('shared', () => setTimeout(shareInCheck, 200)); } catch (e) {}

boot();
