"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Home, BookCopy, Headphones, MessageCircle, SquarePlay, ClipboardCheck, CalendarCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n";
import { sections,destination,type Section } from "./dashboardData";
import "./dashboard.css";

const icons = [Home,SquarePlay,BookCopy,Headphones,ClipboardCheck,CalendarCheck,MessageCircle];
const labels = {
 fr:["Tableau de bord","Vidéos","Vocabulaire","Compréhensions","Examens blancs","Cours privés","Questions"],
 en:["Dashboard","Videos","Vocabulary","Listening","Mock exams","Private lessons","Questions"]
};
const short = {
 fr:["Accueil","Vidéos","Mots","Écoute","Tests","Cours","Prof"],
 en:["Home","Videos","Words","Listen","Tests","Classes","Chat"]
};

export default function DashboardNav({locale,active,base="/fide/dashboard",vocabulary=true, listeningOnly=false}:{
 locale:Locale;active:Section;base?:string;vocabulary?:boolean;listeningOnly?:boolean;
}){
 const router = useRouter();
 // Les anciens liens de paiement et de notification ciblent une ancre de la page unique.
 useEffect(()=>{
    function followAnchor(){
       const hash=window.location.hash;
       const section=hash.startsWith("#comment-")?"questions":hash==="#mock-exams"?"mock-exams":hash==="#private-courses"?"private-courses":null;
       if(section && active!==section){
         const url = new URL(window.location.href);
         url.searchParams.set("section",section);
         router.replace(url.pathname+url.search+hash);
       }
    }
    if (active==="vocabulary") return;
    followAnchor();
    window.addEventListener("hashchange",followAnchor);
    return ()=>window.removeEventListener("hashchange",followAnchor);
 },[active,router]);
 return <nav className="fd-nav" aria-label={locale==="fr"?"Espace élève":"Student area"}>
 <div>{sections.map((key,i)=>{
    if((key==="vocabulary"&&!vocabulary)||(key==="videos"&&listeningOnly))return null;
    const Icon=icons[i];
    return <Link key={key} href={destination(key,base)} prefetch={false} aria-current={key===active?"page":undefined} aria-label={labels[locale][i]} className={`fd-${key}`}><Icon size={19} aria-hidden/><span>{labels[locale][i]}</span><small>{short[locale][i]}</small></Link>;
 })}</div></nav>
}
