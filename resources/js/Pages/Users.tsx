import PeoplePicker from '@/Components/People/PeoplePicker';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';

export default function UsersPage() {
    return (
        <AuthenticatedLayout>
            <Head title="Users" />
            <div className="mx-auto mt-10 max-w-4xl">
                <h1 className="mb-4 text-2xl font-semibold">Search Users...</h1>
                <PeoplePicker
                    selectionChanged={(event) => {
                        const person = event.detail[0];
                        if (person) {
                            router.visit(route('tasktrail.users.show', person.id));
                        }
                    }}
                    placeholder="Search"
                />
            </div>
        </AuthenticatedLayout>
    );
}
