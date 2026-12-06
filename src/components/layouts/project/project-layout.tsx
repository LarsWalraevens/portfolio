import Seo, { SITE_NAME, toMetaDescription } from "@/components/utils/seo";
import { ProjectDataItem } from "@/components/utils/types/types";
import useTranslation from "next-translate/useTranslation";
import Link from "next/link";
import ContactSection from "../sections/contact";

interface ProjectLayoutProps {
    data: ProjectDataItem;
    children: any;
}

export default function ProjectLayout(props: ProjectLayoutProps) {
    // # UTILS
    const { t } = useTranslation('common');

    return <>
        <Seo
            title={`${props.data.name} | ${SITE_NAME}`}
            description={toMetaDescription(t(props.data.description_short))}
            path={`/projects/${props.data.code}`}
        />
        <div className="min-h-[50vh]">
            <div className="shell pt-10 max-lg:pt-6">
                <Link href={`/#project-${props.data.code}`} className="link-arrow label text-muted hover:text-bone">
                    <span className="arrow inline-block rotate-180" aria-hidden="true">&rarr;</span>
                    {t("main_back")}
                </Link>
            </div>
            {props.children}
        </div>

        <ContactSection />
    </>
}