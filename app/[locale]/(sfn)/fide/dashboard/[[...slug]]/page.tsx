import { notFound } from "next/navigation";
import { normalizeLocale } from "@/i18n";
import { getCalendlyData, getFidePackSommaire } from "@/app/serverActions/productActions";
import type { Progress } from "@/app/types/sfn/auth";
import { client } from "@/app/lib/sanity.client";
import type { Exam } from "@/app/types/fide/exam";
import { getFormattedData } from "@/app/lib/calendlyUtils";
import { computeHeroVideoData, computeHeroCoachingData } from "../components/dashboardUtils";
import { hasFideListening, toClientExam, isExamUnlocked } from "@/app/lib/fideAccess";
import { requireSessionAndFide } from "@/app/components/auth/requireSession";
import { getVocabStats } from "@/app/lib/fideMemory";
import { hasActivePackFide } from "@/app/lib/fideLesson";
import { getUserAvailableMockExamCompilationCount, getUserCompilations, getUserMockExamCredits } from "@/app/serverActions/mockExamActions";
import DashboardNav from "../components/DashboardNav";
import { sections, videoDetails } from "../components/dashboardData";
import DashboardHome from "../components/DashboardHome";
import DashboardVideos from "../components/DashboardVideos";
import { DashboardExams } from "../components/DashboardExams";
import { DashboardCoaching } from "../components/DashboardCoaching";
import { DashboardComments } from "../components/DashboardComments";
import { DashboardMockExams } from "../components/DashboardMockExams";

export const dynamic = "force-dynamic";
const progressQuery = `*[_type == "user" && _id == $userId][0].learningProgress[type == "pack_fide"][0]{videoLogs,examLogs}`;
const examsQuery = `*[_type=="fideExam" && competence=="Comprendre" && !defined(pdf)] | order(order asc, _id asc)`;
// L'accueil a seulement besoin des intitulés et des identifiants.
const summaryQuery = examsQuery + `{_id,title,secondaryTitle,description,levels,isPreview,competence}`;
const replyQuery = `*[_type=="comment" && resourceType=="fide_dashboard" && resourceRef._ref==$userId && status=="active" && createdBy->isAdmin==true && (!defined(parentRef) || parentRef->status=="active")] | order(_createdAt desc)[0]{body,_createdAt}`;
type Props = {params:Promise<{locale:string;slug?:string[]}>;searchParams:Promise<{section?:string;exercise?:string}>};

export default async function DashboardPage({params,searchParams}:Props){
    const [{locale:raw,slug},query] = await Promise.all([params,searchParams]);
    const locale=normalizeLocale(raw);
    const session=await requireSessionAndFide({callbackUrl:"/fide/dashboard",info:"privateLessons"});
    const userId=session.user._id;
    const dataId=slug?.[0]||userId;
    const own=dataId===userId;
    if(!userId || (!own && !session.user.isAdmin)) notFound();
    const base=own?"/fide/dashboard":`/fide/dashboard/${encodeURIComponent(dataId)}`;
    const hasPack=hasActivePackFide(session.user.permissions);
    const hasListening=hasFideListening(session.user.permissions);
    const listeningOnly=hasListening&&!hasPack;
    const active=sections.find(s=>s===query.section && s!=="vocabulary" && !(s==="videos" && listeningOnly)) ?? (!own?"questions":"home");
    const home=active==="home";
    const needsVideos=(home||active==="videos")&&!listeningOnly;
    const needsMocks=home||active==="mock-exams";
    const [progress,toc,exams,vocab,compilations,credits,available,lesson,reply,firstName]=await Promise.all([
        home||active==="videos"||active==="listening"?client.fetch<Progress|null>(progressQuery,{userId:dataId}):null,
        needsVideos?getFidePackSommaire(locale,undefined,{withPrivateContent:active==="videos"}):{packages:[]},
        home||active==="listening"?client.fetch<Exam[]>(home?summaryQuery:examsQuery):[],
        own&&hasPack&&(home||active==="videos")?getVocabStats(userId).catch(()=>null):null,
        needsMocks?getUserCompilations(dataId):[],
        needsMocks&&own?getUserMockExamCredits(userId):null,
        active==="mock-exams"&&own?getUserAvailableMockExamCompilationCount(userId):0,
        (home||active==="private-courses")?getCalendlyData(dataId,"Fide Preparation Class").then(getFormattedData).catch(()=>null):null,
        home?client.fetch<{body:string;_createdAt:string}|null>(replyQuery,{userId:dataId}).catch(()=>null):null,
        home?client.fetch<string|null>(`*[_type=="user" && _id==$userId][0].firstName`,{userId:dataId}):null,
    ]);
    const video=computeHeroVideoData(progress,toc,hasPack);
    const current=videoDetails(video,toc,hasPack);
    const coaching=computeHeroCoachingData(lesson);
    const logs=progress?.examLogs??[];
    const availableExams=exams.filter(e=>isExamUnlocked(e,{hasPack,hasListening}));
    const remainingCredits=credits?.remainingCredits??0;
    return <div className="fd-shell">
      <DashboardNav locale={locale} active={active} vocabulary={hasPack&&own} base={base} listeningOnly={listeningOnly}/>
      <div className="fd-body">
      {home && <DashboardHome {...{locale,base,hasPack,listeningOnly,own,current,vocab,logs,compilations,remainingCredits,coaching,reply}}
        exams={availableExams} stats={video.stats} name={firstName?.trim() || (own?session.user.name?.split(" ")[0]:"")}/>}
      {active==="videos" && <DashboardVideos {...{locale,hasPack,userId,current,vocab}} stats={video.stats} fidePackSommaire={toc}/>}
      {active==="listening" && <DashboardExams locale={locale} exams={availableExams.map(e=>toClientExam(e,{hasPack,hasListening}))} initialLogs={logs} userId={own?userId:undefined} exercise={query.exercise} previewOnly={!hasPack&&!hasListening}/>}
      {active==="mock-exams" && <DashboardMockExams base={base} locale={locale} compilations={compilations} remainingCredits={remainingCredits} canPurchase={own} availableToPurchase={available}/>}
      {active==="private-courses" && <DashboardCoaching {...{coaching,locale,base,own}}/>}
      {active==="questions" && <DashboardComments locale={locale} userId={dataId}/>}
      </div>
    </div>;
}
