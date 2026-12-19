import type { Exam } from "@/app/types/fide/exam";
import type { ExamLog } from "@/app/types/sfn/auth";
import type { ExamCompilationLite } from "@/app/serverActions/mockExamActions";
import type { FidePackSommaire } from "@/app/serverActions/productActions";
import type { HeroVideoData } from "./dashboardUtils";

export const sections = ["home", "videos", "vocabulary", "listening", "mock-exams", "private-courses", "questions"] as const;
export type Section = (typeof sections)[number];

export function destination(section: Section, base = "/fide/dashboard") {
    if (section === "home") return base === "/fide/dashboard" ? base : base+"?section=home";
    if (section === "vocabulary") return "/fide/vocabulary";
    return `${base}?section=${section}`;
}

export function videoDetails(video: HeroVideoData, toc: FidePackSommaire, pack: boolean) {
    const current = pack ? video.main : video.mini.find(v => v.isPreview);
    if (!current) return null;
    const modules = toc.packages.flatMap(p => p.modules);
    const index = modules.findIndex(m => m.posts.some(p => p._id === current.postId));
    const post = modules[index]?.posts.find(p => p._id === current.postId);
    if (!post?.slug?.current) return null;
    const progress = current.status === "in-progress" ? Math.max(0, Math.min(99,video.main?.postId === current.postId ? video.main.percentTime ?? 0 : 0)) : 0;
    return {
        module: index + 1, moduleTitle: modules[index].title, title: post.title, slug: post.slug.current,
        status: current.status, progress,
        minutes: post.durationSec ? Math.ceil(post.durationSec * (1-progress/100)/60) : null,
        href: `/fide/videos/${post.slug.current}`
    };
}
export type VideoDetails = NonNullable<ReturnType<typeof videoDetails>>;

export const levels = ["A1","A2","B1"] as const;
export type Level = typeof levels[number];
export function listeningResults(logs: ExamLog[]) {
    const scores = new Map<string,number>();
    for(const log of logs){
        const score = log.scores?.at(-1) ?? log.bestScore;
        if(log.exam?._ref && Number.isFinite(score)) scores.set(log.exam._ref,score);
    }
    return scores;
}
export function summarize(exams: Pick<Exam,"_id">[], scores: Map<string,number>) {
    const results = exams.map(e=>scores.get(e._id)).filter((s):s is number=>s!==undefined);
    const done = results.length;
    const review = results.filter(s=>s<3).length;
    return {done,review,perfect:done-review,total:exams.length,average:done?results.reduce((a,b)=>a+b,0)/done:null};
}

export function latestSession(exam:ExamCompilationLite){
    return [...(exam.session??[])].filter(Boolean).sort((a,b)=>(b.startedAt??"").localeCompare(a.startedAt??""))[0];
}
export function featuredExam(exams: ExamCompilationLite[]){
    const recent = [...exams].sort((a,b)=>(latestSession(b)?.startedAt??"").localeCompare(latestSession(a)?.startedAt??""));
    return recent.find(e=>latestSession(e)?.status==="in_progress") ?? recent.find(e=>!latestSession(e)) ?? recent[0];
}

export function appointmentTime(iso:string,locale:"fr"|"en"){
    return new Intl.DateTimeFormat(locale==="fr"?"fr-CH":"en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"Europe/Zurich"}).format(new Date(iso))+" (Zurich)";
}
