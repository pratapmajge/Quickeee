import Header from './Header'
import Footer from './Footer'

export default function Layout({ children }) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <Header />
      <main style={{
        flex: 1,
        maxWidth: 'var(--container-max)',
        width: '100%',
        margin: '0 auto',
        padding: 'var(--spacing-xl) var(--spacing-lg)'
      }}>
        {children}
      </main>
      <Footer />
    </div>
  )
}
