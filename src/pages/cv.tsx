import Seo from "@/components/utils/seo";
import useTranslation from "next-translate/useTranslation";
import Link from "next/link";
import { useRouter } from "next/router";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

interface Turnstile {
    render: (element: HTMLElement, options: Record<string, unknown>) => string | undefined;
    remove: (widgetId: string) => void;
}

/** The step before the CV: a bot check that, once passed, opens the PDF in this same tab (see api/resume). */
export default function CvPage() {
    const { t, lang } = useTranslation('common');
    const { query } = useRouter();
    const formRef = useRef<HTMLFormElement>(null);
    const widgetRef = useRef<HTMLDivElement>(null);
    const [scriptReady, setScriptReady] = useState(false);
    const [checkFailed, setCheckFailed] = useState(false);

    useEffect(() => {
        const turnstile = (window as Window & { turnstile?: Turnstile }).turnstile;
        if (!scriptReady || !turnstile || !widgetRef.current) { return; }
        const widgetId = turnstile.render(widgetRef.current, {
            sitekey: SITE_KEY,
            language: lang,
            theme: "dark",
            // The widget adds its token to the form as a hidden field.
            callback: () => formRef.current?.submit(),
            "error-callback": () => { setCheckFailed(true); },
        });
        return () => { if (widgetId) { turnstile.remove(widgetId); } };
    }, [scriptReady, lang]);

    const failed = !SITE_KEY || checkFailed || !!query.error;

    return <main className="shell py-24 min-h-[80vh]">
        <Seo title={`${t("main_my_resume")} | Lars Walraevens`} description={t("cv_description")} path="/cv">
            <meta key="robots" name="robots" content="noindex, nofollow" />
        </Seo>
        {SITE_KEY && <Script
            src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
            onReady={() => setScriptReady(true)}
            onError={() => setCheckFailed(true)}
        />}
        <h1 className="font-display text-[clamp(3rem,7vw,6rem)] text-bone">{t("main_my_resume")}</h1>
        <p className="text-muted mt-6 mb-10 max-w-[52ch]">{t("cv_description")}</p>
        <form ref={formRef} method="post" action={`/api/resume?lang=${lang}`}>
            <div ref={widgetRef} className="min-h-[65px]" />
        </form>
        <div role="alert">
            {failed && <p className="text-bone mt-6 max-w-[52ch]">{t("cv_error")}</p>}
        </div>
        {failed && <Link href="/#contact" className="btn btn-primary mt-8">{t("nav_contact")}</Link>}
    </main>
}
