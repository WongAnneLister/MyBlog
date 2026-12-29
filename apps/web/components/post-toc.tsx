"use client"

import { useEffect, useRef, useState } from "react"

type Heading = { id: string; text: string; level: number }

const HEADINGS = ".article .markdown :is(h1, h2, h3)[id]"
const ACTIVE_OFFSET = 120

const headingElements = () => [...document.querySelectorAll<HTMLElement>(HEADINGS)]

function currentHeadingId(elements: HTMLElement[]) {
  const { scrollHeight } = document.documentElement
  if (window.scrollY > 0 && window.innerHeight + window.scrollY >= scrollHeight - 2) return elements.at(-1)?.id
  return (elements.findLast((element) => element.getBoundingClientRect().top <= ACTIVE_OFFSET) ?? elements[0])?.id
}

/** 文章章节目录：宽屏常驻在正文右侧，窄一些时收成短横线，悬停或聚焦后展开。 */
export function PostToc() {
  const [headings, setHeadings] = useState<Heading[]>([])
  const [activeId, setActiveId] = useState<string>()
  const listRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const elements = headingElements()
    const topLevel = Math.min(...elements.map((element) => Number(element.tagName[1])))
    setHeadings(elements.map((element) => ({ id: element.id, text: element.textContent ?? "", level: Number(element.tagName[1]) - topLevel })))

    const update = () => setActiveId(currentHeadingId(elements))
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  useEffect(() => {
    const list = listRef.current
    const link = list?.querySelector<HTMLElement>('[aria-current="true"]')
    if (list && link) list.scrollTop = link.offsetTop - list.clientHeight / 2
  }, [activeId])

  if (headings.length < 2) return null

  return (
    <nav className="toc" aria-label="Table of contents">
      <div className="toc-inner" tabIndex={-1}>
        <div className="toc-rail" aria-hidden="true">
          {headings.map(({ id, level }) => <span key={id} data-level={level} data-active={id === activeId} />)}
        </div>
        <ol className="toc-list" ref={listRef}>
          {headings.map(({ id, text, level }) => (
            <li key={id} data-level={level}>
              <a href={`#${encodeURIComponent(id)}`} aria-current={id === activeId ? "true" : undefined}>{text}</a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  )
}
