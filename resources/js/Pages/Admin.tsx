import AdminLayout from '@/Layouts/AdminLayout';
import { Discipline } from '@/types/projects';

export type AdminPageProps = {
    disciplines: Discipline[];
};
const Admin = () => {
    return (
        <div className="via-grey-200 h-full w-full rounded-xl bg-gradient-to-r from-gray-100 to-gray-300"></div>
    );
};

Admin.layout = (page: React.ReactNode) => <AdminLayout children={page} />;

export default Admin;
