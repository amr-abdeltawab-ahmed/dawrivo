import { games } from '.'
import type { BaseItem } from './types'

/* Every game's items, in one file of the build that only the pages that play need: see pages/routes.ts. */
const content = import.meta.glob<BaseItem[]>('./*/content.json', { eager: true, import: 'default' })

const media = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>(['./image/pictures/*', '../assets/sounds/questions/*'], {
      eager: true,
      query: '?url',
      import: 'default',
    }),
  ).map(([path, url]) => [path.split('/').pop()!, url]),
)

for (const game of games) {
  game.items = content[`./${game.id}/content.json`].map((item) =>
    item.media ? { ...item, media: { ...item.media, src: media[item.media.src] } } : item,
  )
}
