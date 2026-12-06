import { Button } from '@/Components/ui/button';
import { appName } from '@/lib/brand';
import { Link, usePage } from '@inertiajs/react';
import { User } from 'lucide-react';
import { PropsWithChildren, ReactNode } from 'react';

const Logo = () => (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="8" className="fill-slate-900" />
        <path
            d="m9 16.5 4.5 4.5L23 11.5"
            fill="none"
            className="stroke-amber-400"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

export default function Authenticated({
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const { auth } = usePage().props;
    return (
        <div className="min-h-[calc(100vh-100px)] w-full">
            <nav className="flex h-16 w-full items-center gap-8 border-b bg-card px-10">
                <Link
                    href={route('tasktrail.index')}
                    className="flex items-center gap-3"
                >
                    <Logo />
                    <h1 className="text-xl font-bold tracking-tight">
                        {appName}
                    </h1>
                </Link>
                <div className="flex items-center gap-4">
                    <Link href={route('tasktrail.projects.index')}>
                        <Button type="button" variant="ghost">
                            Projects
                        </Button>
                    </Link>
                    <Link href={route('tasktrail.users.index')}>
                        <Button type="button" variant="ghost">
                            Users
                        </Button>
                    </Link>
                    {auth.user.is_admin ? (
                        <Link href={route('tasktrail.admin.index')}>
                            <Button type="button" variant="ghost">
                                Admin
                            </Button>
                        </Link>
                    ) : null}
                </div>
                <span className="ml-auto hidden rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 lg:inline">
                    Demo &middot; all data is fictional
                </span>
                <Link href={route('tasktrail.faqs')}>
                    <Button type="button" variant="ghost">
                        FAQs
                    </Button>
                </Link>
                <Link href={route('tasktrail.users.me')}>
                    <Button type="button" variant="ghost">
                        <User />
                        My Profile
                    </Button>
                </Link>
            </nav>
            <main className="px-6">{children}</main>
        </div>
    );
}
