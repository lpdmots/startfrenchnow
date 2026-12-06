import "server-only";

import { getDefaultMailOptions, htmlToText, transporter } from "@/app/lib/nodemailer";
import { SanityServerClient as sanity } from "@/app/lib/sanity.clientServerDev";
import type { CommentResourceType } from "@/app/types/sfn/comment";

/** Destinataires par défaut ; COMMENT_NOTIFY_EMAIL_TO (liste séparée par des virgules) les remplace. */
const DEFAULT_RECIPIENTS = ["yohann@startfrenchnow.ch", "nicolas@startfrenchnow.ch"];

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_BASE_URL || "https://startfrenchnow.ch").replace(/\/$/, "");

const RESOURCE_LABELS: Record<CommentResourceType, string> = {
    blog: "Article de blog",
    pack_fide: "Pack FIDE",
    udemy_course_beginner: "Cours débutants",
    udemy_course_intermediate: "Cours intermédiaires",
    udemy_course_dialogs: "Cours dialogues",
    fide_scenario: "Scénario FIDE",
    fide_dashboard: "Tableau de bord FIDE",
    french_dashboard: "Tableau de bord français",
};

type CommentNotification = {
    commentId: string;
    resourceType: CommentResourceType;
    resourceId: string;
    body: string;
    parentId: string | null;
    authorUserId: string | null;
    guestName?: string;
    guestEmail?: string;
};

function getRecipients(): string[] {
    const fromEnv = String(process.env.COMMENT_NOTIFY_EMAIL_TO || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    return fromEnv.length > 0 ? fromEnv : DEFAULT_RECIPIENTS;
}

function escapeHtml(value: unknown): string {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function nl2br(value: string): string {
    return escapeHtml(value).replace(/\n/g, "<br>");
}

/**
 * Envoie par email un commentaire laissé par un utilisateur (non admin) sur le site.
 * Ne lève jamais : un échec d'email ne doit pas faire échouer la publication du commentaire.
 */
export async function sendCommentNotification(comment: CommentNotification): Promise<void> {
    const recipients = getRecipients();
    const [to, ...cc] = recipients;
    if (!to) return;

    try {
        const context = await sanity.fetch<{
            author: { name?: string; email?: string } | null;
            resource: { title?: string; name?: string; email?: string; slug?: string } | null;
            parent: { body?: string } | null;
        }>(
            `{
  "author": *[_type=="user" && _id==$authorId][0]{ name, email },
  "resource": *[_id==$resourceId][0]{ title, name, email, "slug": slug.current },
  "parent": *[_type=="comment" && _id==$parentId][0]{ body }
}`,
            { authorId: comment.authorUserId ?? "", resourceId: comment.resourceId, parentId: comment.parentId ?? "" },
        );

        const authorName = context.author?.name || comment.guestName || "Invité";
        const authorEmail = context.author?.email || comment.guestEmail || "";
        const resourceLabel = RESOURCE_LABELS[comment.resourceType] || comment.resourceType;
        const isDashboard = comment.resourceType === "fide_dashboard" || comment.resourceType === "french_dashboard";
        const resourceName = isDashboard ? "" : context.resource?.title || context.resource?.name || "";
        const where = resourceName ? `${resourceLabel} — ${resourceName}` : resourceLabel;
        const adminUrl = `${BASE_URL}/fr/admin/comments`;

        const rows: [string, string][] = [
            ["Où", where],
            ["Auteur", authorEmail ? `${authorName} (${authorEmail})` : authorName],
            ["Type", comment.parentId ? "Réponse à un commentaire" : "Nouveau commentaire"],
        ];

        const html = `
<div style="font-family:Arial,sans-serif;color:#111827;max-width:560px">
  <h2 style="margin:0 0 16px">Nouveau commentaire : ${escapeHtml(where)}</h2>
  <table style="border-collapse:collapse;width:100%;font-size:14px">
    ${rows
        .map(
            ([label, value]) =>
                `<tr><td style="border-top:1px solid #e5e7eb;padding:8px 12px;color:#6b7280;white-space:nowrap">${escapeHtml(label)}</td><td style="border-top:1px solid #e5e7eb;padding:8px 12px">${escapeHtml(value)}</td></tr>`,
        )
        .join("")}
  </table>
  ${
      context.parent?.body
          ? `<p style="margin:16px 0 4px;font-size:13px;color:#6b7280">En réponse à :</p>
  <blockquote style="margin:0;padding:8px 12px;border-left:3px solid #e5e7eb;color:#6b7280;font-size:14px">${nl2br(context.parent.body)}</blockquote>`
          : ""
  }
  <p style="margin:16px 0 4px;font-size:13px;color:#6b7280">Message :</p>
  <blockquote style="margin:0;padding:8px 12px;border-left:3px solid #2563eb;font-size:15px">${nl2br(comment.body)}</blockquote>
  <p style="margin-top:16px;font-size:13px"><a href="${escapeHtml(adminUrl)}">Répondre depuis l'administration des commentaires</a></p>
</div>`;

        await transporter.sendMail({
            ...getDefaultMailOptions({ to, ...(cc.length > 0 ? { cc } : {}) }),
            subject: `Commentaire de ${authorName} — ${where}`,
            html,
            text: htmlToText(html),
        });
    } catch (error) {
        console.error("[CommentNotification] échec d'envoi", { commentId: comment.commentId, error });
    }
}
