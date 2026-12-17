"use client";

import { useSyncExternalStore } from "react";
import type { PhaseT } from "@/lib/types";

export type Lang = "en" | "id";

export type DictKey = keyof Dict;

/** Translator signature shared by screens (from `useLang().t`). */
export type Translate = (key: DictKey, vars?: Record<string, string>) => string;

type Dict = {
  title: string;
  subtitle: string;
  badge: string;
  ctaDemo: string;
  ctaStart: string;
  ctaJoin: string;
  loading: string;
  error: string;
  retry: string;
  staleError: string;
  staleLink: string;
  overlayTitle: string;
  overlayBody: string;
  overlayBodyNoDestination: string;
  overlayContinue: string;
  overlayLater: string;
  offline: string;
  footnote: string;
  busyDemo: string;
  actionError: string;
  language: string;
  brand: string;
  installed: string;
  installTitle: string;
  installBody: string;
  installCta: string;
  dismiss: string;
  prev: string;
  next: string;
  stepperLabel: string;
  step4Title: string;
  flashbackBadge: string;
  pastTripsTitle: string;
  pastTripLoadMore: string;
  flashbackListen: string;
  coldStartBadge: string;
  coldStartBody: string;
  snackTitle: string;
  snackSusu: string;
  snackBuah: string;
  snackGurih: string;
  telegramTitle: string;
  skipForNow: string;
  weatherUnavailable: string;
  noHistory: string;
  draftIncomplete: string;
  goStep1: string;
  offlineNote: string;
  createTripCta: string;
  creatingTrip: string;
  summaryTitle: string;
  step1Title: string;
  familyNameLabel: string;
  familyNamePlaceholder: string;
  yourNameLabel: string;
  yourNamePlaceholder: string;
  roleLabel: string;
  roleDad: string;
  roleMom: string;
  roleOther: string;
  voiceIdle: string;
  voiceRecording: string;
  voiceFilling: string;
  voiceSuccess: string;
  voiceDenied: string;
  voiceFailed: string;
  voiceOffline: string;
  errorRequired: string;
  errorMin: string;
  errorMax: string;
  step2Title: string;
  step2Subtitle: string;
  hostBadge: string;
  addMember: string;
  nameLabel: string;
  memberRoleLabel: string;
  memberRoleMom: string;
  memberRoleChild: string;
  memberRoleOther: string;
  ageGroupLabel: string;
  ageAdult: string;
  ageKid: string;
  ageToddler: string;
  ageSenior: string;
  specialNeedsLabel: string;
  needMotionSickness: string;
  needAllergy: string;
  needSchedule: string;
  needStroller: string;
  maxMembersError: string;
  removeMember: string;
  addSubmit: string;
  cancel: string;
  step3Title: string;
  debriefPrefill: string;
  debriefMemberCount: string;
  originLabel: string;
  originPlaceholder: string;
  destinationLabel: string;
  destinationPlaceholder: string;
  pickOnMap: string;
  departureLabel: string;
  checkoutLabel: string;
  vehicleLabel: string;
  routeError: string;
  scheduleError: string;
  durationDay: string;
  durationDays: string;
  durationNight: string;
  durationNights: string;
  clear: string;
  mapTitle: string;
  mapSearchPlaceholder: string;
  mapUseLocation: string;
  mapStart: string;
  mapStop: string;
  mapDestination: string;
  mapAddStop: string;
  mapConfirmRoute: string;
  mapConfirming: string;
  mapOfflineBanner: string;
  mapGpsDenied: string;
  mapGpsUnsupported: string;
  mapSearchNoMatch: string;
  mapMinutes: string;
  mapRemoveStop: string;
  mapWeatherLoading: string;
  mapWeatherFailed: string;
  mapDistance: string;
  mapDuration: string;
  mapStatusOnline: string;
  mapStatusOffline: string;
  mapRouteConfirmed: string;
  mapSavedOffline: string;
  mapBack: string;
  mapStopsTitle: string;
  mapLat: string;
  mapLng: string;
  mapStopNameError: string;
  connectTitle: string;
  connectSubtitle: string;
  familyCodeLabel: string;
  familyCodeHint: string;
  copyCode: string;
  shareLink: string;
  codeCopied: string;
  linkCopied: string;
  copyFailed: string;
  membersTitle: string;
  membersJoinedCount: string;
  membersEmpty: string;
  joined: string;
  waiting: string;
  hardwareTitle: string;
  hardwareSubtitle: string;
  telegramToggle: string;
  telegramHint: string;
  mibandToggle: string;
  mibandHint: string;
  enablePush: string;
  pushEnabledText: string;
  pushUnsupported: string;
  pushInsecure: string;
  pushDenied: string;
  pushError: string;
  pairBluetooth: string;
  bluetoothUnsupported: string;
  bluetoothPairing: string;
  bluetoothConnected: string;
  bluetoothUnknownDevice: string;
  bluetoothError: string;
  openPlanner: string;
  connectNoSession: string;
  connectErrorTitle: string;
  connectErrorBody: string;
  connectSaveFailed: string;
  connectNeedsInternet: string;
  offlineToggleNote: string;
  joinTitle: string;
  joinSubtitle: string;
  joinIdentityTitle: string;
  joinNewTitle: string;
  joinNewNameLabel: string;
  joinNewRoleLabel: string;
  joinNewAgeLabel: string;
  joinNameRequired: string;
  joinCodeLabel: string;
  joinCta: string;
  joinBusy: string;
  joinCodeNotFound: string;
  joinMemberNotFound: string;
  joinNetworkError: string;
  joinStep: string;
  joinOffline: string;
  joinBack: string;
  planTitle: string;
  planMap: string;
  planConnect: string;
  planBack: string;
  planEmptyTitle: string;
  planEmptyBody: string;
  planGenerate: string;
  planGenerating: string;
  planCoreTitle: string;
  planCoreSafe: string;
  planCoreProgress: string;
  planCoreMissing: string;
  planFooter: string;
  planDeleteQuestion: string;
  planDelete: string;
  planTabEmpty: string;
  planSpecialPolicy: string;
  planHoldVoice: string;
  planRecording: string;
  planTranscribing: string;
  planVoiceFallback: string;
  planStartRecord: string;
  planStopRecord: string;
  planTranscriptTitle: string;
  planTranscriptConfirm: string;
  planTranscriptCancel: string;
  planVoiceEmpty: string;
  planDumpPlaceholder: string;
  planSend: string;
  planAddPlaceholder: string;
  planAdd: string;
  planTabCore: string;
  planTabCabin: string;
  planTabTrunk: string;
  planTabVehicle: string;
  planTabPast: string;
  planFromPastTrip: string;
  planHandoff: string;
  planStartPacking: string;
  planStartAnyway: string;
  planBelowCore: string;
  planOwner: string;
  planZone: string;
  planPolicy: string;
  planZoneCabin: string;
  planZoneTrunk: string;
  planZonePersonalBag: string;
  planZoneRoom: string;
  planPolicyMustOffload: string;
  planPolicyStay: string;
  planPolicyCheckout: string;
  planUpdateFailed: string;
  planLoadError: string;
  planBrainDumpFailed: string;
  planPendingSync: string;
  planQuantity: string;
  planDeleteItem: string;
  phaseDraft: string;
  phasePreDeparture: string;
  phaseTransit: string;
  phaseArrivalOffloading: string;
  phaseStay: string;
  phasePreCheckout: string;
  phaseFinalSweep: string;
  phaseCompleted: string;
  tripLater: string;
  tripDone: string;
  tripHoldToTalk: string;
  tripOpenVision: string;
  tripTransitionTitle: string;
  tripTransitionBody: string;
  tripTransitionCta: string;
  tripTransitionVision: string;
  tripMoving: string;
  tripPerishable: string;
  tripPerishableShort: string;
  tripQueued: string;
  tripCountdown: string;
  tripCritical: string;
  tripAtLocation: string;
  tripQuantity: string;
  tripLiveLost: string;
  tripItemGone: string;
  tripPhaseFailed: string;
  tripRoleFilterTitle: string;
  tripAllMembers: string;
  tripOpenFamily: string;
  tripNoActiveStop: string;
  tripAddStop: string;
  tripResumeTrip: string;
  tripQuickStop: string;
  tripEmptyFilter: string;
  tripShowAll: string;
  tripLoading: string;
  tripErrorTitle: string;
  tripErrorBody: string;
  tripDemo: string;
  tripSettings: string;
  tripTalkSoon: string;
  tripDemoSoon: string;
  tripCabinCheck: string;
  tripCabinNote: string;
  tripOwner: string;
  tripZone: string;
  tripOwnerLabel: string;
  tripZoneLabel: string;
  tripFlip: string;
  tripFlipBack: string;
  tripHudUnloading: string;
  tripHudDeparture: string;
  tripHudOnRoad: string;
  tripHudStay: string;
  tripHudCheckout: string;
  tripHudFinalSweep: string;
  pttTitle: string;
  pttReady: string;
  pttHoldLonger: string;
  pttMemorySaved: string;
  pttFallbackHint: string;
  pttSend: string;
  pttListening: string;
  pttProcessing: string;
  pttExamples: string;
  pttMicDenied: string;
  pttMicUnavailable: string;
  pttWhisperActive: string;
  pttWhisperLoading: string;
  pttOfflineQueued: string;
  pttOfflineNeedNet: string;
  pttUseThumbDeck: string;
  pttClose: string;
  pttErrorToast: string;
  pttReplay: string;
  pttStopAudio: string;
  pttMicIdle: string;
  pttMicAcquiring: string;
  pttMicActive: string;
  pttMicDeniedShort: string;
  pttMicUnavailableShort: string;
  pttMicErrorShort: string;
  pttChipMemory: string;
  pttChipAddItem: string;
  pttChipStop: string;
  pttActionUpdated: string;
  pttActionCreated: string;
  pttActionMemory: string;
  pttActionStop: string;
  pttActionPhase: string;
  pttHeardLabel: string;
  pttMeterLabel: string;
  visionTitleVehicle: string;
  visionTitleRoom: string;
  visionBack: string;
  visionYoloLabel: string;
  visionYoloOn: string;
  visionYoloOff: string;
  visionWebarLabel: string;
  visionWebarOn: string;
  visionWebarOff: string;
  visionSettingsLink: string;
  visionModeCanvas: string;
  visionModeWebar: string;
  visionModeYolo: string;
  visionCapture: string;
  visionUpload: string;
  visionSample: string;
  visionScanning: string;
  visionHitlTitle: string;
  visionHitlBody: string;
  visionAddToList: string;
  visionAllClear: string;
  visionChecked: string;
  visionRetake: string;
  visionFinish: string;
  visionTooLarge: string;
  visionAreaClear: string;
  visionCameraDenied: string;
  visionCameraDeniedHint: string;
  visionOfflineScan: string;
  visionCloudNeedsInternet: string;
  visionScanFailed: string;
  visionAddedToast: string;
  visionYoloLiveHint: string;
  visionWebarUnsupported: string;
  visionMemoryPins: string;
  visionEnterAr: string;
  visionExitAr: string;
  visionSceneHint: string;
  debriefTitle: string;
  debriefSummaryTab: string;
  debriefAnalyticsTab: string;
  debriefBack: string;
  debriefLoading: string;
  debriefError: string;
  debriefRetry: string;
  debriefDistance: string;
  debriefDuration: string;
  debriefStops: string;
  debriefReadiness: string;
  debriefWeather: string;
  debriefSavedTitle: string;
  debriefSavedEmpty: string;
  debriefReadinessTitle: string;
  debriefTimelineTitle: string;
  debriefSubEssentials: string;
  debriefSubPerishable: string;
  debriefSubOnTime: string;
  debriefSubVision: string;
  debriefLearningsTitle: string;
  debriefLearningsEmpty: string;
  debriefAddNotePlaceholder: string;
  debriefAddNote: string;
  debriefAddNoteFailed: string;
  debriefShareTelegram: string;
  debriefCopied: string;
  debriefCopyFailed: string;
  debriefNextTrip: string;
  debriefDoneHome: string;
  debriefAnalyticsAria: string;
  debriefGanttTitle: string;
  debriefGanttAria: string;
  debriefMemberTitle: string;
  debriefMemberAria: string;
  debriefColumnMember: string;
  debriefColumnRole: string;
  debriefColumnPacked: string;
  debriefColumnReady: string;
  debriefColumnSaved: string;
  debriefHeatmapTitle: string;
  debriefHeatmapAria: string;
  debriefCalendarTitle: string;
  debriefCalendarAria: string;
  debriefCalendarLegend: string;
  settingsTitle: string;
  settingsSubtitle: string;
  settingsAlarmPanel: string;
  settingsHardwarePanel: string;
  settingsPowerPanel: string;
  settingsPlatformPanel: string;
  settingsLanguagePanel: string;
  settingsNoTrip: string;
  settingsNoTripBody: string;
  settingsTestL1: string;
  settingsTestL2: string;
  settingsTestL3: string;
  settingsAlarmEnable: string;
  settingsAlarmEnableHint: string;
  settingsMute: string;
  settingsMuteHint: string;
  settingsSchedule: string;
  settingsTts: string;
  settingsTtsHint: string;
  settingsTestVibrate: string;
  settingsVibrated: string;
  pfYolo: string;
  pfYoloHint: string;
  pfWebar: string;
  pfWebarHint: string;
  pfPush: string;
  pfPushHint: string;
  pfBle: string;
  pfBleHint: string;
  pfWhisper: string;
  pfWhisperHint: string;
  pfShader: string;
  pfShaderHint: string;
  settingsLightMode: string;
  settingsLightModeDone: string;
  settingsInstallApp: string;
  settingsInstalled: string;
  settingsIosGuide: string;
  settingsIos1: string;
  settingsIos2: string;
  settingsIos3: string;
  settingsPushPermissionDefault: string;
  settingsPushPermissionDenied: string;
  settingsPushInstallFirst: string;
  settingsBraveTitle: string;
  settingsBraveBody: string;
  settingsBadgeSet: string;
  settingsBadgeClear: string;
  settingsBadgeUnsupported: string;
  settingsWakeOn: string;
  settingsWakeOff: string;
  settingsWakeUnsupported: string;
  settingsNetLimited: string;
  settingsNetType: string;
  settingsNetDownlink: string;
  settingsNetRtt: string;
  settingsNetSaveData: string;
  settingsQueueTitle: string;
  settingsQueueEmpty: string;
  settingsQueueSync: string;
  settingsQueueSynced: string;
  settingsNewVersion: string;
  settingsRefresh: string;
  settingsLeave: string;
  settingsLeaveConfirmQ: string;
  settingsLeaveConfirmBody: string;
  settingsCancel: string;
  settingsLangEn: string;
  settingsLangId: string;
  settingsConnectSaveFailed: string;
  settingsBlePair: string;
  settingsBleBattery: string;
  settingsBleServices: string;
  settingsBleDisconnected: string;
  settingsBackHome: string;
  kidTitle: string;
  kidAskParents: string;
  kidWaitParents: string;
  kidDone: string;
  kidPraise: string;
  kidCelebration: string;
  kidStars: string;
  kidExit: string;
  kidSeeFamily: string;
  kidLoading: string;
  kidErrorTitle: string;
  kidErrorBody: string;
  kidProgressLabel: string;
  familyTitle: string;
  familyReadyPct: string;
  familyZoneCabin: string;
  familyZoneTrunk: string;
  familyZoneRoomBag: string;
  familyStopsTitle: string;
  familyEmpty: string;
  familyOpenFocus: string;
  familyMembersListLabel: string;
  familyZonesLabel: string;
  familyStopDuration: string;
  familyStartPlan: string;
  familyBack: string;
  familyStopActive: string;
  familyStopPlanned: string;
  familyRoleBadgeAyah: string;
  familyRoleBadgeIbu: string;
  familyRoleBadgeAnak: string;
  alertL3Badge: string;
  alertL3Title: string;
  alertL3Body: string;
  alertL3Item: string;
  alertL3Owner: string;
  alertL3Place: string;
  alertL3Cta: string;
  alertMute: string;
  alertMutedNote: string;
  alertSoundToggle: string;
  alertL2Title: string;
  alertL2Item: string;
  alertGotIt: string;
  alertMiBandSim: string;
  alertL1Title: string;
  demoTitle: string;
  demoClose: string;
  demoPhoenixOpen: string;
  demoPhoenixUnset: string;
  demoReset: string;
  demoResetDone: string;
};

export const DICT: Record<Lang, Dict> = {
  en: {
    title: "Your family trip, one card at a time.",
    subtitle: "Pick a way to start. No typing, no long lists.",
    badge: "Jury demo",
    ctaDemo: "Start Jury Demo Mode",
    ctaStart: "Start a new trip",
    ctaJoin: "Join with a 6-digit code",
    loading: "Checking your last trip…",
    error: "Couldn't check your last trip.",
    retry: "Try again",
    staleError: "That trip is gone.",
    staleLink: "Enter a code",
    overlayTitle: "Continue your trip?",
    overlayBody: "{destination} — {phase}. Pick up where your family stopped.",
    overlayBodyNoDestination: "{phase}. Pick up where your family stopped.",
    overlayContinue: "Continue",
    overlayLater: "Not now",
    offline: "Offline — saved on this phone",
    footnote: "After the trip starts, this screen keeps working without signal.",
    busyDemo: "Opening demo…",
    actionError: "Didn't go through. Try once more.",
    language: "Language",
    brand: "Family Travel Co-Pilot",
    installed: "App installed.",
    installTitle: "Keep this on your phone",
    installBody: "Open it like an app, even with no signal.",
    installCta: "Install",
    dismiss: "Dismiss",
    prev: "Prev",
    next: "Next",
    stepperLabel: "Step {step} of 4",
    step4Title: "Your plan is ready!",
    flashbackBadge: "Past trip flashback",
    pastTripsTitle: "Past trips ({n})",
    pastTripLoadMore: "Show more",
    flashbackListen: "Listen to flashback",
    coldStartBadge: "New destination",
    coldStartBody: "Built from live weather & your family profile. I'll learn from this trip for next time.",
    snackTitle: "Cabin snacks & drinks",
    snackSusu: "UHT Milk (perishable)",
    snackBuah: "Cut Fruit (perishable)",
    snackGurih: "Savory Snacks",
    telegramTitle: "Telegram & Mi Band alerts",
    weatherUnavailable: "Weather unavailable",
    noHistory: "No trip history available.",
    draftIncomplete: "Finish the earlier steps first",
    goStep1: "Go to step 1",
    offlineNote: "Needs a connection to create the plan.",
    createTripCta: "Create Trip Plan",
    creatingTrip: "Creating trip…",
    summaryTitle: "Trip summary",
    step1Title: "Your name and family",
    familyNameLabel: "Family name",
    familyNamePlaceholder: "Pratama family",
    yourNameLabel: "Your name",
    yourNamePlaceholder: "First name",
    roleLabel: "Your role",
    roleDad: "Dad",
    roleMom: "Mom",
    roleOther: "Other adult",
    voiceIdle: "Hold to fill by voice",
    voiceRecording: "Listening… release to fill",
    voiceFilling: "Filling…",
    voiceSuccess:
      "Voice filled your trip details. Change anything you like.",
    voiceDenied: "Microphone blocked. You can type your details below.",
    voiceFailed: "Voice fill didn't work. Type your details below.",
    voiceOffline: "No signal for voice. Type your details below.",
    errorRequired: "Enter a name.",
    errorMin: "Use at least 2 characters.",
    errorMax: "Use 40 characters or fewer.",
    step2Title: "Who's coming along?",
    step2Subtitle:
      "Add family members and special needs so cards match each person.",
    hostBadge: "Host (You)",
    addMember: "Add family member",
    nameLabel: "Name",
    memberRoleLabel: "Role",
    memberRoleMom: "Mom",
    memberRoleChild: "Child",
    memberRoleOther: "Other",
    ageGroupLabel: "Age group",
    ageAdult: "Adult",
    ageKid: "Kid",
    ageToddler: "Toddler",
    ageSenior: "Senior",
    specialNeedsLabel: "Special needs",
    needMotionSickness: "Motion sickness",
    needAllergy: "Allergy",
    needSchedule: "Milk/meds schedule",
    needStroller: "Stroller",
    maxMembersError: "Maximum 8 members per trip.",
    removeMember: "Remove {name}",
    addSubmit: "Add",
    cancel: "Cancel",
    step3Title: "Route, schedule & vehicle",
    debriefPrefill: "Family roster loaded from your last trip.",
    debriefMemberCount: "{count} members",
    originLabel: "Origin",
    originPlaceholder: "Jakarta",
    destinationLabel: "Destination",
    destinationPlaceholder: "Lembang",
    pickOnMap: "Pick route & stops on map",
    departureLabel: "Departure",
    checkoutLabel: "Check-out",
    vehicleLabel: "Vehicle",
    routeError: "Enter origin and destination.",
    scheduleError: "Check-out must be after departure.",
    durationDay: "{days} day",
    durationDays: "{days} days",
    durationNight: "{nights} night",
    durationNights: "{nights} nights",
    clear: "Clear {field}",
    mapTitle: "Pick route & stops",
    mapSearchPlaceholder: "Search city, hotel, or rest area",
    mapUseLocation: "Use my location",
    mapStart: "Start",
    mapStop: "Stop",
    mapDestination: "Destination",
    mapAddStop: "+ Add Stop",
    mapConfirmRoute: "Confirm Route",
    mapConfirming: "Saving…",
    mapOfflineBanner: "Offline map view — route saved locally",
    mapGpsDenied: "Location blocked. Drag pins or type your route.",
    mapGpsUnsupported:
      "Location isn't available on this device. Drag pins instead.",
    mapSearchNoMatch: "No matching place. Drag the pins instead.",
    mapMinutes: "{min} min",
    mapRemoveStop: "Remove {name}",
    mapWeatherLoading: "Checking route weather…",
    mapWeatherFailed: "Weather unavailable offline",
    mapDistance: "Distance",
    mapDuration: "Duration",
    mapStatusOnline: "Live map",
    mapStatusOffline: "Offline map",
    mapRouteConfirmed: "Route saved.",
    mapSavedOffline: "Route saved on this phone. It will sync later.",
    mapBack: "Back",
    mapStopsTitle: "Route & stops",
    mapLat: "Lat",
    mapLng: "Lng",
    mapStopNameError: "Name every stop or remove it.",
    connectTitle: "Connect your family",
    connectSubtitle: "Share this 6-digit code so everyone stays in sync.",
    familyCodeLabel: "Family code",
    familyCodeHint: "Everyone joins with these six digits.",
    copyCode: "Copy code",
    shareLink: "Share link",
    codeCopied: "Code copied!",
    linkCopied: "Join link copied!",
    copyFailed: "Couldn't copy. Select the code and copy it manually.",
    membersTitle: "Family members",
    membersJoinedCount: "{joined} of {total} joined",
    membersEmpty: "No members yet. Add them in setup.",
    joined: "Joined",
    waiting: "Waiting",
    hardwareTitle: "Hardware & alerts",
    hardwareSubtitle: "Optional. In-App Alert always works.",
    telegramToggle: "Telegram Family Group",
    telegramHint: "Send trip alerts to your family chat.",
    mibandToggle: "Mi Band Wrist Vibration",
    mibandHint: "Stronger wrist buzz for Level 3 alerts.",
    enablePush: "Enable Browser Push",
    pushEnabledText: "Browser push is on.",
    pushUnsupported: "Push isn't available in this browser.",
    pushInsecure: "Push needs HTTPS on this device.",
    pushDenied: "Notifications are blocked. Allow them in browser settings.",
    pushError: "Push setup failed. In-App Alert still works.",
    pairBluetooth: "Pair Bluetooth Device",
    bluetoothUnsupported: "This device doesn't support Web Bluetooth.",
    bluetoothPairing: "Pairing…",
    bluetoothConnected: "Connected: {name}",
    bluetoothUnknownDevice: "Unknown device",
    bluetoothError: "Pairing didn't finish. Try again or use Telegram.",
    openPlanner: "Open Trip Planner",
    skipForNow: "Skip for now (use In-App Alert)",
    connectNoSession: "Create or join a trip first.",
    connectErrorTitle: "Couldn't load this trip",
    connectErrorBody:
      "Check your signal and try again. You can still open the planner.",
    connectSaveFailed: "Not saved. Toggle it again.",
    connectNeedsInternet: "Needs internet. The code above still works.",
    offlineToggleNote:
      "Toggles need internet. Your cached code and In-App Alert still work.",
    joinTitle: "Join a family trip",
    joinSubtitle: "Enter the 6-digit code from the trip host.",
    joinIdentityTitle: "Who are you in this family?",
    joinNewTitle: "Or add yourself",
    joinNewNameLabel: "Your name",
    joinNewRoleLabel: "Your role",
    joinNewAgeLabel: "Age group",
    joinNameRequired: "Enter your name to continue.",
    joinCodeLabel: "6-digit trip code",
    joinCta: "Join Trip",
    joinBusy: "Joining…",
    joinCodeNotFound:
      "Code not found. Ask the host for the latest 6-digit code.",
    joinMemberNotFound: "That person left the trip. Pick another name.",
    joinNetworkError: "Couldn't reach the trip. Try again.",
    joinStep: "Step {step} of 8",
    joinOffline: "Connect to the internet to join this trip.",
    joinBack: "Back",
    planTitle: "Trip planner",
    planMap: "Route & stops",
    planConnect: "Connect family",
    planBack: "Back",
    planEmptyTitle: "Your draft is empty",
    planEmptyBody:
      "One tap fills 80% of the list. Edit later, one small tab at a time.",
    planGenerate: "Generate instant 80% draft",
    planGenerating: "Building your draft…",
    planCoreTitle: "Core 6",
    planCoreSafe:
      "Core 6 essentials covered — everything else is optional.",
    planCoreProgress: "{n} / 6 essentials ready",
    planCoreMissing: "Still needed:",
    planFooter: "{total} items · {core} essentials",
    planDeleteQuestion: "Delete this item?",
    planDelete: "Delete",
    planTabEmpty: "Nothing in this tab yet. Add one below.",
    planSpecialPolicy: "Special policy",
    planHoldVoice: "Tap the mic to talk",
    planRecording: "Listening… tap stop to add",
    planTranscribing: "Turning your voice into items…",
    planVoiceFallback: "Voice isn't available here. Type it below.",
    planStartRecord: "Start recording",
    planStopRecord: "Stop recording",
    planTranscriptTitle: "We heard this — check it",
    planTranscriptConfirm: "Add to trip",
    planTranscriptCancel: "Discard",
    planVoiceEmpty: "We couldn't hear anything. Try again closer to the mic.",
    planDumpPlaceholder: "Brain-dump: colokan dan popok bayi",
    planSend: "Send",
    planAddPlaceholder: "Add one item",
    planAdd: "Add",
    planTabCore: "Essentials",
    planTabCabin: "In the car with you",
    planTabTrunk: "Luggage",
    planTabVehicle: "Stays in car",
    planTabPast: "From past trips",
    planFromPastTrip: "From past trip",
    planHandoff: "{name} updated the plan.",
    planStartPacking: "Start Packing Now",
    planStartAnyway: "Start anyway",
    planBelowCore: "Only {n} of 6 essentials ready. You can still start.",
    planOwner: "Owner",
    planZone: "Zone",
    planPolicy: "Policy",
    planZoneCabin: "Cabin",
    planZoneTrunk: "Trunk",
    planZonePersonalBag: "Personal bag",
    planZoneRoom: "Room",
    planPolicyMustOffload: "Must offload",
    planPolicyStay: "Stays in vehicle",
    planPolicyCheckout: "Check-out only",
    planUpdateFailed: "Couldn't save that change. Put back the old value.",
    planLoadError: "Couldn't load this draft.",
    planBrainDumpFailed: "Brain-dump didn't work. Type the item below.",
    planPendingSync: "Waiting to sync",
    planQuantity: "Quantity",
    planDeleteItem: "Delete {name}",
    phaseDraft: "Draft plan",
    phasePreDeparture: "Before departure",
    phaseTransit: "On the road",
    phaseArrivalOffloading: "Unloading",
    phaseStay: "Staying",
    phasePreCheckout: "Checkout soon",
    phaseFinalSweep: "Final sweep",
    phaseCompleted: "Done",
    tripLater: "LATER",
    tripDone: "DONE",
    tripHoldToTalk: "HOLD TO TALK",
    tripOpenVision: "Open Vision Sweep",
    tripTransitionTitle: "All essentials checked!",
    tripTransitionBody: "This phase is clear. One tap moves on.",
    tripTransitionCta: "Move to {phase}",
    tripTransitionVision: "Run quick camera sweep",
    tripMoving: "Moving…",
    tripPerishable: "Perishable — take first",
    tripPerishableShort: "Perishable",
    tripQueued: "{n} actions queued — syncing when online",
    tripCountdown: "T-{h}h {m}m",
    tripCritical: "Critical",
    tripAtLocation: "At: {note}",
    tripQuantity: "×{n}",
    tripLiveLost: "Live connection lost — retrying.",
    tripItemGone: "That item is already gone.",
    tripPhaseFailed: "Couldn't move to the next phase.",
    tripRoleFilterTitle: "Filter by family member",
    tripAllMembers: "All",
    tripOpenFamily: "Open family view",
    tripNoActiveStop: "No active Stop yet.",
    tripAddStop: "+ Stop",
    tripResumeTrip: "Resume Trip",
    tripQuickStop: "Quick stop",
    tripEmptyFilter: "No cards for {name} right now.",
    tripShowAll: "Show everyone",
    tripLoading: "Loading your trip…",
    tripErrorTitle: "Couldn't load this trip.",
    tripErrorBody: "Check your signal and try once more.",
    tripDemo: "Demo",
    tripSettings: "Settings",
    tripTalkSoon: "Voice talk opens in the 10b overlay.",
    tripDemoSoon: "Demo controls open in the 10c overlay.",
    tripCabinCheck: "Cabin clean check",
    tripCabinNote: "Nothing left behind in the cabin?",
    tripOwner: "Owner: {name}",
    tripZone: "Zone: {zone}",
    tripOwnerLabel: "Owner",
    tripZoneLabel: "Zone",
    tripFlip: "Location memory",
    tripFlipBack: "Back to item",
    tripHudUnloading: "Unloading • {n} items",
    tripHudDeparture: "Departing • T-{h}h {m}m",
    tripHudOnRoad: "On the road",
    tripHudStay: "Staying",
    tripHudCheckout: "Check-out • T-{h}h {m}m",
    tripHudFinalSweep: "Final check",
    pttTitle: "Voice Co-Pilot",
    pttReady: "Hold to speak a command",
    pttHoldLonger: "Hold a little longer.",
    pttMemorySaved: "Location saved",
    pttFallbackHint: "Couldn't hear you — type it",
    pttSend: "Send",
    pttListening: "Listening… release to send",
    pttProcessing: "Understanding your request…",
    pttExamples:
      'Try: "Put medicine bag in middle seat" or "Add flashlight"',
    pttMicDenied: "Microphone access blocked. Use quick commands below.",
    pttMicUnavailable: "No microphone found. Use quick commands below.",
    pttWhisperActive: "On-device Whisper active",
    pttWhisperLoading: "Loading on-device Whisper ({pct}%)",
    pttOfflineQueued: "Offline — basic commands queued locally",
    pttOfflineNeedNet:
      "Needs internet for full voice. Use Thumb Deck or quick commands.",
    pttUseThumbDeck: "Use Thumb Deck",
    pttClose: "Close voice overlay",
    pttErrorToast: "Voice request failed. Edit or retry below.",
    pttReplay: "Replay reply",
    pttStopAudio: "Stop audio",
    pttMicIdle: "Mic ready",
    pttMicAcquiring: "Starting mic…",
    pttMicActive: "Mic live",
    pttMicDeniedShort: "Mic blocked",
    pttMicUnavailableShort: "No mic",
    pttMicErrorShort: "Mic error",
    pttChipMemory: "Put medicine bag in middle seat",
    pttChipAddItem: "Add emergency flashlight",
    pttChipStop: "Stop at rest area 25 min",
    pttActionUpdated: "Card updated",
    pttActionCreated: "Item added",
    pttActionMemory: "Location saved",
    pttActionStop: "Stop updated",
    pttActionPhase: "Phase updated",
    pttHeardLabel: "You said",
    pttMeterLabel: "Microphone level",
    visionTitleVehicle: "Check Car Trunk & Seats",
    visionTitleRoom: "Check Room Corners",
    visionBack: "Back to Trip",
    visionYoloLabel: "YOLO On-Device",
    visionYoloOn: "YOLO On-Device on",
    visionYoloOff: "YOLO On-Device off",
    visionWebarLabel: "WebAR 3D",
    visionWebarOn: "WebAR 3D on",
    visionWebarOff: "WebAR 3D off",
    visionSettingsLink: "Manage in Settings",
    visionModeCanvas: "Canvas 2D",
    visionModeWebar: "WebAR 3D",
    visionModeYolo: "YOLO Live",
    visionCapture: "CAPTURE & CHECK",
    visionUpload: "Upload photo",
    visionSample: "Use sample photo",
    visionScanning: "Scanning for forgotten items…",
    visionHitlTitle: "Is this item yours?",
    visionHitlBody: 'Detected "{label}" near {area} ({pct}% confidence).',
    visionAddToList: "Add to Trip List",
    visionAllClear: "All Clear / Ignore",
    visionChecked: "I've Checked",
    visionRetake: "Retake Photo",
    visionFinish: "Finish",
    visionTooLarge: "Photo is too large, try again.",
    visionAreaClear: "Area clear — nothing left behind!",
    visionCameraDenied: "Camera blocked",
    visionCameraDeniedHint:
      "Upload a photo or use the sample photo instead.",
    visionOfflineScan: "Offline — on-device pre-scan stays available",
    visionCloudNeedsInternet: "Cloud check needs internet",
    visionScanFailed: "Photo check didn't work. Try again.",
    visionAddedToast: "Added to Trip List",
    visionYoloLiveHint: "Live pre-scan running on this device",
    visionWebarUnsupported: "WebAR needs an AR-capable device — showing Canvas 2D",
    visionMemoryPins: "Memory pins",
    visionEnterAr: "Enter AR",
    visionExitAr: "Exit AR",
    visionSceneHint: "AR session couldn't start — showing Canvas 2D",
    debriefTitle: "Trip Debrief",
    debriefSummaryTab: "Summary",
    debriefAnalyticsTab: "Full Analytics",
    debriefBack: "Back",
    debriefLoading: "Wrapping up your trip…",
    debriefError: "Couldn't load your debrief.",
    debriefRetry: "Try again",
    debriefDistance: "Distance",
    debriefDuration: "Duration",
    debriefStops: "Stops",
    debriefReadiness: "Readiness",
    debriefWeather: "Weather",
    debriefSavedTitle: "Saved by Co-Pilot",
    debriefSavedEmpty:
      "All items were safe from the start — zero items almost left behind!",
    debriefReadinessTitle: "Family Readiness Score",
    debriefTimelineTitle: "Trip phase timeline",
    debriefSubEssentials: "Essentials",
    debriefSubPerishable: "Perishable",
    debriefSubOnTime: "On-Time",
    debriefSubVision: "Vision",
    debriefLearningsTitle: "Saved learnings for future trips",
    debriefLearningsEmpty:
      "No learnings saved yet. Add one below and we'll remember it.",
    debriefAddNotePlaceholder: "Add a learning for next time…",
    debriefAddNote: "Save learning",
    debriefAddNoteFailed: "Couldn't save. Try again.",
    debriefShareTelegram: "Share summary to Telegram",
    debriefCopied: "Summary copied — paste it into Telegram.",
    debriefCopyFailed: "Couldn't copy. Long-press to copy manually.",
    debriefNextTrip: "Use these learnings for next trip",
    debriefDoneHome: "Done — back to start",
    debriefAnalyticsAria:
      "Full Analytics: phase durations, per-member breakdown, family activity heatmap, and the last 30 days on the calendar.",
    debriefGanttTitle: "Phase durations",
    debriefGanttAria: "Minutes spent in each trip phase.",
    debriefMemberTitle: "Per-Member breakdown",
    debriefMemberAria:
      "Packed items per family member. Activate a column header to sort.",
    debriefColumnMember: "Member",
    debriefColumnRole: "Role",
    debriefColumnPacked: "Packed",
    debriefColumnReady: "% ready",
    debriefColumnSaved: "Saved",
    debriefHeatmapTitle: "Family trip activity",
    debriefHeatmapAria:
      "Activity over the last 30 days. Darker orange means more activity.",
    debriefCalendarTitle: "Last 30 days",
    debriefCalendarAria:
      "Calendar of the last 30 days. Trip days are highlighted.",
    debriefCalendarLegend: "Trip day",
    settingsTitle: "Settings & Hardware",
    settingsSubtitle: "Alarm, hardware sync, and this phone's platform.",
    settingsAlarmPanel: "ADHD Alarm & Escalation",
    settingsHardwarePanel: "Hardware Sync",
    settingsPowerPanel: "Power Features",
    settingsPlatformPanel: "PWA, Push & Network",
    settingsLanguagePanel: "Language & Trip",
    settingsNoTrip: "No active trip yet",
    settingsNoTripBody: "Join or start a trip to switch Telegram/Mi Band and leave the trip. Everything on this page still works.",
    settingsTestL1: "Test Level 1",
    settingsTestL2: "Test Level 2",
    settingsTestL3: "Test Level 3 Alarm",
    settingsAlarmEnable: "Level 3 ADHD alarm",
    settingsAlarmEnableHint: "Fullscreen takeover + sound for the T-5m critical warning.",
    settingsMute: "Mute alarm",
    settingsMuteHint: "Stops sound & vibration; the alarm still shows until you check.",
    settingsSchedule: "Escalation schedule",
    settingsTts: "AI voice reply (TTS)",
    settingsTtsHint: "Spoken replies for trip voice answers.",
    settingsTestVibrate: "Test vibrate now",
    settingsVibrated: "Vibration sent",
    pfYolo: "On-Device YOLO Vision",
    pfYoloHint: "Heavy — on-device object detection. May slow low-end phones.",
    pfWebar: "WebAR 3D Spatial Overlay",
    pfWebarHint: "Camera overlay. Needs a supported AR browser.",
    pfPush: "Web Push & ntfy Alerts",
    pfPushHint: "Background phone notifications; needs install/permission.",
    pfBle: "Web Bluetooth Sync",
    pfBleHint: "Pairs nearby BLE devices; not on every desktop.",
    pfWhisper: "Local Browser Whisper STT",
    pfWhisperHint: "Heavy model download on first use.",
    pfShader: "WebGL2 Shader Ambience",
    pfShaderHint: "Animated background; disabling helps battery life.",
    settingsLightMode: "Turn off all heavy features",
    settingsLightModeDone: "Light mode on — all heavy features off",
    settingsInstallApp: "Install app",
    settingsInstalled: "Installed",
    settingsIosGuide: "iOS Add to Home Screen guide",
    settingsIos1: "Open this page in Safari (other iOS browsers cannot install).",
    settingsIos2: "Tap Share, then Add to Home Screen.",
    settingsIos3: "Open the new Home Screen icon — push works only from the installed app (iOS 16.4+).",
    settingsPushPermissionDefault: "Notifications need your permission.",
    settingsPushPermissionDenied: "Notifications are blocked. Allow them in browser settings.",
    settingsPushInstallFirst: "Install the app first, then enable notifications.",
    settingsBraveTitle: "Brave blocks push by default",
    settingsBraveBody: "Turn on 'Use Google services for push messaging' in brave://settings/privacy, relaunch Brave, then subscribe again.",
    settingsBadgeSet: "Set badge",
    settingsBadgeClear: "Clear badge",
    settingsBadgeUnsupported: "App badge is not supported in this browser.",
    settingsWakeOn: "Screen stays on",
    settingsWakeOff: "Screen may sleep",
    settingsWakeUnsupported: "Wake lock is not supported in this browser.",
    settingsNetLimited: "Detailed network info is not available in this browser.",
    settingsNetType: "Effective type",
    settingsNetDownlink: "Downlink",
    settingsNetRtt: "Round trip",
    settingsNetSaveData: "Data saver",
    settingsQueueTitle: "Offline sync queue",
    settingsQueueEmpty: "Nothing waiting to sync.",
    settingsQueueSync: "Sync now",
    settingsQueueSynced: "Synced {n} change(s).",
    settingsNewVersion: "A new version is available.",
    settingsRefresh: "Refresh",
    settingsLeave: "Leave current trip",
    settingsLeaveConfirmQ: "Leave this trip?",
    settingsLeaveConfirmBody: "Your session token is cleared. You can rejoin with the family code.",
    settingsCancel: "Cancel",
    settingsLangEn: "English",
    settingsLangId: "Bahasa Indonesia",
    settingsConnectSaveFailed: "Couldn't save. Check your connection.",
    settingsBlePair: "Pair a Bluetooth device",
    settingsBleBattery: "Battery",
    settingsBleServices: "Services",
    settingsBleDisconnected: "Not connected",
    settingsBackHome: "Back to start",
    kidTitle: "{name}'s Mission",
    kidAskParents: "Ask Dad or Mom.",
    kidWaitParents: "Wait for Dad or Mom.",
    kidDone: "DONE!",
    kidPraise: "Awesome! One more done!",
    kidCelebration: "Superstar! All your items are ready!",
    kidStars: "{n} stars",
    kidExit: "Exit",
    kidSeeFamily: "See family progress",
    kidLoading: "Getting your mission ready…",
    kidErrorTitle: "Couldn't load your mission.",
    kidErrorBody: "Check your signal and try once more.",
    kidProgressLabel: "Your mission progress",
    familyTitle: "Family Mission",
    familyReadyPct: "Ready",
    familyZoneCabin: "Cabin",
    familyZoneTrunk: "Trunk",
    familyZoneRoomBag: "Room/Bag",
    familyStopsTitle: "Planned & active stops",
    familyEmpty: "No items checked yet. Start on your Focus Card!",
    familyOpenFocus: "Open {name}'s Focus",
    familyMembersListLabel: "Family members",
    familyZonesLabel: "Packed by zone",
    familyStopDuration: "{min} min",
    familyStartPlan: "Start planning",
    familyBack: "Back",
    familyStopActive: "Active",
    familyStopPlanned: "Planned",
    familyRoleBadgeAyah: "Driver",
    familyRoleBadgeIbu: "Co-pilot",
    familyRoleBadgeAnak: "Fun passenger",
    alertL3Badge: "CRITICAL ALERT — T-5m",
    alertL3Title: "Critical item may be left behind",
    alertL3Body: "Charger HP milik Ayah masih di jok tengah.",
    alertL3Item: "Charger HP",
    alertL3Owner: "Owner: Ayah",
    alertL3Place: "Last seen: middle seat",
    alertL3Cta: "I'M AWAKE — CHECK NOW",
    alertMute: "Pause / Mute",
    alertMutedNote: "Sound and vibration paused. The alert stays until you check.",
    alertSoundToggle: "Sound / Mute",
    alertL2Title: "T-15m check-out prep",
    alertL2Item: "Check-out prep",
    alertGotIt: "Got it",
    alertMiBandSim:
      "Mi Band alert (in-app simulation — connect Telegram in Settings)",
    alertL1Title: "Weather & trip rhythm",
    demoTitle: "Demo Controls",
    demoClose: "Close demo controls",
    demoPhoenixOpen: "Open Arize Phoenix traces",
    demoPhoenixUnset: "Phoenix traces: set NEXT_PUBLIC_PHOENIX_URL",
    demoReset: "Reset demo",
    demoResetDone: "Demo trip reset.",
  },
  id: {
    title: "Perjalanan keluarga, satu kartu sekali waktu.",
    subtitle: "Pilih cara mulai. Tanpa mengetik, tanpa daftar panjang.",
    badge: "Demo juri",
    ctaDemo: "Mulai Mode Demo Juri",
    ctaStart: "Mulai perjalanan baru",
    ctaJoin: "Gabung dengan kode 6 digit",
    loading: "Memeriksa perjalanan terakhir…",
    error: "Gagal memeriksa perjalanan terakhir.",
    staleError: "Perjalanan itu sudah tidak ada.",
    staleLink: "Masukkan kode",
    overlayTitle: "Lanjutkan perjalanan?",
    overlayBody: "{destination} — {phase}. Lanjutkan dari titik terakhir keluarga.",
    overlayBodyNoDestination: "{phase}. Lanjutkan dari titik terakhir keluarga.",
    overlayContinue: "Lanjutkan",
    overlayLater: "Nanti saja",
    offline: "Mode Offline — tersimpan di HP ini",
    footnote: "Setelah perjalanan mulai, layar ini tetap jalan tanpa sinyal.",
    busyDemo: "Membuka demo…",
    actionError: "Belum berhasil. Coba sekali lagi.",
    language: "Bahasa",
    brand: "Family Travel Co-Pilot",
    installed: "Aplikasi terpasang.",
    installTitle: "Simpan di HP ini",
    installBody: "Buka seperti aplikasi, walau tanpa sinyal.",
    installCta: "Pasang",
    dismiss: "Tutup",
    prev: "Prev",
    next: "Next",
    stepperLabel: "Langkah {step} dari 4",
    step4Title: "Rencana siap!",
    flashbackBadge: "Flashback trip lalu",
    pastTripsTitle: "Trip sebelumnya ({n})",
    pastTripLoadMore: "Tampilkan lagi",
    flashbackListen: "Dengarkan cerita",
    coldStartBadge: "Destinasi baru",
    coldStartBody: "Disusun dari cuaca live & profil keluarga. Akan saya pelajari untuk perjalanan berikutnya.",
    snackTitle: "Snack & minum kabin",
    snackSusu: "Susu UHT (cepat basi)",
    snackBuah: "Buah Potong (cepat basi)",
    snackGurih: "Snack Gurih",
    telegramTitle: "Notifikasi Telegram & Mi Band",
    weatherUnavailable: "Cuaca tidak tersedia",
    noHistory: "Riwayat tidak tersedia.",
    draftIncomplete: "Lengkapi langkah awal dulu",
    goStep1: "Ke langkah 1",
    offlineNote: "Butuh koneksi untuk membuat rencana.",
    createTripCta: "Buat Rencana Perjalanan",
    creatingTrip: "Membuat perjalanan…",
    retry: "Coba lagi",
    summaryTitle: "Ringkasan Trip",
    step1Title: "Nama kamu dan keluarga",
    familyNameLabel: "Nama keluarga",
    familyNamePlaceholder: "Keluarga Pratama",
    yourNameLabel: "Nama kamu",
    yourNamePlaceholder: "Nama panggilan",
    roleLabel: "Peran kamu",
    roleDad: "Ayah",
    roleMom: "Ibu",
    roleOther: "Dewasa Lainnya",
    voiceIdle: "Tahan untuk isi via Suara",
    voiceRecording: "Mendengarkan… lepas untuk isi",
    voiceFilling: "Mengisi…",
    voiceSuccess: "Suara sudah mengisi data perjalanan. Ubah bila perlu.",
    voiceDenied: "Izin mikrofon ditolak. Isi manual di bawah.",
    voiceFailed: "Isi via suara belum berhasil. Isi manual di bawah.",
    voiceOffline: "Tidak ada sinyal untuk suara. Isi manual di bawah.",
    errorRequired: "Isi nama.",
    errorMin: "Minimal 2 karakter.",
    errorMax: "Maksimal 40 karakter.",
    step2Title: "Siapa saja yang ikut?",
    step2Subtitle:
      "Tambah anggota keluarga dan kebutuhan khusus agar kartu tepat sasaran.",
    hostBadge: "Host (Kamu)",
    addMember: "Tambah anggota keluarga",
    nameLabel: "Nama",
    memberRoleLabel: "Peran",
    memberRoleMom: "Ibu",
    memberRoleChild: "Anak",
    memberRoleOther: "Lainnya",
    ageGroupLabel: "Kelompok usia",
    ageAdult: "Dewasa",
    ageKid: "Anak",
    ageToddler: "Balita",
    ageSenior: "Lansia",
    specialNeedsLabel: "Kebutuhan khusus",
    needMotionSickness: "Mabuk darat",
    needAllergy: "Alergi",
    needSchedule: "Jadwal susu/obat",
    needStroller: "Stroller",
    maxMembersError: "Maksimal 8 anggota per perjalanan.",
    removeMember: "Hapus {name}",
    addSubmit: "Tambah",
    cancel: "Batal",
    step3Title: "Rute, jadwal & kendaraan",
    debriefPrefill: "Roster keluarga terisi dari perjalanan sebelumnya.",
    debriefMemberCount: "{count} anggota",
    originLabel: "Asal",
    originPlaceholder: "Jakarta",
    destinationLabel: "Tujuan",
    destinationPlaceholder: "Lembang",
    pickOnMap: "Pilih rute & stop di peta",
    departureLabel: "Berangkat",
    checkoutLabel: "Check-out",
    vehicleLabel: "Kendaraan",
    routeError: "Isi asal dan tujuan.",
    scheduleError: "Waktu check-out harus setelah berangkat.",
    durationDay: "{days} Hari",
    durationDays: "{days} Hari",
    durationNight: "{nights} Malam",
    durationNights: "{nights} Malam",
    clear: "Hapus {field}",
    mapTitle: "Pilih rute & stop",
    mapSearchPlaceholder: "Cari kota, hotel, atau rest area",
    mapUseLocation: "Pakai lokasiku",
    mapStart: "Titik Awal",
    mapStop: "Stop",
    mapDestination: "Tujuan",
    mapAddStop: "+ Tambah Stop",
    mapConfirmRoute: "Konfirmasi Rute",
    mapConfirming: "Menyimpan…",
    mapOfflineBanner: "Peta offline — rute tersimpan di HP ini",
    mapGpsDenied: "Izin lokasi ditolak. Geser pin atau ketik rute.",
    mapGpsUnsupported:
      "Lokasi tidak tersedia di perangkat ini. Geser pin saja.",
    mapSearchNoMatch: "Tempat tidak ditemukan. Geser pin saja.",
    mapMinutes: "{min} mnt",
    mapRemoveStop: "Hapus {name}",
    mapWeatherLoading: "Memeriksa cuaca rute…",
    mapWeatherFailed: "Cuaca tidak tersedia saat offline",
    mapDistance: "Jarak",
    mapDuration: "Durasi",
    mapStatusOnline: "Peta live",
    mapStatusOffline: "Peta offline",
    mapRouteConfirmed: "Rute tersimpan.",
    mapSavedOffline: "Rute tersimpan di HP ini. Akan disinkronkan nanti.",
    mapBack: "Kembali",
    mapStopsTitle: "Rute & stop",
    mapLat: "Lat",
    mapLng: "Lng",
    mapStopNameError: "Beri nama setiap stop atau hapus.",
    connectTitle: "Hubungkan keluarga",
    connectSubtitle: "Bagikan kode 6 digit ini agar semua HP tersinkron.",
    familyCodeLabel: "Kode keluarga",
    familyCodeHint: "Semua orang bergabung dengan enam digit ini.",
    copyCode: "Salin kode",
    shareLink: "Bagikan tautan",
    codeCopied: "Kode tersalin!",
    linkCopied: "Tautan gabung tersalin!",
    copyFailed: "Gagal menyalin. Pilih kode dan salin manual.",
    membersTitle: "Anggota keluarga",
    membersJoinedCount: "{joined} dari {total} bergabung",
    membersEmpty: "Belum ada anggota. Tambahkan saat setup.",
    joined: "Bergabung",
    waiting: "Menunggu",
    hardwareTitle: "Hardware & alert",
    hardwareSubtitle: "Opsional. In-App Alert selalu jalan.",
    telegramToggle: "Grup Telegram Keluarga",
    telegramHint: "Kirim alert perjalanan ke chat keluarga.",
    mibandToggle: "Getar Pergelangan Mi Band",
    mibandHint: "Getar lebih kuat untuk alert Level 3.",
    enablePush: "Aktifkan Push Browser",
    pushEnabledText: "Push browser aktif.",
    pushUnsupported: "Push tidak tersedia di browser ini.",
    pushInsecure: "Push butuh HTTPS di perangkat ini.",
    pushDenied: "Notifikasi diblokir. Izinkan lewat pengaturan browser.",
    pushError: "Setup push gagal. In-App Alert tetap jalan.",
    pairBluetooth: "Hubungkan Bluetooth",
    bluetoothUnsupported: "Perangkat tidak mendukung Bluetooth web.",
    bluetoothPairing: "Menghubungkan…",
    bluetoothConnected: "Terhubung: {name}",
    bluetoothUnknownDevice: "Perangkat tanpa nama",
    bluetoothError: "Pairing belum selesai. Coba lagi atau pakai Telegram.",
    openPlanner: "Buka Rencana Perjalanan",
    skipForNow: "Lewati dulu (pakai In-App Alert)",
    connectNoSession: "Buat atau gabung perjalanan dulu.",
    connectErrorTitle: "Gagal memuat perjalanan ini",
    connectErrorBody:
      "Cek sinyal lalu coba lagi. Kamu tetap bisa membuka rencana.",
    connectSaveFailed: "Belum tersimpan. Ubah sakelar sekali lagi.",
    connectNeedsInternet: "Butuh internet. Kode di atas tetap bisa dipakai.",
    offlineToggleNote:
      "Sakelar butuh internet. Kode cache dan In-App Alert tetap jalan.",
    joinTitle: "Gabung perjalanan keluarga",
    joinSubtitle: "Masukkan kode 6 digit dari host perjalanan.",
    joinIdentityTitle: "Siapa kamu di keluarga ini?",
    joinNewTitle: "Atau tambahkan dirimu",
    joinNewNameLabel: "Nama kamu",
    joinNewRoleLabel: "Peran kamu",
    joinNewAgeLabel: "Kelompok usia",
    joinNameRequired: "Isi namamu dulu untuk lanjut.",
    joinCodeLabel: "Kode perjalanan 6 digit",
    joinCta: "Gabung Perjalanan",
    joinBusy: "Bergabung…",
    joinCodeNotFound:
      "Kode tidak ditemukan. Minta kode 6 digit terbaru ke host.",
    joinMemberNotFound:
      "Anggota itu sudah keluar dari trip. Pilih nama lain.",
    joinNetworkError: "Gagal menghubungi trip. Coba lagi.",
    joinStep: "Langkah {step} dari 8",
    joinOffline: "Hubungkan ke internet untuk bergabung dengan perjalanan ini.",
    joinBack: "Kembali",
    planTitle: "Rencana perjalanan",
    planMap: "Rute & stop",
    planConnect: "Hubungkan keluarga",
    planBack: "Kembali",
    planEmptyTitle: "Draf kamu masih kosong",
    planEmptyBody:
      "Satu ketukan mengisi 80% daftar. Ubah nanti, satu tab kecil sekali waktu.",
    planGenerate: "Buat draf 80% instan",
    planGenerating: "Menyusun draf…",
    planCoreTitle: "Wajib 6",
    planCoreSafe:
      "Inti 6 barang wajib aman — sisanya opsional, siap mulai kapan saja.",
    planCoreProgress: "{n} / 6 inti siap",
    planCoreMissing: "Masih kurang:",
    planFooter: "{total} barang · {core} inti",
    planDeleteQuestion: "Hapus barang ini?",
    planDelete: "Hapus",
    planTabEmpty: "Belum ada barang di tab ini. Tambah satu di bawah.",
    planSpecialPolicy: "Kebijakan khusus",
    planHoldVoice: "Ketuk mikrofon untuk bicara",
    planRecording: "Mendengarkan… ketuk Stop untuk menambah",
    planTranscribing: "Mengubah suara jadi barang…",
    planVoiceFallback: "Suara tidak tersedia di sini. Ketik di bawah.",
    planStartRecord: "Mulai rekam",
    planStopRecord: "Stop rekam",
    planTranscriptTitle: "Kita dengar ini — periksa dulu",
    planTranscriptConfirm: "Tambahkan ke trip",
    planTranscriptCancel: "Buang",
    planVoiceEmpty: "Tidak ada suara yang terdengar. Coba lagi lebih dekat ke mic.",
    planDumpPlaceholder: "Brain-dump: colokan dan popok bayi",
    planSend: "Kirim",
    planAddPlaceholder: "Tambah satu barang",
    planAdd: "Tambah",
    planTabCore: "Wajib",
    planTabCabin: "Di mobil",
    planTabTrunk: "Bagasi",
    planTabVehicle: "Tetap di mobil",
    planTabPast: "Dari trip lalu",
    planFromPastTrip: "Dari trip lalu",
    planHandoff: "{name} memperbarui rencana.",
    planStartPacking: "Mulai Packing Sekarang",
    planStartAnyway: "Tetap mulai",
    planBelowCore: "Baru {n} dari 6 inti siap. Kamu tetap bisa mulai.",
    planOwner: "Pemilik",
    planZone: "Zona",
    planPolicy: "Kebijakan",
    planZoneCabin: "Kabin",
    planZoneTrunk: "Bagasi",
    planZonePersonalBag: "Tas pribadi",
    planZoneRoom: "Kamar",
    planPolicyMustOffload: "Wajib turun",
    planPolicyStay: "Tetap di mobil",
    planPolicyCheckout: "Saat check-out",
    planUpdateFailed: "Gagal menyimpan perubahan. Nilai lama dikembalikan.",
    planLoadError: "Gagal memuat draf ini.",
    planBrainDumpFailed: "Brain-dump gagal. Ketik barangnya di bawah.",
    planPendingSync: "Menunggu sinkron",
    planQuantity: "Jumlah",
    planDeleteItem: "Hapus {name}",
    phaseDraft: "Rencana",
    phasePreDeparture: "Sebelum Berangkat",
    phaseTransit: "Di Jalan",
    phaseArrivalOffloading: "Bongkar Barang",
    phaseStay: "Menginap",
    phasePreCheckout: "Siap Check-Out",
    phaseFinalSweep: "Sapu Akhir",
    phaseCompleted: "Selesai",
    tripLater: "NANTI",
    tripDone: "SUDAH",
    tripHoldToTalk: "TAHAN BICARA",
    tripOpenVision: "Buka Vision Sweep",
    tripTransitionTitle: "Semua barang wajib beres!",
    tripTransitionBody: "Fase ini clear. Satu ketukan lanjut.",
    tripTransitionCta: "Lanjut ke {phase}",
    tripTransitionVision: "Cek cepat pakai kamera",
    tripMoving: "Memindahkan…",
    tripPerishable: "Cepat basi — turunkan dulu",
    tripPerishableShort: "Cepat basi",
    tripQueued: "{n} aksi mengantre — tersinkron saat online",
    tripCountdown: "T-{h}j {m}m",
    tripCritical: "Kritis",
    tripAtLocation: "Posisi: {note}",
    tripQuantity: "×{n}",
    tripLiveLost: "Koneksi langsung terputus — mencoba lagi.",
    tripItemGone: "Barang itu sudah tidak ada.",
    tripPhaseFailed: "Gagal pindah fase.",
    tripRoleFilterTitle: "Filter per anggota keluarga",
    tripAllMembers: "Semua",
    tripOpenFamily: "Buka tampilan keluarga",
    tripNoActiveStop: "Belum ada Stop aktif.",
    tripAddStop: "+ Stop",
    tripResumeTrip: "Lanjut Jalan",
    tripQuickStop: "Stop cepat",
    tripEmptyFilter: "Belum ada kartu untuk {name} saat ini.",
    tripShowAll: "Tampilkan semua",
    tripLoading: "Memuat perjalanan…",
    tripErrorTitle: "Gagal memuat perjalanan ini.",
    tripErrorBody: "Cek sinyal lalu coba sekali lagi.",
    tripDemo: "Demo",
    tripSettings: "Pengaturan",
    tripTalkSoon: "Bicara suara dibuka di overlay 10b.",
    tripDemoSoon: "Kontrol demo dibuka di overlay 10c.",
    tripCabinCheck: "Cek kabin bersih",
    tripCabinNote: "Tidak ada yang tertinggal di kabin?",
    tripOwner: "Pemilik: {name}",
    tripZone: "Zona: {zone}",
    tripOwnerLabel: "Pemilik",
    tripZoneLabel: "Zona",
    tripFlip: "Catatan lokasi",
    tripFlipBack: "Balik ke barang",
    tripHudUnloading: "Bongkar • {n} barang",
    tripHudDeparture: "Berangkat • T-{h}j {m}m",
    tripHudOnRoad: "Di Jalan",
    tripHudStay: "Menginap",
    tripHudCheckout: "Check-Out • T-{h}j {m}m",
    tripHudFinalSweep: "Cek akhir",
    pttTitle: "Co-Pilot Suara",
    pttReady: "Tahan untuk bicara",
    pttHoldLonger: "Tahan sedikit lebih lama.",
    pttMemorySaved: "Lokasi tersimpan",
    pttFallbackHint: "Tidak bisa mendengar — ketik saja",
    pttSend: "Kirim",
    pttListening: "Mendengarkan… lepas untuk kirim",
    pttProcessing: "Memahami perintahmu…",
    pttExamples:
      'Coba: "Taruh tas obat di jok tengah" atau "Tambah lampu emergency"',
    pttMicDenied: "Izin mikrofon ditolak. Pakai perintah cepat di bawah.",
    pttMicUnavailable: "Mikrofon tidak ditemukan. Pakai perintah cepat di bawah.",
    pttWhisperActive: "Whisper lokal aktif di perangkat",
    pttWhisperLoading: "Memuat Whisper lokal ({pct}%)",
    pttOfflineQueued: "Offline — perintah dasar disimpan di antrean lokal",
    pttOfflineNeedNet:
      "Butuh internet untuk suara penuh. Pakai Thumb Deck atau perintah cepat.",
    pttUseThumbDeck: "Pakai Thumb Deck",
    pttClose: "Tutup overlay suara",
    pttErrorToast: "Perintah suara gagal. Ubah atau kirim ulang di bawah.",
    pttReplay: "Putar ulang balasan",
    pttStopAudio: "Hentikan suara",
    pttMicIdle: "Mic siap",
    pttMicAcquiring: "Membuka mic…",
    pttMicActive: "Mic aktif",
    pttMicDeniedShort: "Mic ditolak",
    pttMicUnavailableShort: "Tanpa mic",
    pttMicErrorShort: "Mic bermasalah",
    pttChipMemory: "Taruh tas obat di jok tengah",
    pttChipAddItem: "Tambah lampu emergency",
    pttChipStop: "Mampir rest area 25 menit",
    pttActionUpdated: "Kartu diperbarui",
    pttActionCreated: "Barang ditambah",
    pttActionMemory: "Lokasi tersimpan",
    pttActionStop: "Stop diperbarui",
    pttActionPhase: "Fase diperbarui",
    pttHeardLabel: "Ucapanmu",
    pttMeterLabel: "Level mikrofon",
    visionTitleVehicle: "Cek Bagasi & Jok Mobil",
    visionTitleRoom: "Cek Sudut Kamar",
    visionBack: "Kembali ke Trip",
    visionYoloLabel: "YOLO On-Device",
    visionYoloOn: "YOLO On-Device aktif",
    visionYoloOff: "YOLO On-Device nonaktif",
    visionWebarLabel: "WebAR 3D",
    visionWebarOn: "WebAR 3D aktif",
    visionWebarOff: "WebAR 3D nonaktif",
    visionSettingsLink: "Atur di Pengaturan",
    visionModeCanvas: "Canvas 2D",
    visionModeWebar: "WebAR 3D",
    visionModeYolo: "YOLO Live",
    visionCapture: "AMBIL FOTO CEK",
    visionUpload: "Unggah foto",
    visionSample: "Pakai foto contoh",
    visionScanning: "Memeriksa barang tertinggal…",
    visionHitlTitle: "Apakah benda ini milik keluarga?",
    visionHitlBody: 'Terdeteksi "{label}" di {area} (keyakinan {pct}%).',
    visionAddToList: "Masukkan ke Daftar",
    visionAllClear: "Sudah Aman / Abaikan",
    visionChecked: "Saya sudah cek",
    visionRetake: "Ulangi Foto",
    visionFinish: "Selesai",
    visionTooLarge: "Foto terlalu besar, coba lagi.",
    visionAreaClear: "Area aman — tidak ada barang tertinggal!",
    visionCameraDenied: "Kamera diblokir",
    visionCameraDeniedHint:
      "Unggah foto atau pakai foto contoh saja.",
    visionOfflineScan: "Offline — pra-pindai on-device tetap tersedia",
    visionCloudNeedsInternet: "Cek cloud butuh internet",
    visionScanFailed: "Cek foto belum berhasil. Coba lagi.",
    visionAddedToast: "Ditambahkan ke Daftar Trip",
    visionYoloLiveHint: "Pra-pindai live berjalan di perangkat ini",
    visionWebarUnsupported: "WebAR butuh perangkat AR — menampilkan Canvas 2D",
    visionMemoryPins: "Pin memori",
    visionEnterAr: "Masuk AR",
    visionExitAr: "Keluar AR",
    visionSceneHint: "Sesi AR tidak bisa dimulai — menampilkan Canvas 2D",
    debriefTitle: "Ringkasan Perjalanan",
    debriefSummaryTab: "Ringkasan",
    debriefAnalyticsTab: "Analitik Lengkap",
    debriefBack: "Kembali",
    debriefLoading: "Meringkas perjalananmu…",
    debriefError: "Ringkasan perjalanan belum bisa dimuat.",
    debriefRetry: "Coba lagi",
    debriefDistance: "Jarak",
    debriefDuration: "Durasi",
    debriefStops: "Stop",
    debriefReadiness: "Kesiapan",
    debriefWeather: "Cuaca",
    debriefSavedTitle: "Diselamatkan Co-Pilot",
    debriefSavedEmpty:
      "Semua barang aman sejak awal — nol barang hampir tertinggal!",
    debriefReadinessTitle: "Skor Kesiapan Keluarga",
    debriefTimelineTitle: "Linimasa fase perjalanan",
    debriefSubEssentials: "Barang Wajib",
    debriefSubPerishable: "Perishable",
    debriefSubOnTime: "Tepat Waktu",
    debriefSubVision: "Vision",
    debriefLearningsTitle: "Pembelajaran tersimpan untuk trip berikutnya",
    debriefLearningsEmpty:
      "Belum ada pembelajaran tersimpan. Tambahkan di bawah dan kami ingat.",
    debriefAddNotePlaceholder: "Tambah pembelajaran untuk nanti…",
    debriefAddNote: "Simpan pembelajaran",
    debriefAddNoteFailed: "Belum tersimpan. Coba sekali lagi.",
    debriefShareTelegram: "Bagikan ringkasan ke Telegram",
    debriefCopied: "Ringkasan tersalin — tempelkan ke Telegram.",
    debriefCopyFailed: "Tidak bisa menyalin. Tekan lama untuk menyalin manual.",
    debriefNextTrip: "Pakai pembelajaran ini untuk trip berikutnya",
    debriefDoneHome: "Selesai — kembali ke awal",
    debriefAnalyticsAria:
      "Analitik Lengkap: durasi fase, rincian per anggota, heatmap aktivitas keluarga, dan kalender 30 hari terakhir.",
    debriefGanttTitle: "Durasi fase",
    debriefGanttAria: "Menit yang dihabiskan di setiap fase perjalanan.",
    debriefMemberTitle: "Rincian per anggota",
    debriefMemberAria:
      "Barang terkemas per anggota keluarga. Aktifkan header kolom untuk mengurutkan.",
    debriefColumnMember: "Anggota",
    debriefColumnRole: "Peran",
    debriefColumnPacked: "Terkemas",
    debriefColumnReady: "% siap",
    debriefColumnSaved: "Diselamatkan",
    debriefHeatmapTitle: "Aktivitas trip keluarga",
    debriefHeatmapAria:
      "Aktivitas 30 hari terakhir. Oranye lebih gelap berarti aktivitas lebih banyak.",
    debriefCalendarTitle: "30 hari terakhir",
    debriefCalendarAria:
      "Kalender 30 hari terakhir. Hari trip disorot.",
    debriefCalendarLegend: "Hari trip",
    settingsTitle: "Pengaturan & Perangkat",
    settingsSubtitle: "Alarm, sinkronisasi perangkat, dan platform HP ini.",
    settingsAlarmPanel: "Alarm ADHD & Eskalasi",
    settingsHardwarePanel: "Sinkronisasi Perangkat",
    settingsPowerPanel: "Fitur Lanjutan (Power Features)",
    settingsPlatformPanel: "PWA, Push & Jaringan",
    settingsLanguagePanel: "Bahasa & Perjalanan",
    settingsNoTrip: "Belum ada trip aktif",
    settingsNoTripBody: "Gabung atau mulai trip untuk mengatur Telegram/Mi Band dan keluar trip. Semua di halaman ini tetap bisa dipakai.",
    settingsTestL1: "Uji Level 1",
    settingsTestL2: "Uji Level 2",
    settingsTestL3: "Uji Alarm Level 3",
    settingsAlarmEnable: "Alarm ADHD Level 3",
    settingsAlarmEnableHint: "Takeover layar penuh + bunyi untuk peringatan kritis T-5m.",
    settingsMute: "Bisukan alarm",
    settingsMuteHint: "Menghentikan bunyi & getar; alarm tetap tampil sampai kamu cek.",
    settingsSchedule: "Jadwal eskalasi",
    settingsTts: "Respons suara AI (TTS)",
    settingsTtsHint: "Balasan suara untuk jawaban voice trip.",
    settingsTestVibrate: "Tes getar sekarang",
    settingsVibrated: "Getar terkirim",
    pfYolo: "YOLO Vision di Perangkat",
    pfYoloHint: "Berat — deteksi objek di perangkat. Bisa melambatkan HP rendah.",
    pfWebar: "Overlay WebAR 3D",
    pfWebarHint: "Overlay kamera. Butuh browser AR yang didukung.",
    pfPush: "Notifikasi Web Push & ntfy",
    pfPushHint: "Notifikasi latar HP; butuh install/izin.",
    pfBle: "Sinkronisasi Web Bluetooth",
    pfBleHint: "Pair perangkat BLE terdekat; tidak di semua desktop.",
    pfWhisper: "Whisper Lokal di Browser",
    pfWhisperHint: "Unduhan model berat pada penggunaan pertama.",
    pfShader: "Latar Shader WebGL2",
    pfShaderHint: "Latar animasi; dimatikan menghemat baterai.",
    settingsLightMode: "Matikan semua fitur berat",
    settingsLightModeDone: "Mode ringan aktif — semua fitur berat mati",
    settingsInstallApp: "Pasang aplikasi",
    settingsInstalled: "Terpasang",
    settingsIosGuide: "Panduan Add to Home Screen iOS",
    settingsIos1: "Buka halaman ini di Safari (browser iOS lain tidak bisa memasang).",
    settingsIos2: "Ketuk Bagikan, lalu Tambahkan ke Layar Utama.",
    settingsIos3: "Buka ikon baru di Layar Utama — push hanya jalan dari aplikasi terpasang (iOS 16.4+).",
    settingsPushPermissionDefault: "Notifikasi butuh izinmu.",
    settingsPushPermissionDenied: "Notifikasi diblokir. Izinkan di pengaturan browser.",
    settingsPushInstallFirst: "Pasang aplikasi dulu, lalu aktifkan notifikasi.",
    settingsBraveTitle: "Brave memblokir push secara bawaan",
    settingsBraveBody: "Aktifkan 'Use Google services for push messaging' di brave://settings/privacy, mulai ulang Brave, lalu langganan lagi.",
    settingsBadgeSet: "Pasang badge",
    settingsBadgeClear: "Hapus badge",
    settingsBadgeUnsupported: "Badge aplikasi tidak didukung di browser ini.",
    settingsWakeOn: "Layar tetap menyala",
    settingsWakeOff: "Layar bisa tidur",
    settingsWakeUnsupported: "Wake lock tidak didukung di browser ini.",
    settingsNetLimited: "Info jaringan detail tidak tersedia di browser ini.",
    settingsNetType: "Tipe efektif",
    settingsNetDownlink: "Downlink",
    settingsNetRtt: "Round trip",
    settingsNetSaveData: "Hemat data",
    settingsQueueTitle: "Antrean sinkron offline",
    settingsQueueEmpty: "Tidak ada yang menunggu disinkronkan.",
    settingsQueueSync: "Sinkronkan sekarang",
    settingsQueueSynced: "{n} perubahan tersinkronkan.",
    settingsNewVersion: "Versi baru tersedia.",
    settingsRefresh: "Muat ulang",
    settingsLeave: "Keluar dari perjalanan ini",
    settingsLeaveConfirmQ: "Keluar dari trip ini?",
    settingsLeaveConfirmBody: "Token sesimu dihapus. Kamu bisa gabung lagi dengan kode keluarga.",
    settingsCancel: "Batal",
    settingsLangEn: "English",
    settingsLangId: "Bahasa Indonesia",
    settingsConnectSaveFailed: "Tidak bisa menyimpan. Cek koneksimu.",
    settingsBlePair: "Pair perangkat Bluetooth",
    settingsBleBattery: "Baterai",
    settingsBleServices: "Servis",
    settingsBleDisconnected: "Belum terhubung",
    settingsBackHome: "Kembali ke awal",
    kidTitle: "Misi {name}",
    kidAskParents: "Minta Ayah atau Ibu, ya.",
    kidWaitParents: "Tunggu Ayah atau Ibu, ya.",
    kidDone: "SUDAH!",
    kidPraise: "Hebat! Satu misi beres!",
    kidCelebration: "Hebat sekali! Semua barangmu sudah siap!",
    kidStars: "{n} bintang",
    kidExit: "Keluar",
    kidSeeFamily: "Lihat progres keluarga",
    kidLoading: "Menyiapkan misi…",
    kidErrorTitle: "Gagal memuat misimu.",
    kidErrorBody: "Cek sinyal lalu coba sekali lagi.",
    kidProgressLabel: "Progres misimu",
    familyTitle: "Misi Keluarga",
    familyReadyPct: "Beres",
    familyZoneCabin: "Kabin",
    familyZoneTrunk: "Bagasi",
    familyZoneRoomBag: "Kamar/Tas",
    familyStopsTitle: "Daftar stop perjalanan",
    familyEmpty: "Belum ada barang beres. Mulai dari Kartu Fokus!",
    familyOpenFocus: "Buka Fokus {name}",
    familyMembersListLabel: "Anggota keluarga",
    familyZonesLabel: "Beres per zona",
    familyStopDuration: "{min} mnt",
    familyStartPlan: "Mulai rencana",
    familyBack: "Kembali",
    familyStopActive: "Aktif",
    familyStopPlanned: "Rencana",
    familyRoleBadgeAyah: "Sopir",
    familyRoleBadgeIbu: "Pendamping",
    familyRoleBadgeAnak: "Penumpang seru",
    alertL3Badge: "PERINGATAN KRITIS — T-5m",
    alertL3Title: "Barang kritis mungkin tertinggal",
    alertL3Body: "Charger HP milik Ayah masih di jok tengah.",
    alertL3Item: "Charger HP",
    alertL3Owner: "Milik Ayah",
    alertL3Place: "Terakhir di: jok tengah",
    alertL3Cta: "SAYA SADAR — CEK SEKARANG",
    alertMute: "Jeda / Bisukan",
    alertMutedNote: "Suara dan getar dijeda. Peringatan tetap ada sampai kamu cek.",
    alertSoundToggle: "Bunyikan / Bisukan",
    alertL2Title: "Persiapan check-out T-15m",
    alertL2Item: "Persiapan check-out",
    alertGotIt: "Mengerti",
    alertMiBandSim:
      "Getar Mi Band (simulasi in-app — hubungkan Telegram di Pengaturan)",
    alertL1Title: "Cuaca & ritme perjalanan",
    demoTitle: "Kontrol Demo Juri",
    demoClose: "Tutup kontrol demo",
    demoPhoenixOpen: "Buka Arize Phoenix traces",
    demoPhoenixUnset: "Phoenix traces: isi NEXT_PUBLIC_PHOENIX_URL",
    demoReset: "Reset demo",
    demoResetDone: "Trip demo direset.",
  },
};

const KEY = "pb.lang";
const listeners = new Set<() => void>();
let cached: Lang | null = null;

function readLang(): Lang {
  if (cached) return cached;
  try {
    cached = window.localStorage.getItem(KEY) === "id" ? "id" : "en";
  } catch {
    cached = "en";
  }
  return cached;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getLang(): Lang {
  return readLang();
}

export function setLang(lang: Lang) {
  cached = lang;
  try {
    window.localStorage.setItem(KEY, lang);
  } catch {
    /* storage unavailable: keep in-memory language */
  }
  listeners.forEach((listener) => listener());
}

export function translate(
  lang: Lang,
  key: keyof Dict,
  vars?: Record<string, string>,
) {
  const template = DICT[lang][key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    vars[name] ?? match,
  );
}

const PHASE_KEYS: Readonly<Record<PhaseT, keyof Dict>> = {
  DRAFT: "phaseDraft",
  PRE_DEPARTURE: "phasePreDeparture",
  TRANSIT: "phaseTransit",
  ARRIVAL_OFFLOADING: "phaseArrivalOffloading",
  STAY: "phaseStay",
  PRE_CHECKOUT: "phasePreCheckout",
  FINAL_SWEEP: "phaseFinalSweep",
  COMPLETED: "phaseCompleted",
};

/** Canonical Phase label from the §3 copy table. */
export function phaseLabel(lang: Lang, phase: PhaseT): string {
  return DICT[lang][PHASE_KEYS[phase]];
}

export function useLang() {
  const lang = useSyncExternalStore(subscribe, readLang, () => "en" as Lang);
  return {
    lang,
    setLang,
    t: (key: keyof Dict, vars?: Record<string, string>) =>
      translate(lang, key, vars),
  };
}
