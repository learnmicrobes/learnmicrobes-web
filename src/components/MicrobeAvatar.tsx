import React, { useState, useSyncExternalStore } from 'react';
import { useAuth } from '../context/AuthContext';
import './MicrobeAvatar.css';

const shapes = {
  Cocci: <g fill="#7852af" stroke="none">
    <circle cx="29" cy="61" r="13"/><circle cx="48" cy="42" r="13"/>
    <circle cx="74" cy="36" r="12"/>
  </g>,
  Bacilli: <g fill="#d95b82" stroke="#a63860" strokeWidth="2">
    <rect x="12" y="21" width="47" height="19" rx="9.5" transform="rotate(-32 36 31)" />
    <rect x="48" y="44" width="44" height="19" rx="9.5" transform="rotate(40 70 54)" />
    <rect x="12" y="61" width="42" height="19" rx="9.5" transform="rotate(-24 33 71)" />
  </g>,
  Bacteriophage: <g transform="rotate(12 50 50)">
    <path fill="#7bc3ba" d="M50 10 68 20V40L50 50 32 40V20Z"/>
    <path d="M33 21 50 30 67 21M50 30V49M50 50V65M44 56H56M18 78 33 60 50 65 67 60 82 78M33 86 40 69 50 65 60 69 67 86"/>
  </g>,
  Aspergillus: <g fill="#9ac091" transform="rotate(-10 50 50)">
    <path d="M50 43V88" strokeWidth="7"/>
    {Array.from({length:9}, (_,i) => <g key={i} transform={'rotate(' + (i-4)*32 + ' 50 42)'}>
      <path d="M50 42V18"/><circle cx="50" cy="15" r="5"/>
    </g>)}
    <circle cx="50" cy="42" r="13"/>
  </g>,
  Beaker: <g>
    <path fill="#fff" d="M19 22H74V72Q74 80 66 80H34Q26 80 26 72V31Z"/>
    <path fill="#58b8ac" stroke="none" d="M29 49Q40 44 50 49T71 49V72Q71 77 66 77H34Q29 77 29 72Z"/>
    <path d="M59 34H72M64 45H72M59 56H72M64 67H72"/>
  </g>,
  Tube: <g transform="rotate(26 50 50)">
    <path fill="white" d="M37 21H63V69A13 13 0 0 1 37 69Z"/>
    <path fill="#eb8a97" stroke="none" d="M40 48 60 38V69A10 10 0 0 1 40 69Z"/>
    <rect fill="#7f9fb7" x="33" y="14" width="34" height="13" rx="3"/>
  </g>,
  Plate: <g>
    <circle cx="50" cy="50" r="34" fill="white"/>
    <circle cx="50" cy="50" r="28" fill="#ba4450" stroke="none"/>
    <path stroke="#ffe3ae" strokeWidth="5" d="M31 44 50 30 29 55 61 32 37 65 69 43 51 69"/>
  </g>,
  Flask: <g>
    <path fill="white" d="M39 18H61V40L80 71Q85 81 73 81H27Q15 81 20 71L39 40Z"/>
    <path d="M34 18H66"/>
    <path fill="#88a4dc" stroke="none" d="M35 53H65L77 73Q80 78 73 78H27Q20 78 23 73Z"/>
  </g>,
  Star: <path stroke="#946021" fill="#f7bd48" d="M50 14 61 37 87 41 68 59 72 84 50 72 28 84 32 59 13 41 39 37Z"/>,
  Medal: <g>
    <path fill="#438990" d="M20 16H40L61 48H41Z M80 16H60L39 48H59Z"/>
    <circle cx="50" cy="62" r="23" fill="#efb84e"/>
    <path stroke="#865419" strokeWidth="5" d="M44 57 51 51V72M44 72H58"/>
  </g>,
  Trophy: <g>
    <path d="M29 28H15Q15 51 36 51M71 28H85Q85 51 64 51M50 59V77M33 79H67" strokeWidth="5"/>
    <path fill="#eeb24a" d="M26 19H74Q73 60 50 60T26 19Z"/>
    <path stroke="#fff5bc" strokeWidth="5" d="M37 29 40 41"/>
  </g>,
  Cap: <g>
    <path fill="#477985" d="M25 44V65Q50 81 75 65V44Z"/>
    <path fill="#214f61" d="M9 40 50 21 91 40 50 58Z"/>
    <path stroke="#e8ae43" strokeWidth="5" d="M50 40 82 48V68"/>
  </g>
};
type Microbe = keyof typeof shapes;
const names = Object.keys(shapes) as Microbe[];
const labels = { Cocci: 'Violet cocci in a chain', Bacilli: 'Gram-negative rods', Bacteriophage: 'Bacteriophage', Aspergillus: 'Aspergillus',
  Beaker:'Beaker', Tube:'Test tube', Plate:'Agar plate', Flask:'Flask', Star:'Star', Medal:'Gold medal', Trophy:'Trophy', Cap:'Graduation cap' };
const colors = {Cocci:'#efe8fa', Bacilli:'#ffebf1', Bacteriophage:'#e0f1eb', Aspergillus:'#ebf1df',
  Beaker:'#def4f4', Tube:'#f9eae6', Plate:'#f8e4e1', Flask:'#e7effc', Star:'#fff4d5', Medal:'#deefec', Trophy:'#ffedd9', Cap:'#e1edf5'};
const changed = 'lm-avatar-change';
function subscribe(update: () => void) {
  window.addEventListener(changed, update);
  window.addEventListener('storage', update);
  return () => {
    window.removeEventListener(changed, update);
    window.removeEventListener('storage', update);
  };
}

function useAvatar() {
  const { user } = useAuth();
  const key = 'lm.avatar.' + user?.id;
  const selected = useSyncExternalStore(subscribe, () => {
    try { return localStorage.getItem(key); } catch { return null; }
  });
  return { key, name: names.find(n => n === selected) ?? names[0] };
}

function Icon({name}: {name: Microbe}) {
  return <svg className="microbe-icon" aria-hidden="true" data-avatar={name} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="50" fill={colors[name]}/>
    <g stroke="#153f40" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">{shapes[name]}</g>
  </svg>;
}

export function MicrobeAvatar() {
  return <Icon name={useAvatar().name}/>;
}

export function AvatarPicker() {
  const {key, name} = useAvatar();
  const [error, setError] = useState(false);
  function choose(n: Microbe) {
    try {
      localStorage.setItem(key, n);
      window.dispatchEvent(new Event(changed));
      setError(false);
    } catch { setError(true); }
  }
  return <section className="account-card microbe-picker">
    <h2>Choose your avatar</h2>
    <div className="microbe-options">
      {names.map(n => <button key={n} type="button" aria-label={labels[n]} aria-pressed={n === name} onClick={() => choose(n)}>
        <Icon name={n}/>
      </button>)}
    </div>
    <small role="status">{error ? 'Unable to save your avatar in this browser.' : 'Saved automatically on this device.'}</small>
  </section>;
}
