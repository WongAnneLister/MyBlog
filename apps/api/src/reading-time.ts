const CJK_CHARS_PER_MINUTE = 500
const WORDS_PER_MINUTE = 250

const CJK_CHAR = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu
const WORD = /[\p{L}\p{N}]+(?:['’.\-][\p{L}\p{N}]+)*/gu
const MARKDOWN_LINK_TARGET = /\]\([^)\s]*\)/g

const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0

/** 中文按字数、西文按单词数分别估算，中英混排的文章两部分相加。 */
export function readingMinutes(markdown: string) {
  const text = markdown.replace(MARKDOWN_LINK_TARGET, "]")
  const cjkChars = count(text, CJK_CHAR)
  const words = count(text.replace(CJK_CHAR, " "), WORD)
  return Math.max(1, Math.ceil(cjkChars / CJK_CHARS_PER_MINUTE + words / WORDS_PER_MINUTE))
}
