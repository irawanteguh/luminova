import { Component, type ReactNode } from 'react'
import { brand } from '@/app/brand'
export class Boundary extends Component<{
  children: ReactNode
  fallback?: ReactNode
  onError?: () => void
}> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError?.()
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      this.props.fallback ?? (
        <main className="p-8" role="alert">
          <p>{brand.shortName}</p>
          <h1 className="text-2xl">Tampilan belum dapat dimuat</h1>
          <button onClick={() => location.reload()}>Muat ulang</button>
        </main>
      )
    )
  }
}
