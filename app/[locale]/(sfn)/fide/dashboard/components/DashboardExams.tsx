"use client";

import {useState} from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import {ArrowRight,Check,Play,Star} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type {Locale} from "@/i18n";
import type {Exam} from "@/app/types/fide/exam";
import type {ExamLog} from "@/app/types/sfn/auth";
import urlFor from "@/app/lib/urlFor";
import {levels, type Level, listeningResults,summarize} from "./dashboardData";

const Player=dynamic(()=>import("@/app/components/comprehension/ComprehensionPlayer"),{ssr:false});
const filters=["all","new","review","done"] as const;
type Filter=typeof filters[number];
type Props={locale:Locale;exams:Exam[];initialLogs:ExamLog[];userId?:string;exercise?:string;previewOnly:boolean};
export function DashboardExams({locale,exams,initialLogs,userId,exercise,previewOnly}:Props){
 const fr=locale==="fr";
 const [logs,setLogs]=useState(initialLogs);
 const [active,setActive]=useState(()=>exams.find(e=>e._id===exercise));
 const latest=[...logs].sort((a,b)=>(b.updatedAt??"").localeCompare(a.updatedAt??"")).find(l=>exams.some(e=>e._id===l.exam?._ref));
 const initial=active??exams.find(e=>e._id===latest?.exam._ref)??exams[0];
 const [level,setLevel]=useState<Level|null>(()=>levels.find(l=>l===initial?.levels[0])??"A1");
 const [filter,setFilter]=useState<Filter>("all");
 const [count,setCount]=useState(6);
 const scores=listeningResults(logs);
 const totals=summarize(exams,scores);
 const byLevel=(l:Level|null)=>l?exams.filter(e=>e.levels[0]===l):exams;
 const group=byLevel(level);
 const select=(key:Filter)=>group.filter(e=>{
    const score=scores.get(e._id);
    return key==="all" || (key==="new"?score===undefined:key==="review"?score!==undefined&&score<3:score===3);
 });
 const items=select(filter);
 // Figer la file pendant une écoute, même si le résultat retire la carte du filtre actif.
 const [queue,setQueue]=useState(()=>initial?group.slice(group.indexOf(initial)+1):[]);
 const nice=(score:number)=>score.toLocaleString(fr?"fr-FR":"en-GB",{maximumFractionDigits:1});
 function change(l:Level|null,f:Filter){setCount(6);setLevel(l);setFilter(f)}
 const labels=fr?["Toutes","Nouvelles","À revoir","Réussies"]:["All","New","Review","Passed"];
 return <section className="fd-listening">
 <div className="fd-intro"><div><h1>{fr?"Mes":"My"} <strong>{fr?"compréhensions":"listening activities"}</strong></h1>
 <p>{fr?`${totals.done} situation${totals.done>1?"s":""} travaillée${totals.done>1?"s":""} sur ${totals.total}.`:`${totals.done} of ${totals.total} situations completed.`} {!!totals.review&&<button className="fd-text" onClick={()=>change(null,"review")}>{totals.review} {fr?"à réécouter":"to review"} <ArrowRight size={16}/></button>}</p></div>
 <Image loading="eager" src="/images/fide/dashboard/ecouter.webp" alt="" width={185} height={165}/></div>
 <div className="fd-scores">
   <div><span>{fr?"Niveau":"Level"}</span><span>{fr?"Situations faites":"Completed"}</span><span>{fr?"Moyenne":"Average"}</span><span>{fr?"À revoir":"Review"}</span></div>
   {levels.map(l=>{
     const {total,done,review,average,perfect}=summarize(byLevel(l),scores);
     return <button key={l} aria-pressed={level===l} disabled={!total} onClick={()=>change(l,"all")}>
       <b>{l}</b><span><b>{done} / {total}</b><i aria-hidden>{Array.from({length:total},(_,i)=><i key={i} data-result={i<perfect?"pass":i<done?"retry":"new"}/>)}</i></span>
       <span>{average===null?"—":<><Star size={16} fill="#ffc531"/>{nice(average)} / 3</>}</span>
       <span>{review}</span>{level===l&&<Check size={18}/>}
     </button>
   })}
 </div>
 <div className="fd-key"><span>{fr?"3 étoiles":"3 stars"}</span><span>{labels[2]}</span><span>{fr?"À découvrir":"Not tried"}</span><small>{fr?"Moyenne du dernier essai par situation. Choisissez un niveau.":"Average of the latest attempts. Choose a level."}</small></div>
 <div className="fd-filter"><h2>{level?`Situations ${level}`:fr?"Tous niveaux":"All levels"}</h2>
 <div>{filters.map((key,i)=><button key={key} aria-pressed={filter===key} onClick={()=>change(level,key)}>{labels[i]} {filter===key&&select(key).length}</button>)}</div></div>
 <div className="fd-grid">{items.slice(0,count).map((exam,i)=>{
   const score=scores.get(exam._id);
   return <button key={exam._id} onClick={()=>{setQueue(items.slice(i+1));setActive(exam)}}>
    <Image src={exam.image?urlFor(exam.image).width(300).url():"/images/fide/dashboard/ecoute.svg"} width={128} height={116} alt=""/>
    <span><small>{exam.title}{!level&&` · ${exam.levels[0]}`}</small><b>{exam.description||exam.secondaryTitle||exam.title}</b><span><Play size={15} fill="currentColor"/>{fr?"Écouter":"Listen"}{score!==undefined&&<> · <Star size={14} fill="#ffc531"/> {nice(score)}/3</>}</span></span>
   </button>
 })}</div>
 {!items.length&&<p>{fr?"Aucune situation pour ce filtre.":"No activities match this filter."}</p>}
 {count<items.length&&<button className="fd-more" onClick={()=>setCount(n=>n+6)}>{fr?"Voir plus":"Show more"}</button>}
 {previewOnly&&<Link className="fd-guide" href="/fide/pack-fide#pack-pricing">{fr?"Débloquer toutes les situations":"Unlock all situations"}<ArrowRight/></Link>}
 <Link className="fd-guide" href="/fide/exams">{fr?"Tous les exercices du test FIDE":"All FIDE test exercises"}<ArrowRight size={18}/></Link>
 {active&&<Player key={active._id} exam={active} bestScore={logs.find(l=>l.exam?._ref===active._id)?.bestScore} userId={userId} setLogs={setLogs}
   onClose={()=>{setActive(undefined);if(exercise){const url=new URL(location.href);url.searchParams.delete("exercise");window.history.replaceState(window.history.state,"",url);}}}
   onNext={queue.length?()=>{setActive(queue[0]);setQueue(queue.slice(1))}:undefined}/>}
 </section>
}
