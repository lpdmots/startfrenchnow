import CommentComposer from "@/app/components/comments/CommentComposer";
import CommentList from "@/app/components/comments/CommentList";
import type { Locale } from "@/i18n";
import Image from "next/image";

export const DashboardComments=({locale,userId}:{locale:Locale;userId:string})=>{
 const fr=locale==="fr";
 return <section className="fd-questions fd-thread">
 <div className="fd-intro"><div><h1>{fr?"Mes questions à":"My questions for"} <strong>Yohann</strong></h1>
 <p>{fr?"Posez une question sur une leçon, un exercice ou le test FIDE.":"Ask about a lesson, an exercise or the FIDE test."}</p></div></div>
 <div className="fd-compose"><Image alt="" width={68} height={68} src="/images/yoh-coussot-red-small.png"/><div><CommentComposer resourceType="fide_dashboard" resourceId={userId}/></div></div>
 <CommentList resourceType="fide_dashboard" resourceId={userId} locale={locale}/>
 </section>
}
