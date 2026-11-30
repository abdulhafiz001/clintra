export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  readingMinutes: number;
  category: string;
  body: string[];
};

/**
 * Small, local article set. No CMS dependency: adding a post is a typed edit.
 * Content stays operational and educational — never patient-specific advice.
 */
export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "reduce-no-shows-with-simple-reminders",
    title: "Reduce no-shows with reminders that actually get read",
    excerpt:
      "A practical reminder rhythm for Nigerian clinics: when to send, what to say, and how to make it easy for patients to reschedule.",
    publishedAt: "2026-10-12",
    readingMinutes: 4,
    category: "Practice operations",
    body: [
      "Missed appointments cost a clinic more than the empty slot. They break the day's flow for the doctor, the front desk, and the patients who did show up.",
      "Start with a single confirmation when the booking is made. Include the doctor's name, the date and time, and the clinic's phone number. Keep it short enough to read on a small screen.",
      "Send a reminder the day before and a shorter one on the morning of the visit. Two well-timed messages outperform five noisy ones.",
      "Most importantly, give patients a way to change the appointment without calling. A private manage-booking link turns a no-show into a reschedule, and it protects the patient's details at the same time.",
      "Review the pattern monthly. If no-shows cluster on a particular day or doctor, adjust the schedule rather than blaming patients.",
    ],
  },
  {
    slug: "structure-your-clinic-services-for-online-booking",
    title: "Structure your clinic services for online booking",
    excerpt:
      "Clear service names, durations, and fees make your public page convert better and prevent double-booked calendars.",
    publishedAt: "2026-10-26",
    readingMinutes: 5,
    category: "Booking",
    body: [
      "A booking page is only as good as the services behind it. Generic labels like 'consultation' force patients to guess, and guessing leads to the wrong slot.",
      "Give each service a name a patient would recognise, a realistic duration, and a clear fee. If a service needs a longer slot, say so in the duration rather than in a note.",
      "Keep the doctor's working hours and blocked dates current. Availability is the promise your booking page makes; stale availability breaks trust immediately.",
      "When you add a service, check that its duration fits inside an availability window. A 60-minute service cannot be booked into a 30-minute slot, and a good system will refuse it.",
      "Finally, review your public page from a patient's phone. If the next step is not obvious in ten seconds, simplify it.",
    ],
  },
  {
    slug: "a-basic-data-hygiene-checklist-for-clinics",
    title: "A basic data hygiene checklist for clinics",
    excerpt:
      "Small, boring habits — consistent phone numbers, archived rather than deleted records, and scoped staff access — protect a practice.",
    publishedAt: "2026-11-09",
    readingMinutes: 4,
    category: "Data hygiene",
    body: [
      "Good data hygiene is mostly consistency. Use one phone format for every patient record so reminders and follow-ups reach the right person.",
      "Never delete a patient record just because the patient stopped visiting. Archive it instead, so history stays available if they return.",
      "Give each staff member their own account. Shared logins make it impossible to know who changed a record, and they make offboarding unsafe.",
      "Check your public pages quarterly for phone numbers, addresses, and service fees. Outdated public details are more damaging than no details.",
      "Backups matter only if they can be restored. Test a restore occasionally, even in a small way, before you depend on it.",
    ],
  },
];

export function getBlogPost(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
