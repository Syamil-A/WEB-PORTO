import { memo, useState } from 'react';
import { PORTFOLIO_DATA, type Language } from '../01-data/portfolio';
import { cn } from '../04-core/cn';

interface AboutSectionProps {
  language: Language;
  isActive: boolean;
  highlightedSkill?: string | null;
}

type SkillFilter = 'core' | 'learning' | null;

export const AboutSection = memo(function AboutSection({
  language,
  isActive,
  highlightedSkill = null,
}: AboutSectionProps) {
  const [activeGroup, setActiveGroup] = useState<SkillFilter>(null);
  const lines = PORTFOLIO_DATA.about.lines[language];

  const toggleGroup = (group: 'core' | 'learning') => {
    setActiveGroup((current) => (current === group ? null : group));
  };

  return (
    <div
      data-visible={isActive ? 'true' : 'false'}
      className="section-reveal mx-auto w-full max-w-[1160px]"
    >
      <div className="grid grid-cols-1 items-start gap-10 sm:gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
        {/* Left Editorial Chapter & Quick Identity Specs */}
        <div className="flex flex-col items-start text-left lg:col-span-5">
          <h2 className="font-display text-[clamp(2.35rem,5.4vw,4.1rem)] leading-[1.04] font-normal tracking-[-0.025em] text-ink">
            {PORTFOLIO_DATA.about.title[language]}
          </h2>

          <dl className="mt-8 flex w-full max-w-[360px] flex-col gap-4">
            {PORTFOLIO_DATA.about.details.map((detail) => (
              <div
                key={detail.label.en}
                className="flex items-baseline justify-between gap-4 border-b border-hairline/25 pb-3 text-left last:border-b-0 last:pb-0"
              >
                <dt className="shrink-0 text-xs font-medium tracking-[0.01em] text-muted sm:text-[13px]">
                  {detail.label[language]}
                </dt>
                <dd className="text-right text-xs font-medium text-ink sm:text-sm">
                  {detail.value[language]}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Right Open-Canvas Personal Introduction & Clean Honest Tech Stack */}
        <div className="flex flex-col items-start text-left lg:col-span-7">
          {lines[0] ? (
            <p className="max-w-[36ch] font-display text-[clamp(1.32rem,2.4vw,1.9rem)] leading-[1.46] font-normal tracking-[-0.015em] text-ink">
              {lines[0]}
            </p>
          ) : null}

          <div className="mt-6 flex flex-col gap-4">
            {lines.slice(1).map((line, idx) => (
              <p
                key={idx}
                className="max-w-[54ch] text-sm leading-[1.78] text-muted sm:text-base"
              >
                {line}
              </p>
            ))}
          </div>

          {/* Honest Skills & Currently Learning Stack with explicit Core vs Learning legend */}
          <div className="mt-8 w-full">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold tracking-[0.01em] text-accent-text sm:text-[13px]">
                {PORTFOLIO_DATA.about.skillsTitle[language]}
              </p>

              <div
                role="group"
                aria-label={PORTFOLIO_DATA.about.skillsLegendAria[language]}
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  aria-pressed={activeGroup === 'core'}
                  onClick={() => toggleGroup('core')}
                  className={cn(
                    'hit-44 inline-flex min-h-[28px] items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-xs transition-colors duration-150',
                    activeGroup === 'core'
                      ? 'border-accent-text bg-surface text-ink font-medium'
                      : 'border-hairline/55 bg-transparent text-muted hover:border-interactive hover:text-ink'
                  )}
                >
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-hairline" />
                  <span>{PORTFOLIO_DATA.about.skillsLegendCore[language]}</span>
                </button>

                <button
                  type="button"
                  aria-pressed={activeGroup === 'learning'}
                  onClick={() => toggleGroup('learning')}
                  className={cn(
                    'hit-44 inline-flex min-h-[28px] items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-xs transition-colors duration-150',
                    activeGroup === 'learning'
                      ? 'border-accent-text bg-accent-fill/[0.1] text-ink font-medium'
                      : 'border-hairline/55 bg-transparent text-muted hover:border-accent-text hover:text-ink'
                  )}
                >
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-accent-text" />
                  <span>{PORTFOLIO_DATA.about.skillsLegendLearning[language]}</span>
                </button>
              </div>
            </div>

            <ul className="mt-4 flex flex-wrap gap-2">
              {PORTFOLIO_DATA.about.skills.map((skill) => {
                const isSpotlight = highlightedSkill === skill.name;
                const isDimmed =
                  activeGroup !== null && !isSpotlight && skill.group !== activeGroup;
                return (
                  <li
                    key={skill.name}
                    data-spotlight={isSpotlight ? 'true' : 'false'}
                    className={cn(
                      'about-skill-chip inline-flex items-center gap-2 rounded-[6px] border px-3 py-1.5 font-mono text-[11px] tracking-[0.02em] transition-opacity duration-200 sm:text-xs',
                      isSpotlight
                        ? 'about-skill-chip-spotlight border-accent-fill bg-accent-fill text-on-accent'
                        : skill.group === 'learning'
                          ? 'border-accent-text/40 bg-accent-fill/[0.08] text-ink'
                          : 'border-hairline/65 bg-surface/65 text-ink',
                      isDimmed && 'opacity-40'
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'size-1.5 rounded-full',
                        isSpotlight
                          ? 'bg-on-accent'
                          : skill.group === 'learning'
                            ? 'bg-accent-text'
                            : 'bg-hairline'
                      )}
                    />
                    <span>{skill.name}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
});
