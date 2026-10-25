import { useEffect, useRef, useState } from "react";
import { FaGithub, FaLinkedin, FaEnvelope, FaPhone, FaDownload, FaCopy } from "react-icons/fa";
import { contact, education, experience, getProject, profile, SKILL_EVIDENCE, skillCategories, skillRelatedNote } from "../../data/portfolio";
import "./sections.css";

/* ---------------- About ---------------- */

const ABOUT_TABS = [
  { id: "profile", label: "Profile" },
  { id: "education", label: "Education" },
  { id: "links", label: "CV & profiles" },
];

export function ProfileLinks() {
  return (
    <div className="ps-links">
      <a className="pf-btn pf-btn--primary" href={profile.cv.url} download={profile.cv.downloadName}>
        <FaDownload aria-hidden /> Download CV
      </a>
      <a className="pf-btn" href={contact.github} target="_blank" rel="noopener noreferrer">
        <FaGithub aria-hidden /> GitHub
      </a>
      <a className="pf-btn" href={contact.linkedin} target="_blank" rel="noopener noreferrer">
        <FaLinkedin aria-hidden /> LinkedIn
      </a>
    </div>
  );
}

export function EducationList() {
  return (
    <ol className="ps-edu">
      {education.map((e) => (
        <li key={e.id} className="ps-edu__item">
          <span className="ps-edu__year">{e.year}</span>
          <div>
            <h4 className="ps-edu__title">{e.title}</h4>
            <p className="ps-edu__meta">
              {e.institution}
              {e.place ? ` · ${e.place}` : ""} · {e.score}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function AboutContent({ tab = "profile", onTab }) {
  const [localTab, setLocalTab] = useState(tab);
  const active = onTab ? tab : localTab;
  const setTab = onTab ?? setLocalTab;

  return (
    <div className="ps-about">
      <div className="ps-about__head">
        <img className="ps-about__photo" src={profile.photo} alt={profile.name} width="96" height="96" />
        <div>
          <p className="ps-eyebrow">Personnel record</p>
          <h2 className="ps-title">{profile.name}</h2>
          <p className="ps-sub">
            {profile.headline} · {profile.location}
          </p>
        </div>
      </div>

      <div className="pf-tabs" role="tablist" aria-label="About sections">
        {ABOUT_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active === t.id}
            className={`pf-tab${active === t.id ? " pf-tab--active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="pf-tabpanel" role="tabpanel">
        {active === "profile" ? (
          <>
            <p>{profile.summary}</p>
            <p>{profile.intro}</p>
            <h3 className="pf-h3">Looking for opportunities in</h3>
            <div className="pf-techs pf-techs--lg">
              {profile.interests.map((i) => (
                <span key={i} className="pf-tech">
                  {i}
                </span>
              ))}
            </div>
          </>
        ) : null}
        {active === "education" ? <EducationList /> : null}
        {active === "links" ? (
          <>
            <p>The CV is the same PDF linked from the original portfolio.</p>
            <ProfileLinks />
          </>
        ) : null}
      </div>
    </div>
  );
}

/* ---------------- Skills ---------------- */

export function SkillsExplorer({ categoryId, onCategory, onProjectClick }) {
  const [localCat, setLocalCat] = useState(categoryId ?? skillCategories[0].id);
  const active = onCategory ? categoryId ?? skillCategories[0].id : localCat;
  const setActive = onCategory ?? setLocalCat;
  const [openTech, setOpenTech] = useState(null);
  const category = skillCategories.find((c) => c.id === active) ?? skillCategories[0];

  return (
    <div className="ps-skills">
      <div className="ps-skills__cats" role="tablist" aria-label="Skill categories" aria-orientation="vertical">
        {skillCategories.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c.id === category.id}
            className={`ps-skills__cat${c.id === category.id ? " ps-skills__cat--active" : ""}`}
            onClick={() => {
              setActive(c.id);
              setOpenTech(null);
            }}
          >
            {c.title}
            <span className="ps-skills__count">{c.items.length}</span>
          </button>
        ))}
      </div>
      <div className="ps-skills__body" role="tabpanel">
        <h3 className="ps-skills__title">{category.title}</h3>
        <p className="pf-muted">{category.blurb}</p>
        <ul className="ps-skills__grid">
          {category.items.map((item) => {
            const open = openTech === item.name;
            const related = item.projectIds.map(getProject).filter(Boolean);
            return (
              <li key={item.name} className={`ps-tech${open ? " ps-tech--open" : ""}`}>
                <button type="button" className="ps-tech__head" aria-expanded={open} onClick={() => setOpenTech(open ? null : item.name)}>
                  <span>{item.name}</span>
                  <span aria-hidden>{open ? "−" : "+"}</span>
                </button>
                {open ? (
                  <div className="ps-tech__body">
                    {item.evidence ? <p className="ps-tech__tag">{SKILL_EVIDENCE[item.evidence]}</p> : null}
                    <p>{item.usage}</p>
                    {related.length ? (
                      <div className="ps-tech__related">
                        <span className="pf-muted">{skillRelatedNote(item)}</span>
                        {related.map((p) =>
                          onProjectClick ? (
                            <button key={p.id} type="button" className="pf-tech ps-linkchip" onClick={() => onProjectClick(p.id)}>
                              {p.type === "office" ? "Office" : "Personal"} · {p.title}
                            </button>
                          ) : (
                            <span key={p.id} className="pf-tech">
                              {p.type === "office" ? "Office" : "Personal"} · {p.title}
                            </span>
                          )
                        )}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- Experience ---------------- */

export function ExperienceTimeline({ focusId, onProjectClick, onEntry, showEducation = true }) {
  const rootRef = useRef(null);
  useEffect(() => {
    if (!focusId || !rootRef.current) return;
    const target = rootRef.current.querySelector(`#mission-${focusId}`) ?? rootRef.current.querySelector(".ps-edu--focus");
    target?.scrollIntoView({ block: "start" });
  }, [focusId]);

  return (
    <div className="ps-timeline" ref={rootRef}>
      <ol className="ps-timeline__list">
        {experience.map((e) => (
          <li key={e.id} className={`ps-mission${focusId === e.id ? " ps-mission--focus" : ""}`} id={`mission-${e.id}`}>
            <span className="ps-mission__dot" aria-hidden />
            <h3 className="ps-mission__role">
              {onEntry ? (
                <button type="button" className="ps-linkchip" onClick={() => onEntry(e.id)}>
                  {e.role}
                </button>
              ) : (
                e.role
              )}
            </h3>
            <p className="ps-mission__org">
              {e.company} · {e.location}
            </p>
            <ul className="pf-list">
              {e.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            {onProjectClick && e.projectIds.length ? (
              <div className="ps-tech__related">
                {e.projectIds.map(getProject).filter(Boolean).map((p) => (
                  <button key={p.id} type="button" className="pf-tech ps-linkchip" onClick={() => onProjectClick(p.id)}>
                    View project: {p.title}
                  </button>
                ))}
              </div>
            ) : null}
          </li>
        ))}
      </ol>
      {showEducation ? (
        <>
          <h3 className="pf-h3">Education</h3>
          <div className={education.some((e) => e.id === focusId) ? "ps-edu--focus" : undefined}>
            <EducationList />
          </div>
        </>
      ) : null}
    </div>
  );
}

/* ---------------- Contact ---------------- */

export function ContactCard({ highlight }) {
  const [copied, setCopied] = useState(false);
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the mailto link still works */
    }
  };

  const channels = [
    { id: "email", icon: FaEnvelope, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { id: "phone", icon: FaPhone, label: "Phone", value: contact.phone, href: contact.phoneHref },
    { id: "linkedin", icon: FaLinkedin, label: "LinkedIn", value: "Syed Bakhtawar Abbas", href: contact.linkedin, external: true },
    { id: "github", icon: FaGithub, label: "GitHub", value: contact.githubHandle, href: contact.github, external: true },
  ];

  return (
    <div className="ps-contact">
      <p>
        Have a project in mind or want to talk about a role? The quickest way to reach me is email — the button below
        opens your mail app with my address filled in.
      </p>
      <div className="ps-links">
        <a className="pf-btn pf-btn--primary" href={`mailto:${contact.email}?subject=${encodeURIComponent("Hello from your portfolio")}`}>
          <FaEnvelope aria-hidden /> Email me
        </a>
        <button type="button" className="pf-btn" onClick={copyEmail}>
          <FaCopy aria-hidden /> {copied ? "Copied!" : "Copy email address"}
        </button>
      </div>
      <ul className="ps-channels">
        {channels.map(({ id, icon: Icon, label, value, href, external }) => (
          <li key={id} className={highlight === id ? "ps-channel ps-channel--focus" : "ps-channel"}>
            <Icon aria-hidden className="ps-channel__icon" />
            <div>
              <span className="ps-channel__label">{label}</span>
              <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {value}
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
