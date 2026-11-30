export function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid rgba(216, 182, 122, 0.18)', padding: '40px clamp(20px, 5vw, 80px)', display: 'flex',
        flexWrap: 'wrap', justifyContent: 'space-between', gap: 20, color: '#CDB78D', fontSize: 14,
      }}
    >
      <span style={{ fontFamily: 'var(--serif)', fontSize: 20, color: '#F2DFB4' }}>JK Western Imitation Jewelleries</span>
      <span>[Phone] · [Instagram] · [Address]</span>
      <span>© 2026 JK Western</span>
    </footer>
  );
}
