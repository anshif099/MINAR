import React from 'react'
import { modules } from './modules.js'

const paths = {
  counter: 'M4 21h16M6 21V9l6-5 6 5v12M6 14h12M10 14v-2a2 2 0 0 1 4 0v2M10 17h4',
  mosque: 'M2 21h20M3 21V8l2-3 2 3v13m10 0V8l2-3 2 3v13M7 12c0-3 3-4 5-7 2 3 5 4 5 7m-7 9v-4l2-2 2 2v4M12 2v2',
  assets: 'M3 21h18M5 21V9l7-6 7 6v12M9 21v-5l3-3 3 3v5M8 10h8',
  madrasa: 'M12 8c-2-2-5-3-9-2v11c4-1 7 0 9 2 2-2 5-3 9-2V6c-4-1-7 0-9 2Zm0 0v11M6 20l12 2m0-2L6 22',
  overview: 'M3 21h18M5 21v-9l7-8 7 8v9M9 21v-5l3-3 3 3v5M12 2v2',
}

export function MasjidIcon({ moduleKey, size = 20 }) {
  const path = paths[moduleKey]
  if (path) return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
  const Icon = modules[moduleKey]?.icon
  return Icon ? <Icon aria-hidden="true" size={size} strokeWidth={1.55} /> : null
}
