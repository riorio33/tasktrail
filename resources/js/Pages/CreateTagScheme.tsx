import { Button } from '@/Components/ui/button';
import AdminLayout from '@/Layouts/AdminLayout';
import { Tag, TagOption, TagScheme } from '@/types/projects';
import { useForm } from '@inertiajs/react';
import { CircleAlert, Loader2, Plus } from 'lucide-react';
import qs from 'qs';
import { useRef, useState } from 'react';
import TagFormSection from '../Components/Admin/TagFormSection';

type CreateTagSchemeProps = {
    tagScheme?: TagScheme;
} & any;

const CreateTagScheme = ({ tagScheme, ...rest }: CreateTagSchemeProps) => {
    const { post, processing, transform, errors } = useForm();
    const [tags, setTags] = useState<
        (Partial<Tag> & {
            id: number;
            name: string;
            options: TagOption[] | null;
        })[]
    >(tagScheme?.tags ?? []);
    const tagRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

    const scrollToTag = (id: string) => {
        const element = tagRefs.current[id];
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const getTagErrors = (index: number) => {
        const tagErrorsArray = Object.entries(errors).filter(([key]) =>
            key.startsWith(index.toString()),
        );
        if (tagErrorsArray.length === 0) return null;
        const tagErrors = Object.fromEntries(tagErrorsArray);
        return tagErrors as Record<string, string | undefined>;
    };

    return (
        <div className="flex rounded-xl bg-gray-100 p-4">
            <div className="max-h-[calc(100vh-120px)] w-1/3 overflow-y-auto p-4">
                <div className="rounded-xl bg-white p-4">
                    <div className="align-center flex w-full justify-between rounded-xl">
                        <h2 className="mb-4 text-xl font-semibold">Tags</h2>
                        <Button
                            onClick={() => {
                                setTags([
                                    ...tags,
                                    { id: Date.now(), name: '', options: null },
                                ]);
                            }}
                            size="icon"
                            className="bg-primary text-primary-foreground"
                        >
                            <Plus />
                        </Button>
                    </div>
                    <ul className="space-y-2">
                        {tags.map((tag, index) => {
                            const tagErrors = getTagErrors(index);
                            return (
                                <li key={tag.id} className="flex gap-2">
                                    <button
                                        className="text-base text-amber-700 hover:underline"
                                        onClick={() =>
                                            scrollToTag(tag.id.toString())
                                        }
                                    >
                                        {tag.name || `Tag ${index + 1}`}
                                    </button>
                                    {tagErrors ? (
                                        <div title="There are errors with this tag">
                                            <CircleAlert className="inline h-6 w-6 text-destructive" />
                                        </div>
                                    ) : null}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
            <div className="max-h-[calc(100vh-120px)] w-2/3 space-y-4 overflow-y-auto p-4">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.currentTarget);
                        const params = new URLSearchParams(
                            formData as any,
                        ).toString();
                        const parsedData = qs.parse(params, {
                            depth: Infinity,
                        });
                        transform(() => parsedData);
                        post(
                            route(
                                'tasktrail.admin.discipline.task-tag-scheme.store',
                                rest.discipline.stub,
                            ),
                        );
                    }}
                    className="space-y-4"
                >
                    {tags.map((tag, index) => {
                        return (
                            <TagFormSection
                                tag={tag}
                                key={tag.id}
                                setName={(name) =>
                                    setTags(() => [
                                        ...tags.slice(0, index),
                                        { ...tag, name },
                                        ...tags.slice(index + 1),
                                    ])
                                }
                                refCb={(el) => (tagRefs.current[tag.id] = el)}
                                errors={getTagErrors(index)}
                                index={index}
                            />
                        );
                    })}
                    {tags.length > 0 ? (
                        <div className="mt-4">
                            <Button
                                type="submit"
                                className="fixed bottom-12 right-12 bg-primary text-primary-foreground"
                                disabled={processing}
                            >
                                {processing ? (
                                    <Loader2 className="animate-spin" />
                                ) : null}
                                Save
                            </Button>
                        </div>
                    ) : null}
                </form>
            </div>
        </div>
    );
};

CreateTagScheme.layout = (page: React.ReactNode) => (
    <AdminLayout children={page} />
);

export default CreateTagScheme;
