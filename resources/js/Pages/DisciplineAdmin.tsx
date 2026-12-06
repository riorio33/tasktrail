import Person from '@/Components/Person';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardHeader, CardTitle } from '@/Components/ui/card';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/Components/ui/popover';
import AdminLayout from '@/Layouts/AdminLayout';
import { Discipline, TagScheme } from '@/types/projects';
import { StaffMember } from '@/types/user';
import { Link } from '@inertiajs/react';
import { History } from 'lucide-react';
import TagSchemeViewer from '../Components/Admin/TagScheme';

type DisciplineAdminPageProps = {
    admins: StaffMember[];
    tagSchemes: TagScheme[];
    tagScheme: TagScheme | null;
    discipline: Discipline;
};
const DisciplineAdmin = ({
    admins,
    tagSchemes,
    tagScheme,
    discipline,
}: DisciplineAdminPageProps) => {
    return (
        <div className="rounded-xl bg-gray-100 p-4">
            <h1 className="mb-2 scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0">
                {discipline.title}
            </h1>
            <div className="flex h-full w-full gap-8">
                <Card className="w-full">
                    <CardHeader className="pb-2">
                        <CardTitle className="flex justify-between text-lg">
                            <div className="flex items-center">
                                <div>Task Tag Scheme</div>
                                {tagScheme ? (
                                    <>
                                        <Badge
                                            variant="outline"
                                            className="ml-2"
                                        >
                                            v{tagScheme.version}
                                            {tagScheme.version ===
                                                tagSchemes[0]?.version
                                                ? ` (current)`
                                                : null}
                                        </Badge>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="text-amber-700"
                                                >
                                                    <History />
                                                </Button>
                                            </PopoverTrigger>

                                            <PopoverContent className="max-w-12">
                                                {tagSchemes.map((tagScheme) => (
                                                    <Link
                                                        key={tagScheme.id}
                                                        href={route(
                                                            'tasktrail.admin.discipline.index',
                                                            {
                                                                discipline:
                                                                    discipline.stub,
                                                                v: tagScheme.version,
                                                            },
                                                        )}
                                                        className="block text-amber-700 hover:underline"
                                                    >
                                                        v{tagScheme.version}
                                                    </Link>
                                                ))}
                                            </PopoverContent>
                                        </Popover>
                                    </>
                                ) : null}
                            </div>
                            <Button asChild>
                                <Link
                                    href={route(
                                        'tasktrail.admin.discipline.task-tag-scheme.create',
                                        {
                                            discipline: discipline.stub,
                                            ...(tagScheme
                                                ? { base: tagScheme.version }
                                                : {}),
                                        },
                                    )}
                                >
                                    {tagSchemes.length === 0
                                        ? 'Create'
                                        : `Update${tagScheme?.version !==
                                            tagSchemes[0]?.version
                                            ? ` using v${tagScheme?.version}`
                                            : ''
                                        }`}
                                </Link>
                            </Button>
                        </CardTitle>
                    </CardHeader>
                    <div className="basis-2/3 rounded-xl bg-white p-4">
                        {tagScheme ? (
                            <TagSchemeViewer data={tagScheme} />
                        ) : null}
                    </div>
                </Card>
                <div className="basis-1/3">
                    <h2 className="mb-2 scroll-m-20 text-xl font-semibold tracking-tight">
                        Administrators
                    </h2>
                    <div className="flex flex-col gap-2">
                        {admins.map((user) => (
                            <Person key={user.id} directoryId={user.directory_id} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

DisciplineAdmin.layout = (page: React.ReactNode) => (
    <AdminLayout children={page} />
);

export default DisciplineAdmin;
