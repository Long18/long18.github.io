import type { PrivacyPolicy } from './privacy-policy';

/** What the code records, as of D70; change this file in the same commit as any tracking or storage change. */
export const PRIVACY_EN: PrivacyPolicy = {
  title: 'Privacy',
  description: 'What this portfolio records about visitors, why, who receives it, and how to remove it.',
  updated: 'Last updated 8 December 2026',
  intro:
    'This is the personal portfolio of {name}. It sells nothing and shows no ads. This page says what the site records about you, why, where it goes and how to remove it.',
  review: 'Review my privacy choices',
  sections: [
    {
      id: 'who',
      heading: 'Who is responsible',
      paragraphs: [
        '{name} runs this site and decides what it records. Write to {email} with any question or request about your data.',
      ],
      items: [],
    },
    {
      id: 'choices',
      heading: 'Your choices',
      paragraphs: [
        'On your first visit a banner asks for your choices. Nothing beyond the basic visit record below is kept until you accept. If your browser sends Global Privacy Control, Experience and Marketing stay off whatever you choose.',
      ],
      items: [
        'Preferences: remembers your language, on your device only.',
        'Experience: links your visits through a random id kept on your device, so the site can show how people move through it, and keeps your XP.',
        'Marketing: remembers which campaign or shared link brought you here.',
      ],
    },
    {
      id: 'every-visit',
      heading: 'What every visit records',
      paragraphs: [
        'To see which pages work and to keep the site running, each visit sends these to the site’s own database, whatever you chose:',
      ],
      items: [
        'Pages viewed and actions on the site: passing the gate, stages, projects opened, links followed, language and sound switches, and error messages.',
        'An id for this visit only, forgotten when you close the tab.',
        'Your country, looked up from your IP address; your browser and operating system names, read from its user agent or from Client Hints when the browser provides them; a device model string when Client Hints include one; your screen size and time zone.',
        'Your IP address and user agent only as one-way hashes, used to limit abuse. The address itself is not stored.',
      ],
    },
    {
      id: 'experience',
      heading: 'With Experience accepted',
      paragraphs: ['In addition:'],
      items: [
        'A random visitor id kept on your device, so your visits can be linked.',
        'Your city and network name (your internet provider or organisation), looked up from your IP address.',
        'The XP you earn, kept on your device.',
      ],
    },
    {
      id: 'account',
      heading: 'If you sign in',
      paragraphs: [
        'Signing in is optional; it keeps your XP across devices. The site stores your email address and when you signed in. With Google or GitHub, that service also shares your name and profile picture. You see them on your account; {name} sees them, with your email address, beside your visits. They are not shown to anyone else.',
        'While you are signed in, what the site records is linked to your account. With Experience accepted, so are your earlier visits from the same device, and the XP they earned.',
      ],
      items: [],
    },
    {
      id: 'device',
      heading: 'What is kept in your browser',
      paragraphs: [
        'The site sets no advertising cookies. It keeps these entries in your browser’s storage, and you can clear them at any time:',
      ],
      items: [
        'Your consent choices and language, and for this visit a note that the intro has played.',
        'The visit id and, with Experience, the visitor id and your XP.',
        'When you sign in: your sign-in session, and for one hour a note that a sign-in is under way.',
      ],
    },
    {
      id: 'others',
      heading: 'Who else receives data',
      paragraphs: ['Only {name} can read what the site records. These services handle it on the site’s behalf:'],
      items: [
        'GitHub Pages serves the site and keeps its own server logs.',
        'Supabase stores the records and accounts and sends sign-in emails.',
        'ipapi.co receives your IP address once per visit, to find its country (and city and network with Experience).',
        'Google or GitHub, only if you choose to sign in with them.',
        'Videos and games on project pages come from services such as YouTube, Vimeo or itch.io. They load only after you press play, and then that service’s own policy applies.',
      ],
    },
    {
      id: 'keep',
      heading: 'How long it is kept',
      paragraphs: [
        'There is no automatic deletion yet: records stay until {name} deletes them or you ask for that.',
      ],
      items: [],
    },
    {
      id: 'rights',
      heading: 'Changing your mind',
      paragraphs: [
        'Use the button below to see the consent banner again and choose differently. A signed-in visitor can delete their account on the Your progress page: that removes the account, its XP and everything recorded under it, and forgets the XP on that device. To see or remove anything else, write to {email}.',
      ],
      items: [],
    },
  ],
};
