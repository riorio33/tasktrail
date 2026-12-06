import { Button } from '@/Components/ui/button';
import { Spinner } from '@/Components/ui/spinner';
import useAsyncVisit from '@/utils/useAsyncVisit';
import { usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
type LoadMoreProps = {
    search: string;
    searchRoute: string;
    searchPropKey: string;
};

const LoadMore = ({ search, searchRoute, searchPropKey }: LoadMoreProps) => {
    const { visit, isLoading } = useAsyncVisit();
    const page = usePage();
    const loadedPagesRef = useRef<Record<string, number>>({});
    const [nullResultsSearch, setNullResultsSearch] = useState('');

    const handleLoadMore = () => {
        const pageParam = new URLSearchParams(window.location.search).get(
            'page',
        );
        const previouslyLoadedPage = loadedPagesRef.current[search];
        const currentResults = (page.props as any)?.[searchPropKey];
        const previousCount = Array.isArray(currentResults)
            ? currentResults.length
            : 0;
        let pageNum = 1;
        if (previouslyLoadedPage) pageNum = previouslyLoadedPage + 1;
        if (pageParam && !isNaN(parseInt(pageParam, 10)))
            pageNum = parseInt(pageParam, 10) + 1;

        visit(searchRoute, {
            data: {
                search,
                page: pageNum,
            },
            only: [searchPropKey],
            onSuccess: (page) => {
                loadedPagesRef.current[search] = pageNum;
                const results = (page as any).props?.[searchPropKey];
                const nextCount = Array.isArray(results) ? results.length : 0;
                if (nextCount <= previousCount) {
                    setNullResultsSearch(search);
                } else {
                    setNullResultsSearch('');
                }
            },
        });
    };

    return (
        <div className="width-full p-4">
            <div className="width-full flex items-center justify-center gap-2">
                {isLoading ? (
                    <>
                        <Spinner size="lg" /> Searching the project directory
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center">
                        <>
                            {nullResultsSearch === search && search !== '' ? (
                                <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-center text-sm text-amber-800">
                                    No additional projects found with that
                                    search term. Try searching with the full
                                    project number or complete job title for
                                    better results.
                                </p>
                            ) : (
                                <p className="text-center text-sm text-slate-600">
                                    Can't find your project? Try a deep search
                                    by clicking below.
                                </p>
                            )}

                            {(nullResultsSearch !== search ||
                                search === '') && (
                                <Button
                                    className="mt-3"
                                    variant="default"
                                    onClick={handleLoadMore}
                                >
                                    Load More
                                </Button>
                            )}
                        </>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LoadMore;
