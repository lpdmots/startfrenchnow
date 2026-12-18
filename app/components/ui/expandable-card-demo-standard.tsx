"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { renderStars } from "../common/CompteurIncrement";
import ComprehensionPlayer from "../comprehension/ComprehensionPlayer";
import { Exam } from "@/app/types/fide/exam";
import { isExamUnlocked } from "@/app/lib/fideAccess";
import urlFor from "@/app/lib/urlFor";
import { useSession } from "next-auth/react";
import { getFideExamProgress } from "@/app/serverActions/fideExamActions";
import { ExamLog } from "@/app/types/sfn/auth";
import { FaRegStar } from "react-icons/fa";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { RiSpeakLine } from "react-icons/ri";
import { LuFileText, LuGlasses, LuGraduationCap, LuLightbulb, LuPencil, LuVideo } from "react-icons/lu";
import DropdownMenu from "../common/DropdownMenu";
import { Link } from "@/i18n/navigation";
import clsx from "clsx";

const cloudFrontDomain = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME;

export default function ExpandableCardDemo({
    exams,
    withStars = true,
    twoColumns = false,
    hasPack = true,
    hasListening = false,
    isPreviewSection = false,
    isLargePreviewCard = false,
}: {
    exams: Exam[];
    withStars?: boolean;
    twoColumns?: boolean;
    hasPack?: boolean;
    hasListening?: boolean;
    isPreviewSection?: boolean;
    isLargePreviewCard?: boolean;
}) {
    const { data: session } = useSession();
    const [logs, setLogs] = useState<ExamLog[] | null>(null);
    const [active, setActive] = useState<(typeof exams)[number] | boolean | null>(null);

    useEffect(() => {
        (async () => {
            if (session?.user?._id) {
                const user = await getFideExamProgress(session.user._id, "pack_fide");
                setLogs(user?.learningProgress?.[0]?.examLogs || []);
            }
        })();
    }, [session]);

    const bestScoreOf = (examId: string) => logs?.find((log) => log.exam._ref === examId)?.bestScore ?? null;
    const isPlayable = (exam: Exam) => !exam.pdf && isExamUnlocked(exam, { hasPack, hasListening });
    const activeExam = active && typeof active === "object" ? active : null;
    const activeIndex = activeExam ? exams.findIndex((e) => e._id === activeExam._id) : -1;
    const nextExam = activeIndex >= 0 ? exams.slice(activeIndex + 1).find(isPlayable) : undefined;

    return (
        <>
            {activeExam && (
                <ComprehensionPlayer
                    key={activeExam._id}
                    exam={activeExam}
                    onClose={() => setActive(null)}
                    bestScore={bestScoreOf(activeExam._id)}
                    onNext={nextExam ? () => setActive(nextExam) : undefined}
                    userId={session?.user?._id}
                    setLogs={setLogs}
                />
            )}
            <div className={clsx("mx-auto w-full p-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 md:gap-4 lg:max-w-none", isPreviewSection && "!grid-cols-1")}>
                {exams.map((exam, index) => {
                    const isLocked = !isExamUnlocked(exam, { hasPack, hasListening });
                    const contentType = exam.pdf?.includes("scenarios") ? "scenarios" : exam.pdf ? "pdf" : "exam";
                    if (contentType === "exam")
                        return (
                            <ExamCard
                                key={exam._id}
                                exam={exam}
                                isLocked={isLocked}
                                setActive={setActive}
                                withStars={withStars}
                                logs={logs}
                                isLargePreviewCard={isLargePreviewCard && isPreviewSection}
                            />
                        );
                    if (contentType === "pdf") return <LinkCard key={exam._id} exam={exam} isLocked={isLocked} />;
                    return <LinkCard key={exam._id} exam={exam} isLocked={isLocked} isScenarios={true} />;
                })}
            </div>
        </>
    );
}

const ExamCard = ({
    exam,
    isLocked,
    setActive,
    withStars,
    logs,
    isLargePreviewCard,
}: {
    exam: Exam;
    isLocked: boolean;
    setActive: React.Dispatch<React.SetStateAction<Exam | boolean | null>>;
    withStars: boolean;
    logs: ExamLog[] | null;
    isLargePreviewCard?: boolean;
}) => {
    const router = useRouter();
    return (
        <motion.div
            layoutId={`card-${exam.title}-${exam._id}`}
            key={`card-${exam.title}-${exam._id}`}
            onClick={isLocked ? () => router.push("/fide/pack-fide#pack-pricing") : () => setActive(exam)}
            className={clsx(
                "group relative p-4 flex flex-col justify-between items-center hover:bg-neutral-300 bg-neutral-200 rounded-xl cursor-pointer border-2 border-solid border-neutral-800 overflow-hidden h-full w-full mx-auto",
                isLargePreviewCard ? "max-w-[760px]" : "max-w-md",
            )}
        >
            <div className="flex flex-col items-center h-full w-full gap-2">
                <motion.div layoutId={`image-${exam.title}-${exam._id}`}>
                    <Image
                        width={400}
                        height={300}
                        src={urlFor(exam.image).url()}
                        alt={exam.title}
                        className={clsx("w-auto h-full mx-auto rounded-lg object-cover object-top", isLargePreviewCard ? "max-h-64" : "max-h-52")}
                    />
                </motion.div>
                <div className="w-full">
                    <div className="flex justify-between w-full items-center">
                        <motion.h3 layoutId={`title-${exam.title}-${exam._id}`} className="font-medium text-neutral-800 text-left mb-0">
                            {isLocked ? "🔒- " + (exam.secondaryTitle ?? exam.title) : exam.title}
                        </motion.h3>

                        {withStars && (
                            <motion.div layoutId={`stars-${exam.title}-${exam._id}`} className="flex flex-grow items-center justify-end">
                                <RenderStars active={exam} logs={logs} />
                            </motion.div>
                        )}
                    </div>
                    <motion.p layoutId={`description-${exam.description}-${exam._id}`} className="text-neutral-600 dark:text-neutral-400 mb-0 line-clamp-2">
                        {exam.description}
                    </motion.p>
                </div>
                <div className="flex justify-between items-end grow w-full">
                    <p className="mb-0">{getLevelsLabel(exam.levels)}</p>
                    <div className="flex gap-2 items-end">
                        {competenceIcon(exam.competence)}
                        {typeIcon("exam")}
                    </div>
                </div>
            </div>
            {isLocked && (
                <div className="absolute inset-0 z-10 h-full w-full pointer-events-none [@media(hover:none)]:hidden">
                    <div className="absolute inset-0 bg-neutral-300 opacity-0 transition-opacity duration-300 group-hover:opacity-90" />
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <Image src="/images/cadenas-ouvert.png" alt="Contenu réservé au Pack Exam" width={64} height={64} className="h-10 w-10 mb-2" />
                        <p className="text-sm font-medium mb-0">
                            Acheter le <strong>Pack Exam</strong>
                        </p>
                    </div>
                </div>
            )}
        </motion.div>
    );
};

const LinkCard = ({ exam, isLocked, isScenarios = false }: { exam: Exam; isLocked: boolean; isScenarios?: boolean }) => {
    const router = useRouter();
    return (
        <div
            onClick={isLocked ? () => router.push("/fide/pack-fide#pack-pricing") : undefined}
            className="group relative p-4 flex flex-col justify-between items-center hover:bg-neutral-300 bg-neutral-200 rounded-xl cursor-pointer border-2 border-solid border-neutral-800 overflow-hidden h-full w-full max-w-md mx-auto"
        >
            <Link
                target={isScenarios || isLocked ? undefined : "_blank"}
                href={isLocked ? "#" : isScenarios ? exam.pdf || "#" : cloudFrontDomain + (exam.pdf || "")}
                className="no-underline text-neutral-800 flex flex-col items-center h-full w-full gap-2"
            >
                <div>
                    <Image width={400} height={300} src={urlFor(exam.image).url()} alt={exam.title} className="w-auto h-full max-h-52 mx-auto  rounded-lg object-cover object-top" />
                </div>
                <div className="w-full">
                    <div className="flex w-full items-center">
                        <h3 className="font-medium text-neutral-800 text-left mb-0">{isLocked ? "🔒- " + (exam.secondaryTitle ?? exam.title) : exam.title}</h3>
                    </div>
                    <p className="text-neutral-600 dark:text-neutral-400 mb-0 line-clamp-2">{exam.description}</p>
                </div>
                <div className="flex justify-between items-end grow w-full">
                    <p className="mb-0">{getLevelsLabel(exam.levels)}</p>
                    <div className="flex gap-2 items-center">
                        {competenceIcon(exam.competence)}
                        {typeIcon(isScenarios ? "video" : "pdf")}
                    </div>
                </div>
            </Link>
            {isLocked && (
                <div className="absolute inset-0 z-10 h-full w-full pointer-events-none [@media(hover:none)]:hidden">
                    <div className="absolute inset-0 bg-neutral-300 opacity-0 transition-opacity duration-300 group-hover:opacity-90" />
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <Image src="/images/cadenas-ouvert.png" alt="Contenu réservé au Pack Exam" width={64} height={64} className="h-10 w-10 mb-2" />
                        <p className="text-sm font-medium mb-0">
                            Acheter le <strong>Pack Exam</strong>
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

const RenderStars = ({ active, logs }: { active: Exam; logs: ExamLog[] | null }) => {
    const stars = logs?.find((log) => log.exam._ref === active._id)?.bestScore ?? null;
    if (stars === undefined || stars === null) {
        return (
            <>
                <FaRegStar className="text-xl md:text-2xl fill-neutral-400 " />
                <FaRegStar className="text-xl md:text-2xl fill-neutral-400 " />
                <FaRegStar className="text-xl md:text-2xl fill-neutral-400 " />
            </>
        );
    } else {
        return renderStars(stars, false, 3);
    }
};

const getLevelsLabel = (levels: string[]) => {
    if (levels.includes("all")) return "A1➝B1";
    return levels.join(", ");
};

const competenceIcon = (competence: string) => {
    switch (competence) {
        case "Parler":
            return (
                <DropdownMenu content={<p className="p-2 bg-neutral-200 rounded-lg border border-solid border-neutral-600 bs">Parler</p>} position="top">
                    <div className="flex h-full items-center">
                        <RiSpeakLine className="text-2xl mb-1" />
                    </div>
                </DropdownMenu>
            );
        case "Comprendre":
            return (
                <DropdownMenu content={<p className="p-2 bg-neutral-200 rounded-lg border border-solid border-neutral-600 bs">Comprendre</p>} position="top">
                    <div className="flex h-full items-center">
                        <LuLightbulb className="text-2xl mb-1" />
                    </div>
                </DropdownMenu>
            );
        case "Lire & Écrire":
            return (
                <div className="flex gap-2">
                    <DropdownMenu content={<p className="p-2 bg-neutral-200 rounded-lg border border-solid border-neutral-600 bs">Lire</p>} position="top">
                        <div className="flex h-full items-center">
                            <LuGlasses className="text-2xl mb-1" />
                        </div>
                    </DropdownMenu>
                    <DropdownMenu content={<p className="p-2 bg-neutral-200 rounded-lg border border-solid border-neutral-600 bs">Écrire</p>} position="top">
                        <div className="flex h-full items-center">
                            <LuPencil className="text-2xl mb-1" />
                        </div>
                    </DropdownMenu>
                </div>
            );
        default:
            return (
                <DropdownMenu content={<p className="p-2 bg-neutral-200 rounded-lg border border-solid border-neutral-600 bs">Comprendre</p>} position="top">
                    <div className="flex h-full items-center">
                        <LuLightbulb className="text-2xl mb-1" />
                    </div>
                </DropdownMenu>
            );
    }
};

const typeIcon = (type: "exam" | "video" | "pdf") => {
    switch (type) {
        case "exam":
            return (
                <DropdownMenu content={<p className="p-2 bg-neutral-200 rounded-lg border border-solid border-neutral-600 bs">Examen</p>} position="top">
                    <div className="flex h-full items-center">
                        <LuGraduationCap className="text-2xl mb-1" />
                    </div>
                </DropdownMenu>
            );
        case "video":
            return (
                <DropdownMenu content={<p className="p-2 bg-neutral-200 rounded-lg border border-solid border-neutral-600 bs">Vidéo</p>} position="top">
                    <div className="flex h-full items-center">
                        <LuVideo className="text-2xl mb-1" />
                    </div>
                </DropdownMenu>
            );
        case "pdf":
            return (
                <DropdownMenu content={<p className="p-2 bg-neutral-200 rounded-lg border border-solid border-neutral-600 bs">PDF</p>} position="top">
                    <div className="flex h-full items-center">
                        <LuFileText className="text-2xl mb-1" />
                    </div>
                </DropdownMenu>
            );
        default:
            return (
                <DropdownMenu content={<p className="p-2 bg-neutral-200 rounded-lg border border-solid border-neutral-600 bs">Examen</p>} position="top">
                    <div className="flex h-full items-center">
                        <LuGraduationCap className="text-2xl mb-1" />
                    </div>
                </DropdownMenu>
            );
    }
};
