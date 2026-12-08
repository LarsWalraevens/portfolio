import projects from '@/assets/data/projects.json';
import { ProjectDataItem } from "@/components/utils/types/types";
import useTranslation from "next-translate/useTranslation";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import ProjectArchiveRow from "../project/project-archive-row";
import ProjectTeaser from "../project/project-teaser";
import { HomeSectionProps } from './home-hero';

const visibleProjects = (projects as unknown as Array<ProjectDataItem>)
    .filter((x) => !x.disabled && x.isPublic)
    .sort((a, b) => a.sort - b.sort);

// Current work gets the full showcase; archived projects wait behind a toggle.
const featuredProjects = visibleProjects.filter((x) => !x.archived);
const archivedProjects = visibleProjects.filter((x) => x.archived);

export default function HomeProjectsSection(props: HomeSectionProps) {
    // # CLIENT STATES
    const [showArchive, setShowArchive] = useState(false);

    // # UTILS
    const { t } = useTranslation('common');
    const router = useRouter();

    // "Back" from an archived project links to /#project-<code>: open the archive so that row can be scrolled to.
    useEffect(() => {
        const hash = router.asPath.split("#")[1];
        if (archivedProjects.some((x) => hash === `project-${x.code}`)) { setShowArchive(true); }
    }, [router.asPath]);

    return <section id="projects" className="py-[clamp(64px,9vw,112px)]">
        <div className="shell">
            {/* Centered, stacked opener: the showcase gets the biggest section title on the page. */}
            <div data-reveal className="flex flex-col items-center text-center mb-[clamp(48px,7vw,96px)]">
                <span className="diamond !w-[10px] !h-[10px] mr-3 mb-2" aria-hidden="true" />
                <h2 className="font-display text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.9] text-bone">{t("section_projects_title")}</h2>
                <p className="text-muted text-[clamp(1.05rem,1.4vw,1.2rem)] max-w-[44ch] mt-6">{t("section_projects_description")}</p>
            </div>
            <div className="flex flex-col">
                {featuredProjects.map((project, i) => <ProjectTeaser
                    key={project.code}
                    data={project}
                    index={i + 1}
                    total={featuredProjects.length}
                    flip={i % 2 === 1}
                />)}
            </div>
            {archivedProjects.length > 0 &&
                <div className="mt-[clamp(48px,7vw,96px)] lg:mt-0">
                    <div data-reveal className="flex justify-center">
                        <button
                            type="button"
                            className="btn"
                            aria-expanded={showArchive}
                            aria-controls="projects-archive"
                            onClick={() => setShowArchive((open) => !open)}
                        >
                            {showArchive ? t("section_projects_archive_hide") : t("section_projects_archive_show")}{" "}
                            <span className="text-faint">({archivedProjects.length})</span>
                            <span aria-hidden="true" className={`transition-transform duration-200 ${showArchive ? "rotate-180" : ""}`}>&darr;</span>
                        </button>
                    </div>
                    {/* Kept in the HTML while collapsed, so the links stay crawlable. */}
                    <div id="projects-archive" hidden={!showArchive} className="mt-10 lg:mt-14">
                        <ul className="border-t border-line2">
                            {archivedProjects.map((project) => <li key={project.code}><ProjectArchiveRow data={project} /></li>)}
                        </ul>
                    </div>
                </div>
            }
        </div>
    </section>
}
