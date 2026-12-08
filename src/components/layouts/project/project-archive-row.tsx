import { useAppStore } from "@/components/utils/appStore";
import { ProjectDataItem } from "@/components/utils/types/types";
import Image from "next/image";
import Link from "next/link";

interface ProjectArchiveRowProps {
    data: ProjectDataItem;
}

/** Compact row for older projects: a small thumbnail, name and tags, no excerpt. */
export default function ProjectArchiveRow(props: ProjectArchiveRowProps) {
    // # STORE
    const appStore = useAppStore();

    const project = props.data;

    return <Link
        href={`/projects/${project.code}`}
        id={`project-${project.code}`}
        onClick={() => appStore.setDisabledFade(true)}
        className="group flex items-center gap-4 lg:gap-6 py-4 lg:py-5 border-b border-line2"
    >
        <div className="relative shrink-0 w-24 lg:w-32 aspect-[16/9] overflow-hidden bg-raised">
            <Image
                src={`/img/${project.code}/teaser.png`}
                fill
                sizes="128px"
                alt=""
                className="object-cover object-top opacity-70 transition-opacity duration-300 group-hover:opacity-100"
            />
        </div>
        <div className="min-w-0 flex-1">
            <h3 className="font-display text-[clamp(1.25rem,2vw,1.6rem)] text-bone">{project.name}</h3>
            {project.tags.length > 0 &&
                <p className="label !text-[0.68rem] text-faint mt-1 truncate">{project.tags.slice(0, 3).join(" · ")}</p>
            }
        </div>
        <span className="text-muted transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">&rarr;</span>
    </Link>
}
