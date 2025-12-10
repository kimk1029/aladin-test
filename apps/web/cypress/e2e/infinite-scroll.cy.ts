describe('무한 스크롤 - CSR 페이징', () => {
  beforeEach(() => {
    // Mock API responses
    cy.intercept('GET', '/api/search/users*', (req) => {
      const url = new URL(req.url);
      const page = parseInt(url.searchParams.get('page') || '1', 10);
      const perPage = 30;

      const mockUsers = Array.from({ length: perPage }, (_, i) => ({
        login: `user${page * perPage + i}`,
        id: page * perPage + i,
        node_id: `MDQ6VXNlcj${page * perPage + i}`,
        avatar_url: `https://avatars.githubusercontent.com/u/${page * perPage + i}`,
        gravatar_id: null,
        url: `https://api.github.com/users/user${page * perPage + i}`,
        html_url: `https://github.com/user${page * perPage + i}`,
        followers_url: `https://api.github.com/users/user${page * perPage + i}/followers`,
        following_url: `https://api.github.com/users/user${page * perPage + i}/following{/other_user}`,
        gists_url: `https://api.github.com/users/user${page * perPage + i}/gists{/gist_id}`,
        starred_url: `https://api.github.com/users/user${page * perPage + i}/starred{/owner}{/repo}`,
        subscriptions_url: `https://api.github.com/users/user${page * perPage + i}/subscriptions`,
        organizations_url: `https://api.github.com/users/user${page * perPage + i}/orgs`,
        repos_url: `https://api.github.com/users/user${page * perPage + i}/repos`,
        events_url: `https://api.github.com/users/user${page * perPage + i}/events{/privacy}`,
        received_events_url: `https://api.github.com/users/user${page * perPage + i}/received_events`,
        type: 'user',
        site_admin: false,
        name: `User ${page * perPage + i}`,
        company: null,
        blog: null,
        location: null,
        email: null,
        hireable: null,
        bio: null,
        twitter_username: null,
        public_repos: 10,
        public_gists: 5,
        followers: 100,
        following: 50,
        created_at: '2020-01-01T00:00:00Z',
        updated_at: '2023-01-01T00:00:00Z',
      }));

      req.reply({
        statusCode: 200,
        body: {
          items: mockUsers,
          total_count: 100,
          incomplete_results: false,
          rateLimit: {
            limit: 5000,
            remaining: 4999,
            reset: 1609459200,
            used: 1,
          },
        },
      });
    }).as('searchUsers');

    cy.visit('/');
  });

  it('검색 후 스크롤하면 다음 페이지를 불러온다', () => {
    // 검색 수행
    cy.get('input[type="text"]').first().type('test');
    cy.get('button[type="submit"]').click();

    cy.wait('@searchUsers');

    // 첫 페이지 사용자 확인
    cy.contains('user0').should('be.visible');
    cy.contains('user29').should('be.visible');

    // 스크롤 다운
    cy.scrollTo('bottom');

    // 다음 페이지 로딩 대기
    cy.wait('@searchUsers');

    // 다음 페이지 사용자 확인
    cy.contains('user30').should('be.visible');
    cy.contains('user59').should('be.visible');
  });

  it('모든 결과를 불러오면 완료 메시지를 표시한다', () => {
    // Mock으로 총 60개만 반환하도록 설정
    cy.intercept('GET', '/api/search/users*', {
      statusCode: 200,
      body: {
        items: Array.from({ length: 30 }, (_, i) => ({
          login: `user${i}`,
          id: i,
          node_id: `MDQ6VXNlcj${i}`,
          avatar_url: `https://avatars.githubusercontent.com/u/${i}`,
          gravatar_id: null,
          url: `https://api.github.com/users/user${i}`,
          html_url: `https://github.com/user${i}`,
          followers_url: `https://api.github.com/users/user${i}/followers`,
          following_url: `https://api.github.com/users/user${i}/following{/other_user}`,
          gists_url: `https://api.github.com/users/user${i}/gists{/gist_id}`,
          starred_url: `https://api.github.com/users/user${i}/starred{/owner}{/repo}`,
          subscriptions_url: `https://api.github.com/users/user${i}/subscriptions`,
          organizations_url: `https://api.github.com/users/user${i}/orgs`,
          repos_url: `https://api.github.com/users/user${i}/repos`,
          events_url: `https://api.github.com/users/user${i}/events{/privacy}`,
          received_events_url: `https://api.github.com/users/user${i}/received_events`,
          type: 'user',
          site_admin: false,
          name: `User ${i}`,
          company: null,
          blog: null,
          location: null,
          email: null,
          hireable: null,
          bio: null,
          twitter_username: null,
          public_repos: 10,
          public_gists: 5,
          followers: 100,
          following: 50,
          created_at: '2020-01-01T00:00:00Z',
          updated_at: '2023-01-01T00:00:00Z',
        })),
        total_count: 30,
        incomplete_results: false,
        rateLimit: null,
      },
    }).as('searchUsersLimited');

    cy.get('input[type="text"]').first().type('test');
    cy.get('button[type="submit"]').click();

    cy.wait('@searchUsersLimited');

    // 완료 메시지 확인
    cy.contains(/모든 결과를 불러왔습니다/i).should('be.visible');
  });

  it('로딩 중에는 추가 요청을 보내지 않는다', () => {
    let requestCount = 0;

    cy.intercept('GET', '/api/search/users*', (req) => {
      requestCount++;
      req.reply({
        statusCode: 200,
        body: {
          items: Array.from({ length: 30 }, (_, i) => ({
            login: `user${i}`,
            id: i,
            node_id: `MDQ6VXNlcj${i}`,
            avatar_url: `https://avatars.githubusercontent.com/u/${i}`,
            gravatar_id: null,
            url: `https://api.github.com/users/user${i}`,
            html_url: `https://github.com/user${i}`,
            followers_url: `https://api.github.com/users/user${i}/followers`,
            following_url: `https://api.github.com/users/user${i}/following{/other_user}`,
            gists_url: `https://api.github.com/users/user${i}/gists{/gist_id}`,
            starred_url: `https://api.github.com/users/user${i}/starred{/owner}{/repo}`,
            subscriptions_url: `https://api.github.com/users/user${i}/subscriptions`,
            organizations_url: `https://api.github.com/users/user${i}/orgs`,
            repos_url: `https://api.github.com/users/user${i}/repos`,
            events_url: `https://api.github.com/users/user${i}/events{/privacy}`,
            received_events_url: `https://api.github.com/users/user${i}/received_events`,
            type: 'user',
            site_admin: false,
            name: `User ${i}`,
            company: null,
            blog: null,
            location: null,
            email: null,
            hireable: null,
            bio: null,
            twitter_username: null,
            public_repos: 10,
            public_gists: 5,
            followers: 100,
            following: 50,
            created_at: '2020-01-01T00:00:00Z',
            updated_at: '2023-01-01T00:00:00Z',
          })),
          total_count: 100,
          incomplete_results: false,
          rateLimit: null,
        },
      });
    }).as('searchUsers');

    cy.get('input[type="text"]').first().type('test');
    cy.get('button[type="submit"]').click();

    cy.wait('@searchUsers');

    // 빠르게 여러 번 스크롤
    cy.scrollTo('bottom');
    cy.scrollTo('bottom');
    cy.scrollTo('bottom');

    // 첫 요청만 발생해야 함
    cy.get('@searchUsers.all').should('have.length.at.most', 2);
  });
});

