const fs = require('fs');
const {
    SITE_URL,
    SITE_NAME,
    SOCIAL_PROFILES,
    loadAllProjects,
    compileLayout,
    renderDetailedProjectCard,
    buildJsonLdScript,
    minifyHtml,
    getCurrentYear
} = require('./lib/blog-utils');

const layoutTemplate = compileLayout(__dirname);

function generateProjectsPage() {
    const projects = loadAllProjects(__dirname);
    const appCount = projects.filter((p) => p.category === 'app').length;
    const gameCount = projects.filter((p) => p.category === 'game').length;

    const cardsHtml = projects.map((project) => renderDetailedProjectCard(project, '')).join('\n');

    const bodyContent = `
        <section class="hero projects-hero" aria-labelledby="projects-heading">
            <p class="section-label">Built &amp; Shipped</p>
            <h1 id="projects-heading" class="hero-title">Apps &amp; Games</h1>
            <p class="hero-bio">Interactive apps and browser games I&rsquo;ve designed, built, and shipped &mdash; from iOS and Apple Watch experiences to procedural 2.5D web games.</p>
            <div class="project-filters" role="group" aria-label="Filter projects by category">
                <button type="button" class="filter-btn is-active" data-filter="all" aria-pressed="true">All <span class="filter-count">${projects.length}</span></button>
                <button type="button" class="filter-btn" data-filter="app" aria-pressed="false">Apps <span class="filter-count">${appCount}</span></button>
                <button type="button" class="filter-btn" data-filter="game" aria-pressed="false">Games <span class="filter-count">${gameCount}</span></button>
            </div>
        </section>
        <section class="projects-directory" aria-label="Project list">
            <div class="project-showcase-list" id="project-showcase-list">
                ${cardsHtml}
            </div>
        </section>
    `;

    const pageUrl = `${SITE_URL}/projects.html`;
    const description = `Apps and games built by ${SITE_NAME}, including WalkingClub for iOS and a 2.5D Road Rash browser remake.`;

    const jsonLd = buildJsonLdScript({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: `Apps & Games — ${SITE_NAME}`,
        description,
        url: pageUrl,
        inLanguage: 'en-US',
        author: {
            '@type': 'Person',
            name: SITE_NAME,
            url: `${SITE_URL}/`,
            sameAs: SOCIAL_PROFILES
        },
        mainEntity: {
            '@type': 'ItemList',
            itemListElement: projects.map((project, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                item: {
                    '@type': project.category === 'game' ? 'VideoGame' : 'SoftwareApplication',
                    name: project.name,
                    description: project.tagline,
                    url: project.primaryAction && project.primaryAction.url
                }
            }))
        }
    });

    const fullHTML = layoutTemplate({
        pageTitle: `Apps & Games — ${SITE_NAME}`,
        description,
        isArticle: false,
        isHome: false,
        isProjects: true,
        url: pageUrl,
        relativePath: '',
        body: bodyContent,
        jsonLd,
        headContent: '',
        currentYear: getCurrentYear()
    });

    fs.writeFileSync('projects.html', minifyHtml(fullHTML), 'utf8');
    console.log('projects.html has been generated and minified successfully!');
}

generateProjectsPage();
