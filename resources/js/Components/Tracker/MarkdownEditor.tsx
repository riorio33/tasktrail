import {
    headingsPlugin,
    linkDialogPlugin,
    linkPlugin,
    listsPlugin,
    markdownShortcutPlugin,
    MDXEditor,
    quotePlugin,
} from '@mdxeditor/editor';
import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/Components/ui/button';

type MarkdownEditorProps = {
    text: string;
    saveText: (text: string) => void;
    minWidth?: number;
    isInDetails?: boolean;
};

const MarkdownEditor = ({
    text,
    saveText,
    minWidth = 300,
    isInDetails = false,
}: MarkdownEditorProps) => {
    const [value, setValue] = useState(text);
    const [isEditing, setIsEditing] = useState(false);

    return (
        <div className="group relative flex flex-col gap-4">
            {isInDetails && !isEditing ? (
                <div className="isInDetails && !isEditing && 'max-h-[20px] prose prose-sm prose-stone min-h-[20px] max-w-[150px] overflow-hidden overflow-ellipsis border-0 text-sm leading-5 *:w-full *:overflow-hidden *:overflow-ellipsis *:whitespace-nowrap">
                    {value === '' ? (
                        <p className="ml-3 cursor-pointer text-muted-foreground">
                            not set
                        </p>
                    ) : (
                        <span>{value}</span>
                    )}
                </div>
            ) : (
                <MDXEditor
                    readOnly={!isEditing}
                    className={`prose prose-sm ${isInDetails && !isEditing && 'max-h-[20px] min-h-[20px] overflow-hidden overflow-ellipsis border-0 text-sm'} prose-stone min-h-[52px] min-w-[${minWidth}px] rounded-md border border-gray-200 p-2`}
                    markdown={value ?? ''}
                    plugins={[
                        quotePlugin(),
                        headingsPlugin(),
                        linkPlugin(),
                        linkDialogPlugin(),
                        listsPlugin(),
                        markdownShortcutPlugin(),
                    ]}
                    onChange={(md) => {
                        setValue(md);
                    }}
                />
            )}
            {!isEditing && (
                <div className="absolute right-4 top-2 hidden group-hover:block">
                    <Button
                        variant="outline"
                        size="icon"
                        type="button"
                        title="Edit content"
                        aria-label="edit content"
                        className="shrink-0"
                        onClick={() => setIsEditing(true)}
                    >
                        <Pencil />
                    </Button>
                </div>
            )}
            {isEditing && (
                <div className="flex justify-end gap-2">
                    <Button
                        variant="secondary"
                        onClick={() => {
                            setIsEditing(false);
                            setValue(text);
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={() => {
                            saveText(value);
                            setIsEditing(false);
                        }}
                    >
                        Save
                    </Button>
                </div>
            )}
        </div>
    );
};

export default MarkdownEditor;
