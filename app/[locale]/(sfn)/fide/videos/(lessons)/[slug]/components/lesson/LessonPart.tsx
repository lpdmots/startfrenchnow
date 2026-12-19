import type { ReactNode } from "react";
import { ArrowDownUp, CircleCheck, GraduationCap, Headphones, Lightbulb, Link2, MessageSquare, Pencil, Phone, TriangleAlert, User } from "lucide-react";

export function PartHead({ headingId, title, children }: { headingId: string; title: string; children?: ReactNode }) {
    const split = title.lastIndexOf(" ") + 1;
    return (
        <div className="fl-heading">
            <h2 id={headingId}>
                {title.slice(0, split)}
                <em>{title.slice(split)}</em>
            </h2>
            {children}
        </div>
    );
}

export const ICONS = {
    exam: <GraduationCap />,
    tip: <Lightbulb />,
    warning: <TriangleAlert />,
    phone: <Phone />,
    person: <User />,
    other: <MessageSquare />,
    fideExListen: <Headphones />,
    fideExFill: <Pencil />,
    fideExOrder: <ArrowDownUp />,
    fideExMatch: <Link2 />,
    fideExTrueFalse: <CircleCheck />,
};
