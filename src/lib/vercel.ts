import { inject } from '@vercel/analytics'
import { injectSpeedInsights } from '@vercel/speed-insights'

/* Only in Vercel's own builds (see main.tsx): their scripts exist on no other host. */
inject({ mode: 'production' })
injectSpeedInsights()
