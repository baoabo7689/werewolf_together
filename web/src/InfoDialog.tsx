import { useEffect, useRef, useState } from 'react';
import type { InfoSection } from './content/infoSection';
import { Modal } from './Modal';

const readingLineOffsetPx = 60;

interface InfoDialogProps {
  title: string;
  sections: InfoSection[];
  onClose: () => void;
}

export function InfoDialog({ title, sections, onClose }: InfoDialogProps) {
  const articleRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    menuRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeIndex]);

  const followScroll = () => {
    const article = articleRef.current;
    if (!article) return;
    const readingLine = article.getBoundingClientRect().top + readingLineOffsetPx;
    const startedSections = [...article.children].filter((section) => section.getBoundingClientRect().top <= readingLine);
    setActiveIndex(Math.max(0, startedSections.length - 1));
  };

  return (
    <Modal title={title} isWide onClose={onClose}>
      <div className="info-layout">
        <nav className="info-menu" ref={menuRef}>
          {sections.map((section, sectionIndex) => (
            <button
              key={section.title}
              type="button"
              aria-pressed={sectionIndex === activeIndex}
              onClick={() => articleRef.current?.children[sectionIndex]?.scrollIntoView({ block: 'start' })}
            >
              {section.title}
            </button>
          ))}
        </nav>
        <article className="info-article" ref={articleRef} onScroll={followScroll}>
          {sections.map((section) => (
            <section key={section.title} className="info-section">
              <h3>{section.title}</h3>
              {section.blocks.map((block, blockIndex) => (
                <section key={blockIndex}>
                  {block.heading && <h4>{block.heading}</h4>}
                  {block.code && <pre>{block.code}</pre>}
                  {block.points && (
                    <ul>
                      {block.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  )}
                  {block.entries && (
                    <dl>
                      {block.entries.map((entry) => (
                        <div key={entry.name}>
                          <dt>
                            {entry.name}
                            {entry.team && <span className="muted"> ({entry.team})</span>}
                          </dt>
                          {entry.details.map((detail) => (
                            <dd key={detail}>{detail}</dd>
                          ))}
                        </div>
                      ))}
                    </dl>
                  )}
                </section>
              ))}
            </section>
          ))}
        </article>
      </div>
    </Modal>
  );
}
