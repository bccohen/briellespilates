import "server-only";
import { cookies } from "next/headers";

export type Locale = "en" | "he";

const LOCALE_COOKIE = "locale";

export type Dictionary = {
  tagline: string;
  upcomingClasses: string;
  noClasses: string;
  spotsLeft: (n: number) => string;
  full: string;
  closed: string;
  reserveSpot: string;
  directions: string;
  footerTagline: string;
  backToSchedule: string;
  reserveYourSpot: string;
  closedForSignups: string;
  justFilledUp: string;
  errorNameRequired: string;
  errorPhoneRequired: string;
  errorEmailRequired: string;
  errorInvalidEmail: string;
  errorInvalidPartySize: string;
  errorNotEnoughSpots: string;
  errorClassGone: string;
  errorGeneric: string;
  fullNameLabel: string;
  phoneLabel: string;
  phonePlaceholder: string;
  emailLabel: string;
  emailHint: string;
  numberOfSpots: string;
  partySizeHint: (n: number) => string;
  messageLabel: string;
  optional: string;
  messagePlaceholder: string;
  bookingButton: string;
  bookingButtonPending: string;
  youAreBooked: string;
  bookingCancelled: string;
  hiClassDetails: (name: string) => string;
  partyOf: (n: number) => string;
  spotReleased: string;
  browseUpcoming: string;
  cancelMySpot: string;
  addToGoogleCalendar: string;
  downloadForAppleOutlook: string;
  pageNotFound: string;
  noLeadAnywhere: string;
  backToScheduleBtn: string;
};

export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    tagline:
      "Free classes while I complete my certification. Pick a time below and reserve your spot — it takes a minute.",
    upcomingClasses: "Upcoming classes",
    noClasses: "No classes scheduled yet — check back soon!",
    spotsLeft: (n: number) => `${n} spot${n === 1 ? "" : "s"} left`,
    full: "Full",
    closed: "Closed",
    reserveSpot: "Reserve spot",
    directions: "Directions",
    footerTagline: "Brielle's Pilates",
    backToSchedule: "← Back to schedule",
    reserveYourSpot: "Reserve your spot",
    closedForSignups: "Sorry, this class is closed for new sign-ups.",
    justFilledUp: "Sorry, this class just filled up.",
    errorNameRequired: "Please enter your name.",
    errorPhoneRequired: "Please enter your phone number.",
    errorEmailRequired: "Please enter your email.",
    errorInvalidEmail: "Please enter a valid email address.",
    errorInvalidPartySize: "Number of spots must be at least 1.",
    errorNotEnoughSpots: "Sorry, there aren't enough spots left for that many people.",
    errorClassGone: "This class no longer exists.",
    errorGeneric: "Something went wrong. Please try again.",
    fullNameLabel: "Full name",
    phoneLabel: "Phone number",
    phonePlaceholder: "050-123-4567",
    emailLabel: "Email",
    emailHint: "We'll send your booking confirmation and cancel link here.",
    numberOfSpots: "Number of spots",
    partySizeHint: (n: number) => `Booking for friends too? Reserve more than one spot (${n} left).`,
    messageLabel: "Message",
    optional: "(optional)",
    messagePlaceholder: "Anything Brielle should know?",
    bookingButton: "Reserve my spot",
    bookingButtonPending: "Booking...",
    youAreBooked: "You're booked!",
    bookingCancelled: "Booking cancelled",
    hiClassDetails: (name: string) => `Hi ${name}, here are your class details.`,
    partyOf: (n: number) => `Party of ${n}`,
    spotReleased: "This spot has been released. Changed your mind?",
    browseUpcoming: "Browse upcoming classes",
    cancelMySpot: "Cancel my spot",
    addToGoogleCalendar: "Add to Google Calendar",
    downloadForAppleOutlook: "Download for Apple/Outlook",
    pageNotFound: "Page not found",
    noLeadAnywhere: "This link doesn't lead anywhere.",
    backToScheduleBtn: "Back to schedule",
  },
  he: {
    tagline: "שיעורים חינם בזמן שאני משלימה את ההסמכה שלי. בחרו זמן למטה והבטיחו את מקומכם — זה לוקח דקה.",
    upcomingClasses: "שיעורים קרובים",
    noClasses: "עדיין לא נקבעו שיעורים — בדקו שוב בקרוב!",
    spotsLeft: (n: number) => (n === 1 ? "נשאר מקום אחד" : `נשארו ${n} מקומות`),
    full: "מלא",
    closed: "סגור",
    reserveSpot: "הרשמה",
    directions: "ניווט",
    footerTagline: "Brielle's Pilates",
    backToSchedule: "חזרה ללוח הזמנים",
    reserveYourSpot: "הזמינו את מקומכם",
    closedForSignups: "מצטערים, השיעור הזה סגור להרשמה חדשה.",
    justFilledUp: "מצטערים, השיעור הזה התמלא.",
    errorNameRequired: "נא להזין שם.",
    errorPhoneRequired: "נא להזין מספר טלפון.",
    errorEmailRequired: "נא להזין אימייל.",
    errorInvalidEmail: "נא להזין כתובת אימייל תקינה.",
    errorInvalidPartySize: "מספר המקומות חייב להיות לפחות 1.",
    errorNotEnoughSpots: "מצטערים, לא נשארו מספיק מקומות לכל הקבוצה.",
    errorClassGone: "השיעור הזה כבר לא קיים.",
    errorGeneric: "משהו השתבש. נסו שוב.",
    fullNameLabel: "שם מלא",
    phoneLabel: "מספר טלפון",
    phonePlaceholder: "050-123-4567",
    emailLabel: "אימייל",
    emailHint: "נשלח לכאן את אישור ההזמנה וקישור לביטול.",
    numberOfSpots: "מספר מקומות",
    partySizeHint: (n: number) => `מזמינים גם לחברים? אפשר להזמין יותר ממקום אחד (נשארו ${n}).`,
    messageLabel: "הודעה",
    optional: "(לא חובה)",
    messagePlaceholder: "משהו שכדאי שבריאל תדע?",
    bookingButton: "הבטיחו את מקומי",
    bookingButtonPending: "מבצע הזמנה...",
    youAreBooked: "נרשמתם בהצלחה!",
    bookingCancelled: "ההרשמה בוטלה",
    hiClassDetails: (name: string) => `היי ${name}, הנה פרטי השיעור.`,
    partyOf: (n: number) => `קבוצה של ${n}`,
    spotReleased: "המקום שוחרר. שיניתם את דעתכם?",
    browseUpcoming: "צפו בשיעורים הקרובים",
    cancelMySpot: "ביטול ההרשמה שלי",
    addToGoogleCalendar: "הוספה ליומן Google",
    downloadForAppleOutlook: "הורדה ל-Apple/Outlook",
    pageNotFound: "הדף לא נמצא",
    noLeadAnywhere: "הקישור הזה לא מוביל לשום מקום.",
    backToScheduleBtn: "חזרה ללוח הזמנים",
  },
};

export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  return cookieStore.get(LOCALE_COOKIE)?.value === "he" ? "he" : "en";
}

export async function getDictionary(): Promise<{ locale: Locale; t: Dictionary }> {
  const locale = await getLocale();
  return { locale, t: dictionaries[locale] };
}

export const LOCALE_COOKIE_NAME = LOCALE_COOKIE;
