import { createHmac, timingSafeEqual } from "crypto";
import type { NextApiRequest, NextApiResponse } from "next";

// Hands out the CV only to visitors who passed the Turnstile check on /cv:
//   POST  verifies the check, sets a short-lived signed pass cookie and redirects to GET.
//   GET   streams the PDF to holders of a valid pass, and sends everyone else to /cv.
// The file's own address (RESUME_URL_*) stays on the server and must never get a NEXT_PUBLIC_ prefix.

const PASS_COOKIE = "cv_pass";
/** Long enough to reload or download the PDF, short enough that a copied cookie is of little use. */
const PASS_SECONDS = 600;
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

type Lang = "nl" | "en";

const sign = (expires: string, secret: string) => createHmac("sha256", secret).update(`${PASS_COOKIE}:${expires}`).digest("hex");

const createPass = (secret: string) => {
    const expires = String(Math.floor(Date.now() / 1000) + PASS_SECONDS);
    return `${expires}.${sign(expires, secret)}`;
};

const isValidPass = (pass: string | undefined, secret: string) => {
    const [expires, signature] = (pass || "").split(".");
    if (!expires || !signature) { return false; }
    const given = Buffer.from(signature);
    const expected = Buffer.from(sign(expires, secret));
    return given.length === expected.length && timingSafeEqual(given, expected) && Number(expires) > Date.now() / 1000;
};

const passedCheck = async (token: unknown, secret: string) => {
    if (typeof token !== "string" || !token) { return false; }
    const response = await fetch(VERIFY_URL, {
        method: "POST",
        body: new URLSearchParams({ secret, response: token }),
        signal: AbortSignal.timeout(8000),
    });
    const result = await response.json();
    return result.success === true;
};

/** A Google Drive share link opens a viewer page; this is the address of the file itself. Other URLs pass through. */
const toFileUrl = (url: string) => {
    const driveId = url.match(/drive\.google\.com\/file\/d\/([^/?]+)/)?.[1];
    return driveId ? `https://drive.google.com/uc?export=download&id=${driveId}` : url;
};

const fetchPdf = async (url: string) => {
    const response = await fetch(toFileUrl(url), { signal: AbortSignal.timeout(8000) });
    const file = Buffer.from(await response.arrayBuffer());
    // Drive answers with an HTML page when a file is gone or no longer shared.
    if (!response.ok || file.subarray(0, 5).toString() !== "%PDF-") { throw new Error(`no PDF (status ${response.status})`); }
    return file;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");

    const lang: Lang = req.query.lang === "en" ? "en" : "nl";
    const checkPage = lang === "en" ? "/en/cv" : "/cv";
    const secret = process.env.TURNSTILE_SECRET_KEY;
    const resumeUrl = (lang === "en" && process.env.RESUME_URL_EN) || process.env.RESUME_URL_NL;

    if (req.method !== "GET" && req.method !== "POST") {
        res.setHeader("Allow", "GET, POST");
        return res.status(405).end();
    }

    // Without configuration the CV stays closed rather than open.
    if (!secret || !resumeUrl) {
        console.error("CV: TURNSTILE_SECRET_KEY or RESUME_URL_NL is not set");
        return res.redirect(303, `${checkPage}?error=1`);
    }

    try {
        if (req.method === "POST") {
            if (!await passedCheck(req.body?.["cf-turnstile-response"], secret)) {
                return res.redirect(303, `${checkPage}?error=1`);
            }
            const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
            res.setHeader("Set-Cookie", `${PASS_COOKIE}=${createPass(secret)}; Path=/api/resume; Max-Age=${PASS_SECONDS}; HttpOnly; SameSite=Lax${secure}`);
            return res.redirect(303, `/api/resume?lang=${lang}`);
        }

        if (!isValidPass(req.cookies[PASS_COOKIE], secret)) { return res.redirect(303, checkPage); }

        const file = await fetchPdf(resumeUrl);
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `inline; filename="CV-Lars-Walraevens.pdf"`);
        return res.status(200).send(file);
    } catch (error) {
        console.error("CV:", error instanceof Error ? error.message : error);
        return res.redirect(303, `${checkPage}?error=1`);
    }
}
