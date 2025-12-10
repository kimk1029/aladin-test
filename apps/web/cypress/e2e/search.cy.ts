describe('GitHub User Search', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('displays search form', () => {
    cy.contains('GitHub User Search').should('be.visible');
    cy.get('input[type="text"]').should('be.visible');
    cy.contains('검색').should('be.visible');
  });

  it('allows user to enter search query', () => {
    cy.get('input[type="text"]').first().type('octocat');
    cy.get('input[type="text"]').first().should('have.value', 'octocat');
  });

  it('displays filter options', () => {
    cy.contains('계정 유형').should('be.visible');
    cy.contains('이름/성명').should('be.visible');
    cy.contains('이메일').should('be.visible');
    cy.contains('리포지토리 수').should('be.visible');
    cy.contains('위치').should('be.visible');
    cy.contains('주요 언어').should('be.visible');
    cy.contains('계정 생성일').should('be.visible');
    cy.contains('팔로워 수').should('be.visible');
  });

  it('allows selecting account type', () => {
    cy.contains('계정 유형').click();
    cy.contains('사용자').should('be.visible');
    cy.contains('조직').should('be.visible');
  });

  it('allows selecting sort options', () => {
    cy.contains('정렬 기준').click();
    cy.contains('기본').should('be.visible');
    cy.contains('팔로워 수').should('be.visible');
    cy.contains('리포지토리 수').should('be.visible');
    cy.contains('가입일').should('be.visible');
  });
});

