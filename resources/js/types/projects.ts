import { StaffMember } from './user';

export type ActionLog = {
    id: number;
    project_code: string;
    action: string;
    comment: string | null;
    completed: 0 | 1;
    stage_id: number;
    created_at: string | null;
    updated_at: string | null;
    completed_date: string | null;
    response: string | null;
    raised_date: string | null;
    actionby_date: string | null;
    pm_closeout: 0 | 1;
    status_id: number;
    status: Status;
    priority: 'Low' | 'Medium' | 'High' | null;
    task_plan:
        | 'Not required (see Description)'
        | 'Not started'
        | 'In progress'
        | 'Ready for review'
        | 'Reviewed'
        | null;
    category: 'Calculation' | 'Coordination' | 'RFI' | null;
    filepath: string | null;
    checked_date: string | null;
    tasklevel_id: number; // this is a nullable db colum but should not be
    assignee_id: number | null;
    assignee: StaffMember | null;
    checker_id: number | null;
    checker: StaffMember | null;
    discipline: Discipline | null;
    discipline_id: Discipline['id'] | null;
    experts: (StaffMember & { pivot: { id: number } })[];
    peers: (StaffMember & { pivot: { id: number } })[];
};

export type TaskLevel = {
    id: number;
    name: string;
    path: string;
    order: number;
    actionlogs: ActionLog[];
    children: TaskLevel[];
    project_code: string;
    created_at: string;
    updated_at: string;
};

export type DraftableTaskLevel = Omit<
    Required<TaskLevel>,
    'id' | 'children' | 'created_at' | 'updated_at' | 'project_code'
> & {
    id: string;
    isDraft: boolean;
    children: DraftableTaskLevel[];
};

export type Staff = {
    StaffName: string;
    StaffId: number;
    OriginalDisciplineName: string;
    JobTitle: string;
    group_code: string;
    GradeLevel: string;
    Email: string;
    DisciplineName: string;
};

export type Stage = {
    project_code: string;
    created_at: string | null;
    id: number;
    listOrder: number;
    locked: 0 | 1;
    title: string;
    updated_at: string | null;
};

export type RequestStatusProps =
    | 'Requested'
    | 'In Progress'
    | 'Completed'
    | 'Canceled';

export type AppRequests = {
    id: number;
    project_code: string;
    app_id: number;
    status: RequestStatusProps;
    answer: any;
    created_at: string | null;
    updated_at: string | null;
};

export type Project = {
    client_type: string | null;
    forecast_fee: string | null;
    group_code: string;
    project_name: string;
    original_fee: string | null;
    project_code: string;
    director_name: string;
    director_email: string;
    manager_name: string;
    manager_email: string;
    is_live: '1' | '0';
    sector: string | null;
    project_type: string | null;
    start_date: string | null;
    action_logs: ActionLog[];
    project_disciplines: ProjectDiscipline[];
    demo: 0 | 1;
    stages: Stage[];
    tasklevels: TaskLevel[];
    isFavorite?: boolean;
    app_requests?: AppRequests[];
};

export type ProjectDiscipline = {
    id: number;
    project_code: string;
    discipline_id: number;
    created_at?: string;
    updated_at?: string;
    discipline: Discipline;
    lead_id?: number;
    lead?: StaffMember;
};

export type Discipline = {
    id: number;
    title: string;
    stub: string;
    created_at?: string;
    updated_at?: string;
    leads?: DisciplineLead[];
    action_logs?: ActionLog[];
};

export type DisciplineLead = {
    discipline?: Discipline;
    project?: Project;
    lead?: StaffMember;
};

export type Status = {
    id: number;
    name: string;
    created_at: string | null;
    updated_at: string | null;
    pmOnly: 0 | 1;
    mustBeChecked: 0 | 1;
};

export type ProjectCategory = {
    id: string;
    projectId: string;
    name: string;
};

export type TagScheme = {
    id: number;
    discipline_id: number;
    discipline?: Discipline;
    tags?: Tag[];
    version: number;
    updated_at: string;
    created_at: string;
};

export type Tag = {
    id: number;
    tag_scheme_id: number;
    options: TagOption[] | null;
    name: string;
    order: number;
    other_allowed: boolean;
    updated_at: string;
    created_at: string;
};

export type TagOption = {
    id: number;
    tag_id: number;
    value: string;
    default: boolean;
    path: string;
    order: number;
    updated_at: string;
    created_at: string;
    options: TagOption[] | null;
};

export type FavoriteProject = {
    id: number;
    project_code: string;
};
