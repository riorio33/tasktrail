import { AdminPageProps } from '@/Pages/Admin';
import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import { PageProps } from '@/types';
import Authenticated from './AuthenticatedLayout';

export default function AdminLayout({ children }: PropsWithChildren) {
    const { disciplines } = usePage<PageProps & AdminPageProps>().props;
    return (
        <Authenticated>
            <div className="mt-4 flex min-h-[calc(100vh-100px)] flex-col">
                <div className="flex flex-1">
                    <div className="w-64 rounded-xl bg-gray-100 p-4">
                        <h2 className="mb-4 text-lg font-semibold">
                            Disciplines
                        </h2>
                        <ul>
                            {disciplines.map((discipline) => (
                                <li key={discipline.id} className="mb-2">
                                    <Link
                                        href={route(
                                            'tasktrail.admin.discipline.index',
                                            discipline.stub,
                                        )}
                                        className="text-amber-700 hover:underline"
                                    >
                                        {discipline.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex-1 pl-4">{children}</div>
                </div>
            </div>
        </Authenticated>
    );
}
