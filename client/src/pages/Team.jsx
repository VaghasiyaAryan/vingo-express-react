import { useState } from "react";
import { ArrowRight, Linkedin, Mail } from "lucide-react";
import SiteLayout from "@/components/SiteLayout.jsx";
import PageHeader from "@/components/PageHeader.jsx";
import Reveal from "@/components/Reveal.jsx";
import QuoteCta from "@/components/sections/QuoteCta.jsx";
import { team, teamPage } from "@shared/content.js";
import { useDocumentTitle } from "@/lib/useDocumentTitle.js";

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

/** Photo, or an initials mark on a soft brand gradient when no photo is set. */
function Portrait({ member, eager = false, className = "" }) {
  if (member.photo) {
    return (
      <img
        src={member.photo}
        alt={member.name}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={`h-full w-full object-cover object-[center_20%] transition-transform duration-500 group-hover:scale-[1.03] ${className}`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-navy-50 via-slate-100 to-orange-50 ${className}`}
    >
      <span className="font-display text-5xl font-bold text-navy-300 transition-transform duration-500 group-hover:scale-110">
        {initials(member.name)}
      </span>
    </div>
  );
}

function ContactLinks({ member }) {
  const iconClass =
    "flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-ink-500 transition-all duration-200 hover:-translate-y-0.5 hover:border-navy-300 hover:text-navy-700";

  return (
    <div className="flex items-center gap-2 border-t border-slate-100 pt-5">
      {member.email && (
        <a href={`mailto:${member.email}`} aria-label={`Email ${member.name}`} className={iconClass}>
          <Mail className="h-4 w-4" />
        </a>
      )}
      {member.linkedin && (
        <a
          href={member.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${member.name} on LinkedIn`}
          className={iconClass}
        >
          <Linkedin className="h-4 w-4" />
        </a>
      )}
    </div>
  );
}

function FeaturedMember({ member }) {
  return (
    <Reveal>
      <article className="group relative grid overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-glass md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="aspect-[4/3] overflow-hidden bg-slate-100 md:aspect-auto md:min-h-[22rem]">
          <Portrait member={member} eager />
        </div>
        <div className="relative flex flex-col p-7 sm:p-10">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-orange-100/60 blur-3xl" />
          <span className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-orange-600">
            <span className="h-px w-6 bg-orange-400" />
            {member.role}
          </span>
          <h2 className="mt-3 font-display text-2xl font-bold text-ink-900 sm:text-3xl">{member.name}</h2>
          <p className="mt-5 flex-1 text-sm leading-relaxed text-ink-500 sm:text-[0.95rem]">{member.bio}</p>
          <div className="mt-7">
            <ContactLinks member={member} />
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function MemberCard({ member, delay }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Reveal delay={delay} className="h-full">
      <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-glass transition-all duration-500 hover:-translate-y-1 hover:shadow-lift">
        <div className="aspect-[4/5] overflow-hidden bg-slate-100">
          <Portrait member={member} />
        </div>
        <div className="flex flex-1 flex-col p-6">
          <h3 className="font-display text-lg font-bold text-ink-900">{member.name}</h3>
          <p className="mt-1 text-sm font-semibold text-orange-600">{member.role}</p>
          <p className={`mt-4 text-sm leading-relaxed text-ink-500 ${expanded ? "" : "line-clamp-4"}`}>{member.bio}</p>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-navy-700 transition-colors hover:text-orange-600"
          >
            {expanded ? "Show less" : "Read more"}
            <span className="sr-only"> about {member.name}</span>
            <ArrowRight className={`h-4 w-4 transition-transform ${expanded ? "-rotate-90" : ""}`} />
          </button>
          <div className="mt-auto pt-5">
            <ContactLinks member={member} />
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export default function Team() {
  useDocumentTitle("Our Team");

  const [lead, ...rest] = team;

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={teamPage.eyebrow}
        crumb="Team"
        title={
          <>
            {teamPage.title}{" "}
            <span className="bg-gradient-to-r from-orange-500 via-orange-600 to-navy-700 bg-clip-text text-transparent">
              {teamPage.titleAccent}
            </span>
          </>
        }
        subtitle={teamPage.subtitle}
      />

      <section className="container-x relative space-y-6 pt-4 sm:pt-6">
        {lead && <FeaturedMember member={lead} />}
        {rest.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((member, i) => (
              <MemberCard key={`${member.name}-${member.role}`} member={member} delay={(i % 3) * 0.08} />
            ))}
          </div>
        )}
      </section>

      <QuoteCta title={teamPage.ctaTitle} text={teamPage.ctaSubtitle} />
    </SiteLayout>
  );
}
