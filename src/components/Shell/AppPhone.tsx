/** A small drawn phone showing a Learn Microbes screen, for the "app in
 *  development" note. Drawn, not a photo or a store badge. */
export default function AppPhone({ className = '' }: { className?: string }) {
  return (
    <svg className={`lm-app-phone ${className}`.trim()} viewBox="0 0 40 64" width="40" height="64" aria-hidden="true" focusable="false">
      <rect x="1.5" y="1.5" width="37" height="61" rx="7" fill="#1f1b1a" stroke="#f6f1e8" strokeOpacity="0.5" strokeWidth="1.5" />
      <rect x="5" y="7" width="30" height="50" rx="3" fill="#f6f1e8" />
      <rect x="15" y="3.5" width="10" height="2" rx="1" fill="#f6f1e8" fillOpacity="0.55" />
      <rect x="5" y="7" width="30" height="9" rx="3" fill="#8c2332" />
      <rect x="5" y="12" width="30" height="4" fill="#8c2332" />
      <rect x="8.5" y="9.5" width="5" height="4" rx="1" fill="none" stroke="#f6f1e8" strokeWidth="1" />
      <rect x="15.5" y="10.5" width="10" height="2" rx="1" fill="#f6f1e8" fillOpacity="0.8" />
      <circle cx="13" cy="25" r="5.5" fill="#efcbc6" />
      <circle cx="11.5" cy="24" r="1.4" fill="#1f1b1a" />
      <circle cx="14.5" cy="23.5" r="1.2" fill="#1f1b1a" />
      <circle cx="13.5" cy="26.8" r="1.3" fill="#1f1b1a" />
      <rect x="21" y="21.5" width="11" height="2" rx="1" fill="#8c2332" fillOpacity="0.75" />
      <rect x="21" y="25.5" width="8" height="2" rx="1" fill="#8c2332" fillOpacity="0.4" />
      <rect x="8" y="35" width="24" height="5" rx="2" fill="#ffffff" stroke="#8c2332" strokeOpacity="0.35" strokeWidth="0.8" />
      <rect x="8" y="42" width="24" height="5" rx="2" fill="#ffffff" stroke="#8c2332" strokeOpacity="0.35" strokeWidth="0.8" />
      <rect x="8" y="49" width="24" height="5" rx="2" fill="#8c2332" />
      <rect x="16" y="59" width="8" height="1.5" rx="0.75" fill="#f6f1e8" fillOpacity="0.55" />
    </svg>
  );
}
