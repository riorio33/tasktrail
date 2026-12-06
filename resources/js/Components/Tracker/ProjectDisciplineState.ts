import { ProjectDiscipline } from '@/types/projects';

type DisciplineState = {
    discipline: ProjectDiscipline['discipline'];
    lead?: Partial<ProjectDiscipline['lead']>;
};

export type projectDisciplineActions =
    | {
          type: 'remove_discipline';
          id: ProjectDiscipline['discipline_id'];
      }
    | {
          type: 'add_discipline';
          discipline: ProjectDiscipline['discipline'];
          lead?: ProjectDiscipline['lead'];
      }
    | {
          type: 'add_discipline_lead';
          disciplineId: ProjectDiscipline['discipline']['id'];
          lead: Partial<ProjectDiscipline['lead']>;
      }
    | {
          type: 'remove_discipline_lead';
          disciplineId: ProjectDiscipline['discipline']['id'];
      }
    | {
          type: 'reset';
          initialState: ProjectDiscipline[];
      };

export const projectDisciplinesReducer = (
    state: {
        discipline: ProjectDiscipline['discipline'];
        lead?: Partial<ProjectDiscipline['lead']>;
    }[],
    action: projectDisciplineActions,
) => {
    switch (action.type) {
        case 'remove_discipline': {
            return state.filter(
                (projectDiscipline) =>
                    projectDiscipline.discipline.id !== action.id,
            );
        }
        case 'add_discipline': {
            return [
                ...state,
                { discipline: action.discipline, lead: action.lead },
            ];
        }
        case 'add_discipline_lead': {
            return state.map((projectDiscipline) => {
                if (projectDiscipline.discipline.id === action.disciplineId) {
                    return {
                        ...projectDiscipline,
                        lead: action.lead,
                    };
                } else {
                    return projectDiscipline;
                }
            });
        }
        case 'remove_discipline_lead': {
            return state.map((projectDiscipline) => {
                if (projectDiscipline.discipline.id === action.disciplineId) {
                    const { lead: _lead, ...discipline } = projectDiscipline;
                    return {
                        ...discipline,
                    };
                } else {
                    return projectDiscipline;
                }
            });
        }
        case 'reset': {
            return action.initialState;
        }
    }
};
