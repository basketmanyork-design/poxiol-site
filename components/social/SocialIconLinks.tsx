import {Facebook, Instagram, Linkedin, Youtube} from 'lucide-react'

import type {CmsSocialLink} from '@/lib/cms/types'

const ICONS: Record<string, typeof Facebook> = {
  facebook: Facebook,
  instagram: Instagram,
  linkedin: Linkedin,
  youtube: Youtube,
}

const TONES = {
  dark: 'border-neutral-700 text-neutral-300 hover:border-[#B6FF00] hover:text-[#B6FF00]',
  light: 'border-neutral-300 text-neutral-800 hover:border-neutral-950 hover:text-neutral-950',
} as const

type Props = {
  links: CmsSocialLink[]
  tone?: keyof typeof TONES
  location?: string
}

/**
 * Social profile links rendered as icon-only controls. Each link keeps an accessible name
 * ("POXIOL on Facebook") even though the platform word is no longer printed on the page.
 * Platforms without a bundled glyph fall back to their name as text.
 */
export function SocialIconLinks({links, tone = 'dark', location = 'footer-social'}: Props) {
  if (!links.length) return null
  return (
    <ul className="flex flex-wrap items-center gap-3">
      {links.map((link) => {
        const Icon = ICONS[link.label.toLowerCase()]
        return (
          <li key={link.label}>
            <a
              href={link.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`POXIOL on ${link.label}`}
              title={link.label}
              data-analytics-location={location}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${TONES[tone]}`}
            >
              {Icon ? (
                <Icon aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2} />
              ) : (
                <span className="text-[11px] font-black uppercase">{link.label.slice(0, 2)}</span>
              )}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
