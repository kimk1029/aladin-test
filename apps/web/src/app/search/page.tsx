import { SearchPage } from '../../features/search/SearchPage';
import { buildGitHubSearchParams } from '@aladin-test/shared';

interface SearchPageProps {
  searchParams: {
    q?: string;
    type?: string;
    name?: string;
    email?: string;
    repos?: string;
    location?: string;
    language?: string;
    created?: string;
    followers?: string;
    sponsorable?: string;
    sort?: string;
    order?: string;
    page?: string;
  };
}

export default async function SearchPageRoute({ searchParams }: SearchPageProps) {
  // SSR: 첫 페이지 데이터 가져오기
  let initialData = null;
  
  const hasSearchParams = Object.keys(searchParams).length > 0;
  
  if (hasSearchParams) {
    try {
      const params = buildGitHubSearchParams(
        searchParams.q || '',
        {
          type: searchParams.type as any,
          name: searchParams.name,
          email: searchParams.email,
          repos: searchParams.repos,
          location: searchParams.location,
          language: searchParams.language,
          created: searchParams.created,
          followers: searchParams.followers,
          sponsorable: searchParams.sponsorable === 'true',
        },
        searchParams.sort as any,
        (searchParams.order as any) || 'desc',
        parseInt(searchParams.page || '1', 10),
        30
      );

      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });

      // SSR에서는 절대 URL이 필요하므로 환경 변수 사용
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      const response = await fetch(
        `${baseUrl}/api/search/users?${queryParams.toString()}`,
        {
          cache: 'no-store',
        }
      );

      if (response.ok) {
        initialData = await response.json();
      }
    } catch (error) {
      console.error('Failed to fetch initial data:', error);
    }
  }

  return <SearchPage initialData={initialData} />;
}
