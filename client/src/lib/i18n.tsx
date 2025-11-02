import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

type Lang = 'en' | 'hi';

const STORAGE_KEY = 'grievance_lang';

const defaultStrings = {
  en: {
    // User satisfaction messages
    userSatisfiedMessage: 'User is satisfied with the resolution',
    userNotSatisfiedMessage: 'User is not satisfied with the resolution',
    
    appTitle: 'Village Grievance Redressal',
    communityVerificationTitle: 'Community Verification Center',
    communityVerificationSubtitle: 'Help verify resolved grievances in your area and ensure accountability',
    verificationProgress: 'Verification Progress',
    verificationProgressPercent: '{percent}%',
    myGrievancesTitle: 'My Grievances',
    trackAndManage: 'Track and manage your submitted complaints',
    sortByLabel: 'Sort by:',
    sortDate: 'Date (Newest)',
    sortStatus: 'Status',
    sortDeadline: 'Verification Deadline',
    noGrievancesPending: 'No grievances pending verification',
    noGrievancesFound: 'No grievances found',
    verifyButton: 'Verify',
    disputeButton: 'Dispute',
    explainDisputeLabel: 'Explain your dispute:',
    submitDispute: 'Submit Dispute',
    cancel: 'Cancel',
    grievanceDetailsTitle: 'Grievance Details',
    resolutionNotesTitle: 'Resolution Notes',
    evidencePhotosTitle: 'Evidence Photos',
    voiceRecordingTitle: 'Voice Recording',
    userSatisfactionTitle: 'User Satisfaction',
    noPhotosAvailable: 'No photos available for this record.',
    totalGrievances: 'Total Grievances',
    pendingLabel: 'Pending',
    inProgressLabel: 'In Progress',
  resolvedLabel: 'Verified',
    tabAll: 'All',
    tabPending: 'Pending',
    tabOverdue: 'Overdue',
    tabVerification: 'Verification',
  tabResolved: 'Verified',
    loadingYourGrievances: 'Loading your grievances...',
    viewDetails: 'View Details',
    submittedLabel: 'Submitted',
    dueDateLabel: 'Due Date',
    categoryLabel: 'Category',
    villageLabel: 'Village',
    daysOverdue: 'Days Overdue',
    communityVerificationRemaining: 'Community Verification: {days} days remaining',
    // Auth / Signup / Login
    signUpTitle: 'Sign Up',
    fullNameLabel: 'Full Name',
    identifierLabel: 'Email or Mobile',
    passwordLabel: 'Password',
    confirmLabel: 'Confirm Password',
    districtLabel: 'District',
    stateLabel: 'State',
    roleLabel: 'Select Role',
    signUpButton: 'Sign Up',
    loginTitle: 'Login',
    rememberLabel: 'Remember My Details',
    captchaLabel: 'Captcha',
    loginButton: 'Login',
    createAccountLink: 'Create account',
  },
  hi: {
    // User satisfaction messages
    userSatisfiedMessage: 'उपयोगकर्ता समाधान से संतुष्ट है',
    userNotSatisfiedMessage: 'उपयोगकर्ता समाधान से असंतुष्ट है',
    
    appTitle: 'ग्राम शिकायत निवारण',
    communityVerificationTitle: 'समुदाय सत्यापन केंद्र',
    communityVerificationSubtitle: 'अपने क्षेत्र में निवारण की गई शिकायतों का सत्यापन करने में मदद करें और जवाबदेही सुनिश्चित करें',
    verificationProgress: 'सत्यापन प्रगति',
    verificationProgressPercent: '{percent}%',
    myGrievancesTitle: 'मेरी शिकायतें',
    trackAndManage: 'अपनी प्रस्तुत शिकायतों को ट्रैक और प्रबंधित करें',
    sortByLabel: 'क्रमबद्ध करें:',
    sortDate: 'दिनांक (नए)',
    sortStatus: 'स्थिति',
    sortDeadline: 'सत्यापन की समय सीमा',
    noGrievancesPending: 'सत्यापन के लिए कोई शिकायत नहीं',
    noGrievancesFound: 'कोई शिकायत नहीं मिली',
    verifyButton: 'सत्यापित करें',
    disputeButton: 'विवाद',
    explainDisputeLabel: 'अपने विवाद को बताएं:',
    submitDispute: 'विवाद सबमिट करें',
    cancel: 'रद्द करें',
    grievanceDetailsTitle: 'शिकायत विवरण',
    resolutionNotesTitle: 'निवारण नोट्स',
    evidencePhotosTitle: 'प्रमाण फ़ोटो',
    voiceRecordingTitle: 'आवाज़ रिकॉर्डिंग',
    userSatisfied: 'उपयोगकर्ता समाधान से संतुष्ट है',
    userNotSatisfied: 'उपयोगकर्ता समाधान से संतुष्ट नहीं है',
    userSatisfactionTitle: 'उपयोगकर्ता संतोष',
    noPhotosAvailable: 'इस रिकॉर्ड के लिए कोई फ़ोटो उपलब्ध नहीं है।',
    totalGrievances: 'कुल शिकायतें',
    pendingLabel: 'लंबित',
    inProgressLabel: 'प्रगति में',
  resolvedLabel: 'सत्यापित',
    tabAll: 'सभी',
    tabPending: 'लंबित',
    tabOverdue: 'अत्यधिक',
    tabVerification: 'सत्यापन',
  tabResolved: 'सत्यापित',
    loadingYourGrievances: 'आपकी शिकायतें लोड हो रही हैं...',
    viewDetails: 'विवरण देखें',
    submittedLabel: 'सबमिट किया गया',
    dueDateLabel: 'नियत तारीख',
    categoryLabel: 'श्रेणी',
    villageLabel: 'गाँव',
    daysOverdue: 'देयता के दिन',
    communityVerificationRemaining: 'समुदाय सत्यापन: {days} दिन शेष',
    // Auth / Signup / Login
    signUpTitle: 'साइन अप',
    fullNameLabel: 'पूरा नाम',
    identifierLabel: 'ईमेल या मोबाइल',
    passwordLabel: 'पासवर्ड',
    confirmLabel: 'पासवर्ड की पुष्टि',
    districtLabel: 'ज़िला',
    stateLabel: 'राज्य',
    roleLabel: 'भूमिका चुनें',
    signUpButton: 'साइन अप',
    loginTitle: 'लॉगिन',
    rememberLabel: 'मुझे याद रखें',
    captchaLabel: 'कैप्चा',
    loginButton: 'लॉगिन',
    createAccountLink: 'खाता बनाएँ',
  }
} as const;

type Strings = typeof defaultStrings.en;

const I18nContext = createContext({
  lang: 'en' as Lang,
  setLang: (l: Lang) => {},
  t: (key: keyof Strings) => '',
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const s = localStorage.getItem(STORAGE_KEY) as Lang | null;
    return s || 'en';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
  }, [lang]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);

  const t = useCallback((key: keyof Strings) => {
    return (defaultStrings as any)[lang][key] || (defaultStrings as any)['en'][key] || key;
  }, [lang]);

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}

export default I18nContext;
