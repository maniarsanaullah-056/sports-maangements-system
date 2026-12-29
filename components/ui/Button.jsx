export function Button({children,variant='primary',loading=false,disabled=false,className='',...props}){
 const styles={primary:'bg-field text-navy hover:bg-[#8de44a]',secondary:'border border-line bg-white text-ink hover:border-emerald-600',danger:'bg-red-600 text-white hover:bg-red-700',dark:'bg-navy text-white hover:bg-[#193e4d]'};
 return <button type="button" disabled={disabled||loading} aria-busy={loading||undefined} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-bold text-sm transition disabled:opacity-50 ${styles[variant]||styles.primary} ${className}`} {...props}>{loading?'Please wait…':children}</button>
}
