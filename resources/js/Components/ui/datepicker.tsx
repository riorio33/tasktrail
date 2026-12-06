'use client';

import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/Components/ui/button';
import { Calendar } from '@/Components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/Components/ui/popover';
import { cn } from '@/lib/utils';
interface DatePickerProps {
    id?: string;
    selectedDate?: Date;
    onDateChange?: (date: Date | undefined) => void;
    buttonLabel?: string;
    className?: string;
    disabled?: boolean;
    defaultOpen?: boolean;
    onFocusOutside?: () => void;
}

export function DatePicker({
    selectedDate,
    onDateChange,
    buttonLabel = 'Pick a date',
    className,
    disabled = false,
    id,
    defaultOpen = false,
    onFocusOutside,
}: DatePickerProps) {
    const [date, setDate] = React.useState<Date | undefined>(selectedDate);

    const handleDateChange = (newDate: Date | undefined) => {
        setDate(newDate);
        if (onDateChange) {
            onDateChange(newDate);
        }
    };

    return (
        <Popover defaultOpen={defaultOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className={cn(
                        'w-[280px] justify-start text-left font-normal',
                        !date && 'text-muted-foreground',
                        className,
                    )}
                    disabled={disabled}
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? (
                        format(date, 'dd/MM/yyyy')
                    ) : (
                        <span>{buttonLabel}</span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-auto p-0"
                onInteractOutside={onFocusOutside}
            >
                <Calendar
                    id={id}
                    mode="single"
                    selected={date}
                    onSelect={handleDateChange}
                    initialFocus
                />
            </PopoverContent>
        </Popover>
    );
}
