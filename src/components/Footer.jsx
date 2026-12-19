export default function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--color-border)',
      padding: 'var(--spacing-xl) var(--spacing-lg)',
      backgroundColor: 'var(--color-bg)',
      marginTop: 'auto'
    }}>
      <div style={{
        maxWidth: 'var(--container-max)',
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 'var(--spacing-md)'
      }}>
        <div style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '18px',
          fontWeight: '500',
          letterSpacing: '1px',
          color: 'var(--color-text)'
        }}>
          OBJECTS & CO.
        </div>

        <div style={{
          display: 'flex',
          gap: 'var(--spacing-lg)',
          fontSize: '13px',
          color: 'var(--color-text)',
          opacity: 0.7
        }}>
          <span>About</span>
          <span>Contact</span>
          <span>Shipping</span>
          <span>Returns</span>
        </div>

        <div style={{
          fontSize: '12px',
          color: 'var(--color-text)',
          opacity: 0.5
        }}>
          © 2026 Objects & Co.
        </div>
      </div>
    </footer>
  )
}
