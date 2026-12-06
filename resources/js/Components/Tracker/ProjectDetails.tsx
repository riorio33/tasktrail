import { Project } from '@/types/projects';
import { StarIcon } from 'lucide-react';
import { handleFavorite } from '../Dashboard/DashboardTable';
import DisciplineLeads from './DisciplineLeads';

const ProjectDetails = ({
    project,
    isFavorite,
}: {
    project: Project;
    isFavorite?: boolean;
}) => {
    return (
        <div className="flex items-center gap-4 py-4">
            <div className="flex items-center text-2xl">
                <StarIcon
                    className="mr-3 min-h-6 min-w-6 cursor-pointer"
                    fill={isFavorite ? '#ed9965' : 'white'}
                    stroke={isFavorite ? '#b8581c' : 'grey'}
                    onClick={(e) => {
                        e.stopPropagation();
                        handleFavorite(project.project_code, isFavorite);
                    }}
                    data-testid="favorite-button"
                />
                <h1>{project?.project_name}</h1>
            </div>

            <div className="h-12 w-px bg-black"></div>

            <div className="flex h-[60px] flex-col justify-between">
                <p className="">
                    <span className="font-bold">Project Code: </span>{' '}
                    {project?.project_code}
                </p>
                <div>
                    <span className="font-bold">Project Director: </span>
                    {project?.director_name} |{' '}
                    <span className="font-bold">Project Manager: </span>
                    {project?.manager_name}
                </div>
            </div>
            <div className="h-12 w-px bg-black"></div>
            <DisciplineLeads />
        </div>
    );
};

export default ProjectDetails;
