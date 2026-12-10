/** Places Kili flies to. All stories are our own words. */
export type Place = {
  key: string;
  ta: string;
  en: string;
  story: { ta: [string, string, string]; en: [string, string, string] };
  question: { ta: string; en: string };
};

export const PLACES: Place[] = [
  {
    key: "marina",
    ta: "மெரினா",
    en: "Marina",
    story: {
      ta: [
        "காலையில் மெரினா மணலில் இறங்கினேன். அலைகள் என் கால்களைத் தொட்டு ஓடின.",
        "ஒரு சுண்டல் தாத்தா என்னைப் பார்த்துச் சிரித்தார். \"சின்னப் பறவைக்கும் கடல் பெருசுதான்\" என்றார்.",
        "பெரிய கடலுக்கு முன் நின்றபோது, சின்ன அடிகளும் முக்கியம் என்று தோன்றியது.",
      ],
      en: [
        "I landed on the Marina sand at sunrise. The waves ran up to touch my feet.",
        "A sundal seller smiled at me. \"The sea is big for a little bird too,\" he said.",
        "Standing before that wide sea, I felt that small steps matter too.",
      ],
    },
    question: { ta: "இந்த வாரம் நீங்கள் எடுத்த ஒரு சின்ன அடி என்ன?", en: "What is one small step you took this week?" },
  },
  {
    key: "madurai",
    ta: "மதுரை",
    en: "Madurai",
    story: {
      ta: [
        "மதுரை வீதிகளில் மல்லிகை வாசம் நிறைந்திருந்தது.",
        "கோபுரத்தின் மேல் உட்கார்ந்து நகரம் விழிப்பதைப் பார்த்தேன். ஒவ்வொருவரும் தன் வேலையில் மும்முரம்.",
        "யாரும் அவசரப்படவில்லை. ஆனாலும் எல்லாம் நடந்தது. மெதுவாக இருப்பதும் ஒரு அழகு.",
      ],
      en: [
        "The streets of Madurai smelled of jasmine.",
        "I sat high on a gopuram and watched the city wake up, everyone busy with their work.",
        "No one rushed, yet everything got done. Going slowly has its own beauty.",
      ],
    },
    question: { ta: "இன்று எதை மெதுவாக, கவனமாகச் செய்தீர்கள்?", en: "What did you do slowly and carefully today?" },
  },
  {
    key: "thanjavur",
    ta: "தஞ்சாவூர்",
    en: "Thanjavur",
    story: {
      ta: [
        "தஞ்சைப் பெரிய கோயிலின் நிழலில் ஓய்வெடுத்தேன்.",
        "ஆயிரம் ஆண்டுகள் நிற்கும் கல், ஒவ்வொரு கல்லாக அடுக்கிக் கட்டியது என்று நினைத்தபோது வியப்பாக இருந்தது.",
        "நீங்களும் தினமும் ஒரு கல்லை வைக்கிறீர்கள். அது ஒருநாள் உயரமாக நிற்கும்.",
      ],
      en: [
        "I rested in the shade of Thanjavur's great temple.",
        "Stone that has stood a thousand years was laid one block at a time. That amazed me.",
        "You lay one block every day too. One day it will stand tall.",
      ],
    },
    question: { ta: "நீங்கள் மெல்ல மெல்லக் கட்டி வரும் ஒரு பழக்கம் எது?", en: "Which habit are you building one block at a time?" },
  },
  {
    key: "kodaikanal",
    ta: "கொடைக்கானல்",
    en: "Kodaikanal",
    story: {
      ta: [
        "கொடைக்கானல் மலையில் மேகங்கள் என் இறகுகளைத் தொட்டுச் சென்றன.",
        "குளிர் காற்றில் ஏரி அமைதியாக இருந்தது. நானும் கொஞ்ச நேரம் எதுவும் செய்யாமல் இருந்தேன்.",
        "சில நேரம் ஓய்வும் ஒரு நல்ல வேலைதான்.",
      ],
      en: [
        "Up in the Kodaikanal hills, clouds brushed past my feathers.",
        "The lake lay still in the cool air, and for a while I did nothing at all.",
        "Sometimes resting is good work too.",
      ],
    },
    question: { ta: "உங்களுக்கு உண்மையான ஓய்வு தருவது எது?", en: "What gives you real rest?" },
  },
  {
    key: "rameswaram",
    ta: "ராமேஸ்வரம்",
    en: "Rameswaram",
    story: {
      ta: [
        "பாம்பன் பாலத்தின் மேல் பறந்தேன். கீழே நீல நீர், மேலே நீல வானம்.",
        "ஒரு மீனவக் குடும்பம் வலைகளை ஒன்றாக இழுத்துக்கொண்டிருந்தது.",
        "தனியாக இழுத்தால் கனம். சேர்ந்து இழுத்தால் பாட்டு.",
      ],
      en: [
        "I flew over the Pamban bridge, blue water below and blue sky above.",
        "A fishing family was pulling in their nets together.",
        "Alone, a net is heavy. Together, it becomes a song.",
      ],
    },
    question: { ta: "இந்த வாரம் உங்களுக்குத் துணையாக இருந்தவர் யார்?", en: "Who stood by you this week?" },
  },
  {
    key: "kanyakumari",
    ta: "கன்னியாகுமரி",
    en: "Kanyakumari",
    story: {
      ta: [
        "கன்னியாகுமரியில் மூன்று கடல்கள் சந்திக்கும் இடத்தில் சூரிய உதயம் பார்த்தேன்.",
        "நேற்று எப்படி இருந்தாலும், சூரியன் இன்றும் புதிதாக எழுந்தது.",
        "ஒவ்வொரு காலையும் ஒரு புதிய தொடக்கம். உங்களுக்கும்தான்.",
      ],
      en: [
        "At Kanyakumari, where three seas meet, I watched the sun rise.",
        "Whatever yesterday was, the sun came up fresh again today.",
        "Every morning is a new start. For you too.",
      ],
    },
    question: { ta: "நாளை புதிதாக எதைத் தொடங்க விரும்புகிறீர்கள்?", en: "What would you like to start fresh tomorrow?" },
  },
  {
    key: "pichavaram",
    ta: "பிச்சாவரம்",
    en: "Pichavaram",
    story: {
      ta: [
        "பிச்சாவரம் அலையாத்திக் காட்டில் ஒரு சின்னப் படகின் மேல் உட்கார்ந்து பயணம் செய்தேன்.",
        "வேர்கள் தண்ணீருக்குள் பின்னிப் பிணைந்து, புயலிலும் மரங்களைத் தாங்கி நின்றன.",
        "வெளியில் தெரியாத வேர்கள்தான் நம்மைத் தாங்குகின்றன.",
      ],
      en: [
        "In the Pichavaram mangroves, I rode along on a little boat.",
        "Roots wove together under the water, holding the trees up even in storms.",
        "It is the roots no one sees that hold us steady.",
      ],
    },
    question: { ta: "உங்களைத் தாங்கும் 'வேர்' எது?", en: "What are the roots that hold you steady?" },
  },
  {
    key: "vayal",
    ta: "கிராம வயல்",
    en: "Village fields",
    story: {
      ta: [
        "ஒரு கிராமத்து வயலில் பச்சை நெற்கதிர்கள் காற்றில் ஆடின.",
        "ஒரு பாட்டி எனக்குக் கொஞ்சம் நெல் கொடுத்தார். \"பொறுமையா இருந்தா எல்லாம் விளையும்\" என்றார்.",
        "விதை இன்று விதைத்தால், அறுவடை ஒருநாள் நிச்சயம்.",
      ],
      en: [
        "In a village field, green paddy swayed in the wind.",
        "A paati gave me a few grains. \"Be patient and everything grows,\" she said.",
        "Sow a seed today, and the harvest will surely come.",
      ],
    },
    question: { ta: "இன்று நீங்கள் விதைத்த சின்ன விதை எது?", en: "What small seed did you sow today?" },
  },
  {
    key: "mamallapuram",
    ta: "மாமல்லபுரம்",
    en: "Mamallapuram",
    story: {
      ta: [
        "மாமல்லபுரத்தின் கடற்கரைக் கோயிலில் காற்று உப்பு வாசத்துடன் வீசியது.",
        "கல்லில் செதுக்கிய யானைகள், மான்கள், சிற்பியின் பொறுமையைச் சொல்லின.",
        "ஒவ்வொரு உளி அடியும் சின்னது. சேர்ந்தால் அது கலை.",
      ],
      en: [
        "At Mamallapuram's shore temple, the wind smelled of salt.",
        "Elephants and deer carved in stone told of the sculptor's patience.",
        "Each strike of the chisel is small. Together they make art.",
      ],
    },
    question: { ta: "இன்று உங்களைப் பெருமைப்படுத்திய சின்ன விஷயம் எது?", en: "What small thing made you proud today?" },
  },
  {
    key: "nilgiris",
    ta: "நீலகிரி",
    en: "Nilgiris",
    story: {
      ta: [
        "நீலகிரியின் தேயிலைத் தோட்டங்களில் பச்சை அலைகள் போல வரிசைகள்.",
        "மலை ரயில் மெதுவாக ஏறியது. அவசரமில்லை, ஆனால் நிச்சயமாக மேலே சென்றது.",
        "மெதுவாகப் போனாலும் நின்றுவிடாமல் போவதுதான் முக்கியம்.",
      ],
      en: [
        "In the Nilgiris, tea rows rolled like green waves.",
        "The mountain train climbed slowly. No hurry, but it surely went up.",
        "Going slowly is fine. What matters is not stopping.",
      ],
    },
    question: { ta: "மெதுவாக இருந்தாலும் நீங்கள் தொடர்ந்து செய்யும் ஒன்று எது?", en: "What do you keep doing, even if slowly?" },
  },
];

export function placeByKey(key: string): Place | undefined {
  return PLACES.find((p) => p.key === key);
}

/** Next place: the first one not yet collected, then cycle. */
export function nextPlace(collected: string[], journeysDone: number): Place {
  const fresh = PLACES.find((p) => !collected.includes(p.key));
  return fresh ?? PLACES[journeysDone % PLACES.length];
}
