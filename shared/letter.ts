import { z } from 'zod';
export const categories = [
  {
    id: 'permission',
    title: 'Permission Letter',
    description: 'An opportunity worth asking for.',
    hint: 'What permission do you need, and why?',
  },
  {
    id: 'complaint',
    title: 'Complaint Letter',
    description: 'A concern that deserves attention.',
    hint: 'What happened, and what resolution would help?',
  },
  {
    id: 'leave',
    title: 'Leave Application',
    description: 'A little time away, properly requested.',
    hint: 'Which dates do you need leave for, and why?',
  },
  {
    id: 'request',
    title: 'Request Letter',
    description: 'The first step towards getting it done.',
    hint: 'What would you like the recipient to do?',
  },
  {
    id: 'apology',
    title: 'Apology Letter',
    description: 'The right words to make things right.',
    hint: 'What are you apologising for? What will you do next?',
  },
  {
    id: 'academic',
    title: 'Academic Letter',
    description: 'For the next chapter of your education.',
    hint: 'What academic assistance or document do you need?',
  },
  {
    id: 'resignation',
    title: 'Resignation Letter',
    description: 'Close one chapter with consideration.',
    hint: 'What is your role, notice period and last working day?',
  },
  {
    id: 'custom',
    title: 'Custom Letter',
    description: 'Whatever life needs you to put in words.',
    hint: 'What should this letter communicate?',
  },
] as const;
export type Category = (typeof categories)[number]['id'];
export const languages = { en: 'English', hi: 'हिन्दी', gu: 'ગુજરાતી' };
export type Language = keyof typeof languages;
export const letterSchema = z.object({
  letterType: z.string(),
  language: z.enum(['en', 'hi', 'gu']),
  date: z.string(),
  senderName: z.string(),
  senderDetails: z.string(),
  recipientName: z.string(),
  recipientDesignation: z.string(),
  recipientOrganization: z.string(),
  recipientAddress: z.string(),
  subject: z.string(),
  salutation: z.string(),
  bodyParagraphs: z.array(z.string()).min(1),
  closing: z.string(),
  signatureName: z.string(),
  missingFields: z.array(z.string()),
  followUpQuestions: z.array(z.string()),
});
export type Letter = z.infer<typeof letterSchema>;
export const factsSchema = z.object({
  senderName: z.string().max(500),
  senderDetails: z.string().max(1500),
  recipient: z.string().max(1500),
  purpose: z.string().max(8000),
  dates: z.string().max(500),
});
export type Facts = z.infer<typeof factsSchema>;
export const emptyFacts: Facts = {
  senderName: '',
  senderDetails: '',
  recipient: '',
  purpose: '',
  dates: '',
};
export const factQuestions: Record<keyof Facts, string> = {
  purpose: 'What would you like to say? Include the reason and any action you need.',
  recipient: 'Who is the letter for? Include their title and organisation.',
  dates: 'What is the duration (number of days, hours or notice period), and what are the exact start and end dates, including the year? For a single-day event, give that date; if no dates apply, say so.',
  senderName: 'What is your full name?',
  senderDetails: 'What details should appear below your name?',
};
export const questionTranslations: Record<Language, Record<keyof Facts, string>> = {
  en: factQuestions,
  hi: {
    purpose: 'आप पत्र में क्या कहना चाहते हैं? कारण और अपना अनुरोध बताइए।',
    recipient: 'पत्र किसके लिए है? उनका पद और संस्था का नाम बताइए।',
    dates: 'अवधि (कितने दिन, घंटे या सूचना अवधि) और शुरू तथा समाप्त होने की सटीक तारीखें, वर्ष सहित, क्या हैं? एक दिन के कार्यक्रम के लिए उसी दिन की तारीख बताइए। यदि तारीखें लागू नहीं हैं, तो बताइए।',
    senderName: 'आपका पूरा नाम क्या है?',
    senderDetails: 'आपके नाम के नीचे कौन सी जानकारी लिखनी चाहिए?',
  },
  gu: {
    purpose: 'તમે પત્રમાં શું કહેવા માંગો છો? કારણ અને તમારી વિનંતી જણાવો.',
    recipient: 'પત્ર કોના માટે છે? તેમનો હોદ્દો અને સંસ્થાનું નામ જણાવો.',
    dates: 'સમયગાળો (કેટલા દિવસ, કલાક કે નોટિસનો સમયગાળો) અને શરૂઆત તથા અંતની ચોક્કસ તારીખો, વર્ષ સહિત, શું છે? એક દિવસના કાર્યક્રમ માટે તે તારીખ જણાવો. જો તારીખો લાગુ ન પડતી હોય, તો જણાવો.',
    senderName: 'તમારું પૂરું નામ શું છે?',
    senderDetails: 'તમારા નામ નીચે કઈ વિગતો લખવી જોઈએ?',
  },
};
const templates = {
  en: {
    subject: [
      'Request for permission',
      'Formal complaint',
      'Application for leave',
      'Formal request',
      'Letter of apology',
      'Academic request',
      'Notice of resignation',
      'Formal letter',
    ],
    intro: [
      'I am writing to request your permission regarding the following matter.',
      'I am writing to bring the following concern to your attention and request its resolution.',
      'I respectfully request leave for the circumstances described below.',
      'I am writing to request your assistance with the following matter.',
      'Please accept my sincere apology regarding the following matter.',
      'I am writing to request your consideration of the following academic matter.',
      'Please accept this letter as formal notice of my resignation, with the details set out below.',
      'I am writing regarding the following matter.',
    ],
    detail: 'The details of my request are as follows:',
    date: 'Relevant dates',
    end: 'Thank you for your time and consideration.',
    salutation: 'Respected Sir / Madam,',
    closing: 'Yours faithfully,',
    name: '[Your name]',
    recipient: '[Recipient and organisation]',
    purpose: '[Please describe your request]',
    dates: '[Dates, if applicable]',
  },
  hi: {
    subject: [
      'अनुमति हेतु आवेदन',
      'औपचारिक शिकायत',
      'अवकाश हेतु आवेदन',
      'अनुरोध पत्र',
      'क्षमा याचना पत्र',
      'शैक्षणिक अनुरोध',
      'त्यागपत्र',
      'औपचारिक पत्र',
    ],
    intro: [
      'मैं निम्नलिखित विषय में आपकी अनुमति का अनुरोध करता/करती हूँ।',
      'मैं निम्नलिखित समस्या आपके संज्ञान में लाना चाहता/चाहती हूँ और समाधान का अनुरोध करता/करती हूँ।',
      'मैं नीचे दी गई परिस्थितियों के लिए अवकाश का अनुरोध करता/करती हूँ।',
      'मैं निम्नलिखित विषय में आपकी सहायता का अनुरोध करता/करती हूँ।',
      'कृपया निम्नलिखित विषय में मेरी क्षमा याचना स्वीकार करें।',
      'मैं निम्नलिखित शैक्षणिक विषय पर विचार करने का अनुरोध करता/करती हूँ।',
      'कृपया इस पत्र को मेरे औपचारिक त्यागपत्र के रूप में स्वीकार करें। विवरण नीचे दिए गए हैं।',
      'मैं निम्नलिखित विषय के संबंध में लिख रहा/रही हूँ।',
    ],
    detail: 'विवरण इस प्रकार हैं:',
    date: 'संबंधित तिथियाँ',
    end: 'आपके समय और विचार के लिए धन्यवाद।',
    salutation: 'माननीय महोदय / महोदया,',
    closing: 'भवदीय,',
    name: '[आपका नाम]',
    recipient: '[प्राप्तकर्ता और संस्था]',
    purpose: '[अपने अनुरोध का विवरण दें]',
    dates: '[तिथियाँ, यदि लागू हों]',
  },
  gu: {
    subject: [
      'પરવાનગી માટે અરજી',
      'ઔપચારિક ફરિયાદ',
      'રજા માટે અરજી',
      'વિનંતી પત્ર',
      'ક્ષમાયાચના પત્ર',
      'શૈક્ષણિક વિનંતી',
      'રાજીનામું',
      'ઔપચારિક પત્ર',
    ],
    intro: [
      'હું નીચેના વિષયમાં આપની પરવાનગી માટે વિનંતી કરું છું.',
      'હું નીચેની સમસ્યા આપના ધ્યાનમાં લાવવા અને તેના ઉકેલ માટે વિનંતી કરું છું.',
      'હું નીચે દર્શાવેલ સંજોગો માટે રજાની વિનંતી કરું છું.',
      'હું નીચેના વિષયમાં આપની સહાય માટે વિનંતી કરું છું.',
      'કૃપા કરીને નીચેના વિષયમાં મારી ક્ષમાયાચના સ્વીકારશો.',
      'હું નીચેના શૈક્ષણિક વિષય પર વિચાર કરવા વિનંતી કરું છું.',
      'કૃપા કરીને આ પત્રને મારા ઔપચારિક રાજીનામા તરીકે સ્વીકારશો. વિગતો નીચે આપેલ છે.',
      'હું નીચેના વિષયના સંદર્ભમાં લખું છું.',
    ],
    detail: 'વિગતો નીચે મુજબ છે:',
    date: 'સંબંધિત તારીખો',
    end: 'આપના સમય અને વિચારણા બદલ આભાર.',
    salutation: 'માનનીય સાહેબ / મેડમ,',
    closing: 'આપનો/આપની વિશ્વાસુ,',
    name: '[તમારું નામ]',
    recipient: '[પ્રાપ્તકર્તા અને સંસ્થા]',
    purpose: '[તમારી વિનંતીની વિગતો આપો]',
    dates: '[તારીખો, જો લાગુ હોય]',
  },
};
export function buildLocalLetter(category: Category, language: Language, facts: Facts): Letter {
  const t = templates[language],
    index = categories.findIndex((c) => c.id === category);
  const requiredFields: (keyof Facts)[] = ['senderName', 'recipient', 'purpose'];
  if (category === 'leave' || category === 'resignation') requiredFields.push('dates');
  const missingFields = requiredFields.filter(
    (k) => !facts[k].trim(),
  );
  return letterSchema.parse({
    letterType: category,
    language,
    date: new Intl.DateTimeFormat(
      language === 'en' ? 'en-IN' : language === 'hi' ? 'hi-IN' : 'gu-IN',
      { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' },
    ).format(new Date()),
    senderName: facts.senderName || t.name,
    senderDetails: facts.senderDetails,
    recipientName: '',
    recipientDesignation: facts.recipient || t.recipient,
    recipientOrganization: '',
    recipientAddress: '',
    subject: t.subject[index],
    salutation: t.salutation,
    bodyParagraphs: [
      t.intro[index],
      `${t.detail}\n${facts.purpose || t.purpose}`,
      ...(facts.dates || missingFields.includes('dates')
        ? [`${t.date}: ${facts.dates || t.dates}`]
        : []),
      t.end,
    ],
    closing: t.closing,
    signatureName: facts.senderName || t.name,
    missingFields,
    followUpQuestions: missingFields.map((k) => questionTranslations[language][k]),
  });
}
export function recipientBlock(l: Letter) {
  const heading = { en: 'To,', hi: 'सेवा में,', gu: 'પ્રતિ,' }[l.language];
  const lines = [
    l.recipientDesignation,
    l.recipientName,
    l.recipientOrganization,
    l.recipientAddress,
  ]
    .flatMap((value) => value.split('\n'))
    .map((line) => line.trim())
    .filter((line) => line && !/^(?:to|सेवा में|પ્રતિ)\s*[,ः:]?$/i.test(line))
    .map((line) =>
      l.language === 'en' && /^principal[,\s]*$/i.test(line) ? 'The Principal' : line,
    );
  const principal = lines.findIndex((line) =>
    /^(?:the\s+principal\b|principal\b|प्रधानाचार्य|प्राचार्य|आचार्य|આચાર્ય)/i.test(line),
  );
  if (principal > 0) lines.unshift(...lines.splice(principal, 1));
  return [heading, ...lines].join('\n');
}
export function letterText(l: Letter) {
  return [
    l.date,
    recipientBlock(l),
    l.subject,
    l.salutation,
    ...l.bodyParagraphs,
    l.closing,
    l.signatureName,
    l.senderDetails,
  ]
    .filter(Boolean)
    .join('\n\n');
}
