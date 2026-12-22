const fs = require('fs');
const path = require('path');
const {
    SITE_URL,
    SITE_NAME,
    SOCIAL_PROFILES,
    escapeHtml,
    loadAllArticles,
    loadAllProjects,
    compileLayout,
    renderTagList,
    renderArticleProjectCallout,
    buildJsonLdScript,
    minifyHtml,
    getCurrentYear
} = require('./lib/blog-utils');

const layoutTemplate = compileLayout(__dirname);

function renderPostPagination(olderPost, newerPost) {
    if (!olderPost && !newerPost) {
        return '';
    }

    const olderHtml = olderPost
        ? `<a class="pagination-link pagination-prev" href="../${olderPost.slug}/index.html">
                <span class="pagination-label">&larr; Older</span>
                <span class="pagination-title">${escapeHtml(olderPost.title)}</span>
           </a>`
        : '<span class="pagination-spacer" aria-hidden="true"></span>';

    const newerHtml = newerPost
        ? `<a class="pagination-link pagination-next" href="../${newerPost.slug}/index.html">
                <span class="pagination-label">Newer &rarr;</span>
                <span class="pagination-title">${escapeHtml(newerPost.title)}</span>
           </a>`
        : '<span class="pagination-spacer" aria-hidden="true"></span>';

    return `
        <footer class="article-footer">
            <nav class="post-pagination" aria-label="Adjacent posts">
                ${olderHtml}
                ${newerHtml}
            </nav>
        </footer>`;
}

function generateArticle(article, olderPost, newerPost, linkedProject) {
    const relativePath = '../../';
    const tagsHtml = renderTagList(article.tags, relativePath, 'Article tags');
    const calloutHtml = renderArticleProjectCallout(linkedProject, relativePath);

    const bodyContent = `
        <article class="article-page">
            <div class="article-nav-top">
                <a href="${relativePath}index.html" class="back-link">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="m15 18-6-6 6-6"/>
                    </svg>
                    <span>All posts</span>
                </a>
            </div>
            <header class="article-header">
                <div class="article-meta">
                    <time datetime="${escapeHtml(article.isoDate)}">${escapeHtml(article.date)}</time>
                    <span class="meta-sep" aria-hidden="true">&middot;</span>
                    <span class="reading-time">${escapeHtml(article.readingTime)}</span>
                </div>
                <h1 class="article-title">${escapeHtml(article.title)}</h1>
                ${tagsHtml}
            </header>
            ${calloutHtml}
            <div class="prose">
                ${article.contentHtml}
            </div>
            ${renderPostPagination(olderPost, newerPost)}
        </article>
    `;

    const jsonLd = buildJsonLdScript({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.description,
        datePublished: article.publishedDate,
        dateModified: article.modifiedDate || article.publishedDate,
        inLanguage: 'en-US',
        wordCount: article.wordCount,
        keywords: article.tags.map((t) => t.name).join(', '),
        author: {
            '@type': 'Person',
            name: SITE_NAME,
            url: `${SITE_URL}/`,
            sameAs: SOCIAL_PROFILES
        },
        publisher: {
            '@type': 'Person',
            name: SITE_NAME,
            url: `${SITE_URL}/`
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': article.canonicalUrl
        },
        url: article.canonicalUrl
    });

    const articleMetaTags = [
        `<meta property="article:published_time" content="${escapeHtml(article.publishedDate)}">`,
        `<meta property="article:modified_time" content="${escapeHtml(article.modifiedDate || article.publishedDate)}">`,
        `<meta property="article:author" content="${escapeHtml(SITE_NAME)}">`,
        ...article.tags.map(
            (tag) => `<meta property="article:tag" content="${escapeHtml(tag.name)}">`
        )
    ].join('\n');

    const context = {
        pageTitle: `${article.title} — ${SITE_NAME}`,
        description: article.description,
        isArticle: true,
        isHome: false,
        isProjects: false,
        url: article.canonicalUrl,
        relativePath,
        body: bodyContent,
        jsonLd,
        headContent: articleMetaTags,
        currentYear: getCurrentYear()
    };

    const htmlContent = layoutTemplate(context);
    const minifiedHTML = minifyHtml(htmlContent);
    const htmlPath = path.join(article.articleDir, 'index.html');
    fs.writeFileSync(htmlPath, minifiedHTML, 'utf8');

    console.log(`Generated and minified: ${htmlPath}`);
}

function processArticles() {
    const articles = loadAllArticles(__dirname);
    const projectsBySlug = new Map(
        loadAllProjects(__dirname)
            .filter((project) => project.articleSlug)
            .map((project) => [project.articleSlug, project])
    );

    articles.forEach((article, index) => {
        const newerPost = index > 0 ? articles[index - 1] : null;
        const olderPost = index < articles.length - 1 ? articles[index + 1] : null;
        const linkedProject = projectsBySlug.get(article.slug) || null;
        generateArticle(article, olderPost, newerPost, linkedProject);
    });
}

processArticles();