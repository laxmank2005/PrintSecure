import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Translation resources
const resources = {
  en: {
    translation: {
      // Common
      "app.name": "PrintSecurely",
      "app.tagline": "Privacy-First Document Printing",
      
      // Navigation
      "nav.features": "Features",
      "nav.howItWorks": "How It Works",
      "nav.signIn": "Sign In",
      "nav.getStarted": "Get Started Free",
      "nav.contact": "Contact",
      "nav.login": "Login",
      
      // Hero Section
      "hero.title": "Print Documents",
      "hero.titleHighlight": "Without the Risk",
      "hero.description": "Scan. Upload. Print. Delete. Your Aadhaar, bank statements, and medical records auto-delete {{seconds}} seconds after printing. Zero storage. Zero leaks. Zero worries.",
      "hero.registerShop": "Register Your Shop",
      "hero.shopLogin": "Shop Login",
      
      // How It Works
      "howItWorks.title": "How It Works",
      "howItWorks.subtitle": "Three steps. Zero data retained.",
      "howItWorks.step1.title": "Scan QR Code",
      "howItWorks.step1.desc": "Every verified print shop has a permanent QR display. Scan with your phone.",
      "howItWorks.step2.title": "Upload Files",
      "howItWorks.step2.desc": "Select documents, set print preferences (copies, color, double-sided) per file.",
      "howItWorks.step3.title": "Auto-Delete",
      "howItWorks.step3.desc": "After printing, your document deletes automatically in 5 seconds. Guaranteed.",
      
      // Features
      "features.title": "Built for Privacy",
      "features.subtitle": "Every feature designed to protect your customers.",
      "features.qrCode.title": "Permanent QR Code",
      "features.qrCode.desc": "Each shop gets a unique QR like GPay — scan once, print forever. No app download required.",
      "features.realtime.title": "Real-Time Queue",
      "features.realtime.desc": "Documents appear in the shopkeeper's dashboard instantly via Supabase Realtime — zero refresh.",
      "features.autoDelete.title": "Auto-Delete in 5 Seconds",
      "features.autoDelete.desc": "After printing, your document is permanently deleted with a live countdown. Zero data retention.",
      "features.oneTime.title": "One-Time View Only",
      "features.oneTime.desc": "Documents lock after first preview. No screenshots, no downloads — canvas-only rendering.",
      "features.verified.title": "Verified Shops Only",
      "features.verified.desc": "Every print shop goes through admin verification. Only trusted partners can receive your documents.",
      "features.noLogin.title": "Zero Customer Login",
      "features.noLogin.desc": "Customers never create accounts. Scan QR → upload → done. Maximum privacy, minimum friction.",
      
      // Stats
      "stats.documentsProtected": "Documents Protected",
      "stats.dataSecured": "MB of Data Secured",
      "stats.dataLeaks": "Data Leaks Ever",
      
      // CTA Section
      "cta.title": "Ready to Print Securely?",
      "cta.subtitle": "Register your print shop for free. Get a permanent QR code like GPay. Start accepting secure print jobs in minutes.",
      "cta.button": "Get Your QR Code — Free",
      
      // Support Section
      "support.title": "Need Help?",
      "support.subtitle": "Have questions or need assistance? We're here to help.",
      "support.email.title": "Email Support",
      "support.email.desc": "Get help via email - We typically respond within 24 hours",
      "support.email.button": "support@printsecurely.com",
      
      // Footer
      "footer.tagline": "Documents auto-delete · Zero data retention",
      "footer.copyright": "© {{year}} PrintSecurely. All rights reserved. | Privacy-First Document Printing",
      
      // Auth
      "auth.login": "Sign In",
      "auth.signup": "Create Account",
      "auth.email": "Email Address",
      "auth.password": "Password",
      "auth.confirmPassword": "Confirm Password",
      "auth.name": "Your Name",
      "auth.shopName": "Shop Name",
      "auth.forgotPassword": "Forgot Password?",
      "auth.loggingIn": "Signing In...",
      "auth.creatingAccount": "Creating Account...",
      "auth.shopkeeperPortal": "Shopkeeper Portal",
      "auth.continueWithGoogle": "Continue with Google",
      "auth.or": "or",
      "auth.verificationNote": "After signup, check your Gmail for a verification link before logging in.",
      "auth.alreadyHaveAccount": "Already have an account?",
      "auth.dontHaveAccount": "Don't have an account?",
      
      // Customer Upload
      "upload.title": "Upload Documents to",
      "upload.yourName": "Your Name",
      "upload.namePlaceholder": "Enter your name",
      "upload.dragDrop": "Drag & drop files here, or click to select",
      "upload.supportedFormats": "Supported: PDF, DOC, DOCX, JPG, PNG, WEBP (Max 50MB per file)",
      "upload.maxFiles": "Maximum 25 files",
      "upload.printSettings": "Print Settings",
      "upload.copies": "Copies",
      "upload.printType": "Print Type",
      "upload.bw": "B&W",
      "upload.color": "Color",
      "upload.sides": "Sides",
      "upload.singleSided": "Single-sided",
      "upload.doubleSided": "Double-sided",
      "upload.addNote": "Add Note",
      "upload.notePlaceholder": "Special instructions (optional)",
      "upload.removeFile": "Remove file",
      "upload.totalCost": "Total Cost",
      "upload.uploadButton": "Upload & Send to Shop",
      "upload.uploading": "Uploading...",
      "upload.success": "Files sent successfully!",
      "upload.successMessage": "Your {{count}} file(s) have been sent to {{shopName}}. Please wait at the counter.",
      
      // Dashboard
      "dashboard.printQueue": "Print Queue",
      "dashboard.pending": "pending",
      "dashboard.live": "Live",
      "dashboard.queueEmpty": "Queue is Empty",
      "dashboard.noDocuments": "No pending documents. Share your QR code with customers and new print jobs will appear here instantly.",
      "dashboard.viewQR": "View My QR Code",
      "dashboard.search": "Search by customer name or file name...",
      "dashboard.customerName": "Customer",
      "dashboard.fileName": "File",
      "dashboard.fileSize": "Size",
      "dashboard.uploadedAt": "Uploaded",
      "dashboard.printSettings": "Print Settings",
      "dashboard.note": "Note",
      "dashboard.configurePrinter": "Configure Your Printer With These Settings:",
      "dashboard.printInstruction": "Click \"Print Document\" to open your printer dialog. Configure with the settings above, then print. Document auto-deletes in 5 seconds after printing.",
      "dashboard.printDocument": "Print Document",
      "dashboard.deletingIn": "Deleting document in {{seconds}} second(s)...",
      "dashboard.logout": "Logout",
      
      // Profile
      "profile.completeProfile": "Complete Your Profile",
      "profile.shopName": "Shop Name",
      "profile.gstNumber": "GST Number",
      "profile.gstCertificate": "GST Certificate",
      "profile.uploadCertificate": "Upload Certificate (PDF, JPG, PNG, WEBP - Max 5MB)",
      "profile.shopAddress": "Shop Address",
      "profile.phoneNumber": "Phone Number",
      "profile.submitForVerification": "Submit for Verification",
      "profile.submitting": "Submitting...",
      "profile.pendingVerification": "Your shop is pending admin verification",
      "profile.verificationMessage": "We'll email you once approved (usually within 24 hours)",
      
      // Admin
      "admin.title": "Admin Panel",
      "admin.pendingVerifications": "Pending Verifications",
      "admin.noPending": "No pending verifications",
      "admin.review": "Review",
      "admin.approve": "Approve",
      "admin.reject": "Reject",
      "admin.ban": "Ban Shop",
      "admin.shopDetails": "Shop Details",
      "admin.registeredOn": "Registered on",
      
      // Buttons
      "btn.preview": "Preview",
      "btn.done": "Done",
      "btn.cancel": "Cancel",
      "btn.submit": "Submit",
      "btn.save": "Save",
      "btn.delete": "Delete",
      "btn.close": "Close",
      "btn.sendToPrinter": "Send to Printer",
      "btn.download": "Download",
      "btn.copyUrl": "Copy URL",
      "btn.downloadQR": "Download QR",
      
      // Messages
      "msg.uploadSuccess": "Upload Successful!",
      "msg.documentDeleted": "Document deleted securely",
      "msg.securityLock": "SECURITY LOCK: This document has already been viewed and cannot be accessed again.",
      "msg.urlCopied": "URL copied to clipboard",
      "msg.newDocument": "New: {{name}}",
      "msg.connectionLost": "Connection lost. Reconnecting...",
      "msg.connected": "Connected",
      "msg.printSent": "Sent to printer! Auto-delete in 5s",
      "msg.qzFailed": "QZ failed. Using browser print...",
      "msg.usingBrowserPrint": "Using browser print dialog",
    }
  },
  hi: {
    translation: {
      // Common
      "app.name": "PrintSecurely",
      "app.tagline": "गोपनीयता-प्रथम दस्तावेज़ प्रिंटिंग",
      
      // Navigation
      "nav.features": "विशेषताएं",
      "nav.howItWorks": "यह कैसे काम करता है",
      "nav.signIn": "साइन इन करें",
      "nav.getStarted": "मुफ्त शुरू करें",
      "nav.contact": "संपर्क करें",
      "nav.login": "लॉगिन",
      
      // Hero Section
      "hero.title": "दस्तावेज़ प्रिंट करें",
      "hero.titleHighlight": "बिना जोखिम के",
      "hero.description": "स्कैन करें। अपलोड करें। प्रिंट करें। हटाएं। आपके आधार, बैंक स्टेटमेंट और मेडिकल रिकॉर्ड प्रिंटिंग के {{seconds}} सेकंड बाद ऑटो-डिलीट हो जाते हैं। शून्य स्टोरेज। शून्य लीक। शून्य चिंता।",
      "hero.registerShop": "अपनी दुकान पंजीकृत करें",
      "hero.shopLogin": "दुकान लॉगिन",
      
      // How It Works
      "howItWorks.title": "यह कैसे काम करता है",
      "howItWorks.subtitle": "तीन चरण। शून्य डेटा संग्रहीत।",
      "howItWorks.step1.title": "QR कोड स्कैन करें",
      "howItWorks.step1.desc": "हर सत्यापित प्रिंट शॉप में एक स्थायी QR डिस्प्ले है। अपने फोन से स्कैन करें।",
      "howItWorks.step2.title": "फाइलें अपलोड करें",
      "howItWorks.step2.desc": "दस्तावेज़ चुनें, प्रति फाइल प्रिंट प्राथमिकताएं (कॉपी, रंग, डबल-साइडेड) सेट करें।",
      "howItWorks.step3.title": "ऑटो-डिलीट",
      "howItWorks.step3.desc": "प्रिंटिंग के बाद, आपका दस्तावेज़ 5 सेकंड में स्वचालित रूप से हट जाता है। गारंटीड।",
      
      // Features
      "features.title": "गोपनीयता के लिए बनाया गया",
      "features.subtitle": "हर सुविधा आपके ग्राहकों की सुरक्षा के लिए डिज़ाइन की गई है।",
      "features.qrCode.title": "स्थायी QR कोड",
      "features.qrCode.desc": "प्रत्येक दुकान को GPay जैसा एक अनूठा QR मिलता है — एक बार स्कैन करें, हमेशा प्रिंट करें। कोई ऐप डाउनलोड की आवश्यकता नहीं।",
      "features.realtime.title": "रियल-टाइम कतार",
      "features.realtime.desc": "दस्तावेज़ Supabase Realtime के माध्यम से दुकानदार के डैशबोर्ड में तुरंत दिखाई देते हैं — शून्य रिफ्रेश।",
      "features.autoDelete.title": "5 सेकंड में ऑटो-डिलीट",
      "features.autoDelete.desc": "प्रिंटिंग के बाद, आपका दस्तावेज़ लाइव काउंटडाउन के साथ स्थायी रूप से हटा दिया जाता है। शून्य डेटा प्रतिधारण।",
      "features.oneTime.title": "केवल एक बार देखें",
      "features.oneTime.desc": "पहले पूर्वावलोकन के बाद दस्तावेज़ लॉक हो जाते हैं। कोई स्क्रीनशॉट नहीं, कोई डाउनलोड नहीं — केवल कैनवास रेंडरिंग।",
      "features.verified.title": "केवल सत्यापित दुकानें",
      "features.verified.desc": "हर प्रिंट शॉप व्यवस्थापक सत्यापन से गुजरती है। केवल विश्वसनीय भागीदार आपके दस्तावेज़ प्राप्त कर सकते हैं।",
      "features.noLogin.title": "शून्य ग्राहक लॉगिन",
      "features.noLogin.desc": "ग्राहकों को कभी खाते बनाने की आवश्यकता नहीं है। QR स्कैन करें → अपलोड करें → हो गया। अधिकतम गोपनीयता, न्यूनतम घर्षण।",
      
      // Stats
      "stats.documentsProtected": "सुरक्षित दस्तावेज़",
      "stats.dataSecured": "MB डेटा सुरक्षित",
      "stats.dataLeaks": "डेटा लीक कभी नहीं",
      
      // CTA Section
      "cta.title": "सुरक्षित रूप से प्रिंट करने के लिए तैयार हैं?",
      "cta.subtitle": "अपनी प्रिंट शॉप मुफ्त में पंजीकृत करें। GPay जैसा स्थायी QR कोड प्राप्त करें। मिनटों में सुरक्षित प्रिंट जॉब स्वीकार करना शुरू करें।",
      "cta.button": "अपना QR कोड प्राप्त करें — मुफ्त",
      
      // Support Section
      "support.title": "मदद चाहिए?",
      "support.subtitle": "प्रश्न हैं या सहायता चाहिए? हम मदद के लिए यहां हैं।",
      "support.email.title": "ईमेल सहायता",
      "support.email.desc": "ईमेल के माध्यम से सहायता प्राप्त करें - हम आमतौर पर 24 घंटों के भीतर जवाब देते हैं",
      "support.email.button": "support@printsecurely.com",
      
      // Footer
      "footer.tagline": "दस्तावेज़ ऑटो-डिलीट · शून्य डेटा प्रतिधारण",
      "footer.copyright": "© {{year}} PrintSecurely. सर्वाधिकार सुरक्षित। | गोपनीयता-प्रथम दस्तावेज़ प्रिंटिंग",
      
      // Auth
      "auth.login": "साइन इन करें",
      "auth.signup": "खाता बनाएं",
      "auth.email": "ईमेल पता",
      "auth.password": "पासवर्ड",
      "auth.confirmPassword": "पासवर्ड की पुष्टि करें",
      "auth.name": "आपका नाम",
      "auth.shopName": "दुकान का नाम",
      "auth.forgotPassword": "पासवर्ड भूल गए?",
      "auth.loggingIn": "साइन इन हो रहा है...",
      "auth.creatingAccount": "खाता बनाया जा रहा है...",
      "auth.shopkeeperPortal": "दुकानदार पोर्टल",
      "auth.continueWithGoogle": "Google के साथ जारी रखें",
      "auth.or": "या",
      "auth.verificationNote": "साइनअप के बाद, लॉगिन करने से पहले सत्यापन लिंक के लिए अपना Gmail जांचें।",
      "auth.alreadyHaveAccount": "पहले से खाता है?",
      "auth.dontHaveAccount": "खाता नहीं है?",
      
      // Customer Upload
      "upload.title": "दस्तावेज़ अपलोड करें",
      "upload.yourName": "आपका नाम",
      "upload.namePlaceholder": "अपना नाम दर्ज करें",
      "upload.dragDrop": "फाइलें यहां खींचें और छोड़ें, या चुनने के लिए क्लिक करें",
      "upload.supportedFormats": "समर्थित: PDF, DOC, DOCX, JPG, PNG, WEBP (प्रति फाइल अधिकतम 50MB)",
      "upload.maxFiles": "अधिकतम 25 फाइलें",
      "upload.printSettings": "प्रिंट सेटिंग्स",
      "upload.copies": "कॉपी",
      "upload.printType": "प्रिंट प्रकार",
      "upload.bw": "B&W",
      "upload.color": "रंगीन",
      "upload.sides": "पक्ष",
      "upload.singleSided": "एकल-पक्षीय",
      "upload.doubleSided": "दोहरा-पक्षीय",
      "upload.addNote": "नोट जोड़ें",
      "upload.notePlaceholder": "विशेष निर्देश (वैकल्पिक)",
      "upload.removeFile": "फाइल हटाएं",
      "upload.totalCost": "कुल लागत",
      "upload.uploadButton": "अपलोड करें और दुकान को भेजें",
      "upload.uploading": "अपलोड हो रहा है...",
      "upload.success": "फाइलें सफलतापूर्वक भेजी गईं!",
      "upload.successMessage": "आपकी {{count}} फाइल(एं) {{shopName}} को भेज दी गई हैं। कृपया काउंटर पर प्रतीक्षा करें।",
      
      // Dashboard
      "dashboard.printQueue": "प्रिंट कतार",
      "dashboard.pending": "लंबित",
      "dashboard.live": "लाइव",
      "dashboard.queueEmpty": "कतार खाली है",
      "dashboard.noDocuments": "कोई लंबित दस्तावेज़ नहीं। ग्राहकों के साथ अपना QR कोड साझा करें और नए प्रिंट जॉब तुरंत यहां दिखाई देंगे।",
      "dashboard.viewQR": "मेरा QR कोड देखें",
      "dashboard.search": "ग्राहक नाम या फ़ाइल नाम से खोजें...",
      "dashboard.customerName": "ग्राहक",
      "dashboard.fileName": "फाइल",
      "dashboard.fileSize": "आकार",
      "dashboard.uploadedAt": "अपलोड किया गया",
      "dashboard.printSettings": "प्रिंट सेटिंग्स",
      "dashboard.note": "नोट",
      "dashboard.configurePrinter": "इन सेटिंग्स के साथ अपना प्रिंटर कॉन्फ़िगर करें:",
      "dashboard.printInstruction": "अपना प्रिंटर डायलॉग खोलने के लिए \"दस्तावेज़ प्रिंट करें\" पर क्लिक करें। ऊपर दी गई सेटिंग्स के साथ कॉन्फ़िगर करें, फिर प्रिंट करें। प्रिंटिंग के 5 सेकंड बाद दस्तावेज़ ऑटो-डिलीट हो जाता है।",
      "dashboard.printDocument": "दस्तावेज़ प्रिंट करें",
      "dashboard.deletingIn": "{{seconds}} सेकंड में दस्तावेज़ हटाया जा रहा है...",
      "dashboard.logout": "लॉगआउट",
      
      // Profile
      "profile.completeProfile": "अपनी प्रोफ़ाइल पूरी करें",
      "profile.shopName": "दुकान का नाम",
      "profile.gstNumber": "GST नंबर",
      "profile.gstCertificate": "GST प्रमाणपत्र",
      "profile.uploadCertificate": "प्रमाणपत्र अपलोड करें (PDF, JPG, PNG, WEBP - अधिकतम 5MB)",
      "profile.shopAddress": "दुकान का पता",
      "profile.phoneNumber": "फोन नंबर",
      "profile.submitForVerification": "सत्यापन के लिए सबमिट करें",
      "profile.submitting": "सबमिट हो रहा है...",
      "profile.pendingVerification": "आपकी दुकान व्यवस्थापक सत्यापन लंबित है",
      "profile.verificationMessage": "स्वीकृत होने पर हम आपको ईमेल करेंगे (आमतौर पर 24 घंटों के भीतर)",
      
      // Admin
      "admin.title": "व्यवस्थापक पैनल",
      "admin.pendingVerifications": "लंबित सत्यापन",
      "admin.noPending": "कोई लंबित सत्यापन नहीं",
      "admin.review": "समीक्षा करें",
      "admin.approve": "स्वीकृत करें",
      "admin.reject": "अस्वीकार करें",
      "admin.ban": "दुकान प्रतिबंधित करें",
      "admin.shopDetails": "दुकान विवरण",
      "admin.registeredOn": "पंजीकृत",
      
      // Buttons
      "btn.preview": "पूर्वावलोकन",
      "btn.done": "पूर्ण",
      "btn.cancel": "रद्द करें",
      "btn.submit": "जमा करें",
      "btn.save": "सहेजें",
      "btn.delete": "हटाएं",
      "btn.close": "बंद करें",
      "btn.sendToPrinter": "प्रिंटर को भेजें",
      "btn.download": "डाउनलोड करें",
      "btn.copyUrl": "URL कॉपी करें",
      "btn.downloadQR": "QR डाउनलोड करें",
      
      // Messages
      "msg.uploadSuccess": "अपलोड सफल!",
      "msg.documentDeleted": "दस्तावेज़ सुरक्षित रूप से हटाया गया",
      "msg.securityLock": "सुरक्षा लॉक: यह दस्तावेज़ पहले ही देखा जा चुका है और फिर से एक्सेस नहीं किया जा सकता।",
      "msg.urlCopied": "URL क्लिपबोर्ड पर कॉपी किया गया",
      "msg.newDocument": "नया: {{name}}",
      "msg.connectionLost": "कनेक्शन खो गया। पुनः कनेक्ट हो रहा है...",
      "msg.connected": "कनेक्ट किया गया",
      "msg.printSent": "प्रिंटर को भेजा गया! 5 सेकंड में ऑटो-डिलीट",
      "msg.qzFailed": "QZ विफल। ब्राउज़र प्रिंट का उपयोग कर रहे हैं...",
      "msg.usingBrowserPrint": "ब्राउज़र प्रिंट डायलॉग का उपयोग कर रहे हैं",
    }
  },
  mr: {
    translation: {
      // Common
      "app.name": "PrintSecurely",
      "app.tagline": "गोपनीयता-प्रथम दस्तऐवज प्रिंटिंग",
      
      // Navigation
      "nav.features": "वैशिष्ट्ये",
      "nav.howItWorks": "हे कसे कार्य करते",
      "nav.signIn": "साइन इन करा",
      "nav.getStarted": "मोफत सुरू करा",
      "nav.contact": "संपर्क करा",
      "nav.login": "लॉगिन",
      
      // Hero Section
      "hero.title": "दस्तऐवज प्रिंट करा",
      "hero.titleHighlight": "जोखीम शिवाय",
      "hero.description": "स्कॅन करा। अपलोड करा। प्रिंट करा। हटवा। तुमचे आधार, बँक स्टेटमेंट आणि वैद्यकीय रेकॉर्ड प्रिंटिंगनंतर {{seconds}} सेकंदांत ऑटो-डिलीट होतात। शून्य स्टोरेज। शून्य लीक। शून्य काळजी।",
      "hero.registerShop": "तुमचे दुकान नोंदणी करा",
      "hero.shopLogin": "दुकान लॉगिन",
      
      // How It Works
      "howItWorks.title": "हे कसे कार्य करते",
      "howItWorks.subtitle": "तीन पायऱ्या। शून्य डेटा संग्रहित।",
      "howItWorks.step1.title": "QR कोड स्कॅन करा",
      "howItWorks.step1.desc": "प्रत्येक सत्यापित प्रिंट शॉपमध्ये कायमस्वरूपी QR डिस्प्ले आहे। तुमच्या फोनने स्कॅन करा।",
      "howItWorks.step2.title": "फाइल्स अपलोड करा",
      "howItWorks.step2.desc": "दस्तऐवज निवडा, प्रति फाइल प्रिंट प्राधान्ये (प्रती, रंग, दुहेरी-बाजू) सेट करा।",
      "howItWorks.step3.title": "ऑटो-डिलीट",
      "howItWorks.step3.desc": "प्रिंटिंगनंतर, तुमचा दस्तऐवज 5 सेकंदांत स्वयंचलितपणे हटवला जातो। हमी दिली.",
      
      // Features
      "features.title": "गोपनीयतेसाठी तयार केले",
      "features.subtitle": "प्रत्येक वैशिष्ट्य तुमच्या ग्राहकांचे संरक्षण करण्यासाठी डिझाइन केले आहे।",
      "features.qrCode.title": "कायमस्वरूपी QR कोड",
      "features.qrCode.desc": "प्रत्येक दुकानाला GPay सारखा एक अद्वितीय QR मिळतो — एकदा स्कॅन करा, कायमचे प्रिंट करा। कोणतेही अॅप डाउनलोड आवश्यक नाही।",
      "features.realtime.title": "रिअल-टाइम रांग",
      "features.realtime.desc": "दस्तऐवज Supabase Realtime द्वारे दुकानदाराच्या डॅशबोर्डमध्ये त्वरित दिसतात — शून्य रिफ्रेश।",
      "features.autoDelete.title": "5 सेकंदांत ऑटो-डिलीट",
      "features.autoDelete.desc": "प्रिंटिंगनंतर, तुमचा दस्तऐवज लाइव्ह काउंटडाउनसह कायमचा हटवला जातो। शून्य डेटा धारणा।",
      "features.oneTime.title": "फक्त एकदाच पहा",
      "features.oneTime.desc": "पहिल्या पूर्वावलोकनानंतर दस्तऐवज लॉक होतात। स्क्रीनशॉट नाही, डाउनलोड नाही — फक्त कॅनव्हास रेंडरिंग।",
      "features.verified.title": "फक्त सत्यापित दुकाने",
      "features.verified.desc": "प्रत्येक प्रिंट शॉप प्रशासक सत्यापनातून जाते। फक्त विश्वासू भागीदार तुमचे दस्तऐवज प्राप्त करू शकतात।",
      "features.noLogin.title": "शून्य ग्राहक लॉगिन",
      "features.noLogin.desc": "ग्राहकांना कधीही खाती तयार करण्याची गरज नाही। QR स्कॅन करा → अपलोड करा → झाले। जास्तीत जास्त गोपनीयता, किमान घर्षण।",
      
      // Stats
      "stats.documentsProtected": "संरक्षित दस्तऐवज",
      "stats.dataSecured": "MB डेटा सुरक्षित",
      "stats.dataLeaks": "डेटा लीक कधीच नाही",
      
      // CTA Section
      "cta.title": "सुरक्षितपणे प्रिंट करण्यासाठी तयार आहात?",
      "cta.subtitle": "तुमचे प्रिंट शॉप मोफत नोंदणी करा। GPay सारखा कायमस्वरूपी QR कोड मिळवा। मिनिटांत सुरक्षित प्रिंट जॉब्स स्वीकारणे सुरू करा।",
      "cta.button": "तुमचा QR कोड मिळवा — मोफत",
      
      // Support Section
      "support.title": "मदत हवी आहे?",
      "support.subtitle": "प्रश्न आहेत किंवा मदत हवी आहे? आम्ही मदतीसाठी येथे आहोत।",
      "support.email.title": "ईमेल सपोर्ट",
      "support.email.desc": "ईमेलद्वारे मदत मिळवा - आम्ही सामान्यतः 24 तासांत प्रतिसाद देतो",
      "support.email.button": "support@printsecurely.com",
      
      // Footer
      "footer.tagline": "दस्तऐवज ऑटो-डिलीट · शून्य डेटा धारणा",
      "footer.copyright": "© {{year}} PrintSecurely. सर्व हक्क राखीव। | गोपनीयता-प्रथम दस्तऐवज प्रिंटिंग",
      
      // Auth
      "auth.login": "साइन इन करा",
      "auth.signup": "खाते तयार करा",
      "auth.email": "ईमेल पत्ता",
      "auth.password": "पासवर्ड",
      "auth.confirmPassword": "पासवर्डची पुष्टी करा",
      "auth.name": "तुमचे नाव",
      "auth.shopName": "दुकानाचे नाव",
      "auth.forgotPassword": "पासवर्ड विसरलात?",
      "auth.loggingIn": "साइन इन होत आहे...",
      "auth.creatingAccount": "खाते तयार होत आहे...",
      "auth.shopkeeperPortal": "दुकानदार पोर्टल",
      "auth.continueWithGoogle": "Google सह सुरू ठेवा",
      "auth.or": "किंवा",
      "auth.verificationNote": "साइनअपनंतर, लॉगिन करण्यापूर्वी सत्यापन लिंकसाठी तुमचा Gmail तपासा।",
      "auth.alreadyHaveAccount": "आधीच खाते आहे?",
      "auth.dontHaveAccount": "खाते नाही?",
      
      // Customer Upload
      "upload.title": "दस्तऐवज अपलोड करा",
      "upload.yourName": "तुमचे नाव",
      "upload.namePlaceholder": "तुमचे नाव प्रविष्ट करा",
      "upload.dragDrop": "फाइल्स येथे ड्रॅग आणि ड्रॉप करा, किंवा निवडण्यासाठी क्लिक करा",
      "upload.supportedFormats": "समर्थित: PDF, DOC, DOCX, JPG, PNG, WEBP (प्रति फाइल कमाल 50MB)",
      "upload.maxFiles": "कमाल 25 फाइल्स",
      "upload.printSettings": "प्रिंट सेटिंग्ज",
      "upload.copies": "प्रती",
      "upload.printType": "प्रिंट प्रकार",
      "upload.bw": "B&W",
      "upload.color": "रंगीत",
      "upload.sides": "बाजू",
      "upload.singleSided": "एकल-बाजू",
      "upload.doubleSided": "दुहेरी-बाजू",
      "upload.addNote": "नोट जोडा",
      "upload.notePlaceholder": "विशेष सूचना (पर्यायी)",
      "upload.removeFile": "फाइल काढा",
      "upload.totalCost": "एकूण खर्च",
      "upload.uploadButton": "अपलोड करा आणि दुकानाला पाठवा",
      "upload.uploading": "अपलोड होत आहे...",
      "upload.success": "फाइल्स यशस्वीरित्या पाठवल्या!",
      "upload.successMessage": "तुमच्या {{count}} फाइल(स) {{shopName}} ला पाठवल्या आहेत। कृपया काउंटरवर प्रतीक्षा करा।",
      
      // Dashboard
      "dashboard.printQueue": "प्रिंट रांग",
      "dashboard.pending": "प्रलंबित",
      "dashboard.live": "लाइव्ह",
      "dashboard.queueEmpty": "रांग रिकामी आहे",
      "dashboard.noDocuments": "कोणतेही प्रलंबित दस्तऐवज नाहीत। ग्राहकांसह तुमचा QR कोड शेअर करा आणि नवीन प्रिंट जॉब्स येथे त्वरित दिसतील।",
      "dashboard.viewQR": "माझा QR कोड पहा",
      "dashboard.search": "ग्राहक नाव किंवा फाइल नावाने शोधा...",
      "dashboard.customerName": "ग्राहक",
      "dashboard.fileName": "फाइल",
      "dashboard.fileSize": "आकार",
      "dashboard.uploadedAt": "अपलोड केले",
      "dashboard.printSettings": "प्रिंट सेटिंग्ज",
      "dashboard.note": "नोट",
      "dashboard.configurePrinter": "या सेटिंग्जसह तुमचा प्रिंटर कॉन्फिगर करा:",
      "dashboard.printInstruction": "तुमचा प्रिंटर डायलॉग उघडण्यासाठी \"दस्तऐवज प्रिंट करा\" वर क्लिक करा। वरील सेटिंग्जसह कॉन्फिगर करा, नंतर प्रिंट करा। प्रिंटिंगनंतर 5 सेकंदांत दस्तऐवज ऑटो-डिलीट होतो।",
      "dashboard.printDocument": "दस्तऐवज प्रिंट करा",
      "dashboard.deletingIn": "{{seconds}} सेकंदांत दस्तऐवज हटवला जात आहे...",
      "dashboard.logout": "लॉगआउट",
      
      // Profile
      "profile.completeProfile": "तुमची प्रोफाइल पूर्ण करा",
      "profile.shopName": "दुकानाचे नाव",
      "profile.gstNumber": "GST नंबर",
      "profile.gstCertificate": "GST प्रमाणपत्र",
      "profile.uploadCertificate": "प्रमाणपत्र अपलोड करा (PDF, JPG, PNG, WEBP - कमाल 5MB)",
      "profile.shopAddress": "दुकानाचा पत्ता",
      "profile.phoneNumber": "फोन नंबर",
      "profile.submitForVerification": "सत्यापनासाठी सबमिट करा",
      "profile.submitting": "सबमिट होत आहे...",
      "profile.pendingVerification": "तुमचे दुकान प्रशासक सत्यापन प्रलंबित आहे",
      "profile.verificationMessage": "मंजूर झाल्यावर आम्ही तुम्हाला ईमेल करू (सामान्यतः 24 तासांत)",
      
      // Admin
      "admin.title": "प्रशासक पॅनेल",
      "admin.pendingVerifications": "प्रलंबित सत्यापने",
      "admin.noPending": "कोणतेही प्रलंबित सत्यापन नाही",
      "admin.review": "पुनरावलोकन करा",
      "admin.approve": "मंजूर करा",
      "admin.reject": "नाकारा",
      "admin.ban": "दुकान बंदी",
      "admin.shopDetails": "दुकान तपशील",
      "admin.registeredOn": "नोंदणीकृत",
      
      // Buttons
      "btn.preview": "पूर्वावलोकन",
      "btn.done": "पूर्ण",
      "btn.cancel": "रद्द करा",
      "btn.submit": "सबमिट करा",
      "btn.save": "जतन करा",
      "btn.delete": "हटवा",
      "btn.close": "बंद करा",
      "btn.sendToPrinter": "प्रिंटरला पाठवा",
      "btn.download": "डाउनलोड करा",
      "btn.copyUrl": "URL कॉपी करा",
      "btn.downloadQR": "QR डाउनलोड करा",
      
      // Messages
      "msg.uploadSuccess": "अपलोड यशस्वी!",
      "msg.documentDeleted": "दस्तऐवज सुरक्षितपणे हटवले",
      "msg.securityLock": "सुरक्षा लॉक: हा दस्तऐवज आधीच पाहिला गेला आहे आणि पुन्हा प्रवेश केला जाऊ शकत नाही।",
      "msg.urlCopied": "URL क्लिपबोर्डवर कॉपी केले",
      "msg.newDocument": "नवीन: {{name}}",
      "msg.connectionLost": "कनेक्शन गमावले. पुन्हा कनेक्ट होत आहे...",
      "msg.connected": "कनेक्ट केले",
      "msg.printSent": "प्रिंटरला पाठवले! 5 सेकंदांत ऑटो-डिलीट",
      "msg.qzFailed": "QZ अयशस्वी. ब्राउझर प्रिंट वापरत आहे...",
      "msg.usingBrowserPrint": "ब्राउझर प्रिंट डायलॉग वापरत आहे",
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // React already escapes
    }
  });

export default i18n;
