import { Head } from '@inertiajs/react';
import { useState } from 'react';
import DashboardTable from '../Components/Dashboard/DashboardTable';
import FavoriteProjects from '../Components/Dashboard/FavoriteProjects';
import LoadMore from '@/Components/LoadMore';
import SearchBox from '../Components/Dashboard/SearchBox';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Project, Status } from '@/types/projects';
import removeDuplicates from '@/utils/removeDuplicates';

type DashboardProps = {
    projects: Project[];
    statuses: Status[];
    directoryProjects: Project[];
    favorites: Project[];
};

export default function Dashboard({
    projects,
    statuses,
    directoryProjects,
    favorites,
}: DashboardProps) {
    const [searchState, setSearchState] = useState(() => {
        const queryParams = new URLSearchParams(window.location.search);
        const searchTerm = queryParams.get('search');
        return {
            searchString: searchTerm ?? '',
            showOnlyProjectsWithActions: false,
            showOnlyProjectsWithIncomplete: false,
            showOnlyProjectsWithMeAsPMorPD: false,
        };
    });

    const combinedData = removeDuplicates(
        [...projects, ...directoryProjects],
        'project_code',
    );

    return (
        <AuthenticatedLayout>
            <Head title="Projects" />

            <SearchBox
                searchState={searchState}
                setSearchState={setSearchState}
            />
            <FavoriteProjects favorites={favorites} statusData={statuses} />
            <DashboardTable
                data={combinedData}
                searchState={searchState}
                statusData={statuses}
                favorites={favorites}
            />
            <LoadMore
                search={searchState.searchString}
                searchRoute={route('tasktrail.projects.index')}
                searchPropKey={'directoryProjects'}
            />
        </AuthenticatedLayout>
    );
}
