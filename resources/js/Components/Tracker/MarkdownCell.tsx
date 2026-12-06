import { mutate } from '@/utils/mutateTable';
import {
    headingsPlugin,
    linkDialogPlugin,
    linkPlugin,
    listsPlugin,
    markdownShortcutPlugin,
    MDXEditor,
    quotePlugin,
} from '@mdxeditor/editor';
import '@mdxeditor/editor/style.css';
import { Pencil } from 'lucide-react';
import { marked } from 'marked';
import React, { useState } from 'react';
import { Button } from '@/Components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/Components/ui/popover';
import BulkEditableTableCell from './CellRenderers/Base/BulkEditableTableCell';

type MarkdownCellProps = {
    defaultValue?: string;
    id: number;
    stageIsLocked: boolean;
    fieldName: string;
    width: number;
    onMutate: (
        data: Partial<Record<string, string>>,
        id: number
    ) => void;
};

const MarkdownCell = ({
    defaultValue,
    id,
    stageIsLocked,
    fieldName,
    width,
    onMutate,
}: MarkdownCellProps) => {
    const [value, setValue] = useState(defaultValue ?? '');
    const [isEditing, setIsEditing] = useState(!defaultValue);
    const [open, setOpen] = useState(false);


    const handleSave = () => {
        setValue(value)
        onMutate({ [fieldName]: value }, id);

        setOpen(false);
        setIsEditing(false);
    };

    return (
        <BulkEditableTableCell
            ariaLabel='Alter markdown content'
        >
            <Popover
                open={open}
                onOpenChange={(open) => {
                    if (!open && value) setIsEditing(false);
                    setOpen(open);
                }}
            >
                <PopoverTrigger className="w-full"
                    asChild disabled={stageIsLocked}>
                    <div
                        className={`prose prose-sm prose-stone max-h-[20px] min-h-[20px] overflow-hidden overflow-ellipsis leading-5 *:w-full *:overflow-hidden *:overflow-ellipsis *:whitespace-nowrap ${!stageIsLocked && 'cursor-pointer'
                            }`}
                        dangerouslySetInnerHTML={{
                            __html: marked.parse(value ?? '', { async: false }),
                        }}
                        onClick={(event) => {
                            if (stageIsLocked) event.preventDefault();
                        }}
                        style={{ maxWidth: width }}
                    ></div>
                </PopoverTrigger>
                <PopoverContent className="min-w-[500px]">
                    <div className="flex flex-col gap-4">
                        <div className="group relative">
                            <MDXEditor
                                className={`prose prose-sm prose-stone ${isEditing ? 'min-h-[200px]' : 'min-h-[52px]'
                                    } min-w-[300px] rounded-md border border-gray-200 p-2`}
                                markdown={value ?? ''}
                                suppressHtmlProcessing={true}
                                readOnly={!isEditing}
                                autoFocus
                                plugins={[
                                    quotePlugin(),
                                    headingsPlugin(),
                                    linkPlugin(),
                                    linkDialogPlugin(),
                                    listsPlugin(),
                                    markdownShortcutPlugin(),
                                ]}
                                onChange={(md) => setValue(md)}
                            />
                            {!isEditing && (
                                <div className="absolute right-2 top-2 hidden group-hover:block">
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
                        </div>
                        <div className="flex justify-end gap-2">
                            {isEditing && (
                                <>
                                    <Button
                                        variant="secondary"
                                        onClick={() => {
                                            setIsEditing(false);
                                            setValue(defaultValue ?? '');
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                    <Button onClick={handleSave}>Save</Button>
                                </>
                            )}
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </BulkEditableTableCell>
    );
};

export default React.memo(MarkdownCell);
