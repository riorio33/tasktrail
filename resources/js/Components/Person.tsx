import { Button } from '@/Components/ui/button';
import {
    Popover,
    PopoverAnchor,
    PopoverContent,
} from '@/Components/ui/popover';
import PersonCard from '@/Components/People/PersonCard';
import { User, X } from 'lucide-react';
import { useState } from 'react';
import { usePersonDetails } from '../apis/usePersonDetails';
import { usePersonImage } from '../apis/usePersonImage';

type PersonProps = {
    directoryId: string;
    disabled?: boolean;
    onRemove?: () => void;
    hideName?: boolean;
    size?: 'sm' | 'md';
};

const Person = ({
    directoryId,
    disabled,
    onRemove,
    hideName = false,
    size = 'md',
}: PersonProps) => {
    const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-6 w-6';
    const [showCard, setShowCard] = useState(false);

    const { person, isError, isLoading } = usePersonDetails(directoryId);
    const { personImage } = usePersonImage(directoryId);
    return (
        <div className="flex w-full items-center justify-between gap-4">
            <div
                className="person-container my-auto"
                onMouseEnter={() => !disabled && setShowCard(true)}
                onMouseLeave={() => !disabled && setShowCard(false)}
            >
                <div className="person-card">
                    {personImage ? (
                        <img
                            src={personImage}
                            alt={person?.displayName}
                            className={`${iconSize} rounded-full`}
                        />
                    ) : (
                        <User className={iconSize} />
                    )}
                    {!hideName && (
                        <div className="person-name">
                            {isError ? (
                                <span style={{ color: '#e3342f' }}>
                                    User Not Found
                                </span>
                            ) : isLoading ? (
                                <span>Loading...</span>
                            ) : directoryId === '' ? (
                                <span className="text-gray-400">Not set</span>
                            ) : (
                                <span>{person?.displayName}</span>
                            )}
                        </div>
                    )}
                </div>
                {showCard && (
                    <Popover open>
                        <PopoverAnchor />
                        <PopoverContent style={{ display: 'contents' }}>
                            <PersonCard
                                person={person}
                                personImage={personImage}
                            />
                        </PopoverContent>
                    </Popover>
                )}
            </div>
            {onRemove ? (
                <Button
                    disabled={disabled}
                    variant="ghost"
                    size="icon"
                    type="button"
                    aria-label={`remove`}
                    onClick={onRemove}
                >
                    <X />
                </Button>
            ) : null}
        </div>
    );
};

export default Person;
