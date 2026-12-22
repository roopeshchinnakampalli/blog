const fs = require('fs');
const {
    SITE_URL,
    SITE_NAME,
    SITE_DESCRIPTION,
    SOCIAL_PROFILES,
    escapeHtml,
    loadAllArticles,
    loadAllProjects,
    compileLayout,
    renderPostCard,
    renderFeaturedProjectCard,
    buildJsonLdScript,
    minifyHtml,
    getCurrentYear
} = require('./lib/blog-utils');

const layoutTemplate = compileLayout(__dirname);

function generateIndex() {
    const articles = loadAllArticles(__dirname);
    const featuredProjects = loadAllProjects(__dirname).filter((project) => project.featured !== false);

    const featuredProjectsHTML = featuredProjects
        .map((project) => renderFeaturedProjectCard(project, ''))
        .join('\n');

    const projectsSectionHTML = featuredProjects.length
        ? `
        <section class="projects-section" aria-labelledby="projects-heading">
            <div class="section-header">
                <h2 id="projects-heading" class="section-label">Apps &amp; Games</h2>
                <a class="section-more" href="projects.html">View all &rarr;</a>
            </div>
            <div class="projects-grid">
                ${featuredProjectsHTML}
            </div>
        </section>`
        : '';

    const articlesHTML = articles
        .map((article) => renderPostCard(article, { relativePath: '', headingLevel: 'h3', showTags: true }))
        .join('\n');

    const postCountLabel = `${articles.length} ${articles.length === 1 ? 'post' : 'posts'}`;

    const bodyContent = `
        <section class="hero" aria-labelledby="site-heading">
            <h1 id="site-heading" class="hero-title">${escapeHtml(SITE_NAME)}</h1>
            <p class="hero-bio">${escapeHtml(SITE_DESCRIPTION)}</p>
        </section>
        ${projectsSectionHTML}
        <section class="posts-section" aria-labelledby="writing-heading">
            <div class="section-header">
                <h2 id="writing-heading" class="section-label">Writing</h2>
                <span class="section-count">${postCountLabel}</span>
            </div>
            <div class="post-list">
                ${articlesHTML}
            </div>
        </section>
    `;

    const jsonLd = buildJsonLdScript({
        '@context': 'https://schema.org',
        '@type': 'Blog',
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: 'en-US',
        author: {
            '@type': 'Person',
            name: SITE_NAME,
            url: `${SITE_URL}/`,
            sameAs: SOCIAL_PROFILES
        }
    });

    const context = {
        pageTitle: SITE_NAME,
        description: SITE_DESCRIPTION,
        isArticle: false,
        isHome: true,
        isProjects: false,
        url: `${SITE_URL}/`,
        relativePath: '',
        body: bodyContent,
        jsonLd,
        headContent: '',
        currentYear: getCurrentYear()
    };

    const fullHTML = layoutTemplate(context);
    const minifiedHTML = minifyHtml(fullHTML);
    fs.writeFileSync('index.html', minifiedHTML, 'utf8');

    console.log('index.html has been generated and minified successfully!');
}

generateIndex();