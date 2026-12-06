import { Head } from '@inertiajs/react';
import AuthenticatedLayout from '../Layouts/AuthenticatedLayout';

type NotFoundPageProps = {
    entity: string;
};

export default function NotFoundPage({ entity }: NotFoundPageProps) {
    return (
        <AuthenticatedLayout>
            <Head title="Not Found" />
            <div className="mx-auto mt-10 max-w-4xl">
                <h1 className="mb-4 text-2xl font-semibold">404 Not Found</h1>
                <p>
                    Sorry, the {entity} you are looking for could not be found.
                </p>
            </div>
        </AuthenticatedLayout>
    );
}
