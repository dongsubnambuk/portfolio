// Each diagram is a visual cue for the implementation case, not a product screenshot.
function Trace({slug}: {slug:string}) {
  switch (slug) {
    case "farmtalk":
      return <>
        <path d="M14 57H62V21H98M38 21V68M62 21V68" strokeDasharray="3 4"/>
        <path d="M14 42H38V21H80" className="trace"/>
        <circle cx="38" cy="21" r="4"/><circle cx="62" cy="57" r="4"/>
      </>;
    case "diary":
      return <>{Array.from({length:28},(_,i)=>
        <rect key={i} x={13+i%7*13} y={17+Math.floor(i/7)*13} width="8" height="8" rx="1"
          className={[1,5,8,9,15,17,18,24].includes(i)?"dot":undefined}/>
      )}</>;
    case "dallimo":
      return <>
        <path d="M23 18H90Q101 18 96 28L75 62H24Q10 62 17 50L28 32H75L65 48H40" strokeWidth="7"/>
        <path d="M23 18H90Q101 18 96 28L75 62H24Q10 62 17 50L28 32H75L65 48H40" className="trace"/>
        <circle cx="23" cy="18" r="4"/><circle cx="40" cy="48" r="4"/>
      </>;
    case "reload":
      return <>
        <path d="M16 26V12H30M82 12H96V26M16 54V68H30M82 68H96V54"/>
        <path d="M51 14H61V26L68 35V64H44V35L51 26Z M44 42H68M44 54H68"/>
        <path d="M9 39H103" className="trace"/>
      </>;
    case "memme":
      return <>
        <rect x="14" y="23" width="44" height="34" rx="7"/>
        <rect x="54" y="14" width="43" height="52" rx="7"/>
        <path d="M30 40H78M68 30L78 40L68 50" className="trace"/>
      </>;
    case "haeum":
      return <>
        <path d="M12 18H30L48 40H66M12 62H30L48 40H66"/>
        <path d="M12 40H54L61 26L70 55L77 40H100" className="trace"/>
      </>;
    case "eventory":
      return <>
        <path d="M32 15L22 65M52 15L42 65M14 31H61M11 49H58"/>
        <path d="M96 23V46H68M79 35L68 46L79 57" className="trace"/>
      </>;
    case "nutrition":
      return <>
        <path d="M48 40H97M21 40H35M33 21Q53 40 33 59M42 12Q71 40 42 68"/>
        <path d="M25 40H94M84 30L94 40L84 50" className="trace"/>
        <circle cx="23" cy="40" r="5"/>
      </>;
  }
}

export function CaseMark({slug}: {slug:string}) {
  return <svg className="case-mark" viewBox="0 0 112 80" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <Trace slug={slug}/>
  </svg>;
}
