import { Checkbox } from '@/Components/ui/checkbox';
import { Label } from '@/Components/ui/label';
import { Separator } from '@/Components/ui/separator';
import OptionList from '../../Components/Admin/OptionList';
import { Tag, TagOption } from '@/types/projects';
import ErrorText from '../ErrorText';
import TagNameInput from './TagNameInput';

type TagFormSectionProps = {
    errors: Record<string, string | undefined> | null;
    index: number;
    refCb: (el: HTMLDivElement) => void;
    tag: Partial<Tag> & {
        id: number;
        name: string;
        options: TagOption[] | null;
    };
    setName: (name: string) => void;
};
const TagFormSection = ({
    errors,
    index,
    refCb,
    setName,
    tag,
}: TagFormSectionProps) => {
    const getTagError = (index: number, key: string) =>
        errors?.[`${index}.${key}`]?.replace(`${index}.`, '');

    const nameError = getTagError(index, 'name');
    const otherAllowedError = getTagError(index, 'otherAllowed');
    const optionsError = getTagError(index, 'options');
    return (
        <div
            className="rounded-lg border bg-white p-4 pb-8 shadow-md"
            ref={refCb}
        >
            <TagNameInput
                index={index}
                name={tag.name}
                error={nameError}
                setName={(name) => setName(name)}
            />
            <Separator className="mb-2" />
            {tag.name ? (
                <>
                    <h2 className="scroll-m-20 text-lg font-semibold tracking-tight">
                        Settings
                    </h2>
                    <Label className="relative ml-4 mt-2 flex items-center space-x-2">
                        <Checkbox
                            defaultChecked={tag.other_allowed ?? true}
                            name={`[${index}][other_allowed]`}
                        />
                        <span>'Other' allowed?</span>
                    </Label>
                    <ErrorText message={otherAllowedError} />
                    <div className="mt-4">
                        <h2 className="scroll-m-20 text-lg font-semibold tracking-tight">
                            Options
                        </h2>
                        {optionsError ? (
                            <ErrorText message="Options must be unique among siblings, and must not be blank" />
                        ) : null}
                        <OptionList
                            options={tag.options}
                            fieldNamePrefix={`[${index}][options]`}
                        />
                    </div>
                </>
            ) : null}
        </div>
    );
};

export default TagFormSection;
