import React from 'react';
import {
    IoRocketOutline,
    IoFlashOutline,
    IoWalletOutline,
    IoPeopleOutline,
    IoMailOutline,
    IoChevronForward
} from 'react-icons/io5';
import { FadeUp } from '../components/AppleMotion';
import EditorialPageHeader from '../components/EditorialPageHeader';

export default function Partners() {
    const benefits = [
        {
            icon: IoFlashOutline,
            title: 'Azonnali Megjelenés',
            desc: 'Eseményed percek alatt kikerül a visitkoszeg programajánlójába, ahol a leginkább érdekelt közönség látja.',
            color: 'bg-brand text-gold-light border border-gold/30'
        },
        {
            icon: IoWalletOutline,
            title: 'Zéró Kockázat, Tiszta Siker',
            desc: 'Nincs havidíj vagy rejtett költség – mi csak akkor kérünk jutalékot, ha neked is bevételt hoztunk. Nincs veszítenivalód!',
            color: 'bg-emerald-600 text-white'
        },
        {
            icon: IoRocketOutline,
            title: 'Rugalmas Beléptetés',
            desc: 'Használd a saját mobilod a szkenneléshez, vagy bérelj tőlünk professzionális eszközöket a helyszíni jegykezeléshez – mi mindenre tudunk megoldást.',
            color: 'bg-brand text-gold-light border border-gold/30'
        },
        {
            icon: IoFlashOutline,
            title: 'Gondtalan Ügyintézés',
            desc: 'Felejtsd el a bonyolult adminisztrációt: mi mindent elvégzünk helyetted. Az esemény feltöltésétől a jegyek generálásáig minden automatikusan történik.',
            color: 'bg-gold text-brand-deep'
        }
    ];

    return (
        <div className="min-h-screen bg-transparent dark:bg-surface-dark text-slate-900 dark:text-white pt-4 pb-32">
            {/* ATMOSPHERE */}
            <div className="fixed inset-0 opacity-[0.03] bg-[url('/noise.svg')] mix-blend-overlay pointer-events-none"></div>

            {/* HEADER */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-14">
                <EditorialPageHeader
                    title="Partnereink"
                    eyebrow="Együttműködés"
                    image="/images/jurisics_ter.jpg"
                    backTo="/info"
                />

                <FadeUp className="text-center pt-6 pb-4">
                    <div className="inline-block px-4 py-1.5 rounded-full bg-gold/15 dark:bg-gold/20 border border-gold/30 mb-6">
                        <span className="text-xs font-bold uppercase tracking-widest text-gold-text dark:text-gold-light">
                            Partnerségi Program
                        </span>
                    </div>

                    <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-6 leading-[0.95]">
                        A rendezvényed a <br />
                        <span className="text-brand dark:text-gold-light">város zsebében.</span>
                    </h2>

                    <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
                        Hirdesd meg eseményed Kőszeg digitális központjában, és hagyd, hogy mi elvégezzük a jegyértékesítési munkát helyetted. Neked az egészhez csak egy mobiltelefonra van szükséged!
                    </p>
                </FadeUp>
            </div>

            {/* BENEFITS GRID */}
            <section className="max-w-5xl mx-auto px-4 sm:px-6 grid md:grid-cols-2 gap-6 mb-20">
                {benefits.map((benefit, idx) => (
                    <FadeUp key={idx} delay={idx * 0.1}>
                        <div className="h-full p-7 sm:p-8 rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 shadow-card hover:shadow-floating transition-all group">
                            <div className={`w-12 h-12 rounded-xl ${benefit.color} flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300 shadow-sm`}>
                                <benefit.icon className="text-2xl" />
                            </div>
                            <h3 className="text-2xl font-bold mb-3 text-slate-900 dark:text-white">{benefit.title}</h3>
                            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                                {benefit.desc}
                            </p>
                        </div>
                    </FadeUp>
                ))}
            </section>

            {/* TECH HIGHLIGHT */}
            <section className="max-w-5xl mx-auto px-4 sm:px-6 mb-20">
                <FadeUp className="relative overflow-hidden rounded-2xl bg-brand-deep text-white border border-gold/25 shadow-card p-8 sm:p-12 md:p-16 text-center">
                    {/* Abstract background */}
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-gold/20 to-transparent pointer-events-none"></div>

                    <div className="relative z-10">
                        <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">Korszerű technika, <br />zéró nehézség.</h2>
                        <p className="text-base sm:text-lg text-white/75 mb-10 max-w-xl mx-auto">
                            A visitkoszeg jegyrendszere nem csak jegyet ad: élményt nyújt. Apple Wallet és Google Wallet támogatás, QR-kódos PDF-ek és villámgyors mobil szkenner – mindezt extra beruházás nélkül.
                        </p>

                        <div className="flex flex-wrap justify-center gap-3">
                            <div className="px-5 py-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                                <IoPeopleOutline className="text-xl text-gold-light" />
                                <span className="text-sm font-semibold text-white/85">Korlátlan terhelhetőség, 1mp-es validáció</span>
                            </div>
                            <div className="px-5 py-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                                <IoFlashOutline className="text-xl text-gold-light" />
                                <span className="text-sm font-semibold text-white/85">Komplex automata háttérrendszer</span>
                            </div>
                            <div className="px-5 py-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                                <IoRocketOutline className="text-xl text-emerald-400" />
                                <span className="text-sm font-semibold text-white/85">Nulla hardverigény – csak a mobilod</span>
                            </div>
                        </div>
                    </div>
                </FadeUp>
            </section>

            {/* CTA SECTION */}
            <section className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
                <FadeUp>
                    <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-slate-900 dark:text-white">Vágjunk bele együtt!</h2>
                    <p className="text-slate-600 dark:text-slate-400 mb-10 max-w-xl mx-auto">
                        Készen állsz Kőszeg legmodernebb platformjára lépni? Írj nekünk, és akár 24 órán belül kikerülhet az eseményed.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <a
                            href="mailto:koszegapp@gmail.com?subject=Partneri jelentkezés"
                            className="px-8 py-4 rounded-full bg-brand text-gold-light font-bold text-base border border-gold/30 hover:opacity-90 transition-all shadow-card flex items-center gap-2"
                        >
                            <IoMailOutline className="text-xl" />
                            Kapcsolatfelvétel
                        </a>
                        <button
                            disabled
                            className="px-8 py-4 rounded-full bg-surface-card dark:bg-surface-card-dark text-slate-400 dark:text-slate-500 border border-slate-200/80 dark:border-white/10 font-bold text-base cursor-not-allowed flex items-center gap-2"
                        >
                            Jegyrendszer megtekintése (Hamarosan)
                            <IoChevronForward />
                        </button>
                    </div>
                </FadeUp>
            </section>
        </div>
    );
}
