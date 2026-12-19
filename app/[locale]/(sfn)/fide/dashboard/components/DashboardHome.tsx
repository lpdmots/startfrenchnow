import Image from "next/image";
import { ArrowRight,CalendarDays,Play } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n";
import type { VocabStats } from "@/app/types/fide/memory";
import type { Exam } from "@/app/types/fide/exam";
import type { ExamLog } from "@/app/types/sfn/auth";
import type { ExamCompilationLite } from "@/app/serverActions/mockExamActions";
import { fideIllustration } from "@/app/lib/fideIllustration";
import { appointmentTime, destination, featuredExam, latestSession, listeningResults, summarize, type Section, type VideoDetails } from "./dashboardData";
import type { HeroCoachingData, HeroVideoData } from "./dashboardUtils";

type HomeProps = {
    locale:Locale;base:string;name?:string;own:boolean;hasPack:boolean;listeningOnly:boolean;
    current:VideoDetails|null;stats:HeroVideoData["stats"];vocab:VocabStats|null;logs:ExamLog[];exams:Exam[];
    compilations:ExamCompilationLite[];remainingCredits:number;coaching:HeroCoachingData;reply:{body:string;_createdAt:string}|null;
};

export function videoAction(current:VideoDetails,fr:boolean){
    if(current.status==="watched")return fr?"Revoir la vidéo":"Watch again";
    if(current.status==="in-progress")return fr?"Reprendre la vidéo":"Resume video";
    return fr?"Commencer la vidéo":"Start video";
}
// Dessin de la leçon s’il existe, sinon l’image de base des vidéos.
export const lessonArt=(slug:string)=>fideIllustration(slug)??"/images/videos-section-dashboard.png";

export default function DashboardHome({locale,base,name,own,hasPack,listeningOnly,current,stats,vocab,logs,exams,compilations,remainingCredits,coaching,reply}:HomeProps){
    const fr=locale==="fr";
    const url=(s:Section)=>destination(s,base);
    const formatDate=(date:Date)=>date.toLocaleDateString(fr?"fr-FR":"en-GB",{timeZone:"Europe/Zurich",weekday:"long",day:"numeric",month:"long"});
    const scores=listeningResults(logs);
    const counts=summarize(exams,scores);
    const lastId=[...logs].sort((a,b)=>(b.updatedAt??"").localeCompare(a.updatedAt??"")).find(l=>exams.some(e=>e._id===l.exam?._ref))?.exam._ref;
    const last=exams.find(e=>e._id===lastId);
    const next=exams.find(e=>e.levels[0]===last?.levels[0]&&!scores.has(e._id))??exams.find(e=>!scores.has(e._id))??exams.find(e=>(scores.get(e._id)??0)<3)??exams[0];
    const exercise=next?url("listening")+"&exercise="+encodeURIComponent(next._id):url("listening");
    const mock=featuredExam(compilations);
    const session=mock&&latestSession(mock);
    const event=coaching.nextEvent;
    const appointment=event?appointmentTime(event.date,locale):null;
    const teacher=fr?"Cours privés":"Private lessons";
    const mockLabel=fr?"Examens blancs":"Mock exams";
    const listening=fr?"Compréhensions":"Listening";
    const words=fr?"Vocabulaire":"Vocabulary";
    const due=vocab?.due??0;
    const time=due?Math.max(1,Math.round(due/4)):0;
    const main=hasPack?current:null;
    const first=main?.status==="unwatched"&&!stats.watched;
    const activity=main?(main.status==="in-progress"?(fr?"Vidéo en cours":"In progress"):main.status==="watched"?(fr?"Révision":"Review"):(fr?"Prochaine vidéo":"Next video")):listening;
    const minutes=(main?.minutes??0)+time+(next?10:0);
    const count=Number(!!main)+Number(due>0)+Number(!!next);
    const hasTest=!!mock||remainingCredits>0;
    const focus=main?"videos":listeningOnly&&next?"listening":hasTest?"mock-exams":"private-courses";
    const feature=main?{href:main.href,title:main.title,meta:`${activity} · Module\u00a0${main.module}`,action:videoAction(main,fr),art:lessonArt(main.slug)}
      :focus==="listening"&&next?{href:exercise,title:next.description||next.title,meta:`${listening} · ${next.levels[0]}`,action:fr?"Écouter":"Listen",art:"/images/fide/dashboard/ecouter.webp"}
      :focus==="mock-exams"?{href:url("mock-exams"),title:mock?.name||mockLabel,meta:fr?"Test FIDE":"FIDE test",action:fr?"Voir mes examens":"View my exams",art:"/images/fide/dashboard/examen-blanc.webp"}
      :{href:url("private-courses"),title:appointment||(fr?"Préparer l’oral en visio":"Speaking practice online"),meta:teacher,action:fr?"Voir mes cours":"View lessons",art:"/images/fide/dashboard/cours-prives.webp"};
    const row=(section:Section,title:string,detail:string,value:string|number,total?:number)=>
      <Link href={url(section)} className={`fd-row fd-${section}`}><span><b>{title}</b><small>{detail}</small></span><span><strong>{value}</strong>{!!total&&` / ${total}`}</span><ArrowRight size={20}/></Link>;
    const shortcut=(section:Section,href:string,image:string,label:string,title:string,note:string)=>
      <Link href={href} className={`fd-short fd-${section}`}><Image src={`/images/fide/dashboard/${image}`} alt="" width={100} height={100}/><div><span>{label}</span><h3>{title}</h3>{note&&<small>{note}</small>}</div><i><ArrowRight size={20}/></i></Link>;
    const showWords=!!vocab&&!!(due||vocab.total);
    const mockState=session?.status==="in_progress"?(fr?"En cours":"In progress"):session?.status==="completed"?(fr?"Terminé":"Completed"):hasTest?(fr?"Disponible":"Available"):(fr?"Découvrir":"Explore");
    return <>
      <div className="fd-intro">
        <div><h1>{first?(fr?"Bienvenue":"Welcome"):(fr?"Bonjour":"Hello")}{name&&<> <strong>{name}</strong></>}{fr?" !":"!"}</h1>
        <p>{main&&minutes?(fr?`${count} activité${count>1?"s":""} aujourd’hui · environ ${Math.max(5,Math.round(minutes/5)*5)} min`:`${count} ${count===1?"activity":"activities"} today · about ${Math.max(5,Math.round(minutes/5)*5)} min`):(fr?"Votre préparation au test FIDE":"Your FIDE test preparation")}</p></div>
        <span><CalendarDays size={20}/>{formatDate(new Date())}</span>
      </div>
      <div className="fd-columns">
        <Link className="fd-feature fd-box" href={feature.href}>
          <div><div className="fd-meta"><Play size={17} fill="currentColor"/>{feature.meta}</div>
          <h2>{feature.title}</h2>
          {main?.minutes&&<div className="fd-duration">{!!main.progress&&<progress value={main.progress} max={100} aria-label={fr?"Progression":"Progress"}/>} {main.progress?(fr?`Encore ${main.minutes} min`:`${main.minutes} min left`):`${main.minutes} min`}</div>}</div>
          <Image priority src={feature.art} alt="" width={360} height={330}/>
          <span className="fd-action"><Play size={17} fill="currentColor"/>{feature.action}</span>
        </Link>
        <div className="fd-stack">
        {showWords?shortcut("vocabulary",url("vocabulary")+(due?"?start=today":"?start=free"),"cartes.svg",words,due?(fr?`Réviser ${due} mot${due>1?"s":""}`:`Review ${due} word${due>1?"s":""}`):(fr?"Mes mots":"My words"),time?`${time} min`:fr?"Entraînement libre":"Free practice"):
         focus!=="private-courses"?shortcut("private-courses",url("private-courses"),"cours-prives.webp",teacher,appointment||(fr?"Réserver un cours":"Book a lesson"),coaching.remainingMinutes?`${coaching.remainingMinutes} min`:""):
         shortcut("mock-exams",url("mock-exams"),"examen-blanc.webp",mockLabel,mockState,"")}
        {focus==="listening"?shortcut("listening",url("listening"),"ecoute.svg",listening,fr?"Toutes mes écoutes":"All listening activities",`${counts.done} / ${counts.total}`):
         shortcut("listening",exercise,"ecoute.svg",fr?"Compréhension":"Listening",next?`${next.title} · ${next.levels[0]}`:listening,next?"10 min":"")}
        </div>
      </div>
      <div className="fd-columns fd-lower">
        <section><h2>{fr?"Ma progression":"My progress"}</h2><div className="fd-ledger">
          {hasPack&&current&&row("videos",fr?"Vidéos du Pack":"Pack videos",`Module ${current.module} · ${current.moduleTitle??current.title}`,stats.watched,stats.total)}
          {vocab&&row("vocabulary",words,vocab.total?(fr?"Mots appris":"Words learned"):(fr?"Choisir un thème":"Choose a topic"),vocab.learned,vocab.total)}
          {row("listening",listening,counts.review?(fr?`${counts.review} situation${counts.review>1?"s":""} à réécouter`:`${counts.review} to review`):(fr?"Explorer les situations":"Explore situations"),counts.done,counts.total)}
          {row("mock-exams",mockLabel,mock?.name||(fr?"Oral et écrit":"Speaking and writing"),mockState)}
        </div></section>
        <section className="fd-questions"><h2>{fr?"Avec":"With"} <strong>Yohann</strong></h2>
          <div className="fd-note">
            <div><Image width={46} height={46} alt="" src="/images/yoh-coussot-red-small.png"/><span><b>{reply?(fr?"Réponse de Yohann":"Yohann’s reply"):(fr?"Une question ?":"Any questions?")}</b>
            {reply&&<small>{formatDate(new Date(reply._createdAt))}</small>}</span></div>
            <p>{reply?.body||(fr?"Posez votre question à Yohann et retrouvez ses réponses ici.":"Ask Yohann a question and find his answers here.")}</p>
            <Link href={url("questions")}>{reply||!own?(fr?"Voir la discussion":"View discussion"):(fr?"Poser une question":"Ask a question")} <ArrowRight size={17}/></Link>
          </div>
          {appointment&&<Link className="fd-guide" href={url("private-courses")}>{teacher} · {appointment}<ArrowRight size={17}/></Link>}
        </section>
      </div>
    </>
}
