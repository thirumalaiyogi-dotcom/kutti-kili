"use client";

import Link from "next/link";
import { useT } from "@/lib/useT";
import { CalmHeader } from "@/components/CalmHeader";

const COPY = {
  ta: {
    title: "தனியுரிமை",
    updated: "கடைசியாக மாற்றியது: 12 டிசம்பர் 2026",
    sections: [
      ["📱 உங்கள் போனில் மட்டும்", "பெயர், கிளியின் பெயர், இலக்குகள், மனநிலை, குறிப்புகள், நன்றி, தேர்வு தேதிகள், அஞ்சல் அட்டைகள் எல்லாம் உங்கள் போனின் browser-ல் (localStorage) மட்டுமே சேமிக்கப்படுகின்றன. நாங்கள் அவற்றைப் பார்க்க முடியாது."],
      ["🚫 விளம்பரம் இல்லை, tracking இல்லை", "விளம்பரங்கள், analytics, tracking cookies எதுவும் இல்லை. உங்கள் தகவலை யாருக்கும் விற்பதில்லை."],
      ["💳 ₹99 செலுத்தும்போது", "பணம் Razorpay வழியாகச் செல்கிறது. உங்கள் UPI/கார்டு விவரங்கள் Razorpay-இடம் மட்டுமே இருக்கும். நாங்கள் Payment ID-ஐ மட்டும் சரிபார்த்து, unlock-ஐ உங்கள் போனில் சேமிக்கிறோம்."],
      ["🤝 நண்பர்கள்", "இப்போது நண்பர்கள் பகுதி மாதிரி நண்பர்களுடன் மட்டும் இயங்குகிறது. உண்மையான நண்பர்கள் வரும்போது, தயாராக வைத்த vibes மட்டுமே பகிரப்படும்; உங்கள் குறிப்புகள், மனநிலை விவரங்கள் ஒருபோதும் பகிரப்படாது."],
      ["🔔 நினைவூட்டல்கள்", "நினைவூட்டல்கள் உங்கள் போனிலேயே தயாராகின்றன. Calendar file உங்கள் போனிலேயே உருவாகிறது."],
      ["🗑️ உங்கள் கட்டுப்பாடு", "அமைப்புகள் > உங்கள் தகவல்: எல்லாவற்றையும் JSON-ஆகப் பதிவிறக்கலாம் அல்லது ஒரே தட்டில் அழிக்கலாம்."],
      ["🧒 வயது", "குட்டி கிளி 13 வயதுக்கு மேற்பட்டவர்களுக்கானது. இது மருத்துவ சிகிச்சைக்கு மாற்று அல்ல. கஷ்டமான நேரத்தில் உதவி எண்களை அழையுங்கள்."],
    ],
    help: "🤝 உதவி எண்கள்",
  },
  en: {
    title: "Privacy",
    updated: "Last updated: 12 December 2026",
    sections: [
      ["📱 Only on your phone", "Your name, Kili's name, goals, moods, notes, thanks, exam dates and postcards are saved only in this phone's browser (localStorage). We can't see them."],
      ["🚫 No ads, no tracking", "No ads, no analytics, no tracking cookies. We never sell your data."],
      ["💳 When you pay ₹99", "Payment goes through Razorpay. Your UPI/card details stay with Razorpay. We only check the Payment ID and save the unlock on your phone."],
      ["🤝 Friends", "Right now the friends area runs with sample friends only. When real friends arrive, only preset vibes are shared; your notes and mood details are never shared."],
      ["🔔 Reminders", "Reminders are planned on your phone. The calendar file is made on your phone too."],
      ["🗑️ You're in control", "Settings > Your data: download everything as JSON, or delete it all in one tap."],
      ["🧒 Age", "Kutti Kili is for people 13 and older. It is not a replacement for medical care. On a hard day, please call a helpline."],
    ],
    help: "🤝 Helplines",
  },
} as const;

export default function Privacy() {
  const { t, lang } = useT();
  const c = COPY[lang];
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-12 pt-[max(1rem,env(safe-area-inset-top))]">
      <CalmHeader title={c.title} back={t.back2} href="/settings#data" />
      <p className="mt-1 text-sm text-ink-2">{c.updated}</p>
      <div className="mt-4 grid gap-3">
        {c.sections.map(([h, body]) => (
          <section key={h} className="rounded-card border-2 border-line bg-surface p-4">
            <h2 className="text-lg font-bold text-ink">{h}</h2>
            <p className="mt-1 text-ink">{body}</p>
          </section>
        ))}
      </div>
      <Link href="/help" className="mt-5 flex min-h-14 items-center justify-center rounded-full bg-leaf text-lg font-semibold text-leaf-ink">
        {c.help}
      </Link>
    </main>
  );
}
