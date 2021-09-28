import { useCallback, useRef, useState } from 'react';

/**
 * A hook for load more pagination
 * @param param0
 * @returns { isLastPage: boolean; loadMore: () => void; }
 */
export const useLoadMorePagination = ({
  total,
  itemsPerPage,
  onLoadMore,
  defaultPage = 1
}: {
  total: number;
  itemsPerPage: number;
  onLoadMore: (page: number) => void;
  defaultPage?: number;
}) => {
  const totalPages = Math.ceil(total / itemsPerPage);
  const page = useRef<number>(defaultPage <= totalPages ? defaultPage : 1);
  const [isLastPage, setIsLastPage] = useState(totalPages === page.current);
  const loadMore = useCallback(() => {
    if (totalPages > page.current) {
      page.current = page.current + 1;
      onLoadMore(page.current);
      if (totalPages === page.current) {
        setIsLastPage(true);
      }
    }
  }, [totalPages, onLoadMore]);
  return { loadMore, isLastPage };
};
