import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ReservationList } from "@/app/components/sfn/privateLessons/ReservationList";
import { BookMeeting } from "../../components/BookMeeting";
import type { Locale } from "@/i18n";
import type { HeroCoachingData } from "./dashboardUtils";
import { appointmentTime, destination } from "./dashboardData";

export function DashboardCoaching({locale,coaching,base,own}:{locale:Locale;coaching:HeroCoachingData;base:string;own:boolean}){
 const fr=locale==="fr";
 const event=coaching.nextEvent;
 return <section className="fd-private-courses" id="private-courses">
   <div className="fd-intro"><div><h1>{fr?"Mes":"My"} <strong>{fr?"cours privés":"private lessons"}</strong></h1>
    <p>{fr?"Un moment avec votre professeur pour poser vos questions.":"One-to-one time with your teacher."}</p></div></div>
   <div className="fd-box fd-offer">
    <div><h2>{event?appointmentTime(event.date,locale):fr?"Préparer l’oral en visio":"Speaking practice online"}</h2>
    <p>{coaching.totalPurchasedMinutes?(fr?`${coaching.remainingMinutes} min disponibles · ${coaching.upcomingMinutes} min réservées`:`${coaching.remainingMinutes} min available · ${coaching.upcomingMinutes} min booked`):fr?"Entraînez-vous à décrire une image, à téléphoner et à raconter une expérience.":"Practise describing a picture, making a phone call and telling a story."}</p>
    {own&&(coaching.remainingMinutes>=60?
       <BookMeeting eventType="Fide Preparation Class"><button type="button" className="fd-action">{fr?"Réserver un cours":"Book a lesson"} <ArrowRight size={18}/></button></BookMeeting>:
       event?<a href="#fd-bookings" className="fd-action">{fr?"Voir mes réservations":"View bookings"}<ArrowRight size={18}/></a>:
       <Link className="fd-action" href="/fide/private-courses#plans">{fr?"Voir les cours privés":"View private lessons"}<ArrowRight size={18}/></Link>)}</div>
    <Image loading="eager" alt="" width={430} height={290} src="/images/fide/dashboard/cours-prives.webp"/>
   </div>
   {own&&!!coaching.totalPurchasedMinutes&&<div id="fd-bookings"><ReservationList eventType="Fide Preparation Class" locale={locale} compact/></div>}
   <h2>{fr?"Préparer mon cours":"Prepare for my lesson"}</h2>
   <Link href={destination("questions",base)} className="fd-guide">{fr?"Envoyer une question à Yohann":"Ask Yohann a question"}<ArrowRight size={18}/></Link>
   <Link href={destination("listening",base)} className="fd-guide">{fr?"Choisir une situation à travailler":"Choose a situation to practise"}<ArrowRight size={18}/></Link>
 </section>
}
