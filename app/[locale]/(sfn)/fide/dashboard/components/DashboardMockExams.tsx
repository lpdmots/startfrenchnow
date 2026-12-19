import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { ExamCompilationLite } from "@/app/serverActions/mockExamActions";
import PurchaseMockExamForm from "./PurchaseMockExamForm";
import FreshMockExamCardLink from "./FreshMockExamCardLink";
import type { Locale } from "@/i18n";
import {destination,featuredExam,latestSession} from "./dashboardData";

type Props={locale:Locale;compilations:ExamCompilationLite[];remainingCredits:number;canPurchase:boolean;availableToPurchase:number;base:string};
export function DashboardMockExams({locale,compilations,remainingCredits,canPurchase,availableToPurchase,base}:Props){
 const fr=locale==="fr";
 const exam=featuredExam(compilations);
 const last=exam&&latestSession(exam);
 const unlock=canPurchase&&availableToPurchase>0;
 const name=(item:ExamCompilationLite)=>item.name||`${fr?"Examen blanc":"Mock exam"} ${compilations.indexOf(item)+1}`;
 const detail=(item:ExamCompilationLite)=>{
   const session=latestSession(item);
   if(!session)return fr?"Prêt à commencer":"Ready to start";
   const date=new Date(session.startedAt).toLocaleDateString(fr?"fr-FR":"en-GB",{day:"numeric",month:"long",year:"numeric"});
   const score=session.scores?.total?.percentage;
   const state=session.status==="in_progress"?(fr?"En cours":"In progress"):session.status==="completed"?(fr?"Terminé":"Completed"):(fr?"Interrompu":"Stopped");
   return `${state} · ${date}${typeof score==="number"?` · ${Math.round(score)} %`:""}`;
 };
 const purchase=unlock&&(remainingCredits?
   <PurchaseMockExamForm disabled={false} credits={remainingCredits} ctaLabel={fr?"Utiliser mon crédit":"Use my credit"}/>:
   <Link href="/fide/mock-exams#mock-exams-offer" className="fd-action">{fr?"Acheter un examen blanc":"Buy a mock exam"}<ArrowRight size={17}/></Link>);
 return <section className="fd-mock-exams" id="mock-exams">
  <div className="fd-intro"><div><h1>{fr?"Mes":"My"} <strong>{fr?"examens blancs":"mock exams"}</strong></h1>
   <p>{fr?"Le test complet, comme le jour de l’examen.":"Practise the full test under exam conditions."}</p></div></div>
  <div className="fd-offer fd-box">
   <div><h2>{exam?name(exam):remainingCredits?`${remainingCredits} crédit${remainingCredits>1?"s":""}`:fr?"Le test FIDE":"The FIDE test"}</h2>
   <p>{exam?detail(exam):unlock?(fr?"Prévoyez environ deux heures pour les parties orale et écrite.":"Allow around two hours for the oral and written parts."):(fr?"Aucun nouvel examen disponible pour le moment.":"No new exam is available yet.")}</p>
   {exam?<FreshMockExamCardLink href={`/mock-exams/${exam._id}`} className="fd-action">
     {last?.status==="in_progress"?(fr?"Reprendre l’examen":"Resume exam"):last?.status==="completed"?(fr?"Voir mes résultats":"View results"):(fr?"Voir l’examen":"View exam")}<ArrowRight size={18}/></FreshMockExamCardLink>:purchase}
   </div>
   <Image loading="eager" src="/images/fide/dashboard/examen-blanc.webp" width={430} height={290} alt=""/>
  </div>
  {compilations.length>1&&<><h2>{fr?"Autres examens":"Other exams"}</h2>
    {compilations.filter(c=>c!==exam).map(c=><FreshMockExamCardLink key={c._id} href={`/mock-exams/${c._id}`} className="fd-guide"><span>{name(c)}<small>{detail(c)}</small></span><ArrowRight size={18}/></FreshMockExamCardLink>)}</>}
  {exam&&unlock&&<div className="fd-purchase">{remainingCredits>0&&<b>{remainingCredits} {fr?"crédit":"credit"}{remainingCredits>1?"s":""}</b>}{purchase}</div>}
  <h2>{fr?"Avant le test":"Before the test"}</h2>
  <Link className="fd-guide" href={destination("listening",base)}>{fr?"M’entraîner à comprendre":"Practise listening"}<ArrowRight size={18}/></Link>
  <Link className="fd-guide" href={destination("private-courses",base)}>{fr?"Pratiquer l’oral avec un prof":"Practise speaking with a teacher"}<ArrowRight size={18}/></Link>
 </section>
}
