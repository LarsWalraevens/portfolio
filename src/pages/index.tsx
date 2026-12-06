import ContactSection from '@/components/layouts/sections/contact';
import HomeAboutSection from '@/components/layouts/sections/home-about';
import HomeHeroSection from '@/components/layouts/sections/home-hero';
import HomeProjectsSection from '@/components/layouts/sections/home-projects';
import Seo, { SITE_NAME, SITE_URL } from '@/components/utils/seo';
import i18n from '../../i18n.json';
import useTranslation from 'next-translate/useTranslation';
import { useEffect } from 'react';
import { useRouter } from "next/router";
import { animateScroll } from "react-scroll";

/** Person + WebSite JSON-LD, so search engines can tie "lwrs" to Lars Walraevens and this site. */
const structuredData = (description: string) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Lars Walraevens",
      alternateName: "lwrs",
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/og-image.png`,
      jobTitle: "Full-stack developer",
      description,
      address: { "@type": "PostalAddress", addressLocality: "Mechelen", addressCountry: "BE" },
      knowsAbout: ["Agentic coding", "Claude Code", "Codex", "React", "Next.js", "TypeScript", ".NET", "Azure"],
      sameAs: [process.env.NEXT_PUBLIC_URL_GITHUB, process.env.NEXT_PUBLIC_URL_LINKEDIN].filter(Boolean),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: ["lwrs.be", "Lars Walraevens"],
      url: `${SITE_URL}/`,
      inLanguage: i18n.locales,
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ],
});

export default function Home() {
  // # UTILS
  const { t } = useTranslation('common');
  const router = useRouter();

  useEffect(() => {
    if (router.asPath !== router.route) {
      setTimeout(() => {
        const element = document.getElementById(router.asPath.replace("/#", ""));

        if (!element) { return }
        const yOffset = -80; // clear the sticky header
        const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;

        animateScroll.scrollTo(y, {
          duration: 0
        });

      }, 70);
    }
  }, [router.asPath]);


  return (
    <>
      <Seo title={t("seo_title")} description={t("seo_description")} path="/">
        <script
          key="ld-json"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(t("seo_person_description"))) }}
        />
      </Seo>
      <div className="h-full">
        <main>
          <HomeHeroSection />
          <div>
              <HomeAboutSection />
              <HomeProjectsSection />
              <ContactSection />
          </div>
        </main>
      </div>
    </>
  )
}