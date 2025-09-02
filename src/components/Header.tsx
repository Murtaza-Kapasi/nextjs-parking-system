import { SidebarTrigger } from "./ui/sidebar"

export default function Header({ title }: {title: string}) {
    return (
        <>
        <div className="flex items-center gap-3 bg-secondary py-5">
            <SidebarTrigger className="ms-3"/>
            <div className="text-xl font-black leading-none">{title}</div>
        </div>
        </>
    )
}