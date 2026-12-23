import React from 'react';
import { Lang } from '../data/farmData';
import { PageHeader, PWAInstallButton } from '../components/SharedUI';

interface AboutPageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ lang, isSpeaking, onReadAloud }) => {
  const sections =
    lang === 'ne'
      ? [
          {
            title: '१. समस्या (Problem)',
            body: 'नेपालका धेरै किसानहरू बालीमा रोग वा कीरा लाग्दा समयमै सही सल्लाह पाउँदैनन्। कतिपय किसानले धेरै पढ्न नसक्दा अंग्रेजी एप वा विषादी बट्टाको लेबल बुझ्न गाह्रो हुन्छ, जसले गलत र बढी विषादी प्रयोग हुने खतरा बढाउँछ।',
          },
          {
            title: '२. समाधान (Solution)',
            body: 'KrishiAI: बिरुवा डाक्टर नेपाली किसानका लागि बनाइएको मोबाइल-मैत्री, आवाज-सहितको सरल एप हो। यसमा फोटोबाट रोग जाँच, अफलाइन बिरुवा र घरेलु विषादी (झोलमल, नीम) विधि, लाइभ मौसम सल्लाह, खेत तालिका, हिसाबकिताब र स्पष्ट सहायता मार्गदर्शन एकै ठाउँमा छन्।',
          },
          {
            title: '३. कसरी काम गर्छ? (How It Works)',
            body: 'सबै विषादी मात्रा, मल दर, बीउ, घरेलु विधि, सरकारी योजना र सहायता मार्गदर्शन एउटै सम्पादन गर्न मिल्ने डेटा फाइल (src/data/farmData.ts) बाट मात्र आउँछन्। हरेक बिरुवा जाँच र क्रस-प्रश्न सर्भरमा ३-चरण जाँचबाट गुज्रन्छ: १) जाँच AI (दुई मुख्य सम्भावना र कारण), २) रुजु AI (पहिलो चरण नहेरी छुट्टै जाँच र डेटा फाइल रुजु), ३) भाषा AI (सरल नेपाली)। प्रतिबन्धित विषादी र मात्रा साधारण कोडबाट पनि रोकिन्छ। मौसम सेवा Open-Meteo API बाट लाइभ आउँछ।',
          },
          {
            title: '४. सीमाहरू (Limits)',
            body: 'यस संस्करणमा राखिएका बाली दर र योजना विवरण नमूना (प्रमाणित छैन) हुन् — प्रयोग गर्नुअघि कृषि ज्ञान केन्द्र वा प्राविधिकसँग पुष्टि गर्नुपर्छ। फोटो धमिलो भए AI ले गलत अनुमान गर्न सक्छ, र फोटो/सोधपुछ जाँचका लागि इन्टरनेट चाहिन्छ।',
          },
          {
            title: '५. भविष्यका योजनाहरू (Future Plans)',
            body: 'अधिकृत कालिमाटी र कृषि ज्ञान केन्द्रको वास्तविक डेटा जोड्ने, नेपाली स्थानीय भाषा (मैथिली, थारु, भोजपुरी, तामाङ) थप्ने, स्थानीय मौसम चेतावनी SMS/नोटिफिकेसन, र प्राविधिकसँग प्रत्यक्ष फोटो सल्लाह प्रणाली जोड्ने योजना छ।',
          },
        ]
      : [
          {
            title: '1. Problem',
            body: 'Many Nepali farmers struggle to get timely, trustworthy advice when crops show disease or pests. Low literacy and English-only labels make it hard to pick safe options, leading to overuse of harmful chemicals and avoidable crop loss.',
          },
          {
            title: '2. Solution',
            body: 'KrishiAI: बिरुवा डाक्टर is a mobile-first, read-aloud companion built in simple everyday Nepali (with optional English). It brings together photo screening, offline plant and natural pesticide guides, live weather spray advice, farm planning, calculators, schemes, and clear help guidance.',
          },
          {
            title: '3. How It Works',
            body: 'All pesticide names, doses, water and fertiliser rates, recipes, schemes, and help guidance come strictly from one editable data file (src/data/farmData.ts). Every check-up and cross-question runs a server-side 3-step AI check: (1) जाँच AI (two likely problems with visible reasons), (2) रुजु AI (blind independent check verified against the data file), and (3) भाषा AI (simple Nepali rewrite without changing facts). Ordinary code also blocks banned pesticides and unverified doses. If steps disagree or confidence is low, no chemical is recommended. Live weather uses Open-Meteo.',
          },
          {
            title: '4. Limits',
            body: 'Sample entries in this demo are clearly marked "not verified" and must be reviewed with Krishi Gyan Kendra or certified agronomists before real-world use. Blurry photos reduce accuracy, and AI check-up plus live weather require internet (while plant guides and recipes work offline).',
          },
          {
            title: '5. Future Plans',
            body: 'Connect verified official market and district agrovet registries, expand local Nepali languages (Maithili, Tharu, Bhojpuri, Tamang), add offline edge leaf screening, SMS weather warnings, and direct photo escalation to licensed technicians.',
          },
        ];

  const readText = sections.map((s) => `${s.title}। ${s.body}`).join(' ');

  return (
    <div className="space-y-5">
      <PageHeader
        title={lang === 'ne' ? 'एपको बारेमा (निर्णायकहरूका लागि)' : 'About KrishiAI (For Judges)'}
        subtitle={
          lang === 'ne'
            ? 'समस्या, समाधान, काम गर्ने तरिका, सीमाहरू र भविष्यको योजना'
            : 'Problem, solution, architecture, honest limits, and roadmap'
        }
        lang={lang}
        isSpeaking={isSpeaking}
        onReadAloud={() => onReadAloud(readText)}
      />

      <div className="space-y-4">
        {sections.map((sec) => (
          <section key={sec.title} className="leaf-corner border border-[#E1DBC9] bg-white p-5">
            <h2 className="text-lg font-bold text-[#1B542C]">{sec.title}</h2>
            <p className="mt-2 text-base leading-relaxed text-[#261E16]">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 leaf-corner-soft border border-[#D8E5D3] bg-[#EDF3EA] p-4">
        <p className="text-sm font-medium text-[#1B542C]">
          {lang === 'ne'
            ? 'सम्पादनीय डेटा फाइल: src/data/farmData.ts (नमूना जानकारी "प्रमाणित छैन" भनी चिन्ह लगाइएको छ)'
            : 'Editable data file: src/data/farmData.ts (sample items marked "not verified")'}
        </p>
        <PWAInstallButton lang={lang} />
      </div>
    </div>
  );
};
