export function Card({children,className='',...props}){return <section className={`card p-5 md:p-6 ${className}`} {...props}>{children}</section>}
