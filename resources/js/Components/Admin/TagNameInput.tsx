import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Edit } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ErrorText from '../../Components/ErrorText';

type TagNameInputProps = {
    index: number;
    name: string;
    setName: (name: string) => void;
    error?: string;
};

const TagNameInput = ({ index, name, setName, error }: TagNameInputProps) => {
    const inputName = `[${index}][name]`;
    const inputRef = useRef<HTMLInputElement>(null);
    const [isEditing, setIsEditing] = useState(true);
    useEffect(() => {
        if (inputRef.current && isEditing) inputRef.current.select();
    }, [isEditing]);
    useEffect(() => {
        inputRef.current?.scrollIntoView({
            behavior: 'instant',
            block: 'end',
        });
    }, []);
    return (
        <div className="relative">
            {isEditing ? (
                <>
                    <Label className="sr-only">Name:</Label>
                    <Input
                        ref={inputRef}
                        name={inputName}
                        autoFocus
                        onKeyDown={(
                            event: React.KeyboardEvent<HTMLInputElement>,
                        ) => {
                            if (
                                event.key === 'Enter' ||
                                event.key === 'Escape'
                            ) {
                                event.preventDefault();
                                event.currentTarget.blur();
                            }
                        }}
                        onBlur={(e) => {
                            setName(e.target.value);
                            if (e.target.value) setIsEditing(false);
                        }}
                        className="mt-1 block w-full rounded-md border p-2"
                        defaultValue={name === '' ? `Tag ${index + 1}` : name}
                    />
                    {error ? (
                        <ErrorText message={error} />
                    ) : (
                        <p className="mt-2 text-sm text-gray-500">
                            Press enter to apply
                        </p>
                    )}
                </>
            ) : (
                <div className="mb-2 flex items-center gap-4">
                    <h1 className="scroll-m-20 text-xl font-semibold tracking-tight">
                        {name}
                    </h1>
                    <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 rounded-full"
                        onClick={() => {
                            setIsEditing(true);
                        }}
                    >
                        <Edit />
                    </Button>
                    <input type="hidden" name={inputName} value={name} />
                </div>
            )}
        </div>
    );
};

export default TagNameInput;
