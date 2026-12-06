import { PersonDetails } from '@/apis/usePersonDetails';
import { User } from 'lucide-react';

type PersonCardProps = {
    person?: PersonDetails;
    personImage?: string;
    /** `card` is the compact hover card; `profile` is the larger header on a person's page. */
    variant?: 'card' | 'profile';
};

const PersonCard = ({
    person,
    personImage,
    variant = 'card',
}: PersonCardProps) => {
    if (!person) return null;

    const isProfile = variant === 'profile';
    const imageSize = isProfile ? 'h-20 w-20' : 'h-12 w-12';

    return (
        <div
            className={
                isProfile
                    ? 'flex items-center gap-5'
                    : 'flex w-72 items-center gap-3 rounded-md border bg-popover p-3 text-popover-foreground shadow-md'
            }
        >
            {personImage ? (
                <img
                    src={personImage}
                    alt=""
                    className={`${imageSize} shrink-0 rounded-full`}
                />
            ) : (
                <User className={`${imageSize} shrink-0`} />
            )}
            <div className="min-w-0">
                <p
                    className={
                        isProfile
                            ? 'text-2xl font-semibold'
                            : 'truncate font-semibold'
                    }
                >
                    {person.displayName}
                </p>
                <p className="truncate text-sm">{person.jobTitle}</p>
                <p className="truncate text-sm text-muted-foreground">
                    {[person.department, person.officeLocation]
                        .filter(Boolean)
                        .join(', ')}
                </p>
                <a
                    href={`mailto:${person.mail}`}
                    className="block truncate text-sm underline-offset-2 hover:underline"
                >
                    {person.mail}
                </a>
            </div>
        </div>
    );
};

export default PersonCard;
