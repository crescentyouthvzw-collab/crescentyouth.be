(() => {
    'use strict';

    const langButtons = document.querySelectorAll('.lang-option');
    const languages = ['nl', 'en', 'fr', 'ar'];
    let currentLang = localStorage.getItem('siteLang') || 'nl';

    const translations = {
        nl: {
            nav_home: "Home",
            nav_activities: "Activiteiten",
            nav_events: "Events",
            nav_membership: "Lidmaatschap",
            nav_donate: "Doneren",
            nav_faq: "FAQ",
            nav_join: "Lid worden",
            nav_contact: "Contact",
            hero_kicker: "Afgelopen sport- en sociaal event",
            hero_categories: "SPORT • SPEL • VERBINDING",
            event_date: "Zondag 29 november 2026",
            view_details: "Bekijk de terugblik",
            about_kicker: "Crescent Youth vzw",
            about_title: "Meer dan sport. Samen verbinden.",
            about_text: "Op 29 november 2026 kwamen jongeren samen in Buurtcentrum Xaverianen in Brugge voor groepsspellen, teamuitdagingen en sport.",
            label_date: "Datum",
            label_time: "Tijd",
            label_venue: "Locatie",
            privacy_link: "privacybeleid",
            values_kicker: "Onze waarden",
            values_title: "Respect. Plezier. Verbinding.",
            values_text: "Iedereen verdient een warme en veilige omgeving. We verwachten respect voor elkaar, persoonlijke grenzen en de afspraken van de organisatoren.",
            questions: "Vragen? Contacteer ons",
            footer_about: "Wij verbinden jongeren van alle achtergronden via educatie, sport en inspirerende activiteiten.",
            footer_links: "Snelle links",
            footer_contact: "Contact",
            terms: "Algemene voorwaarden",
            all_past: "Alle afgelopen events",
            status_label: "Inschrijving",
            status_closed: "Gesloten",
            programme: "Programma",
            welcome: "Het onthaal begon om 12:30.",
            games: "Groepsspellen en teamuitdagingen",
            sport: "Sport in aparte zones voor jongens en meisjes"
        },
        en: {
            nav_home: "Home",
            nav_activities: "Activities",
            nav_events: "Events",
            nav_membership: "Membership",
            nav_donate: "Donate",
            nav_faq: "FAQ",
            nav_join: "Join us",
            nav_contact: "Contact",
            hero_kicker: "Past sports and social event",
            hero_categories: "SPORTS • GAMES • CONNECTIONS",
            event_date: "Sunday, 29 November 2026",
            view_details: "View event recap",
            about_kicker: "Crescent Youth vzw",
            about_title: "More than sports. A place to connect.",
            about_text: "On 29 November 2026, young people met at Buurtcentrum Xaverianen in Bruges for group games, team challenges and sports.",
            label_date: "Date",
            label_time: "Time",
            label_venue: "Venue",
            privacy_link: "privacy policy",
            values_kicker: "Our values",
            values_title: "Respect. Fun. Connection.",
            values_text: "Everyone deserves a warm, welcoming space. Please respect each other, personal boundaries and the organisers’ guidance.",
            questions: "Questions? Contact us",
            footer_about: "We connect young people from all backgrounds through education, sport and inspiring activities.",
            footer_links: "Quick links",
            footer_contact: "Contact",
            terms: "Terms and conditions",
            all_past: "All past events",
            status_label: "Registration",
            status_closed: "Closed",
            programme: "Programme",
            welcome: "Doors opened at 12:30.",
            games: "Group games and team challenges",
            sport: "Sports in separate areas for boys and girls"
        },
        fr: {
            nav_home: "Accueil",
            nav_activities: "Activités",
            nav_events: "Événements",
            nav_membership: "Adhésion",
            nav_donate: "Faire un don",
            nav_faq: "FAQ",
            nav_join: "Nous rejoindre",
            nav_contact: "Contact",
            hero_kicker: "Événement sportif et social passé",
            hero_categories: "SPORT • JEUX • RENCONTRES",
            event_date: "Dimanche 29 novembre 2026",
            view_details: "Voir le récapitulatif",
            about_kicker: "Crescent Youth vzw",
            about_title: "Plus que du sport. Un lieu de rencontre.",
            about_text: "Le 29 novembre 2026, des jeunes se sont retrouvés au Buurtcentrum Xaverianen à Bruges pour des jeux de groupe, des défis en équipe et du sport.",
            label_date: "Date",
            label_time: "Heure",
            label_venue: "Lieu",
            privacy_link: "politique de confidentialité",
            values_kicker: "Nos valeurs",
            values_title: "Respect. Plaisir. Rencontres.",
            values_text: "Chacun mérite un cadre chaleureux. Respecte les autres, leurs limites personnelles et les consignes des organisateurs.",
            questions: "Des questions ? Contacte-nous",
            footer_about: "Nous réunissons des jeunes de tous horizons grâce à l’éducation, au sport et à des activités inspirantes.",
            footer_links: "Liens rapides",
            footer_contact: "Contact",
            terms: "Conditions générales",
            all_past: "Tous les événements passés",
            status_label: "Inscription",
            status_closed: "Clôturée",
            programme: "Programme",
            welcome: "L’accueil a commencé à 12 h 30.",
            games: "Jeux de groupe et défis en équipe",
            sport: "Sport dans des espaces séparés pour les garçons et les filles"
        },
        ar: {
            nav_home: "الرئيسية",
            nav_activities: "الأنشطة",
            nav_events: "الفعاليات",
            nav_membership: "العضوية",
            nav_donate: "تبرع",
            nav_faq: "الأسئلة الشائعة",
            nav_join: "انضم إلينا",
            nav_contact: "اتصل بنا",
            hero_kicker: "فعالية رياضية واجتماعية سابقة",
            hero_categories: "رياضة • ألعاب • تعارف",
            event_date: "الأحد 29 نوفمبر 2026",
            view_details: "عرض ملخص الفعالية",
            about_kicker: "Crescent Youth vzw",
            about_title: "أكثر من رياضة. مساحة للتواصل.",
            about_text: "في 29 نوفمبر 2026، اجتمع الشباب في مركز Xaverianen في بروج للمشاركة في ألعاب جماعية وتحديات بين الفرق وأنشطة رياضية.",
            label_date: "التاريخ",
            label_time: "الوقت",
            label_venue: "المكان",
            privacy_link: "سياسة الخصوصية",
            values_kicker: "قيمنا",
            values_title: "الاحترام. المتعة. التواصل.",
            values_text: "يستحق الجميع بيئة دافئة وآمنة. نرجو احترام الآخرين وحدودهم الشخصية وتعليمات المنظمين.",
            questions: "لديك سؤال؟ تواصل معنا",
            footer_about: "نجمع الشباب من خلفيات مختلفة عبر التعليم والرياضة والأنشطة الملهمة.",
            footer_links: "روابط سريعة",
            footer_contact: "اتصل بنا",
            terms: "الشروط والأحكام",
            all_past: "جميع الفعاليات السابقة",
            status_label: "التسجيل",
            status_closed: "مغلق",
            programme: "البرنامج",
            welcome: "بدأ الاستقبال الساعة 12:30.",
            games: "ألعاب جماعية وتحديات بين الفرق",
            sport: "أنشطة رياضية في مساحات منفصلة للفتيان والفتيات"
        }
    };

    function setLanguage(lang) {
        currentLang = languages.includes(lang) ? lang : 'nl';
        document.documentElement.lang = currentLang;
        document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const translated = translations[currentLang]?.[el.dataset.i18n];
            if (translated) el.textContent = translated;
        });
        langButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.lang === currentLang));
        localStorage.setItem('siteLang', currentLang);
    }

    langButtons.forEach(btn => btn.addEventListener('click', () => setLanguage(btn.dataset.lang)));
    const menu = document.getElementById('mobile-menu');
    const nav = document.getElementById('main-nav');
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || menu?.getAttribute('aria-expanded') !== 'true') return;
        menu.click();
        menu.focus();
    });
    menu?.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        menu.setAttribute('aria-expanded', String(open));
    });
    document.querySelectorAll('#nav-links a').forEach(link => link.addEventListener('click', () => {
        nav.classList.remove('open');
        menu.setAttribute('aria-expanded', 'false');
    }));
    window.addEventListener('scroll', () => document.querySelector('.navbar')?.classList.toggle('scrolled', window.scrollY > 40));

    setLanguage(currentLang);
})();
