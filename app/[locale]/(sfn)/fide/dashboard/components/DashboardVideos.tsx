import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Play,ArrowRight } from "lucide-react";
import { PackSommaire } from "../../components/PackSommaire";
import type { FidePackSommaire } from "@/app/serverActions/productActions";
import type { VocabStats } from "@/app/types/fide/memory";
import type { Locale } from "@/i18n";
import type { HeroVideoData } from "./dashboardUtils";
import type { VideoDetails } from "./dashboardData";
import { lessonArt,videoAction } from "./DashboardHome";
import { UdemyBeginnerAccordion } from "./UdemyBeginnerAccordion";

type Props={locale:Locale;userId:string;hasPack:boolean;fidePackSommaire:FidePackSommaire;current:VideoDetails|null;stats:HeroVideoData["stats"];vocab:VocabStats|null};
export default function DashboardVideos({locale,userId,hasPack,fidePackSommaire,current,stats,vocab}:Props){
 const fr=locale==="fr";
 return <section className="fd-videos">
  <div className="fd-intro"><div><h1>{fr?"Mes":"My"} <strong>{fr?"vidéos":"videos"}</strong></h1>
   <p>{hasPack?(fr?`${stats.watched} sur ${stats.total} vues`:`${stats.watched} of ${stats.total} watched`):(fr?"Les vidéos en accès libre":"Free previews")}</p></div></div>
  <div className="fd-columns fd-program">
    <div className="fd-modules">
      <PackSommaire locale={locale} hasPack={hasPack} fidePackSommaire={fidePackSommaire} currentSlug={current?.slug} resume={current?.status==="in-progress"} currentProgress={current?.progress}/>
      <Link className="fd-guide" href="/fide/videos">{fr?"Toutes les vidéos":"All videos"}<ArrowRight size={20}/></Link>
    </div>
    <aside>{current&&<div className="fd-box fd-resume">
       <Image loading="eager" src={lessonArt(current.slug)} width={220} height={180} alt=""/>
       <h2>{current.status==="in-progress"?(fr?"Reprendre le Pack":"Resume the Pack"):`Module ${current.module}`}</h2><p>{current.title}</p>
       <Link className="fd-action" href={current.href}><Play size={16} fill="currentColor"/>{videoAction(current,fr)}</Link>
    </div>}
    {!hasPack&&<Link className="fd-guide" href="/fide/pack-fide#pack-pricing">{fr?"Découvrir le Pack":"Discover the Pack"}<ArrowRight size={20}/></Link>}
    {vocab&&<Link className="fd-guide" href={vocab.due?"/fide/vocabulary?start=today":"/fide/vocabulary"}>{fr?"Vocabulaire":"Vocabulary"}{vocab.due?` · ${vocab.due}`:""}<ArrowRight size={20}/></Link>}
    <UdemyBeginnerAccordion locale={locale} userId={userId} hasPack={hasPack}/>
    </aside>
  </div>
 </section>
}
