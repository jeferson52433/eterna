import {
  BackgroundThemeId,
  BouquetId,
  ColorHarmonyId,
  LetterFontId,
  LetterPaperId,
  Locale,
  MusicPresetId,
  OpeningStyleId,
  RibbonStyleId,
  TierId,
  VisualEffectId,
  WrappingStyleId,
} from '../types/eterna';

export interface TranslationShape {
  brand: {
    name: string;
    tagline: string;
    digitalNote: string;
  };
  common: {
    loading: string;
  };
  nav: {
    bouquets: string;
    customize: string;
    experiences: string;
    dashboard: string;
    createGift: string;
    signIn: string;
    signOut: string;
    primaryLabel: string;
    toggleMenu: string;
    skipToContent: string;
  };
  home: {
    eyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    primaryCta: string;
    secondaryCta: string;
    collectionTitle: string;
    collectionSubtitle: string;
    viewAllBouquets: string;
    experiencesTitle: string;
    experiencesSubtitle: string;
    pricingTitle: string;
    pricingSubtitle: string;
    pricingNote: string;
    craftTitle: string;
    craftBody: string;
    craftPoints: [string, string, string];
    howItWorksTitle: string;
    howItWorksSubtitle: string;
    howItWorksSteps: [
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string }
    ];
    exampleEyebrow: string;
    exampleTitle: string;
    exampleBody: string;
    exampleCta: string;
    faqTitle: string;
    faqSubtitle: string;
    faqs: Array<{ q: string; a: string }>;
  };
  catalog: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterRomantic: string;
    filterTimeless: string;
    filterRadiant: string;
    fromPrice: string;
    explore: string;
    customizeNow: string;
  };
  product: {
    backToCatalog: string;
    previewLabel: string;
    selectTier: string;
    customizeThis: string;
    digitalOnlyNote: string;
    includesLabel: string;
    architectureNote: string;
    notFoundTitle: string;
    notFoundBody: string;
  };
  customizer: {
    title: string;
    subtitle: string;
    tabs: {
      template: string;
      style: string;
      message: string;
      extras: string;
      opening: string;
      delivery: string;
    };
    fields: {
      bouquet: string;
      colorHarmony: string;
      wrapping: string;
      ribbon: string;
      background: string;
      effect: string;
      recipientName: string;
      recipientPlaceholder: string;
      senderName: string;
      senderPlaceholder: string;
      dedication: string;
      dedicationPlaceholder: string;
      letter: string;
      letterPlaceholder: string;
      letterTitle: string;
      letterTitlePlaceholder: string;
      letterDate: string;
      letterDatePlaceholder: string;
      letterSignature: string;
      letterSignaturePlaceholder: string;
      letterFont: string;
      letterPaper: string;
      letterPreview: string;
      closingMessage: string;
      closingPlaceholder: string;
      music: string;
      songDedication: string;
      songDedicationPlaceholder: string;
      customMusic: string;
      musicWaitForPlay: string;
      memories: string;
      memoriesSubtitle: string;
      memoryDate: string;
      memoryTitle: string;
      memoryNote: string;
      addMemory: string;
      voiceMessage: string;
      photos: string;
      video: string;
      openingStyle: string;
      tier: string;
      scheduledFor: string;
      scheduledHint: string;
      recipientTimezone: string;
      expiration: string;
    };
    expiryOptions: {
      days90: string;
      year1: string;
      permanent: string;
    };
    extrasNote: string;
    upgradeRequired: string;
    upgradeToUnlock: string;
    uploadPhoto: string;
    uploadAudio: string;
    recordVoice: string;
    stopRecording: string;
    uploadVideo: string;
    remove: string;
    previewButton: string;
    checkoutButton: string;
    fileErrors: {
      INVALID_TYPE: string;
      FILE_TOO_LARGE: string;
      LIMIT_REACHED: string;
    };
    studioCaption: string;
    draftSavedLabel: string;
    draftRestoredLabel: string;
    summaryPhotos: string;
    summaryVoice: string;
    summaryVideo: string;
  };
  preview: {
    title: string;
    subtitle: string;
    editButton: string;
    proceedCheckout: string;
    replayOpening: string;
    switchStyle: string;
    tapToOpen: string;
    defaultRecipient: string;
    defaultSender: string;
    defaultDedication: string;
    exampleBadge: string;
    exampleLetter: string;
  };
  checkout: {
    title: string;
    subtitle: string;
    demoBannerTitle: string;
    demoBannerBody: string;
    orderSummary: string;
    bouquetLabel: string;
    tierLabel: string;
    recipientLabel: string;
    openingLabel: string;
    deliveryLabel: string;
    immediateDelivery: string;
    totalLabel: string;
    stripeNoteTitle: string;
    stripeNoteBody: string;
    signInRequiredTitle: string;
    signInRequiredBody: string;
    signInButton: string;
    confirmDemoButton: string;
    processing: string;
    validationError: string;
    successTitle: string;
    successBody: string;
    copyLink: string;
    copied: string;
    openGiftPage: string;
    goToDashboard: string;
    orderRef: string;
    privateLinkLabel: string;
    shareVia: string;
    moreShare: string;
    genericError: string;
    stripeTestBannerTitle: string;
    stripeTestBannerBody: string;
    payStripeTestButton: string;
    discountLabel: string;
    discountPlaceholder: string;
    discountApply: string;
    discountApplied: string;
    discountInvalid: string;
    subtotalLabel: string;
    stepReview: string;
    stepPay: string;
    stepReceipt: string;
    payNowButton: string;
  };
  recipient: {
    loading: string;
    notFoundTitle: string;
    notFoundBody: string;
    revokedTitle: string;
    revokedBody: string;
    expiredTitle: string;
    expiredBody: string;
    scheduledTitle: string;
    scheduledBody: string;
    unlocksOn: string;
    forLabel: string;
    fromLabel: string;
    tapToOpen: string;
    audioHint: string;
    playMusic: string;
    pauseMusic: string;
    readLetter: string;
    closeLetter: string;
    breakSeal: string;
    sealCaption: string;
    continueJourney: string;
    previousStep: string;
    nextStep: string;
    stepWelcome: string;
    stepBouquet: string;
    stepMessage: string;
    stepLetter: string;
    stepMemories: string;
    stepAudio: string;
    stepClosing: string;
    closingHeading: string;
    memoriesHeading: string;
    audioHeading: string;
    viewer3dLabel: string;
    viewerPhotoLabel: string;
    viewerHint: string;
    replay: string;
    createOwn: string;
    mediaPendingNote: string;
    backHome: string;
    skipAnimation: string;
  };
  auth: {
    title: string;
    subtitle: string;
    googleButton: string;
    orDivider: string;
    tabSignIn: string;
    tabRegister: string;
    emailLabel: string;
    passwordLabel: string;
    nameLabel: string;
    submitSignIn: string;
    submitRegister: string;
    privacyPromise: string;
    emailDisabledNotice: string;
    verifyEmailNotice: string;
    resendVerification: string;
    verificationSent: string;
    forgotPassword: string;
    resetTitle: string;
    resetBody: string;
    resetSubmit: string;
    resetSent: string;
    backToSignIn: string;
    errors: {
      invalidCredentials: string;
      invalidEmail: string;
      emailInUse: string;
      weakPassword: string;
      tooManyRequests: string;
      popupClosed: string;
      network: string;
      generic: string;
    };
  };
  dashboard: {
    title: string;
    subtitle: string;
    createNew: string;
    giftsTab: string;
    ordersTab: string;
    emptyGiftsTitle: string;
    emptyGiftsBody: string;
    emptyOrdersTitle: string;
    emptyOrdersBody: string;
    statusActive: string;
    statusRevoked: string;
    statusExpired: string;
    statusScheduled: string;
    copyLink: string;
    copied: string;
    openGift: string;
    share: string;
    deactivate: string;
    reactivate: string;
    deleteGift: string;
    designBouquet: string;
    editGift: string;
    saveChanges: string;
    cancel: string;
    confirmDeleteTitle: string;
    confirmDeleteBody: string;
    confirmDeleteAction: string;
    demoPaymentLabel: string;
    signInPrompt: string;
    loading: string;
    errorLoad: string;
    retry: string;
    unlockNow: string;
    statusPendingPayment: string;
    thankYouReplies: string;
    thankYouEmpty: string;
    ordersReceiptBtn: string;
    closeReceipt: string;
  };
  legal: {
    draftNotice: string;
    privacyTitle: string;
    privacyUpdated: string;
    termsTitle: string;
    termsUpdated: string;
    legalNoticeTitle: string;
    legalNoticeUpdated: string;
    refundsTitle: string;
    refundsUpdated: string;
  };
  footer: {
    rights: string;
    privacy: string;
    terms: string;
    legalNotice: string;
    help: string;
    digitalOnly: string;
    refunds: string;
    language: string;
  };
  help: {
    button: string;
    title: string;
    subtitle: string;
    emailLabel: string;
    emailAddress: string;
    responseNote: string;
    quickLinksTitle: string;
    linkFaq: string;
    close: string;
  };
  viewer: {
    photo: string;
    interactive3d: string;
    spin: string;
    still: string;
    toggleRotation: string;
    resetView: string;
    front: string;
    side: string;
    top: string;
    detail: string;
    studio: string;
    warm: string;
    daylight: string;
    bloom: string;
    mode3d: string;
    modePhoto: string;
  };
  studio: {
    title: string;
    subtitle: string;
    backToDashboard: string;
    paidBannerTitle: string;
    paidBannerBody: string;
    signInRequired: string;
    notFoundTitle: string;
    notFoundBody: string;
    errorLoad: string;
    errorSave: string;
    saveButton: string;
    saving: string;
    saved: string;
    savedToGift: string;
    unsavedChanges: string;
    liveHint: string;
    previewGift: string;
    canvasLabel: string;
    emptyCanvasTitle: string;
    emptyCanvasHint: string;
    flowersTab: string;
    atmosphereTab: string;
    addFlowerLabel: string;
    startBlank: string;
    restoreBase: string;
    yourFlowersLabel: string;
    kindLily: string;
    kindRose: string;
    kindOrchid: string;
    flowerShapeLabel: string;
    colorPaletteLabel: string;
    duplicateFlower: string;
    removeFlower: string;
    hueLabel: string;
    saturationLabel: string;
    brightnessLabel: string;
    sizeLabel: string;
    petalsLabel: string;
    tiltLabel: string;
    turnLabel: string;
    posXLabel: string;
    posYLabel: string;
    posZLabel: string;
    foliageHeading: string;
    leafCountLabel: string;
    stemHueLabel: string;
    leafHueLabel: string;
    skyHeading: string;
    moonToggle: string;
    starsToggle: string;
    petalsToggle: string;
    glowColorLabel: string;
  };
  bouquets: Record<BouquetId, { name: string; shortNote: string; description: string; flowers: string }>;
  tiers: Record<TierId, { name: string; summary: string; features: string[] }>;
  openings: Record<OpeningStyleId, { name: string; description: string }>;
  colors: Record<ColorHarmonyId, string>;
  wrappings: Record<WrappingStyleId, string>;
  ribbons: Record<RibbonStyleId, string>;
  backgrounds: Record<BackgroundThemeId, string>;
  effects: Record<VisualEffectId, string>;
  music: Record<MusicPresetId, string>;
  letterFonts: Record<LetterFontId, string>;
  letterPapers: Record<LetterPaperId, string>;
  youtube: {
    sectionTitle: string;
    placeholder: string;
    search: string;
    select: string;
    selected: string;
    preview: string;
    closePreview: string;
    replace: string;
    remove: string;
    noResults: string;
    setupTitle: string;
    setupBody: string;
    attribution: string;
    watchOnYouTube: string;
    fallbackAudioTitle: string;
    fallbackAudioNote: string;
    ambientAlternativeTitle: string;
    openSongLabel: string;
    musicSummaryLabel: string;
    playbackNote: string;
    errorTooShort: string;
    errorQuota: string;
    errorRateLimit: string;
    errorUnavailable: string;
    linkLabel: string;
    linkHint: string;
    errorInvalidUrl: string;
    errorNotEmbeddable: string;
    errorNotFound: string;
    playbackBlockedHint: string;
  };
  wizard: {
    stepBouquet: string;
    stepAppearance: string;
    stepMemories: string;
    stepSurprise: string;
    stepPreview: string;
    back: string;
    next: string;
    launchPreview: string;
    summaryTitle: string;
    memoryPromptsLabel: string;
    memoryPrompts: [string, string, string, string];
  };
  checkoutResult: {
    verifyingTitle: string;
    verifyingBody: string;
    pendingTitle: string;
    pendingVerification: string;
    signInToVerify: string;
    verifyError: string;
    cancelledTitle: string;
    cancelledBody: string;
    failedTitle: string;
    failedBody: string;
    returnToCheckout: string;
    retryCheckout: string;
    backToAtelier: string;
    sendEmailLabel: string;
    sendEmailButton: string;
    emailSent: string;
    emailFallbackNote: string;
    openMailApp: string;
    emailError: string;
    emailSubject: string;
    emailBodyText: string;
    waitingWebhookTitle: string;
    waitingWebhookBody: string;
    checkStatusButton: string;
  };
  thankYou: {
    heading: string;
    subtitle: string;
    namePlaceholder: string;
    messagePlaceholder: string;
    submit: string;
    sentTitle: string;
    sentBody: string;
    error: string;
  };
  occasions: {
    sectionTitle: string;
    sectionSubtitle: string;
  };
  consent: {
    ariaLabel: string;
    body: string;
    accept: string;
    decline: string;
  };
  receipt: {
    title: string;
    downloadPdf: string;
    testNotice: string;
    orderRef: string;
    date: string;
    plan: string;
    bouquet: string;
    recipient: string;
    status: string;
    statusPaidTest: string;
    statusDemoCompleted: string;
    statusPending: string;
    statusFailed: string;
    total: string;
    sendByEmail: string;
    sendButton: string;
    emailSent: string;
    emailFallbackNote: string;
    emailError: string;
  };
}

const en: TranslationShape = {
  brand: {
    name: 'ETERNA',
    tagline: 'Make every feeling unforgettable.',
    digitalNote: 'Digital floral atelier · No physical delivery',
  },
  common: {
    loading: 'Loading...',
  },
  nav: {
    bouquets: 'Bouquets',
    customize: 'Customize',
    experiences: 'Experiences',
    dashboard: 'My Gifts',
    createGift: 'Create Gift',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    primaryLabel: 'Primary navigation',
    toggleMenu: 'Toggle menu',
    skipToContent: 'Skip to main content',
  },
  home: {
    eyebrow: 'Digital Floral Atelier',
    heroTitle: 'Make every feeling unforgettable.',
    heroSubtitle:
      'Compose a bespoke digital bouquet with your dedication, music, and personal memories. Deliver it through a private link that opens like cinema on any device.',
    primaryCta: 'Explore Bouquets',
    secondaryCta: 'Create a Gift',
    collectionTitle: 'Signature Collection',
    collectionSubtitle: 'Six sculptural floral templates crafted for love, gratitude, celebration, and remembrance.',
    viewAllBouquets: 'View All Six',
    experiencesTitle: 'Four Ways to Reveal',
    experiencesSubtitle: 'Every ETERNA gift unfolds as an intimate browser experience — no app or account required for the recipient.',
    pricingTitle: 'Simple Digital Editions',
    pricingSubtitle: 'Choose the depth of storytelling for your moment.',
    pricingNote: 'Secure one-time payment via Stripe Checkout. No subscriptions or hidden fees.',
    craftTitle: 'Private by Architecture',
    craftBody:
      'Each gift receives an unpredictable private link accessible only to the person you share it with. Manage, schedule, deactivate, or delete your gifts anytime from your private dashboard.',
    craftPoints: [
      'Private token-protected links with zero public profiles or feeds',
      'Instant sharing via WhatsApp, Instagram, Telegram, or any message',
      'Curated studio photography with an optional interactive bouquet view',
    ],
    howItWorksTitle: 'How ETERNA works',
    howItWorksSubtitle: 'Send something deeply personal in three unhurried steps.',
    howItWorksSteps: [
      {
        title: 'Choose your bouquet',
        body: 'Select a curated arrangement, color palette, wrapping paper, and satin ribbon.',
      },
      {
        title: 'Make it yours',
        body: 'Add names, a dedication, a wax-sealed letter, memories, and a song.',
      },
      {
        title: 'Share a private link',
        body: 'Send your private link via WhatsApp or email — no app or account required to open it.',
      },
    ],
    exampleEyebrow: 'Interactive Gift Preview',
    exampleTitle: 'See how your gift unfolds before you send it',
    exampleBody: 'Open our interactive sample to experience the bouquet reveal, wax-sealed letter, memories, and music exactly as your recipient will.',
    exampleCta: 'View Sample Gift',
    faqTitle: 'Frequently Asked Questions',
    faqSubtitle: 'Clear answers about how private digital floral gifts work.',
    faqs: [
      {
        q: 'Do you deliver physical flowers?',
        a: 'No. ETERNA creates purely digital floral gifts opened through a private web link — ideal for long distance and instant delivery anywhere.',
      },
      {
        q: 'Does the recipient need an account or an app?',
        a: 'No. Anyone with the exact private link opens the gift right in their phone or computer browser.',
      },
      {
        q: 'How are payments processed?',
        a: 'Payments are processed securely through Stripe Checkout. Your private gift link activates automatically once payment is confirmed.',
      },
      {
        q: 'Can other people see my gift or letter?',
        a: 'No. Every gift uses a unique, unpredictable link. Only the person you share it with can view it, and you can disable or delete it anytime.',
      },
      {
        q: 'Can I schedule delivery for a special date?',
        a: 'Yes. Pick the exact date and time in the recipient’s timezone — the link stays sealed with a countdown until that moment arrives.',
      },
    ],
  },
  catalog: {
    title: 'Bouquet Collection',
    subtitle: 'Select a signature composition to personalize with colors, wrapping, dedication, and opening choreography.',
    filterAll: 'All Editions',
    filterRomantic: 'Romantic',
    filterTimeless: 'Timeless',
    filterRadiant: 'Radiant',
    fromPrice: 'From',
    explore: 'View Edition',
    customizeNow: 'Customize',
  },
  product: {
    backToCatalog: 'Back to Collection',
    previewLabel: 'Interactive 3D Bouquet',
    selectTier: 'Select Edition',
    customizeThis: 'Personalize This Bouquet',
    digitalOnlyNote: 'This is a purely digital gift delivered via a private link. No physical flowers are shipped.',
    includesLabel: 'Included in Selected Edition',
    architectureNote: 'Presented in curated studio photography with an optional interactive view to explore every angle.',
    notFoundTitle: 'Bouquet not found',
    notFoundBody: 'This arrangement is not available in the collection right now.',
  },
  customizer: {
    title: 'Gift Atelier',
    subtitle: 'Shape every visual, musical, and emotional detail with a live preview.',
    tabs: {
      template: 'Bouquet',
      style: 'Style',
      message: 'Message',
      extras: 'Extras',
      opening: 'Opening',
      delivery: 'Delivery',
    },
    fields: {
      bouquet: 'Bouquet Template',
      colorHarmony: 'Color Harmony',
      wrapping: 'Wrapping Style',
      ribbon: 'Ribbon Finish',
      background: 'Background Theme',
      effect: 'Visual Atmosphere',
      recipientName: 'Recipient Name',
      recipientPlaceholder: 'Write their name',
      senderName: 'From',
      senderPlaceholder: 'Write your name',
      dedication: 'Short Dedication',
      dedicationPlaceholder: 'A single line displayed beside the bouquet...',
      letter: 'Personal Letter',
      letterPlaceholder: 'Write a heartfelt letter revealed inside the gift...',
      letterTitle: 'Letter Title',
      letterTitlePlaceholder: 'e.g. For the one who stays in my thoughts',
      letterDate: 'Date / Moment',
      letterDatePlaceholder: 'e.g. December 22, 2026',
      letterSignature: 'Handwritten Signature',
      letterSignaturePlaceholder: 'e.g. Always yours',
      letterFont: 'Letter Typography',
      letterPaper: 'Stationery Paper',
      letterPreview: 'Live Letter Preview',
      closingMessage: 'Final Closing Message',
      closingPlaceholder: 'A quiet final line displayed at the end of the journey...',
      music: 'Romantic Soundtrack',
      songDedication: 'Song Dedication (Optional)',
      songDedicationPlaceholder: 'e.g. This reminds me of our evening by the sea',
      customMusic: 'Upload Authorized Track (max 10 MB)',
      musicWaitForPlay: 'Wait for recipient to press Play instead of starting after opening',
      memories: 'Special Dates & Memories',
      memoriesSubtitle: 'Add up to 6 meaningful moments saved privately with your gift.',
      memoryDate: 'Date',
      memoryTitle: 'Title',
      memoryNote: 'Short memory',
      addMemory: 'Add Memory',
      voiceMessage: 'Voice Message',
      photos: 'Photographs',
      video: 'Personal Video',
      openingStyle: 'Gift Opening Experience',
      tier: 'Digital Edition',
      scheduledFor: 'Scheduled Delivery (Optional)',
      scheduledHint: 'Leave empty to unlock immediately upon sharing.',
      recipientTimezone: 'Recipient Time Zone',
      expiration: 'Link Validity',
    },
    expiryOptions: {
      days90: '90 days',
      year1: '1 year',
      permanent: 'No expiration',
    },
    extrasNote:
      'Photos, voice messages, and videos selected here are previewed privately on your device so you can compose the experience before sending.',
    upgradeRequired: 'Available in',
    upgradeToUnlock: 'Switch Edition',
    uploadPhoto: 'Add Photo (max 5 MB)',
    uploadAudio: 'Upload Audio (max 10 MB)',
    recordVoice: 'Record Voice Note',
    stopRecording: 'Stop Recording',
    uploadVideo: 'Add Video (max 25 MB)',
    remove: 'Remove',
    previewButton: 'MY SURPRISE FOR YOU',
    checkoutButton: 'Pay & Create Link',
    fileErrors: {
      INVALID_TYPE: 'Unsupported file format. Please choose a valid image, audio, or video file.',
      FILE_TOO_LARGE: 'This file exceeds the allowed size limit.',
      LIMIT_REACHED: 'You have reached the maximum number of files for this edition.',
    },
    studioCaption: 'Studio Preview · Live styling reflects your choices',
    draftSavedLabel: 'Draft saved automatically on this device',
    draftRestoredLabel: 'Your saved draft has been restored',
    summaryPhotos: 'photos',
    summaryVoice: 'voice note',
    summaryVideo: 'video',
  },
  preview: {
    title: 'MY SURPRISE FOR YOU',
    subtitle: 'Experience exactly how your gift will unfold before saving.',
    editButton: 'Return to Atelier',
    proceedCheckout: 'Proceed to Pay',
    replayOpening: 'Replay Opening',
    switchStyle: 'Test Opening Style',
    tapToOpen: 'Open Gift',
    defaultRecipient: 'Someone special',
    defaultSender: 'With love',
    defaultDedication: 'May every moment we share bloom long after the season fades.',
    exampleBadge: 'Sample Gift Preview',
    exampleLetter:
      'Even across the distance, I wanted to leave a quiet reminder that you are deeply thought of today.\n\nMay these flowers stay beside you whenever you need a little warmth.',
  },
  checkout: {
    title: 'Review & Payment',
    subtitle: 'Finalize your personalized gift and pay securely with Stripe.',
    demoBannerTitle: 'Secure Payment',
    demoBannerBody:
      'Payments are processed securely through Stripe Checkout.',
    orderSummary: 'Gift Summary',
    bouquetLabel: 'Bouquet',
    tierLabel: 'Edition',
    recipientLabel: 'For',
    openingLabel: 'Opening Style',
    deliveryLabel: 'Delivery',
    immediateDelivery: 'Available immediately',
    totalLabel: 'Total',
    stripeNoteTitle: 'Stripe Checkout Unavailable',
    stripeNoteBody:
      'Payments are temporarily unavailable until a valid Stripe secret key is configured on the server.',
    signInRequiredTitle: 'Sign in to save your gift',
    signInRequiredBody:
      'Your gift link and history stay privately inside your account so you can manage, copy, deactivate, or delete them anytime.',
    signInButton: 'Sign In to Continue',
    confirmDemoButton: 'Pay with Stripe',
    processing: 'Preparing secure checkout...',
    validationError: 'Please add both a recipient name and sender name before continuing.',
    successTitle: 'Your Private Gift Is Ready',
    successBody: 'Share this private link with your recipient. They can open it directly in any browser without creating an account.',
    copyLink: 'Copy Private Link',
    copied: 'Copied',
    openGiftPage: 'Open Recipient View',
    goToDashboard: 'View My Gifts',
    orderRef: 'Order Reference',
    privateLinkLabel: 'Private Gift Link',
    shareVia: 'Share via',
    moreShare: 'More',
    genericError: 'We could not complete your payment right now. Please try again in a moment.',
    stripeTestBannerTitle: 'Secure Payment via Stripe',
    stripeTestBannerBody: 'Your private gift link activates automatically once Stripe confirms the payment.',
    payStripeTestButton: 'Pay with Stripe',
    discountLabel: 'Discount code',
    discountPlaceholder: 'e.g. ETERNA10',
    discountApply: 'Apply',
    discountApplied: 'Discount applied',
    discountInvalid: 'That code is not valid or has expired.',
    subtotalLabel: 'Subtotal',
    stepReview: 'Review',
    stepPay: 'Pay',
    stepReceipt: 'Receipt & Link',
    payNowButton: 'Pay',
  },
  recipient: {
    loading: 'Preparing your gift...',
    notFoundTitle: 'Gift Not Found',
    notFoundBody: 'This private gift link does not exist or may have been permanently deleted.',
    revokedTitle: 'Gift Unavailable',
    revokedBody: 'The sender has deactivated this private gift link.',
    expiredTitle: 'Gift Expired',
    expiredBody: 'The viewing window for this digital gift has come to a close.',
    scheduledTitle: 'A Gift Is Waiting',
    scheduledBody: 'This bouquet was crafted for a special moment and will open automatically at the scheduled time.',
    unlocksOn: 'Unlocks on',
    forLabel: 'For',
    fromLabel: 'With love from',
    tapToOpen: 'Open Your Gift',
    audioHint: 'Sound starts only when you interact.',
    playMusic: 'Play Music',
    pauseMusic: 'Pause Music',
    readLetter: 'Read Letter',
    closeLetter: 'Close Letter',
    breakSeal: 'Break the Wax Seal',
    sealCaption: 'A private letter for',
    continueJourney: 'Continue',
    previousStep: 'Previous',
    nextStep: 'Next Chapter',
    stepWelcome: 'Welcome',
    stepBouquet: 'Bouquet',
    stepMessage: 'Dedication',
    stepLetter: 'Letter',
    stepMemories: 'Memories',
    stepAudio: 'Soundtrack',
    stepClosing: 'Closing',
    closingHeading: 'Until we meet again',
    memoriesHeading: 'Moments Worth Keeping',
    audioHeading: 'Soundtrack & Voice',
    viewer3dLabel: 'Interactive 3D',
    viewerPhotoLabel: 'Studio Photo',
    viewerHint: 'Drag to rotate · Pinch or scroll to zoom',
    replay: 'Replay Opening',
    createOwn: 'Create an ETERNA Gift',
    mediaPendingNote: 'Your personal dedication, letter, and selected song are saved with this private gift.',
    backHome: 'Return to ETERNA',
    skipAnimation: 'Skip animation',
  },
  auth: {
    title: 'Your Private Account',
    subtitle: 'Manage created gifts, private links, delivery schedules, and order history. ETERNA has no public profiles or social feeds.',
    googleButton: 'Continue with Google',
    orDivider: 'or continue with email',
    tabSignIn: 'Sign In',
    tabRegister: 'Create Account',
    emailLabel: 'Email Address',
    passwordLabel: 'Password',
    nameLabel: 'Your Name',
    submitSignIn: 'Sign In',
    submitRegister: 'Create Account',
    privacyPromise: 'Your account and gift links remain strictly private.',
    emailDisabledNotice:
      'Email sign-in is temporarily unavailable. Please continue with Google for now.',
    verifyEmailNotice: 'Please verify your email address before saving or managing gifts.',
    resendVerification: 'Resend Verification Email',
    verificationSent: 'Verification email sent. Please check your inbox.',
    forgotPassword: 'Forgot password?',
    resetTitle: 'Reset your password',
    resetBody: 'Enter your account email and we will send you a link to choose a new password.',
    resetSubmit: 'Send reset link',
    resetSent: 'If an account matches that email, a password reset link is on its way.',
    backToSignIn: 'Back to sign in',
    errors: {
      invalidCredentials: 'The email or password does not match our records.',
      invalidEmail: 'Please enter a valid email address.',
      emailInUse: 'An account with this email already exists. Try signing in instead.',
      weakPassword: 'Please choose a password with at least 6 characters.',
      tooManyRequests: 'Too many attempts. Please wait a few minutes and try again.',
      popupClosed: 'Sign-in was canceled before finishing.',
      network: 'Please check your internet connection and try again.',
      generic: 'We could not complete that step right now. Please try again.',
    },
  },
  dashboard: {
    title: 'Private Dashboard',
    subtitle: 'Your created digital gifts and order history. Only you can see this page.',
    createNew: 'Create New Gift',
    giftsTab: 'Created Gifts',
    ordersTab: 'Order History',
    emptyGiftsTitle: 'No gifts created yet',
    emptyGiftsBody: 'Choose a bouquet from the collection and personalize your first private digital gift.',
    emptyOrdersTitle: 'No orders yet',
    emptyOrdersBody: 'Completed orders will appear here with their receipts and gift links.',
    statusActive: 'Active',
    statusRevoked: 'Deactivated',
    statusExpired: 'Expired',
    statusScheduled: 'Scheduled',
    copyLink: 'Copy Link',
    copied: 'Copied',
    openGift: 'Open',
    share: 'Share',
    deactivate: 'Deactivate',
    reactivate: 'Reactivate',
    deleteGift: 'Delete',
    designBouquet: 'Design Bouquet',
    editGift: 'Edit Details',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    confirmDeleteTitle: 'Permanently delete this gift?',
    confirmDeleteBody: 'This removes the gift and its private link immediately. Recipients will no longer be able to open it.',
    confirmDeleteAction: 'Delete Permanently',
    demoPaymentLabel: 'STRIPE',
    signInPrompt: 'Sign in to access your private gifts and order history.',
    loading: 'Loading your atelier...',
    errorLoad: 'Could not load your records. Please check your connection and try again.',
    retry: 'Try Again',
    unlockNow: 'Unlock Now',
    statusPendingPayment: 'Pending payment',
    thankYouReplies: 'Thank-you replies',
    thankYouEmpty: 'No thank-you replies yet.',
    ordersReceiptBtn: 'Receipt / PDF',
    closeReceipt: 'Close receipt',
  },
  legal: {
    draftNotice: 'Working draft — pending final legal review and operator details before public commercial launch.',
    privacyTitle: 'Privacy Policy',
    privacyUpdated: 'Draft updated December 2026',
    termsTitle: 'Terms & Conditions',
    termsUpdated: 'Draft updated December 2026',
    legalNoticeTitle: 'Legal Notice',
    legalNoticeUpdated: 'Draft updated December 2026',
    refundsTitle: 'Refunds & Withdrawal Policy',
    refundsUpdated: 'Draft updated December 2026',
  },
  footer: {
    rights: '© 2026 ETERNA. All rights reserved.',
    privacy: 'Privacy',
    terms: 'Terms',
    legalNotice: 'Legal Notice',
    help: 'Help & Contact',
    digitalOnly: 'Digital gifts only — no physical flowers are shipped.',
    refunds: 'Refunds',
    language: 'Language',
  },
  help: {
    button: 'Help & Contact',
    title: 'Help & Contact',
    subtitle: 'Questions about a gift, private link, or opening experience.',
    emailLabel: 'Support email',
    emailAddress: 'hola@eterna.gift',
    responseNote: 'Placeholder contact email — update with your official inbox before launching.',
    quickLinksTitle: 'Helpful links',
    linkFaq: 'Frequently Asked Questions',
    close: 'Close',
  },
  viewer: {
    photo: 'Studio Photo',
    interactive3d: 'Interactive View',
    spin: 'Spin',
    still: 'Still',
    toggleRotation: 'Toggle rotation',
    resetView: 'Reset view',
    front: 'Front',
    side: 'Side',
    top: 'Top',
    detail: 'Detail',
    studio: 'Studio',
    warm: 'Warm',
    daylight: 'Soft',
    bloom: 'Bloom',
    mode3d: '3D',
    modePhoto: 'Photo',
  },
  studio: {
    title: 'Bouquet Studio',
    subtitle: 'Design your unique digital bouquet from scratch',
    backToDashboard: 'Back to my gifts',
    paidBannerTitle: 'Payment confirmed — design your bouquet',
    paidBannerBody: 'Your private gift link is already active. Build your one-of-a-kind luminous bouquet from scratch and save it to update the link instantly.',
    signInRequired: 'Please sign in to design and save the custom bouquet for this gift.',
    notFoundTitle: 'Gift not found',
    notFoundBody: 'We could not open this bouquet studio. Make sure you are signed in with the account that created the gift.',
    errorLoad: 'Could not load this gift. Please try again.',
    errorSave: 'Could not save your bouquet. Please try again.',
    saveButton: 'Save My Bouquet',
    saving: 'Saving…',
    saved: 'Saved',
    savedToGift: 'Saved to your gift link',
    unsavedChanges: 'Unsaved changes',
    liveHint: 'Drag to rotate · Pinch or scroll to zoom',
    previewGift: 'View Gift',
    canvasLabel: 'Live Bouquet',
    emptyCanvasTitle: 'Start from a blank sky',
    emptyCanvasHint: 'Add your first lily, rose, or orchid above to begin designing.',
    flowersTab: 'Flowers',
    atmosphereTab: 'Foliage & Sky',
    addFlowerLabel: 'Add a flower',
    startBlank: 'Start from scratch',
    restoreBase: 'Load base bouquet',
    yourFlowersLabel: 'Your flowers',
    kindLily: 'Lily',
    kindRose: 'Rose',
    kindOrchid: 'Orchid',
    flowerShapeLabel: 'Flower shape',
    colorPaletteLabel: 'Color palette',
    duplicateFlower: 'Duplicate',
    removeFlower: 'Remove',
    hueLabel: 'Hue',
    saturationLabel: 'Saturation',
    brightnessLabel: 'Glow',
    sizeLabel: 'Size',
    petalsLabel: 'Petals',
    tiltLabel: 'Tilt',
    turnLabel: 'Turn',
    posXLabel: 'Left / Right',
    posYLabel: 'Height',
    posZLabel: 'Depth',
    foliageHeading: 'Stems & Leaves',
    leafCountLabel: 'Leaves',
    stemHueLabel: 'Stem hue',
    leafHueLabel: 'Leaf hue',
    skyHeading: 'Night Sky',
    moonToggle: 'Moon',
    starsToggle: 'Stars',
    petalsToggle: 'Petals',
    glowColorLabel: 'Aura glow & falling petals',
  },
  bouquets: {
    'pink-love': {
      name: 'Pink Love',
      shortNote: 'Blush roses & silk peonies',
      description: 'An intimate composition of soft rose garden roses, billowing blush peonies, and cool silver eucalyptus wrapped in warm ivory and charcoal.',
      flowers: 'Garden roses · Blush peonies · Silver eucalyptus',
    },
    'forever-red': {
      name: 'Forever Red',
      shortNote: 'Deep crimson velvet roses',
      description: 'Dramatic Ecuadorian crimson and burgundy roses illuminated by warm candlelight tones, dressed in obsidian matte linen and champagne satin.',
      flowers: 'Ecuadorian crimson roses · Dark burgundy blooms · Glossy ruscus',
    },
    'pure-elegance': {
      name: 'Pure Elegance',
      shortNote: 'Ivory orchids & calla lilies',
      description: 'Minimalist architectural serenity combining luminous ivory orchids, layered white ranunculus, and sculptural calla lilies in stone-textured paper.',
      flowers: 'White Phalaenopsis orchids · Ranunculus · Calla lilies',
    },
    'sweet-dreams': {
      name: 'Sweet Dreams',
      shortNote: 'Pastel roses & cream hydrangea',
      description: 'Soft dusk poetry crafted from pale blush garden roses, airy ivory hydrangea, and delicate sweet peas tied with sheer champagne organza.',
      flowers: 'Pastel garden roses · Cream hydrangea · Sweet peas',
    },
    'golden-heart': {
      name: 'Golden Heart',
      shortNote: 'Champagne & amber roses',
      description: 'Warm radiant opulence featuring honey-amber garden roses, ivory lisianthus, and brushed gold eucalyptus cradled in espresso-burgundy wrapping.',
      flowers: 'Amber garden roses · Ivory lisianthus · Gold eucalyptus',
    },
    'eternal-bloom': {
      name: 'Eternal Bloom',
      shortNote: 'Burgundy dahlias & signature mix',
      description: 'Our flagship couture arrangement uniting deep burgundy dahlias, blush peonies, ivory garden roses, and golden ranunculus in obsidian silk-linen.',
      flowers: 'Burgundy dahlias · Blush peonies · Ivory roses · Amber ranunculus',
    },
  },
  tiers: {
    essential: {
      name: 'Essential',
      summary: 'A refined digital bouquet with your dedication and private link.',
      features: [
        'Full bouquet color, wrap & ribbon styling',
        'Short personal dedication',
        'Private shareable link (90-day validity)',
        'Cinematic opening experience',
      ],
    },
    premium: {
      name: 'Premium',
      summary: 'For deeper storytelling with music, letter, and scheduled delivery.',
      features: [
        'Everything in Essential',
        'Full personal letter & all 4 opening styles',
        'Ambient soundtrack & voice message support',
        'Up to 4 photographs & scheduled delivery',
      ],
    },
    ultimate: {
      name: 'Ultimate',
      summary: 'Our complete lasting keepsake with video and permanent link.',
      features: [
        'Everything in Premium',
        'Personal video message & up to 10 photographs',
        'No expiration — lasting keepsake link',
        'Priority luxury visual atmosphere presets',
      ],
    },
  },
  openings: {
    cinematic: {
      name: 'Cinematic',
      description: 'Soft chiaroscuro light, drifting petals, and a slow theatrical reveal.',
    },
    'love-letter': {
      name: 'Love Letter',
      description: 'A wax-sealed ivory envelope opens to unveil your dedication and bouquet.',
    },
    'magical-garden': {
      name: 'Magical Garden',
      description: 'Warm golden mist clears as the bouquet blooms gently into view.',
    },
    'personal-surprise': {
      name: 'Personal Surprise',
      description: 'Layered curtains, shimmer sparks, and a personal name greeting reveal the gift.',
    },
  },
  colors: {
    signature: 'Signature Studio',
    'velvet-crimson': 'Velvet Crimson',
    'blush-rose': 'Blush Rose',
    'warm-ivory': 'Warm Ivory',
    'champagne-gold': 'Champagne Gold',
  },
  wrappings: {
    'obsidian-linen': 'Obsidian Linen',
    'warm-ivory-silk': 'Warm Ivory Silk',
    'blush-couture': 'Blush Couture',
    'espresso-velvet': 'Espresso Velvet',
  },
  ribbons: {
    'champagne-satin': 'Champagne Satin',
    'soft-rose-silk': 'Soft Rose Silk',
    'deep-burgundy': 'Deep Burgundy',
    'ivory-organza': 'Ivory Organza',
  },
  backgrounds: {
    'obsidian-velvet': 'Obsidian Velvet',
    'burgundy-noir': 'Burgundy Noir',
    'champagne-dusk': 'Champagne Dusk',
    'rose-shadow': 'Rose Shadow',
  },
  effects: {
    'falling-petals': 'Falling Petals',
    'golden-shimmer': 'Golden Shimmer',
    'candle-glow': 'Candlelight Glow',
    minimal: 'Quiet Minimal',
  },
  music: {
    none: 'Silence',
    'nocturne-piano': 'Nocturne Piano',
    'rose-harp': 'Rose Garden Harp',
    'velvet-strings': 'Velvet Strings',
    'moonlight-waltz': 'Moonlight Waltz',
    'amber-cello': 'Amber Cello',
  },
  letterFonts: {
    'editorial-serif': 'Editorial Serif',
    'classic-literary': 'Classic Literary',
    'minimal-sans': 'Minimal Sans',
    'handwritten-script': 'Handwritten Script',
  },
  letterPapers: {
    'warm-ivory': 'Warm Ivory',
    'blush-parchment': 'Blush Parchment',
    'midnight-burgundy': 'Midnight Burgundy',
    'champagne-linen': 'Champagne Linen',
  },
  youtube: {
    sectionTitle: 'Your YouTube Song',
    placeholder: 'https://youtu.be/... or https://music.youtube.com/watch?v=...',
    search: 'Verify link',
    select: 'Save song',
    selected: 'Selected song',
    preview: 'Preview',
    closePreview: 'Close',
    replace: 'Change link',
    remove: 'Remove',
    noResults: 'No valid YouTube video found for that link.',
    setupTitle: 'YouTube verification temporarily unavailable',
    setupBody:
      'You can still pick one of the included ambient melodies or add your own audio clip.',
    attribution: 'Played via official YouTube embedded player',
    watchOnYouTube: 'Open on YouTube',
    fallbackAudioTitle: 'Or upload your own authorized audio file',
    fallbackAudioNote: 'Optional fallback if you prefer a personal recording or licensed track (MP3, M4A, WAV, WEBM, OGG · max 10 MB).',
    ambientAlternativeTitle: 'Optional ETERNA ambient soundscapes',
    openSongLabel: 'Open Soundtrack',
    musicSummaryLabel: 'Soundtrack',
    playbackNote: 'Recipients press Play inside the official visible YouTube player — never hidden or autoplayed.',
    errorTooShort: 'Please paste a YouTube link.',
    errorQuota: 'YouTube check limit reached. Please try again in a moment or pick an included melody.',
    errorRateLimit: 'Please wait a moment before checking another link.',
    errorUnavailable: 'Could not verify this YouTube link right now. Please try again or pick another song.',
    linkLabel: 'Paste your YouTube song link here',
    linkHint: 'Accepts youtube.com, youtu.be, Shorts, and music.youtube.com links.',
    errorInvalidUrl: 'Please paste a valid YouTube link (youtube.com, youtu.be, Shorts or music.youtube.com).',
    errorNotEmbeddable: 'This video cannot be played outside YouTube. Please paste a different song link.',
    errorNotFound: 'This video could not be found or is private. Please check the link and try again.',
    playbackBlockedHint: 'If the player displays a restriction notice, this video does not allow playback outside YouTube. Please paste another link.',
  },
  wizard: {
    stepBouquet: 'Bouquet',
    stepAppearance: 'Appearance',
    stepMemories: 'Memories',
    stepSurprise: 'Surprise',
    stepPreview: 'Preview',
    back: 'Previous Step',
    next: 'Next Step',
    launchPreview: 'Open "MY SURPRISE FOR YOU"',
    summaryTitle: 'Review Your Gift Before Checkout',
    memoryPromptsLabel: 'Quick inspiration prompts',
    memoryPrompts: [
      'Our first day',
      'My favorite memory',
      'What I love about you',
      'A moment I will never forget',
    ],
  },
  checkoutResult: {
    verifyingTitle: 'Confirming your payment...',
    verifyingBody: 'We are verifying your checkout session securely before activating your gift.',
    pendingTitle: 'Payment confirmation pending',
    pendingVerification: 'Your payment is still being processed. Check My Gifts in a moment.',
    signInToVerify: 'Please sign in to verify this checkout session.',
    verifyError: 'We could not verify this payment right now. Please check My Gifts.',
    cancelledTitle: 'Checkout cancelled',
    cancelledBody: 'No charge was made. Your gift draft is still saved so you can continue whenever you are ready.',
    failedTitle: 'Payment did not complete',
    failedBody: 'The checkout could not be completed. No charge was taken — you can try again safely.',
    returnToCheckout: 'Return to checkout',
    retryCheckout: 'Try again',
    backToAtelier: 'Back to atelier',
    sendEmailLabel: 'Send this private link by email',
    sendEmailButton: 'Send email',
    emailSent: 'Email sent successfully.',
    emailFallbackNote: 'Automatic email sending is not configured yet.',
    openMailApp: 'Open my email app',
    emailError: 'Could not send email right now. Please copy the link instead.',
    emailSubject: 'You have a private floral gift on ETERNA',
    emailBodyText: 'I created a private digital floral gift for you on ETERNA. Open it here:',
    waitingWebhookTitle: 'Waiting for payment webhook confirmation',
    waitingWebhookBody: 'Stripe received your payment, and your gift link will activate automatically the moment the verified webhook confirms it. Please click below to check again.',
    checkStatusButton: 'Check confirmation',
  },
  thankYou: {
    heading: 'Send a thank-you note',
    subtitle: 'Your reply is visible only to the person who sent you this gift.',
    namePlaceholder: 'Your name',
    messagePlaceholder: 'Write a short thank-you message...',
    submit: 'Send thank-you',
    sentTitle: 'Thank-you sent',
    sentBody: 'Your message has been delivered privately to the sender.',
    error: 'Could not send your reply right now. Please try again.',
  },
  occasions: {
    sectionTitle: 'Start by occasion',
    sectionSubtitle: 'Curated presets with matching bouquet, opening choreography, and starter dedication.',
  },
  consent: {
    ariaLabel: 'Privacy and analytics preferences',
    body: 'We only collect anonymous visit statistics if you explicitly agree. Essential storage keeps your session and gift draft working.',
    accept: 'Accept analytics',
    decline: 'Essential only',
  },
  receipt: {
    title: 'Purchase Receipt',
    downloadPdf: 'Download PDF',
    testNotice: '',
    orderRef: 'Order number',
    date: 'Date',
    plan: 'Plan',
    bouquet: 'Bouquet',
    recipient: 'Recipient',
    status: 'Status',
    statusPaidTest: 'Paid',
    statusDemoCompleted: 'Paid',
    statusPending: 'Pending confirmation',
    statusFailed: 'Failed / Cancelled',
    total: 'Total',
    sendByEmail: 'Receive this receipt by email',
    sendButton: 'Send receipt',
    emailSent: 'Receipt email sent.',
    emailFallbackNote: 'Automatic email sending is not configured yet.',
    emailError: 'Could not send receipt email right now. You can download the PDF instead.',
  },
};

const es: TranslationShape = {
  brand: {
    name: 'ETERNA',
    tagline: 'Haz que cada sentimiento sea inolvidable.',
    digitalNote: 'Atelier floral digital · Sin envío físico',
  },
  common: {
    loading: 'Cargando...',
  },
  nav: {
    bouquets: 'Ramos',
    customize: 'Personalizar',
    experiences: 'Experiencias',
    dashboard: 'Mis Regalos',
    createGift: 'Crear Regalo',
    signIn: 'Acceder',
    signOut: 'Salir',
    primaryLabel: 'Navegación principal',
    toggleMenu: 'Abrir menú',
    skipToContent: 'Saltar al contenido principal',
  },
  home: {
    eyebrow: 'Atelier Floral Digital',
    heroTitle: 'Haz que cada sentimiento sea inolvidable.',
    heroSubtitle:
      'Compón un ramo digital exclusivo con tu dedicatoria, música y recuerdos personales. Envíalo mediante un enlace privado que se abre como una obra cinematográfica.',
    primaryCta: 'Explorar Ramos',
    secondaryCta: 'Crear un Regalo',
    collectionTitle: 'Colección Insignia',
    collectionSubtitle: 'Seis composiciones florales creadas para celebrar el amor, la gratitud y los momentos eternos.',
    viewAllBouquets: 'Ver los Seis',
    experiencesTitle: 'Cuatro Formas de Revelar',
    experiencesSubtitle: 'Cada regalo ETERNA se despliega en el navegador — sin aplicaciones ni cuentas para el destinatario.',
    pricingTitle: 'Ediciones Digitales',
    pricingSubtitle: 'Elige la profundidad perfecta para tu historia.',
    pricingNote: 'Pago único seguro mediante Stripe Checkout. Sin suscripciones ni cargos ocultos.',
    craftTitle: 'Privacidad por Diseño',
    craftBody:
      'Cada regalo genera un enlace privado impredecible accesible únicamente para quien tú decidas. Gestiona, programa, desactiva o elimina tus regalos en cualquier momento.',
    craftPoints: [
      'Enlaces privados con token único sin perfiles públicos ni muros sociales',
      'Comparte al instante por WhatsApp, Instagram, Telegram o cualquier mensaje',
      'Fotografía de estudio cuidada con vista interactiva opcional del ramo',
    ],
    howItWorksTitle: 'Cómo funciona ETERNA',
    howItWorksSubtitle: 'Prepara un detalle inolvidable en tres pasos sencillos.',
    howItWorksSteps: [
      {
        title: 'Elige tu ramo',
        body: 'Escoge la composición, la paleta de color, el envoltorio y el lazo de seda.',
      },
      {
        title: 'Hazlo tuyo',
        body: 'Añade nombres, dedicatoria, carta con sello de cera, recuerdos y una canción.',
      },
      {
        title: 'Envía el enlace privado',
        body: 'Compártelo por WhatsApp o correo: no hace falta crear cuenta ni instalar ninguna app.',
      },
    ],
    exampleEyebrow: 'Ejemplo interactivo',
    exampleTitle: 'Mira cómo se vive un regalo antes de enviarlo',
    exampleBody: 'Abre este ejemplo real para descubrir la revelación del ramo, la carta sellada, los recuerdos y la música tal como lo verá quien lo reciba.',
    exampleCta: 'Ver regalo de ejemplo',
    faqTitle: 'Preguntas frecuentes',
    faqSubtitle: 'Respuestas claras sobre cómo funcionan nuestros ramos digitales privados.',
    faqs: [
      {
        q: '¿Se envían flores físicas?',
        a: 'No. ETERNA ofrece exclusivamente regalos florales digitales que se abren desde un enlace privado, perfectos para la distancia y la entrega instantánea.',
      },
      {
        q: '¿Quien lo recibe necesita una cuenta o aplicación?',
        a: 'No. Cualquier persona con el enlace exacto puede abrir su regalo directamente desde el navegador del móvil o del ordenador.',
      },
      {
        q: '¿Cómo funciona el pago?',
        a: 'El pago es único (sin suscripción) y se procesa de forma segura mediante Stripe Checkout. El enlace privado se activa en cuanto Stripe confirma el pago.',
      },
      {
        q: '¿Alguien más puede ver mi regalo o mi carta?',
        a: 'No. Cada enlace es único e impredecible. Solo la persona con la dirección exacta puede verlo, y puedes desactivarlo o borrarlo cuando quieras.',
      },
      {
        q: '¿Puedo programar el regalo para una fecha especial?',
        a: 'Sí. Elige la fecha y hora según la zona horaria del destinatario; el enlace mostrará una cuenta atrás hasta ese momento.',
      },
    ],
  },
  catalog: {
    title: 'Colección de Ramos',
    subtitle: 'Elige una plantilla floral para personalizar colores, envoltorio, dedicatoria y experiencia de apertura.',
    filterAll: 'Todas',
    filterRomantic: 'Romántico',
    filterTimeless: 'Atemporal',
    filterRadiant: 'Radiante',
    fromPrice: 'Desde',
    explore: 'Ver Edición',
    customizeNow: 'Personalizar',
  },
  product: {
    backToCatalog: 'Volver a la Colección',
    previewLabel: 'Ramo 3D Interactivo',
    selectTier: 'Seleccionar Edición',
    customizeThis: 'Personalizar Este Ramo',
    digitalOnlyNote: 'Este es un regalo exclusivamente digital enviado por enlace privado. No se envían flores físicas.',
    includesLabel: 'Incluido en la Edición Seleccionada',
    architectureNote: 'Presentado en fotografía de estudio cuidada con vista interactiva opcional para apreciar cada ángulo.',
    notFoundTitle: 'Ramo no encontrado',
    notFoundBody: 'Esta composición no está disponible en la colección ahora mismo.',
  },
  customizer: {
    title: 'Atelier de Regalo',
    subtitle: 'Diseña cada detalle visual, musical y emocional con vista previa en vivo.',
    tabs: {
      template: 'Ramo',
      style: 'Estilo',
      message: 'Mensaje',
      extras: 'Extras',
      opening: 'Apertura',
      delivery: 'Entrega',
    },
    fields: {
      bouquet: 'Plantilla de Ramo',
      colorHarmony: 'Armonía de Color',
      wrapping: 'Envoltorio',
      ribbon: 'Lazo',
      background: 'Tema de Fondo',
      effect: 'Atmósfera Visual',
      recipientName: 'Nombre del Destinatario',
      recipientPlaceholder: 'Escribe su nombre',
      senderName: 'De Parte de',
      senderPlaceholder: 'Escribe tu nombre',
      dedication: 'Dedicatoria Breve',
      dedicationPlaceholder: 'Una frase especial junto al ramo...',
      letter: 'Carta Personal',
      letterPlaceholder: 'Escribe una carta íntima que se revelará dentro del regalo...',
      letterTitle: 'Título de la Carta',
      letterTitlePlaceholder: 'ej. Para alguien que siempre llevo conmigo',
      letterDate: 'Fecha / Momento',
      letterDatePlaceholder: 'ej. 22 de diciembre de 2026',
      letterSignature: 'Firma Manuscrita',
      letterSignaturePlaceholder: 'ej. Siempre tuyo/a',
      letterFont: 'Tipografía de la Carta',
      letterPaper: 'Papel de la Carta',
      letterPreview: 'Vista Previa en Vivo',
      closingMessage: 'Mensaje Final de Cierre',
      closingPlaceholder: 'Una última frase íntima al final del recorrido...',
      music: 'Banda Sonora Romántica',
      songDedication: 'Dedicatoria Musical (Opcional)',
      songDedicationPlaceholder: 'ej. Esta melodía me recuerda nuestra tarde junto al mar',
      customMusic: 'Subir Audio Autorizado (máx. 10 MB)',
      musicWaitForPlay: 'Esperar a que el destinatario pulse Reproducir',
      memories: 'Fechas Especiales y Recuerdos',
      memoriesSubtitle: 'Añade hasta 6 momentos especiales guardados de forma privada.',
      memoryDate: 'Fecha',
      memoryTitle: 'Título',
      memoryNote: 'Breve recuerdo',
      addMemory: 'Añadir Recuerdo',
      voiceMessage: 'Nota de Voz',
      photos: 'Fotografías',
      video: 'Video Personal',
      openingStyle: 'Estilo de Apertura',
      tier: 'Edición Digital',
      scheduledFor: 'Entrega Programada (Opcional)',
      scheduledHint: 'Déjalo vacío para que pueda abrirse de inmediato.',
      recipientTimezone: 'Zona Horaria del Destinatario',
      expiration: 'Validez del Enlace',
    },
    expiryOptions: {
      days90: '90 días',
      year1: '1 año',
      permanent: 'Sin caducidad',
    },
    extrasNote:
      'Las fotos, notas de voz y vídeos seleccionados se muestran en privado en tu propio dispositivo para componer la vista previa.',
    upgradeRequired: 'Disponible en',
    upgradeToUnlock: 'Cambiar Edición',
    uploadPhoto: 'Añadir Foto (máx. 5 MB)',
    uploadAudio: 'Subir Audio (máx. 10 MB)',
    recordVoice: 'Grabar Nota de Voz',
    stopRecording: 'Detener Grabación',
    uploadVideo: 'Añadir Video (máx. 25 MB)',
    remove: 'Quitar',
    previewButton: 'MI SORPRESA PARA TI',
    checkoutButton: 'Pagar y crear enlace',
    fileErrors: {
      INVALID_TYPE: 'Formato no compatible. Selecciona una imagen, audio o video válido.',
      FILE_TOO_LARGE: 'El archivo supera el tamaño máximo permitido.',
      LIMIT_REACHED: 'Has alcanzado el límite de archivos para esta edición.',
    },
    studioCaption: 'Vista de estudio · Los cambios se reflejan en vivo',
    draftSavedLabel: 'Borrador guardado automáticamente en este dispositivo',
    draftRestoredLabel: 'Hemos recuperado tu borrador guardado',
    summaryPhotos: 'fotos',
    summaryVoice: 'nota de voz',
    summaryVideo: 'vídeo',
  },
  preview: {
    title: 'MI SORPRESA PARA TI',
    subtitle: 'Comprueba cómo se abrirá tu regalo antes de guardarlo.',
    editButton: 'Volver al Atelier',
    proceedCheckout: 'Ir a Pagar',
    replayOpening: 'Repetir Apertura',
    switchStyle: 'Probar Estilo',
    tapToOpen: 'Abrir Regalo',
    defaultRecipient: 'Alguien especial',
    defaultSender: 'Con cariño',
    defaultDedication: 'Que cada momento que compartimos siga floreciendo mucho después de hoy.',
    exampleBadge: 'Vista de ejemplo',
    exampleLetter:
      'Aunque hoy estemos lejos, quería dejarte un pequeño recordatorio de cuánto te tengo presente.\n\nQue estas flores te acompañen siempre que necesites un poco de calma y cariño.',
  },
  checkout: {
    title: 'Resumen y Pago',
    subtitle: 'Finaliza tu regalo personalizado y paga de forma segura con Stripe.',
    demoBannerTitle: 'Pago seguro',
    demoBannerBody:
      'Los pagos se procesan de forma segura mediante Stripe Checkout.',
    orderSummary: 'Resumen del Regalo',
    bouquetLabel: 'Ramo',
    tierLabel: 'Edición',
    recipientLabel: 'Para',
    openingLabel: 'Estilo de Apertura',
    deliveryLabel: 'Entrega',
    immediateDelivery: 'Disponible de inmediato',
    totalLabel: 'Total',
    stripeNoteTitle: 'Stripe Checkout no disponible',
    stripeNoteBody:
      'Los pagos no están disponibles temporalmente hasta que se configure una clave secreta válida de Stripe en el servidor.',
    signInRequiredTitle: 'Inicia sesión para guardar tu regalo',
    signInRequiredBody:
      'Tu enlace y tu historial se guardan de forma privada para que puedas gestionarlos en cualquier momento.',
    signInButton: 'Iniciar Sesión',
    confirmDemoButton: 'Pagar con Stripe',
    processing: 'Preparando pago seguro...',
    validationError: 'Por favor indica tanto el nombre del destinatario como el tuyo.',
    successTitle: 'Tu Regalo Privado Está Listo',
    successBody: 'Comparte este enlace privado con el destinatario. Podrá abrirlo sin instalar apps ni crear cuenta.',
    copyLink: 'Copiar Enlace Privado',
    copied: 'Copiado',
    openGiftPage: 'Abrir Vista de Regalo',
    goToDashboard: 'Ir a Mis Regalos',
    orderRef: 'Referencia del Pedido',
    privateLinkLabel: 'Enlace Privado',
    shareVia: 'Compartir por',
    moreShare: 'Más opciones',
    genericError: 'No hemos podido completar el pago ahora mismo. Inténtalo de nuevo en un momento.',
    stripeTestBannerTitle: 'Pago seguro con Stripe',
    stripeTestBannerBody: 'Tu enlace privado se activa automáticamente cuando Stripe confirma el pago.',
    payStripeTestButton: 'Pagar con Stripe',
    discountLabel: 'Código de descuento',
    discountPlaceholder: 'ej. ETERNA10',
    discountApply: 'Aplicar',
    discountApplied: 'Descuento aplicado',
    discountInvalid: 'Ese código no es válido o ha caducado.',
    subtotalLabel: 'Subtotal',
    stepReview: 'Revisar',
    stepPay: 'Pagar',
    stepReceipt: 'Tique y enlace',
    payNowButton: 'Pagar',
  },
  recipient: {
    loading: 'Preparando tu regalo...',
    notFoundTitle: 'Regalo No Encontrado',
    notFoundBody: 'Este enlace privado no existe o ha sido eliminado permanentemente.',
    revokedTitle: 'Regalo No Disponible',
    revokedBody: 'El remitente ha desactivado este enlace privado.',
    expiredTitle: 'Regalo Expirado',
    expiredBody: 'El período de acceso de este regalo digital ha finalizado.',
    scheduledTitle: 'Un Regalo Te Espera',
    scheduledBody: 'Este ramo fue creado para un momento especial y se abrirá automáticamente en la fecha programada.',
    unlocksOn: 'Se abre el',
    forLabel: 'Para',
    fromLabel: 'Con cariño de',
    tapToOpen: 'Abrir Tu Regalo',
    audioHint: 'El sonido se activa solo tras interactuar.',
    playMusic: 'Reproducir Música',
    pauseMusic: 'Pausar Música',
    readLetter: 'Leer Carta',
    closeLetter: 'Cerrar Carta',
    breakSeal: 'Romper el Sello de Lacre',
    sealCaption: 'Una carta privada para',
    continueJourney: 'Continuar',
    previousStep: 'Anterior',
    nextStep: 'Siguiente Capítulo',
    stepWelcome: 'Inicio',
    stepBouquet: 'Ramo',
    stepMessage: 'Dedicatoria',
    stepLetter: 'Carta',
    stepMemories: 'Recuerdos',
    stepAudio: 'Música',
    stepClosing: 'Cierre',
    closingHeading: 'Hasta volver a vernos',
    memoriesHeading: 'Momentos Para Guardar',
    audioHeading: 'Banda Sonora y Voz',
    viewer3dLabel: '3D Interactivo',
    viewerPhotoLabel: 'Foto Estudio',
    viewerHint: 'Arrastra para girar · Pellizca o haz zoom',
    replay: 'Repetir Apertura',
    createOwn: 'Crear un Regalo ETERNA',
    mediaPendingNote: 'Tu dedicatoria, carta y canción elegida están guardadas en este regalo privado.',
    backHome: 'Volver a ETERNA',
    skipAnimation: 'Saltar animación',
  },
  auth: {
    title: 'Tu Cuenta Privada',
    subtitle: 'Gestiona tus regalos, enlaces privados, fechas de entrega e historial. ETERNA no tiene perfiles públicos.',
    googleButton: 'Continuar con Google',
    orDivider: 'o continúa con tu correo',
    tabSignIn: 'Iniciar Sesión',
    tabRegister: 'Crear Cuenta',
    emailLabel: 'Correo Electrónico',
    passwordLabel: 'Contraseña',
    nameLabel: 'Tu Nombre',
    submitSignIn: 'Entrar',
    submitRegister: 'Crear Cuenta',
    privacyPromise: 'Tu cuenta y tus enlaces permanecen estrictamente privados.',
    emailDisabledNotice:
      'El acceso con correo no está disponible temporalmente. Puedes continuar con Google por ahora.',
    verifyEmailNotice: 'Por favor verifica tu correo electrónico antes de guardar o gestionar regalos.',
    resendVerification: 'Reenviar Correo de Verificación',
    verificationSent: 'Correo de verificación enviado. Revisa tu bandeja de entrada.',
    forgotPassword: '¿Olvidaste tu contraseña?',
    resetTitle: 'Recuperar contraseña',
    resetBody: 'Escribe el correo de tu cuenta y te enviaremos un enlace para elegir una nueva contraseña.',
    resetSubmit: 'Enviar enlace',
    resetSent: 'Si existe una cuenta con ese correo, te hemos enviado un enlace para restablecer tu contraseña.',
    backToSignIn: 'Volver a iniciar sesión',
    errors: {
      invalidCredentials: 'El correo o la contraseña no coinciden.',
      invalidEmail: 'Por favor introduce un correo electrónico válido.',
      emailInUse: 'Ya existe una cuenta con este correo. Prueba a iniciar sesión.',
      weakPassword: 'La contraseña debe tener al menos 6 caracteres.',
      tooManyRequests: 'Demasiados intentos seguidos. Espera unos minutos y vuelve a intentarlo.',
      popupClosed: 'Se canceló el inicio de sesión antes de terminar.',
      network: 'Comprueba tu conexión a internet e inténtalo de nuevo.',
      generic: 'No pudimos completar este paso ahora mismo. Vuelve a intentarlo.',
    },
  },
  dashboard: {
    title: 'Panel Privado',
    subtitle: 'Tus regalos digitales creados e historial de pedidos. Solo tú tienes acceso.',
    createNew: 'Nuevo Regalo',
    giftsTab: 'Regalos Creados',
    ordersTab: 'Pedidos',
    emptyGiftsTitle: 'Aún no hay regalos',
    emptyGiftsBody: 'Elige un ramo de la colección y personaliza tu primer regalo digital privado.',
    emptyOrdersTitle: 'Aún no hay pedidos',
    emptyOrdersBody: 'Tus pedidos completados aparecerán aquí con sus tiques y enlaces.',
    statusActive: 'Activo',
    statusRevoked: 'Desactivado',
    statusExpired: 'Expirado',
    statusScheduled: 'Programado',
    copyLink: 'Copiar Enlace',
    copied: 'Copiado',
    openGift: 'Abrir',
    share: 'Compartir',
    deactivate: 'Desactivar',
    reactivate: 'Reactivar',
    deleteGift: 'Eliminar',
    designBouquet: 'Diseñar ramo',
    editGift: 'Editar Detalles',
    saveChanges: 'Guardar Cambios',
    cancel: 'Cancelar',
    confirmDeleteTitle: '¿Eliminar este regalo permanentemente?',
    confirmDeleteBody: 'Esto elimina el regalo y su enlace privado de inmediato.',
    confirmDeleteAction: 'Eliminar Permanentemente',
    demoPaymentLabel: 'STRIPE',
    signInPrompt: 'Inicia sesión para ver tus regalos privados y pedidos.',
    loading: 'Cargando tu atelier...',
    errorLoad: 'No se pudieron cargar tus datos. Comprueba tu conexión e inténtalo de nuevo.',
    retry: 'Reintentar',
    unlockNow: 'Desbloquear ahora',
    statusPendingPayment: 'Pago pendiente',
    thankYouReplies: 'Respuestas',
    thankYouEmpty: 'Aún no hay mensajes de agradecimiento.',
    ordersReceiptBtn: 'Ver tique / PDF',
    closeReceipt: 'Cerrar tique',
  },
  legal: {
    draftNotice: 'Borrador provisional — pendiente de revisión legal definitiva y de completar los datos del titular antes del lanzamiento comercial.',
    privacyTitle: 'Política de Privacidad',
    privacyUpdated: 'Borrador actualizado en diciembre de 2026',
    termsTitle: 'Términos y Condiciones',
    termsUpdated: 'Borrador actualizado en diciembre de 2026',
    legalNoticeTitle: 'Aviso Legal',
    legalNoticeUpdated: 'Borrador actualizado en diciembre de 2026',
    refundsTitle: 'Política de reembolsos y desistimiento',
    refundsUpdated: 'Borrador actualizado en diciembre de 2026',
  },
  footer: {
    rights: '© 2026 ETERNA. Todos los derechos reservados.',
    privacy: 'Privacidad',
    terms: 'Términos',
    legalNotice: 'Aviso Legal',
    help: 'Ayuda y contacto',
    digitalOnly: 'Solo regalos digitales — no se envían flores físicas.',
    refunds: 'Reembolsos',
    language: 'Idioma',
  },
  help: {
    button: 'Ayuda y contacto',
    title: 'Ayuda y contacto',
    subtitle: 'Dudas sobre un regalo, un enlace privado o la experiencia de apertura.',
    emailLabel: 'Correo de soporte',
    emailAddress: 'hola@eterna.gift',
    responseNote: 'Correo provisional — sustitúyelo por tu dirección oficial antes de publicar.',
    quickLinksTitle: 'Accesos útiles',
    linkFaq: 'Preguntas frecuentes',
    close: 'Cerrar',
  },
  viewer: {
    photo: 'Foto de estudio',
    interactive3d: 'Vista interactiva',
    spin: 'Girar',
    still: 'Fijo',
    toggleRotation: 'Activar o pausar giro',
    resetView: 'Centrar vista',
    front: 'Frente',
    side: 'Lado',
    top: 'Arriba',
    detail: 'Detalle',
    studio: 'Estudio',
    warm: 'Cálida',
    daylight: 'Suave',
    bloom: 'Abrir',
    mode3d: '3D',
    modePhoto: 'Foto',
  },
  studio: {
    title: 'Estudio de Ramos',
    subtitle: 'Diseña tu ramo digital único desde cero',
    backToDashboard: 'Volver a mis regalos',
    paidBannerTitle: 'Pago confirmado — diseña tu ramo',
    paidBannerBody: 'Tu enlace privado ya está activo. Crea tu ramo luminoso único desde cero y pulsa guardar para actualizar el regalo al instante.',
    signInRequired: 'Inicia sesión para diseñar y guardar el ramo personalizado de este regalo.',
    notFoundTitle: 'Regalo no encontrado',
    notFoundBody: 'No pudimos abrir el estudio de este ramo. Comprueba que iniciaste sesión con la cuenta que realizó la compra.',
    errorLoad: 'No se pudo cargar este regalo. Inténtalo de nuevo.',
    errorSave: 'No se pudo guardar tu ramo. Inténtalo de nuevo.',
    saveButton: 'Guardar mi ramo',
    saving: 'Guardando…',
    saved: 'Guardado',
    savedToGift: 'Guardado en el enlace de tu regalo',
    unsavedChanges: 'Cambios sin guardar',
    liveHint: 'Arrastra para girar · Pellizca o usa la rueda para zoom',
    previewGift: 'Ver regalo',
    canvasLabel: 'Ramo en vivo',
    emptyCanvasTitle: 'Empieza desde un cielo en blanco',
    emptyCanvasHint: 'Añade tu primer lirio, rosa u orquídea arriba para empezar a diseñar.',
    flowersTab: 'Flores',
    atmosphereTab: 'Follaje y cielo',
    addFlowerLabel: 'Añadir una flor',
    startBlank: 'Empezar desde cero',
    restoreBase: 'Cargar ramo base',
    yourFlowersLabel: 'Tus flores',
    kindLily: 'Lirio',
    kindRose: 'Rosa',
    kindOrchid: 'Orquídea',
    flowerShapeLabel: 'Tipo de flor',
    colorPaletteLabel: 'Color',
    duplicateFlower: 'Duplicar',
    removeFlower: 'Quitar',
    hueLabel: 'Tono',
    saturationLabel: 'Saturación',
    brightnessLabel: 'Brillo',
    sizeLabel: 'Tamaño',
    petalsLabel: 'Pétalos',
    tiltLabel: 'Inclinación',
    turnLabel: 'Giro',
    posXLabel: 'Izquierda / Derecha',
    posYLabel: 'Altura',
    posZLabel: 'Profundidad',
    foliageHeading: 'Tallos y hojas',
    leafCountLabel: 'Cantidad de hojas',
    stemHueLabel: 'Tono de tallos',
    leafHueLabel: 'Tono de hojas',
    skyHeading: 'Cielo nocturno',
    moonToggle: 'Luna',
    starsToggle: 'Estrellas',
    petalsToggle: 'Pétalos',
    glowColorLabel: 'Resplandor y pétalos cayendo',
  },
  bouquets: {
    'pink-love': {
      name: 'Pink Love',
      shortNote: 'Rosas rubor y peonías',
      description: 'Composición íntima de rosas inglesas rosadas, peonías suaves y eucalipto plateado en papel marfil y carbón.',
      flowers: 'Rosas de jardín · Peonías rosadas · Eucalipto',
    },
    'forever-red': {
      name: 'Forever Red',
      shortNote: 'Rosas rojas aterciopeladas',
      description: 'Rosas ecuatorianas carmesí y burdeos bañadas en luz cálida, envueltas en lino obsidiana con lazo champán.',
      flowers: 'Rosas carmesí · Tonos burdeos · Follaje oscuro',
    },
    'pure-elegance': {
      name: 'Pure Elegance',
      shortNote: 'Orquídeas marfil y calas',
      description: 'Serenidad arquitectónica de orquídeas blancas, ranúnculos cremosos y calas escultóricas en papel piedra.',
      flowers: 'Orquídeas blancas · Ranúnculos · Calas',
    },
    'sweet-dreams': {
      name: 'Sweet Dreams',
      shortNote: 'Rosas pastel e hortensia',
      description: 'Poesía al atardecer con rosas pálidas, hortensia marfil y guisantes de olor con cinta de organza champán.',
      flowers: 'Rosas pastel · Hortensia crema · Guisantes de olor',
    },
    'golden-heart': {
      name: 'Golden Heart',
      shortNote: 'Rosas champán y ámbar',
      description: 'Opulencia luminosa de rosas color miel y ámbar, lisianthus marfil y eucalipto dorado en papel burdeos oscuro.',
      flowers: 'Rosas ámbar · Lisianthus marfil · Eucalipto dorado',
    },
    'eternal-bloom': {
      name: 'Eternal Bloom',
      shortNote: 'Dalias burdeos y mezcla insignia',
      description: 'Nuestro ramo insignia que une dalias burdeos, peonías rosadas, rosas marfil y ranúnculos dorados.',
      flowers: 'Dalias burdeos · Peonías · Rosas marfil · Ranúnculos ámbar',
    },
  },
  tiers: {
    essential: {
      name: 'Essential',
      summary: 'Un ramo digital refinado con tu dedicatoria y enlace privado.',
      features: [
        'Personalización de color, envoltorio y lazo',
        'Dedicatoria personal breve',
        'Enlace privado (90 días de validez)',
        'Experiencia de apertura cinematográfica',
      ],
    },
    premium: {
      name: 'Premium',
      summary: 'Para contar una historia más profunda con música, carta y entrega programada.',
      features: [
        'Todo lo de Essential',
        'Carta completa y los 4 estilos de apertura',
        'Música ambiental y nota de voz',
        'Hasta 4 fotografías y entrega programada',
      ],
    },
    ultimate: {
      name: 'Ultimate',
      summary: 'Un recuerdo eterno completo con video y enlace sin caducidad.',
      features: [
        'Todo lo de Premium',
        'Video personal y hasta 10 fotografías',
        'Sin caducidad — enlace permanente',
        'Atmósferas visuales de lujo prioritarias',
      ],
    },
  },
  openings: {
    cinematic: {
      name: 'Cinematográfica',
      description: 'Luz suave en claroscuro, pétalos flotando y una revelación pausada.',
    },
    'love-letter': {
      name: 'Carta de Amor',
      description: 'Un sobre marfil sellado se abre para revelar tu dedicatoria y tu ramo.',
    },
    'magical-garden': {
      name: 'Jardín Mágico',
      description: 'Una bruma dorada se despeja mientras el ramo florece suavemente.',
    },
    'personal-surprise': {
      name: 'Sorpresa Personal',
      description: 'Cortinas veladas, destellos suaves y el nombre del destinatario.',
    },
  },
  colors: {
    signature: 'Estudio Insignia',
    'velvet-crimson': 'Carmesí Terciopelo',
    'blush-rose': 'Rosa Rubor',
    'warm-ivory': 'Marfil Cálido',
    'champagne-gold': 'Oro Champán',
  },
  wrappings: {
    'obsidian-linen': 'Lino Obsidiana',
    'warm-ivory-silk': 'Seda Marfil',
    'blush-couture': 'Alta Costura Rosa',
    'espresso-velvet': 'Terciopelo Espresso',
  },
  ribbons: {
    'champagne-satin': 'Satén Champán',
    'soft-rose-silk': 'Seda Rosa Suave',
    'deep-burgundy': 'Burdeos Profundo',
    'ivory-organza': 'Organza Marfil',
  },
  backgrounds: {
    'obsidian-velvet': 'Terciopelo Obsidiana',
    'burgundy-noir': 'Burdeos Noir',
    'champagne-dusk': 'Crepúsculo Champán',
    'rose-shadow': 'Sombra Rosa',
  },
  effects: {
    'falling-petals': 'Pétalos Cayendo',
    'golden-shimmer': 'Destello Dorado',
    'candle-glow': 'Luz de Velas',
    minimal: 'Minimalista',
  },
  music: {
    none: 'Silencio',
    'nocturne-piano': 'Piano Nocturno',
    'rose-harp': 'Arpa de Rosas',
    'velvet-strings': 'Cuerdas de Terciopelo',
    'moonlight-waltz': 'Vals de Luna',
    'amber-cello': 'Chelo Ámbar',
  },
  letterFonts: {
    'editorial-serif': 'Serif Editorial',
    'classic-literary': 'Literaria Clásica',
    'minimal-sans': 'Sans Minimal',
    'handwritten-script': 'Manuscrita',
  },
  letterPapers: {
    'warm-ivory': 'Marfil Cálido',
    'blush-parchment': 'Pergamino Rosa',
    'midnight-burgundy': 'Burdeos Nocturno',
    'champagne-linen': 'Lino Champán',
  },
  youtube: {
    sectionTitle: 'Tu Canción de YouTube',
    placeholder: 'https://youtu.be/... o https://music.youtube.com/watch?v=...',
    search: 'Verificar enlace',
    select: 'Guardar canción',
    selected: 'Canción guardada',
    preview: 'Vista previa',
    closePreview: 'Cerrar',
    replace: 'Cambiar enlace',
    remove: 'Quitar',
    noResults: 'No se encontró ningún vídeo válido para ese enlace.',
    setupTitle: 'La verificación de YouTube no está disponible por ahora',
    setupBody:
      'Mientras tanto puedes elegir una de las melodías ambientales incluidas o subir tu propio audio.',
    attribution: 'Reproducido mediante el reproductor oficial de YouTube',
    watchOnYouTube: 'Abrir en YouTube',
    fallbackAudioTitle: 'O sube tu propio archivo de audio autorizado',
    fallbackAudioNote: 'Alternativa opcional si prefieres una grabación propia o pista con licencia (MP3, M4A, WAV, WEBM, OGG · máx. 10 MB).',
    ambientAlternativeTitle: 'Paisajes sonoros opcionales de ETERNA',
    openSongLabel: 'Ir a la música',
    musicSummaryLabel: 'Banda sonora',
    playbackNote: 'El destinatario pulsa Reproducir en el reproductor oficial visible de YouTube, sin reproducción oculta ni automática.',
    errorTooShort: 'Pega un enlace válido de YouTube.',
    errorQuota: 'Se ha alcanzado el límite temporal de verificación. Inténtalo en un momento o elige una melodía incluida.',
    errorRateLimit: 'Espera un momento antes de verificar otro enlace.',
    errorUnavailable: 'No se pudo comprobar este enlace de YouTube ahora mismo. Prueba con otro o inténtalo más tarde.',
    linkLabel: 'Pega aquí el enlace de tu canción de YouTube',
    linkHint: 'Acepta enlaces de youtube.com, youtu.be, Shorts y music.youtube.com.',
    errorInvalidUrl: 'Pega un enlace válido de YouTube (youtube.com, youtu.be, Shorts o music.youtube.com).',
    errorNotEmbeddable: 'Este vídeo no permite reproducirse fuera de YouTube. Por favor pega el enlace de otra canción.',
    errorNotFound: 'No se encontró este vídeo o es privado. Revisa el enlace e inténtalo de nuevo.',
    playbackBlockedHint: 'Si el reproductor muestra un aviso de restricción, este vídeo no permite reproducirse fuera de YouTube. Prueba con otro enlace.',
  },
  wizard: {
    stepBouquet: 'Ramo',
    stepAppearance: 'Estilo',
    stepMemories: 'Recuerdos',
    stepSurprise: 'Sorpresa',
    stepPreview: 'Vista previa',
    back: 'Paso anterior',
    next: 'Siguiente paso',
    launchPreview: 'Abrir "MI SORPRESA PARA TI"',
    summaryTitle: 'Revisa Tu Regalo Antes de Confirmar',
    memoryPromptsLabel: 'Sugerencias rápidas',
    memoryPrompts: [
      'Nuestro primer día',
      'Mi recuerdo favorito',
      'Lo que amo de ti',
      'Un momento inolvidable',
    ],
  },
  checkoutResult: {
    verifyingTitle: 'Confirmando tu pago...',
    verifyingBody: 'Estamos verificando la sesión de pago de forma segura antes de activar tu regalo.',
    pendingTitle: 'Confirmación de pago pendiente',
    pendingVerification: 'Tu pago aún se está procesando. Revisa Mis Regalos en unos instantes.',
    signInToVerify: 'Inicia sesión para verificar esta sesión de pago.',
    verifyError: 'No pudimos verificar el pago ahora mismo. Consulta Mis Regalos.',
    cancelledTitle: 'Pago cancelado',
    cancelledBody: 'No se ha realizado ningún cargo. Tu borrador sigue guardado para cuando quieras continuar.',
    failedTitle: 'El pago no se completó',
    failedBody: 'No fue posible completar el cobro y no se ha realizado ningún cargo. Puedes intentarlo de nuevo.',
    returnToCheckout: 'Volver al pago',
    retryCheckout: 'Reintentar',
    backToAtelier: 'Volver al atelier',
    sendEmailLabel: 'Enviar este enlace privado por correo',
    sendEmailButton: 'Enviar correo',
    emailSent: 'Correo enviado correctamente.',
    emailFallbackNote: 'El envío automático por correo aún no está configurado.',
    openMailApp: 'Abrir mi app de correo',
    emailError: 'No se pudo enviar el correo ahora mismo. Copia el enlace para compartirlo.',
    emailSubject: 'Tienes un regalo floral privado en ETERNA',
    emailBodyText: 'He creado un regalo floral digital privado para ti en ETERNA. Ábrelo aquí:',
    waitingWebhookTitle: 'Esperando confirmación del webhook de pago',
    waitingWebhookBody: 'Stripe ha recibido el pago, pero tu enlace privado solo se activa cuando el webhook verificado confirma la operación. Pulsa el botón para comprobar de nuevo.',
    checkStatusButton: 'Comprobar confirmación',
  },
  thankYou: {
    heading: 'Enviar un mensaje de agradecimiento',
    subtitle: 'Tu respuesta solo la verá la persona que te envió este regalo.',
    namePlaceholder: 'Tu nombre',
    messagePlaceholder: 'Escribe unas palabras de agradecimiento...',
    submit: 'Enviar gracias',
    sentTitle: 'Agradecimiento enviado',
    sentBody: 'Tu mensaje se ha entregado de forma privada.',
    error: 'No se pudo enviar tu mensaje ahora mismo. Inténtalo de nuevo.',
  },
  occasions: {
    sectionTitle: 'Plantillas por ocasión',
    sectionSubtitle: 'Composiciones listas con ramo, apertura y dedicatoria inicial.',
  },
  consent: {
    ariaLabel: 'Preferencias de privacidad y estadísticas',
    body: 'Solo medimos visitas de forma anónima si aceptas expresamente. El almacenamiento esencial mantiene tu sesión y borrador.',
    accept: 'Aceptar estadísticas',
    decline: 'Solo esenciales',
  },
  receipt: {
    title: 'Tique de compra',
    downloadPdf: 'Descargar PDF',
    testNotice: '',
    orderRef: 'Número de pedido',
    date: 'Fecha',
    plan: 'Plan',
    bouquet: 'Ramo',
    recipient: 'Destinatario',
    status: 'Estado',
    statusPaidTest: 'Pagado',
    statusDemoCompleted: 'Pagado',
    statusPending: 'Pendiente de confirmación',
    statusFailed: 'Fallido / Cancelado',
    total: 'Total',
    sendByEmail: 'Recibir este tique por correo',
    sendButton: 'Enviar tique',
    emailSent: 'Tique enviado por correo.',
    emailFallbackNote: 'El envío automático por correo aún no está configurado.',
    emailError: 'No se pudo enviar el tique ahora mismo. Puedes descargarlo en PDF.',
  },
};

const de: TranslationShape = {
  brand: {
    name: 'ETERNA',
    tagline: 'Mach jedes Gefühl unvergesslich.',
    digitalNote: 'Digitales Blumenatelier · Kein physischer Versand',
  },
  common: {
    loading: 'Wird geladen...',
  },
  nav: {
    bouquets: 'Sträuße',
    customize: 'Gestalten',
    experiences: 'Erlebnisse',
    dashboard: 'Meine Geschenke',
    createGift: 'Geschenk erstellen',
    signIn: 'Anmelden',
    signOut: 'Abmelden',
    primaryLabel: 'Hauptnavigation',
    toggleMenu: 'Menü öffnen',
    skipToContent: 'Zum Hauptinhalt springen',
  },
  home: {
    eyebrow: 'Digitales Blumenatelier',
    heroTitle: 'Mach jedes Gefühl unvergesslich.',
    heroSubtitle:
      'Gestalte einen digitalen Blumenstrauß mit persönlicher Widmung, Musik und Erinnerungen. Überreiche ihn über einen privaten Link als emotionales Browser-Erlebnis.',
    primaryCta: 'Sträuße entdecken',
    secondaryCta: 'Geschenk gestalten',
    collectionTitle: 'Signatur-Kollektion',
    collectionSubtitle: 'Sechs kunstvolle Blumenkompositionen für Liebe, Dankbarkeit und besondere Momente.',
    viewAllBouquets: 'Alle sechs ansehen',
    experiencesTitle: 'Vier Eröffnungserlebnisse',
    experiencesSubtitle: 'Jedes ETERNA-Geschenk entfaltet sich direkt im Browser — ganz ohne App oder Konto für den Empfänger.',
    pricingTitle: 'Digitale Editionen',
    pricingSubtitle: 'Wähle die passende Tiefe für deine Botschaft.',
    pricingNote: 'Sichere Einmalzahlung über Stripe Checkout. Keine Abonnements oder versteckten Kosten.',
    craftTitle: 'Privat aus Prinzip',
    craftBody:
      'Jedes Geschenk erhält einen unvorhersehbaren privaten Link. Verwalte, plane, deaktiviere oder lösche deine Geschenke jederzeit in deinem privaten Bereich.',
    craftPoints: [
      'Token-geschützte Links ohne öffentliche Profile oder soziale Feeds',
      'Sofort teilbar über WhatsApp, Instagram, Telegram oder jede Nachricht',
      'Hochwertige Studiofotografie mit optionaler interaktiver Ansicht',
    ],
    howItWorksTitle: 'So funktioniert ETERNA',
    howItWorksSubtitle: 'Ein persönliches Geschenk in drei ruhigen Schritten.',
    howItWorksSteps: [
      {
        title: 'Strauß auswählen',
        body: 'Wähle Arrangement, Farbharmonie, Papier und Satinband.',
      },
      {
        title: 'Persönlich gestalten',
        body: 'Füge Namen, Widmung, versiegelten Brief, Erinnerungen und ein Lied hinzu.',
      },
      {
        title: 'Privaten Link teilen',
        body: 'Sende den Link per WhatsApp oder E-Mail — ohne Konto oder App beim Empfänger.',
      },
    ],
    exampleEyebrow: 'Interaktives Beispiel',
    exampleTitle: 'Erlebe dein Geschenk vor dem Versenden',
    exampleBody: 'Öffne die Beispielvorschau und sieh die Straußenthüllung, den versiegelten Brief, die Erinnerungen und die Musik genau wie dein Empfänger.',
    exampleCta: 'Beispielgeschenk ansehen',
    faqTitle: 'Häufige Fragen',
    faqSubtitle: 'Klare Antworten rund um private digitale Blumengeschenke.',
    faqs: [
      {
        q: 'Werden echte Blumen geliefert?',
        a: 'Nein. ETERNA bietet ausschließlich digitale Blumengeschenke per privatem Web-Link — ideal für die Ferne und sofortige Zustellung.',
      },
      {
        q: 'Braucht der Empfänger ein Konto oder eine App?',
        a: 'Nein. Jeder mit dem genauen privaten Link öffnet das Geschenk direkt im Browser.',
      },
      {
        q: 'Wie werden Zahlungen abgewickelt?',
        a: 'Zahlungen werden sicher über Stripe Checkout abgewickelt. Dein privater Link wird automatisch aktiviert, sobald die Zahlung bestätigt ist.',
      },
      {
        q: 'Können andere mein Geschenk oder meinen Brief sehen?',
        a: 'Nein. Jeder Link ist einzigartig und nicht erratbar. Du kannst ihn jederzeit deaktivieren oder löschen.',
      },
      {
        q: 'Kann ich ein Datum für die Öffnung festlegen?',
        a: 'Ja. Wähle Datum und Uhrzeit in der Zeitzone des Empfängers — bis dahin zeigt der Link einen Countdown.',
      },
    ],
  },
  catalog: {
    title: 'Strauß-Kollektion',
    subtitle: 'Wähle eine Vorlage und passe Farben, Papier, Schleife, Widmung und Eröffnung individuell an.',
    filterAll: 'Alle',
    filterRomantic: 'Romantisch',
    filterTimeless: 'Zeitlos',
    filterRadiant: 'Strahlend',
    fromPrice: 'Ab',
    explore: 'Edition ansehen',
    customizeNow: 'Gestalten',
  },
  product: {
    backToCatalog: 'Zurück zur Kollektion',
    previewLabel: 'Interaktiver 3D-Strauß',
    selectTier: 'Edition wählen',
    customizeThis: 'Diesen Strauß gestalten',
    digitalOnlyNote: 'Dies ist ein rein digitales Geschenk per privatem Link. Es werden keine physischen Blumen versendet.',
    includesLabel: 'In der gewählten Edition enthalten',
    architectureNote: 'Präsentiert in sorgfältiger Studiofotografie mit optionaler interaktiver Ansicht.',
    notFoundTitle: 'Strauß nicht gefunden',
    notFoundBody: 'Dieses Arrangement ist derzeit nicht in der Kollektion verfügbar.',
  },
  customizer: {
    title: 'Geschenk-Atelier',
    subtitle: 'Forme jedes visuelle, musikalische und emotionale Detail mit Live-Vorschau.',
    tabs: {
      template: 'Strauß',
      style: 'Stil',
      message: 'Botschaft',
      extras: 'Extras',
      opening: 'Eröffnung',
      delivery: 'Zustellung',
    },
    fields: {
      bouquet: 'Strauß-Vorlage',
      colorHarmony: 'Farbharmonie',
      wrapping: 'Verpackung',
      ribbon: 'Schleife',
      background: 'Hintergrund',
      effect: 'Atmosphäre',
      recipientName: 'Name des Empfängers',
      recipientPlaceholder: 'Namen eingeben',
      senderName: 'Von',
      senderPlaceholder: 'Deinen Namen eingeben',
      dedication: 'Kurze Widmung',
      dedicationPlaceholder: 'Eine Zeile direkt neben dem Strauß...',
      letter: 'Persönlicher Brief',
      letterPlaceholder: 'Schreibe einen persönlichen Brief für diesen Moment...',
      letterTitle: 'Brieftitel',
      letterTitlePlaceholder: 'z. B. Für jemanden ganz Besonderen',
      letterDate: 'Datum / Moment',
      letterDatePlaceholder: 'z. B. 22. Dezember 2026',
      letterSignature: 'Handschriftliche Signatur',
      letterSignaturePlaceholder: 'z. B. Von Herzen',
      letterFont: 'Schriftstil',
      letterPaper: 'Briefpapier',
      letterPreview: 'Live-Briefvorschau',
      closingMessage: 'Abschließende Botschaft',
      closingPlaceholder: 'Ein letzter stiller Satz am Ende der Reise...',
      music: 'Romantischer Soundtrack',
      songDedication: 'Musikwidmung (Optional)',
      songDedicationPlaceholder: 'z. B. Diese Melodie erinnert mich an unseren Abend am Meer',
      customMusic: 'Eigenes Audio hochladen (max. 10 MB)',
      musicWaitForPlay: 'Erst auf Play-Klick starten statt beim Öffnen',
      memories: 'Besondere Daten & Erinnerungen',
      memoriesSubtitle: 'Füge bis zu 6 persönliche Momente hinzu, die privat gespeichert werden.',
      memoryDate: 'Datum',
      memoryTitle: 'Titel',
      memoryNote: 'Kurze Erinnerung',
      addMemory: 'Erinnerung hinzufügen',
      voiceMessage: 'Sprachnachricht',
      photos: 'Fotos',
      video: 'Persönliches Video',
      openingStyle: 'Eröffnungserlebnis',
      tier: 'Digitale Edition',
      scheduledFor: 'Geplante Zustellung (Optional)',
      scheduledHint: 'Leer lassen für sofortige Freigabe.',
      recipientTimezone: 'Zeitzone des Empfängers',
      expiration: 'Link-Gültigkeit',
    },
    expiryOptions: {
      days90: '90 Tage',
      year1: '1 Jahr',
      permanent: 'Ohne Ablauf',
    },
    extrasNote:
      'Ausgewählte Fotos, Sprachnotizen und Videos werden privat auf deinem Gerät für die Vorschau angezeigt.',
    upgradeRequired: 'Verfügbar ab',
    upgradeToUnlock: 'Edition wechseln',
    uploadPhoto: 'Foto hinzufügen (max. 5 MB)',
    uploadAudio: 'Audio hochladen (max. 10 MB)',
    recordVoice: 'Sprachnotiz aufnehmen',
    stopRecording: 'Aufnahme stoppen',
    uploadVideo: 'Video hinzufügen (max. 25 MB)',
    remove: 'Entfernen',
    previewButton: 'MEINE ÜBERRASCHUNG FÜR DICH',
    checkoutButton: 'Bezahlen & Link erstellen',
    fileErrors: {
      INVALID_TYPE: 'Dateiformat nicht unterstützt. Bitte wähle ein gültiges Bild, Audio oder Video.',
      FILE_TOO_LARGE: 'Die Datei überschreitet das Größenlimit.',
      LIMIT_REACHED: 'Maximale Dateianzahl für diese Edition erreicht.',
    },
    studioCaption: 'Studio-Vorschau · Live-Anpassung deiner Auswahl',
    draftSavedLabel: 'Entwurf automatisch auf diesem Gerät gespeichert',
    draftRestoredLabel: 'Dein gespeicherter Entwurf wurde wiederhergestellt',
    summaryPhotos: 'Fotos',
    summaryVoice: 'Sprachnotiz',
    summaryVideo: 'Video',
  },
  preview: {
    title: 'MEINE ÜBERRASCHUNG FÜR DICH',
    subtitle: 'Erlebe genau, wie sich dein Geschenk vor dem Speichern entfaltet.',
    editButton: 'Zurück zum Atelier',
    proceedCheckout: 'Zur Zahlung',
    replayOpening: 'Eröffnung wiederholen',
    switchStyle: 'Stil testen',
    tapToOpen: 'Geschenk öffnen',
    defaultRecipient: 'Jemand Besonderes',
    defaultSender: 'Von Herzen',
    defaultDedication: 'Möge jeder gemeinsame Moment weit über diesen Tag hinaus blühen.',
    exampleBadge: 'Beispielvorschau',
    exampleLetter:
      'Auch über die Entfernung wollte ich dir ein stilles Zeichen schicken, dass ich heute an dich denke.\n\nMögen dich diese Blumen immer dann begleiten, wenn du ein wenig Wärme brauchst.',
  },
  checkout: {
    title: 'Übersicht & Zahlung',
    subtitle: 'Schließe dein Geschenk ab und bezahle sicher mit Stripe.',
    demoBannerTitle: 'Sichere Zahlung',
    demoBannerBody:
      'Zahlungen werden sicher über Stripe Checkout abgewickelt.',
    orderSummary: 'Geschenkübersicht',
    bouquetLabel: 'Strauß',
    tierLabel: 'Edition',
    recipientLabel: 'Für',
    openingLabel: 'Eröffnung',
    deliveryLabel: 'Zustellung',
    immediateDelivery: 'Sofort verfügbar',
    totalLabel: 'Gesamt',
    stripeNoteTitle: 'Stripe Checkout nicht verfügbar',
    stripeNoteBody:
      'Zahlungen sind vorübergehend nicht verfügbar, bis ein gültiger Stripe-Schlüssel auf dem Server hinterlegt ist.',
    signInRequiredTitle: 'Zum Speichern anmelden',
    signInRequiredBody:
      'Dein Link und dein Bestellverlauf bleiben privat in deinem Konto gespeichert.',
    signInButton: 'Anmelden & fortfahren',
    confirmDemoButton: 'Mit Stripe bezahlen',
    processing: 'Sichere Zahlung wird vorbereitet...',
    validationError: 'Bitte gib sowohl Empfängername als auch Absendername ein.',
    successTitle: 'Dein privates Geschenk ist bereit',
    successBody: 'Teile diesen Link mit dem Empfänger. Kein Konto und keine App nötig.',
    copyLink: 'Link kopieren',
    copied: 'Kopiert',
    openGiftPage: 'Geschenkseite öffnen',
    goToDashboard: 'Zu meinen Geschenken',
    orderRef: 'Bestellnummer',
    privateLinkLabel: 'Privater Geschenklink',
    shareVia: 'Teilen über',
    moreShare: 'Mehr',
    genericError: 'Die Zahlung konnte gerade nicht abgeschlossen werden. Bitte versuche es gleich erneut.',
    stripeTestBannerTitle: 'Sichere Zahlung über Stripe',
    stripeTestBannerBody: 'Dein privater Geschenklink wird automatisch aktiviert, sobald Stripe die Zahlung bestätigt.',
    payStripeTestButton: 'Mit Stripe bezahlen',
    discountLabel: 'Rabattcode',
    discountPlaceholder: 'z. B. ETERNA10',
    discountApply: 'Anwenden',
    discountApplied: 'Rabatt angewendet',
    discountInvalid: 'Dieser Code ist ungültig oder abgelaufen.',
    subtotalLabel: 'Zwischensumme',
    stepReview: 'Prüfen',
    stepPay: 'Bezahlen',
    stepReceipt: 'Beleg & Link',
    payNowButton: 'Bezahlen',
  },
  recipient: {
    loading: 'Dein Geschenk wird vorbereitet...',
    notFoundTitle: 'Geschenk nicht gefunden',
    notFoundBody: 'Dieser private Link existiert nicht oder wurde gelöscht.',
    revokedTitle: 'Geschenk deaktiviert',
    revokedBody: 'Der Absender hat diesen Link vorübergehend deaktiviert.',
    expiredTitle: 'Geschenk abgelaufen',
    expiredBody: 'Der Zeitraum zum Öffnen dieses Geschenks ist beendet.',
    scheduledTitle: 'Ein Geschenk wartet',
    scheduledBody: 'Dieser Strauß öffnet sich automatisch zum geplanten Zeitpunkt.',
    unlocksOn: 'Öffnet am',
    forLabel: 'Für',
    fromLabel: 'Von Herzen von',
    tapToOpen: 'Geschenk öffnen',
    audioHint: 'Ton startet erst nach deiner Interaktion.',
    playMusic: 'Musik abspielen',
    pauseMusic: 'Musik pausieren',
    readLetter: 'Brief lesen',
    closeLetter: 'Brief schließen',
    breakSeal: 'Wachssiegel brechen',
    sealCaption: 'Ein privater Brief für',
    continueJourney: 'Weiter',
    previousStep: 'Zurück',
    nextStep: 'Nächstes Kapitel',
    stepWelcome: 'Willkommen',
    stepBouquet: 'Strauß',
    stepMessage: 'Widmung',
    stepLetter: 'Brief',
    stepMemories: 'Erinnerungen',
    stepAudio: 'Musik',
    stepClosing: 'Abschied',
    closingHeading: 'Bis wir uns wiedersehen',
    memoriesHeading: 'Momente für die Ewigkeit',
    audioHeading: 'Soundtrack & Stimme',
    viewer3dLabel: 'Interaktives 3D',
    viewerPhotoLabel: 'Studiofoto',
    viewerHint: 'Ziehen zum Drehen · Zoomen per Geste oder Mausrad',
    replay: 'Eröffnung wiederholen',
    createOwn: 'Eigenes ETERNA-Geschenk erstellen',
    mediaPendingNote: 'Deine Widmung, dein Brief und dein gewähltes Lied sind in diesem privaten Geschenk gespeichert.',
    backHome: 'Zurück zu ETERNA',
    skipAnimation: 'Animation überspringen',
  },
  auth: {
    title: 'Dein privates Konto',
    subtitle: 'Verwalte deine Geschenke, Links und Bestellungen privat. Ohne öffentliche Profile.',
    googleButton: 'Mit Google fortfahren',
    orDivider: 'oder mit E-Mail',
    tabSignIn: 'Anmelden',
    tabRegister: 'Registrieren',
    emailLabel: 'E-Mail-Adresse',
    passwordLabel: 'Passwort',
    nameLabel: 'Dein Name',
    submitSignIn: 'Anmelden',
    submitRegister: 'Konto erstellen',
    privacyPromise: 'Dein Konto und alle Links bleiben strikt privat.',
    emailDisabledNotice:
      'Die E-Mail-Anmeldung ist derzeit nicht verfügbar. Bitte nutze vorübergehend Google.',
    verifyEmailNotice: 'Bitte bestätige deine E-Mail-Adresse, bevor du Geschenke speicherst.',
    resendVerification: 'Bestätigungs-E-Mail senden',
    verificationSent: 'Bestätigungs-E-Mail wurde gesendet. Prüfe dein Postfach.',
    forgotPassword: 'Passwort vergessen?',
    resetTitle: 'Passwort zurücksetzen',
    resetBody: 'Gib deine E-Mail-Adresse ein. Wir senden dir einen Link für ein neues Passwort.',
    resetSubmit: 'Link senden',
    resetSent: 'Falls ein Konto existiert, ist ein Link zum Zurücksetzen unterwegs.',
    backToSignIn: 'Zurück zur Anmeldung',
    errors: {
      invalidCredentials: 'E-Mail oder Passwort stimmen nicht überein.',
      invalidEmail: 'Bitte gib eine gültige E-Mail-Adresse ein.',
      emailInUse: 'Diese E-Mail-Adresse ist bereits registriert. Melde dich bitte an.',
      weakPassword: 'Bitte wähle ein Passwort mit mindestens 6 Zeichen.',
      tooManyRequests: 'Zu viele Versuche. Bitte warte kurz und versuche es erneut.',
      popupClosed: 'Die Anmeldung wurde abgebrochen.',
      network: 'Bitte prüfe deine Internetverbindung und versuche es erneut.',
      generic: 'Dieser Schritt konnte gerade nicht abgeschlossen werden.',
    },
  },
  dashboard: {
    title: 'Privates Dashboard',
    subtitle: 'Deine erstellten Geschenke und Bestellungen — nur für dich sichtbar.',
    createNew: 'Neues Geschenk',
    giftsTab: 'Geschenke',
    ordersTab: 'Bestellungen',
    emptyGiftsTitle: 'Noch keine Geschenke',
    emptyGiftsBody: 'Wähle einen Strauß und erstelle dein erstes digitales Geschenk.',
    emptyOrdersTitle: 'Noch keine Bestellungen',
    emptyOrdersBody: 'Abgeschlossene Bestellungen erscheinen hier mit Belegen und Links.',
    statusActive: 'Aktiv',
    statusRevoked: 'Deaktiviert',
    statusExpired: 'Abgelaufen',
    statusScheduled: 'Geplant',
    copyLink: 'Link kopieren',
    copied: 'Kopiert',
    openGift: 'Öffnen',
    share: 'Teilen',
    deactivate: 'Deaktivieren',
    reactivate: 'Reaktivieren',
    deleteGift: 'Löschen',
    designBouquet: 'Strauß gestalten',
    editGift: 'Bearbeiten',
    saveChanges: 'Speichern',
    cancel: 'Abbrechen',
    confirmDeleteTitle: 'Geschenk dauerhaft löschen?',
    confirmDeleteBody: 'Der private Link wird sofort und unwiderruflich entfernt.',
    confirmDeleteAction: 'Endgültig löschen',
    demoPaymentLabel: 'STRIPE',
    signInPrompt: 'Bitte melde dich an, um deine Geschenke zu verwalten.',
    loading: 'Wird geladen...',
    errorLoad: 'Daten konnten nicht geladen werden. Bitte prüfe deine Verbindung.',
    retry: 'Erneut versuchen',
    unlockNow: 'Jetzt freischalten',
    statusPendingPayment: 'Zahlung ausstehend',
    thankYouReplies: 'Dankesnachrichten',
    thankYouEmpty: 'Noch keine Dankesnachrichten.',
    ordersReceiptBtn: 'Beleg / PDF',
    closeReceipt: 'Beleg schließen',
  },
  legal: {
    draftNotice: 'Vorläufiger Entwurf — vor dem kommerziellen Start rechtlich prüfen lassen und Anbieterdaten ergänzen.',
    privacyTitle: 'Datenschutz',
    privacyUpdated: 'Entwurf Stand Dezember 2026',
    termsTitle: 'AGB',
    termsUpdated: 'Entwurf Stand Dezember 2026',
    legalNoticeTitle: 'Impressum',
    legalNoticeUpdated: 'Entwurf Stand Dezember 2026',
    refundsTitle: 'Rückerstattungen & Widerruf',
    refundsUpdated: 'Entwurf Stand Dezember 2026',
  },
  footer: {
    rights: '© 2026 ETERNA. Alle Rechte vorbehalten.',
    privacy: 'Datenschutz',
    terms: 'AGB',
    legalNotice: 'Impressum',
    help: 'Hilfe & Kontakt',
    digitalOnly: 'Nur digitale Geschenke — kein physischer Versand.',
    refunds: 'Rückerstattungen',
    language: 'Sprache',
  },
  help: {
    button: 'Hilfe & Kontakt',
    title: 'Hilfe & Kontakt',
    subtitle: 'Fragen zu einem Geschenk, einem privaten Link oder der Eröffnung.',
    emailLabel: 'Support-E-Mail',
    emailAddress: 'hola@eterna.gift',
    responseNote: 'Platzhalteradresse — vor dem Start durch deine offizielle E-Mail ersetzen.',
    quickLinksTitle: 'Hilfreiche Links',
    linkFaq: 'Häufige Fragen',
    close: 'Schließen',
  },
  viewer: {
    photo: 'Studiofoto',
    interactive3d: 'Interaktive Ansicht',
    spin: 'Drehen',
    still: 'Ruhe',
    toggleRotation: 'Drehung umschalten',
    resetView: 'Ansicht zurücksetzen',
    front: 'Vorne',
    side: 'Seite',
    top: 'Oben',
    detail: 'Detail',
    studio: 'Studio',
    warm: 'Warm',
    daylight: 'Sanft',
    bloom: 'Blühen',
    mode3d: '3D',
    modePhoto: 'Foto',
  },
  studio: {
    title: 'Strauß-Studio',
    subtitle: 'Gestalte deinen einzigartigen digitalen Strauß von Grund auf',
    backToDashboard: 'Zurück zu meinen Geschenken',
    paidBannerTitle: 'Zahlung bestätigt — gestalte deinen Strauß',
    paidBannerBody: 'Dein privater Geschenk-Link ist bereits aktiv. Erstelle deinen persönlichen Lichtstrauß von Grund auf und speichere ihn sofort.',
    signInRequired: 'Bitte melde dich an, um den individuellen Strauß dieses Geschenks zu gestalten.',
    notFoundTitle: 'Geschenk nicht gefunden',
    notFoundBody: 'Wir konnten das Strauß-Studio nicht öffnen. Stelle sicher, dass du mit dem Konto angemeldet bist, das bestellt hat.',
    errorLoad: 'Dieses Geschenk konnte nicht geladen werden.',
    errorSave: 'Dein Strauß konnte nicht gespeichert werden.',
    saveButton: 'Meinen Strauß speichern',
    saving: 'Wird gespeichert…',
    saved: 'Gespeichert',
    savedToGift: 'Im Geschenk-Link gespeichert',
    unsavedChanges: 'Ungespeicherte Änderungen',
    liveHint: 'Ziehen zum Drehen · Zoomen mit Geste oder Rad',
    previewGift: 'Geschenk ansehen',
    canvasLabel: 'Live-Strauß',
    emptyCanvasTitle: 'Starte unter leerem Himmel',
    emptyCanvasHint: 'Füge oben deine erste Lilie, Rose oder Orchidee hinzu.',
    flowersTab: 'Blumen',
    atmosphereTab: 'Blätter & Himmel',
    addFlowerLabel: 'Blume hinzufügen',
    startBlank: 'Von Grund auf starten',
    restoreBase: 'Basis-Strauß laden',
    yourFlowersLabel: 'Deine Blumen',
    kindLily: 'Lilie',
    kindRose: 'Rose',
    kindOrchid: 'Orchidee',
    flowerShapeLabel: 'Blumenform',
    colorPaletteLabel: 'Farbpalette',
    duplicateFlower: 'Duplizieren',
    removeFlower: 'Entfernen',
    hueLabel: 'Farbton',
    saturationLabel: 'Sättigung',
    brightnessLabel: 'Leuchtkraft',
    sizeLabel: 'Größe',
    petalsLabel: 'Blütenblätter',
    tiltLabel: 'Neigung',
    turnLabel: 'Drehung',
    posXLabel: 'Links / Rechts',
    posYLabel: 'Höhe',
    posZLabel: 'Tiefe',
    foliageHeading: 'Stiele & Blätter',
    leafCountLabel: 'Blätteranzahl',
    stemHueLabel: 'Stielton',
    leafHueLabel: 'Blattton',
    skyHeading: 'Nachthimmel',
    moonToggle: 'Mond',
    starsToggle: 'Sterne',
    petalsToggle: 'Blütenblätter',
    glowColorLabel: 'Schimmer & fallende Blätter',
  },
  bouquets: {
    'pink-love': {
      name: 'Pink Love',
      shortNote: 'Rosé-Rosen & Pfingstrosen',
      description: 'Zarte Gartenrosen, üppige Pfingstrosen und Eukalyptus in mattem Elfenbein- und Anthrazitpapier.',
      flowers: 'Gartenrosen · Pfingstrosen · Eukalyptus',
    },
    'forever-red': {
      name: 'Forever Red',
      shortNote: 'Tiefrote Samtrosen',
      description: 'Ausdrucksstarke rote und burgunderfarbene Rosen in schwarzem Leinenpapier mit champagnerfarbenem Band.',
      flowers: 'Ecuadoreanische Rosen · Burgunder · Dunkles Blattwerk',
    },
    'pure-elegance': {
      name: 'Pure Elegance',
      shortNote: 'Elfenbein-Orchideen & Calla',
      description: 'Minimalistische Eleganz aus weißen Orchideen, Ranunkeln und skulpturalen Calla-Lilien.',
      flowers: 'Weiße Orchideen · Ranunkeln · Calla',
    },
    'sweet-dreams': {
      name: 'Sweet Dreams',
      shortNote: 'Pastellrosen & Hortensien',
      description: 'Sanfte Abenddämmerung aus pudrigen Rosen, elfenbeinfarbenen Hortensien und Duftwicken.',
      flowers: 'Pastellrosen · Hortensie · Duftwicken',
    },
    'golden-heart': {
      name: 'Golden Heart',
      shortNote: 'Champagner- & Amberrosen',
      description: 'Warme Raffinesse mit honiggoldenen Rosen, hellem Lisianthus und goldenem Eukalyptus.',
      flowers: 'Amberrosen · Lisianthus · Goldener Eukalyptus',
    },
    'eternal-bloom': {
      name: 'Eternal Bloom',
      shortNote: 'Burgunder-Dahlien & Signatur-Mix',
      description: 'Unser Signatur-Strauß aus tiefen Burgunder-Dahlien, rosa Pfingstrosen und champagnerfarbenen Rosen.',
      flowers: 'Dahlien · Pfingstrosen · Elfenbeinrosen · Ranunkeln',
    },
  },
  tiers: {
    essential: {
      name: 'Essential',
      summary: 'Ein stilvoller digitaler Strauß mit Widmung und privatem Link.',
      features: [
        'Farb-, Papier- & Schleifenanpassung',
        'Kurze persönliche Widmung',
        'Privater Link (90 Tage gültig)',
        'Cinematische Eröffnung',
      ],
    },
    premium: {
      name: 'Premium',
      summary: 'Mit Brief, Musik, Sprachnotiz und geplanter Zustellung.',
      features: [
        'Alles aus Essential',
        'Persönlicher Brief & alle 4 Eröffnungen',
        'Musik & Sprachnachricht',
        'Bis zu 4 Fotos & Terminzustellung',
      ],
    },
    ultimate: {
      name: 'Ultimate',
      summary: 'Unser zeitloses Andenken mit Video und dauerhaftem Link.',
      features: [
        'Alles aus Premium',
        'Video-Botschaft & bis zu 10 Fotos',
        'Ohne Ablaufdatum',
        'Exklusive Atmosphären-Effekte',
      ],
    },
  },
  openings: {
    cinematic: {
      name: 'Cinematisch',
      description: 'Sanftes Licht, schwebende Blütenblätter und eine ruhige Enthüllung.',
    },
    'love-letter': {
      name: 'Liebesbrief',
      description: 'Ein versiegelter Briefumschlag öffnet sich zu deiner Botschaft und dem Strauß.',
    },
    'magical-garden': {
      name: 'Zaubergarten',
      description: 'Goldener Nebel lichtet sich und enthüllt die volle Blütenpracht.',
    },
    'personal-surprise': {
      name: 'Überraschung',
      description: 'Schleier, sanfter Schimmer und eine persönliche Begrüßung.',
    },
  },
  colors: {
    signature: 'Studio-Signatur',
    'velvet-crimson': 'Samt-Karmin',
    'blush-rose': 'Zartrosa',
    'warm-ivory': 'Warmes Elfenbein',
    'champagne-gold': 'Champagnergold',
  },
  wrappings: {
    'obsidian-linen': 'Obsidian-Leinen',
    'warm-ivory-silk': 'Elfenbeinseide',
    'blush-couture': 'Rosé-Couture',
    'espresso-velvet': 'Espresso-Samt',
  },
  ribbons: {
    'champagne-satin': 'Champagner-Satin',
    'soft-rose-silk': 'Rosé-Seide',
    'deep-burgundy': 'Tiefes Burgunder',
    'ivory-organza': 'Elfenbein-Organza',
  },
  backgrounds: {
    'obsidian-velvet': 'Obsidian-Samt',
    'burgundy-noir': 'Burgunder Noir',
    'champagne-dusk': 'Champagner-Abend',
    'rose-shadow': 'Rosé-Schatten',
  },
  effects: {
    'falling-petals': 'Fallende Blätter',
    'golden-shimmer': 'Goldener Schimmer',
    'candle-glow': 'Kerzenschein',
    minimal: 'Ruhig & Minimal',
  },
  music: {
    none: 'Stille',
    'nocturne-piano': 'Nocturne-Klavier',
    'rose-harp': 'Rosen-Harfe',
    'velvet-strings': 'Samt-Streicher',
    'moonlight-waltz': 'Mondschein-Walzer',
    'amber-cello': 'Amber-Cello',
  },
  letterFonts: {
    'editorial-serif': 'Editorial Serif',
    'classic-literary': 'Klassisch Literarisch',
    'minimal-sans': 'Minimal Sans',
    'handwritten-script': 'Handschrift',
  },
  letterPapers: {
    'warm-ivory': 'Warmes Elfenbein',
    'blush-parchment': 'Rosé-Pergament',
    'midnight-burgundy': 'Mitternachts-Burgunder',
    'champagne-linen': 'Champagner-Leinen',
  },
  youtube: {
    sectionTitle: 'Dein YouTube-Lied',
    placeholder: 'https://youtu.be/... oder https://music.youtube.com/watch?v=...',
    search: 'Link prüfen',
    select: 'Lied speichern',
    selected: 'Ausgewähltes Lied',
    preview: 'Vorschau',
    closePreview: 'Schließen',
    replace: 'Link ändern',
    remove: 'Entfernen',
    noResults: 'Für diesen Link wurde kein gültiges YouTube-Video gefunden.',
    setupTitle: 'YouTube-Prüfung derzeit nicht verfügbar',
    setupBody:
      'Du kannst stattdessen eine unserer ruhigen Melodien wählen oder eigenes Audio hinzufügen.',
    attribution: 'Wiedergabe über den offiziellen YouTube-Player',
    watchOnYouTube: 'Auf YouTube öffnen',
    fallbackAudioTitle: 'Oder eigene autorisierte Audiodatei hochladen',
    fallbackAudioNote: 'Optionale Alternative für eigene Aufnahmen oder lizenzierte Titel (MP3, M4A, WAV, WEBM, OGG · max. 10 MB).',
    ambientAlternativeTitle: 'Optionale ETERNA-Ambient-Klänge',
    openSongLabel: 'Zur Musik',
    musicSummaryLabel: 'Soundtrack',
    playbackNote: 'Empfänger starten die Wiedergabe selbst im sichtbaren offiziellen YouTube-Player — niemals versteckt oder automatisch.',
    errorTooShort: 'Bitte füge einen gültigen YouTube-Link ein.',
    errorQuota: 'Prüflimit kurzzeitig erreicht. Bitte versuche es gleich erneut oder wähle eine Melodie.',
    errorRateLimit: 'Bitte warte einen Moment vor der nächsten Prüfung.',
    errorUnavailable: 'Dieser YouTube-Link konnte gerade nicht geprüft werden. Bitte versuche es erneut.',
    linkLabel: 'Füge hier den Link zu deinem YouTube-Lied ein',
    linkHint: 'Akzeptiert youtube.com, youtu.be, Shorts und music.youtube.com Links.',
    errorInvalidUrl: 'Bitte füge einen gültigen YouTube-Link ein (youtube.com, youtu.be, Shorts oder music.youtube.com).',
    errorNotEmbeddable: 'Dieses Video darf nicht außerhalb von YouTube abgespielt werden. Bitte wähle einen anderen Link.',
    errorNotFound: 'Dieses Video wurde nicht gefunden oder ist privat. Bitte prüfe den Link.',
    playbackBlockedHint: 'Falls der Player eine Einschränkung meldet, lässt dieses Video keine externe Wiedergabe zu. Bitte wähle einen anderen Link.',
  },
  wizard: {
    stepBouquet: 'Strauß',
    stepAppearance: 'Optik',
    stepMemories: 'Erinnerungen',
    stepSurprise: 'Überraschung',
    stepPreview: 'Vorschau',
    back: 'Zurück',
    next: 'Weiter',
    launchPreview: '"MEINE ÜBERRASCHUNG FÜR DICH" öffnen',
    summaryTitle: 'Geschenk vor dem Kauf prüfen',
    memoryPromptsLabel: 'Inspirationen',
    memoryPrompts: [
      'Unser erster Tag',
      'Meine Lieblingserinnerung',
      'Was ich an dir liebe',
      'Ein unvergesslicher Moment',
    ],
  },
  checkoutResult: {
    verifyingTitle: 'Zahlung wird bestätigt...',
    verifyingBody: 'Wir prüfen deine Zahlung sicher, bevor dein Geschenk aktiviert wird.',
    pendingTitle: 'Bestätigung ausstehend',
    pendingVerification: 'Deine Zahlung wird noch verarbeitet. Prüfe gleich Meine Geschenke.',
    signInToVerify: 'Bitte melde dich an, um diese Zahlung zu bestätigen.',
    verifyError: 'Die Zahlung konnte gerade nicht bestätigt werden. Prüfe Meine Geschenke.',
    cancelledTitle: 'Zahlung abgebrochen',
    cancelledBody: 'Es erfolgte keine Abbuchung. Dein Entwurf bleibt gespeichert.',
    failedTitle: 'Zahlung fehlgeschlagen',
    failedBody: 'Die Zahlung konnte nicht abgeschlossen werden. Es wurde nichts belastet.',
    returnToCheckout: 'Zurück zur Kasse',
    retryCheckout: 'Erneut versuchen',
    backToAtelier: 'Zurück zum Atelier',
    sendEmailLabel: 'Privaten Link per E-Mail senden',
    sendEmailButton: 'E-Mail senden',
    emailSent: 'E-Mail erfolgreich gesendet.',
    emailFallbackNote: 'Der automatische E-Mail-Versand ist noch nicht eingerichtet.',
    openMailApp: 'E-Mail-App öffnen',
    emailError: 'E-Mail konnte gerade nicht gesendet werden. Bitte Link kopieren.',
    emailSubject: 'Du hast ein privates Blumengeschenk auf ETERNA erhalten',
    emailBodyText: 'Ich habe ein privates digitales Blumengeschenk auf ETERNA für dich erstellt:',
    waitingWebhookTitle: 'Warten auf Zahlungs-Webhook-Bestätigung',
    waitingWebhookBody: 'Stripe hat die Zahlung erhalten. Dein Link wird erst aktiviert, sobald der geprüfte Webhook sie bestätigt. Klicke unten, um erneut zu prüfen.',
    checkStatusButton: 'Bestätigung prüfen',
  },
  thankYou: {
    heading: 'Dankesnachricht senden',
    subtitle: 'Deine Antwort ist nur für die Person sichtbar, die dieses Geschenk gesendet hat.',
    namePlaceholder: 'Dein Name',
    messagePlaceholder: 'Schreibe eine kurze Dankesnachricht...',
    submit: 'Danke senden',
    sentTitle: 'Antwort gesendet',
    sentBody: 'Deine Nachricht wurde privat zugestellt.',
    error: 'Die Nachricht konnte gerade nicht gesendet werden.',
  },
  occasions: {
    sectionTitle: 'Vorlagen nach Anlass',
    sectionSubtitle: 'Kuratierte Sets mit passendem Strauß, Öffnung und Widmung.',
  },
  consent: {
    ariaLabel: 'Datenschutz- und Statistik-Einstellungen',
    body: 'Anonyme Nutzungsstatistiken erfassen wir nur mit deiner ausdrücklichen Zustimmung. Essenzieller Speicher hält Sitzung und Entwurf bereit.',
    accept: 'Statistik erlauben',
    decline: 'Nur essenzielle',
  },
  receipt: {
    title: 'Kaufbeleg',
    downloadPdf: 'PDF herunterladen',
    testNotice: '',
    orderRef: 'Bestellnummer',
    date: 'Datum',
    plan: 'Plan',
    bouquet: 'Strauß',
    recipient: 'Empfänger',
    status: 'Status',
    statusPaidTest: 'Bezahlt',
    statusDemoCompleted: 'Bezahlt',
    statusPending: 'Bestätigung ausstehend',
    statusFailed: 'Fehlgeschlagen / Abgebrochen',
    total: 'Gesamt',
    sendByEmail: 'Beleg per E-Mail erhalten',
    sendButton: 'Beleg senden',
    emailSent: 'Beleg wurde per E-Mail gesendet.',
    emailFallbackNote: 'Der automatische E-Mail-Versand ist noch nicht eingerichtet.',
    emailError: 'Beleg konnte gerade nicht gesendet werden. Du kannst das PDF herunterladen.',
  },
};

export const TRANSLATIONS: Record<Locale, TranslationShape> = { en, es, de };
