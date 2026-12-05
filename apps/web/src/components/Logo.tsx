export default function Logo({ size = 24 } : { size?: number }) {
  return (
    <svg viewBox='0 0 24 24' width={size} height={size} fill='none' stroke='#4ea62f' strokeWidth='2.2' strokeLinecap='round' aria-hidden='true'>
      <path d='M6 5c3-3 5 2 8 0s3-1 4 0M3 10c3-3 6 2 9 0s6-2 9 0M3 15c3-3 6 2 9 0s6-2 9 0M6 20c2-2 4 1 6 0s4-1 6-1' />
    </svg>
  );
}
