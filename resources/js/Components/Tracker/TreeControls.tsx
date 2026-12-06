import { Search } from 'lucide-react';
import React from 'react';
import { Input } from '@/Components/ui/input';

const TreeControls = ({
    createTopLevelNode,
    searchTerm,
    setSearchTerm,
}: {
    createTopLevelNode: () => void;
    searchTerm: string;
    setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
}) => (
    <div className="tree-controls ml-5 mr-8">
        <Search className="absolute -ml-4 mt-4 h-4 w-4 items-start text-gray-400" />
        <div className="w-full">
            <p className="ml-2">Filter</p>
            <Input
                type="text"
                placeholder="Type to filter..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="ml-2 mr-auto"
            />
        </div>
    </div>
);

export default TreeControls;
