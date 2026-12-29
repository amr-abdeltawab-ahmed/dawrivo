import { Component, type ReactNode } from 'react'

/** Shows a way out instead of a blank screen when rendering fails. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main role="alert" className="grid min-h-dvh content-center justify-items-center gap-5 p-6 text-center">
        <h1 className="m-0 font-display text-5xl font-normal text-gold">الستارة علّقت</h1>
        <p className="m-0">حصلت حاجة غلط وإحنا بنعرض الصفحة.</p>
        {/* A plain link: reloading clears whatever broke. */}
        <a href="/" className="gold inline-flex min-h-12 items-center px-8">
          ارجعوا للبداية
        </a>
      </main>
    )
  }
}
