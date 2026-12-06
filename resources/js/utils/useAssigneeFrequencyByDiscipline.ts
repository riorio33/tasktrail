import { useMemo } from 'react';
import { ActionLog } from '@/types/projects';
import { StaffMember } from '@/types/user';

export interface FrequentStaffMember {
    id: string;
    displayName: string;
    mail: string;
    tally: number;
}

export const useAssigneeFrequencyByDiscipline = (
    action_logs?: ActionLog[],
): Record<string, FrequentStaffMember[]> => {
    return useMemo(() => {
        const map: Record<string, FrequentStaffMember[]> = {};
        const tallyMap: Record<
            string,
            Record<
                string,
                { display_name: string; mail: string; tally: number }
            >
        > = {};
        const generalTallyMap: Record<
            string,
            { display_name: string; mail: string; tally: number }
        > = {};

        action_logs?.forEach((log) => {
            const disciplineId = log.discipline?.id ?? '__unassigned__';

            const contributors = [log.assignee, log.checker].filter(
                (person): person is StaffMember => !!person?.directory_id,
            );

            for (const person of contributors) {
                const directoryId = person.directory_id;
                const displayName = person.display_name ?? '';
                const mail = person.email ?? '';

                if (!tallyMap[disciplineId]) {
                    tallyMap[disciplineId] = {};
                }

                // Per-discipline tallies
                tallyMap[disciplineId][directoryId] = tallyMap[disciplineId][
                    directoryId
                ]
                    ? {
                          ...tallyMap[disciplineId][directoryId],
                          tally: tallyMap[disciplineId][directoryId].tally + 1,
                      }
                    : { display_name: displayName, mail, tally: 1 };

                // Global tallies
                generalTallyMap[directoryId] = generalTallyMap[directoryId]
                    ? {
                          ...generalTallyMap[directoryId],
                          tally: generalTallyMap[directoryId].tally + 1,
                      }
                    : { display_name: displayName, mail, tally: 1 };
            }
        });

        // General list
        const generalList = Object.entries(generalTallyMap)
            .map(([id, { display_name, mail, tally }]) => ({
                id,
                displayName: display_name,
                mail,
                tally,
            }))
            .sort((a, b) => b.tally - a.tally);

        map['__general__'] = generalList.slice(0, 6);

        // Discipline-specific lists
        for (const [disciplineId, users] of Object.entries(tallyMap)) {
            const disciplineList = Object.entries(users)
                .map(([id, { display_name, mail, tally }]) => ({
                    id,
                    displayName: display_name,
                    mail,
                    tally,
                }))
                .sort((a, b) => b.tally - a.tally);

            const hasEnough = disciplineList.length >= 6;

            if (hasEnough) {
                map[disciplineId] = disciplineList.slice(0, 6);
            } else {
                const idsAlreadyIncluded = new Set(
                    disciplineList.map((p) => p.id),
                );

                const merged = [
                    ...disciplineList,
                    ...generalList.filter((p) => !idsAlreadyIncluded.has(p.id)),
                ]
                    .sort((a, b) => b.tally - a.tally)
                    .slice(0, 6);

                map[disciplineId] = merged;
            }
        }

        return map;
    }, [action_logs]);
};
