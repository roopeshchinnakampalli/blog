const fs = require('fs');
const path = require('path');
const Handlebars = require('handlebars');
const { minify } = require('html-minifier');
const { marked } = require('marked');

const SITE_URL = 'https://roopeshchinnakampalli.com';
const SITE_NAME = 'Roopesh Chinnakampalli';
const SITE_DESCRIPTION =
    'Software engineer exploring AI, robotics, autonomous vehicles, and developer tools — sharing experiments, technical deep dives, and notes from building in public.';
const SOCIAL_PROFILES = [
    'https://github.com/roopeshchinnakampalli',
    'https://x.com/roopesh_reddy',
    'https://huggingface.co/roopeshc'
];

const HTML_MINIFY_OPTIONS = {
    collapseWhitespace: true,
    removeComments: true,
    removeRedundantAttributes: true,
    removeScriptTypeAttributes: true,
    removeStyleLinkTypeAttributes: true,
    useShortDoctype: true,
    minifyCSS: true,
    minifyJS: true
};

const EXTERNAL_ARROW_SVG =
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>';

function escapeHtml(value) {
    if (typeof value !== 'string') {
        return '';
    }
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function slugifyTag(tag) {
    return String(tag)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function formatIsoDate(dateStr) {
    if (!dateStr) {
        return '';
    }
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) {
        return '';
    }
    return parsed.toISOString().split('T')[0];
}

function computeReadingStats(htmlOrText) {
    const plainText = String(htmlOrText || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    const wordCount = plainText ? plainText.split(' ').length : 0;
    const wpm = 225;
    const minutes = Math.max(1, Math.round(wordCount / wpm));
    return {
        wordCount,
        readingTime: `${minutes} min read`
    };
}

function loadArticleBody(articleDir, metadata) {
    const contentHtmlPath = path.join(articleDir, 'content.html');
    const contentMdPath = path.join(articleDir, 'content.md');
    const articleMdPath = path.join(articleDir, 'article.md');

    if (fs.existsSync(contentHtmlPath)) {
        return fs.readFileSync(contentHtmlPath, 'utf8');
    }
    if (fs.existsSync(contentMdPath)) {
        return marked.parse(fs.readFileSync(contentMdPath, 'utf8'));
    }
    if (fs.existsSync(articleMdPath)) {
        return marked.parse(fs.readFileSync(articleMdPath, 'utf8'));
    }
    if (metadata && metadata.content) {
        return metadata.content;
    }

    throw new Error(
        `Content missing for article "${metadata && metadata.title}" in ${articleDir}. Checked content.html, content.md, article.md, and metadata.content.`
    );
}

function loadAllArticles(rootDir) {
    const articlesDir = path.join(rootDir, 'articles');
    const dirs = fs
        .readdirSync(articlesDir, { withFileTypes: true })
        .filter((dirent) => dirent.isDirectory() && dirent.name !== 'template')
        .map((dirent) => dirent.name);

    const articles = [];

    for (const dir of dirs) {
        const articleDir = path.join(articlesDir, dir);
        const metadataPath = path.join(articleDir, 'metadata.json');
        if (!fs.existsSync(metadataPath)) {
            continue;
        }
        const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
        const contentHtml = loadArticleBody(articleDir, metadata);
        const { wordCount, readingTime } = computeReadingStats(contentHtml);
        const tags = (metadata.tags || []).map((name) => ({
            name,
            slug: slugifyTag(name)
        }));

        articles.push({
            ...metadata,
            dir,
            articleDir,
            contentHtml,
            wordCount,
            readingTime,
            isoDate: formatIsoDate(metadata.publishedDate || metadata.date),
            tags,
            relativeArticleUrl: `articles/${metadata.slug}/index.html`,
            canonicalUrl: `${SITE_URL}/articles/${metadata.slug}/`
        });
    }

    articles.sort((a, b) => new Date(b.publishedDate || b.date) - new Date(a.publishedDate || a.date));
    return articles;
}

function loadAllProjects(rootDir) {
    const projectsPath = path.join(rootDir, 'projects.json');
    if (!fs.existsSync(projectsPath)) {
        return [];
    }
    return JSON.parse(fs.readFileSync(projectsPath, 'utf8'));
}

function compileLayout(rootDir) {
    const headerPartial = fs.readFileSync(
        path.join(rootDir, 'templates', 'partials', 'header.html'),
        'utf8'
    );
    const footerPartial = fs.readFileSync(
        path.join(rootDir, 'templates', 'partials', 'footer.html'),
        'utf8'
    );
    Handlebars.registerPartial('header', headerPartial);
    Handlebars.registerPartial('footer', footerPartial);

    const layoutContent = fs.readFileSync(path.join(rootDir, 'templates', 'layout.html'), 'utf8');
    return Handlebars.compile(layoutContent);
}

function renderTagList(tags, relativePath, ariaLabel = 'Tags') {
    if (!tags || tags.length === 0) {
        return '';
    }
    const items = tags
        .map(
            (tag) =>
                `<li><a href="${relativePath}tags/${encodeURIComponent(tag.slug)}.html" class="tag">${escapeHtml(tag.name)}</a></li>`
        )
        .join('');
    return `<ul class="tag-list" aria-label="${escapeHtml(ariaLabel)}">${items}</ul>`;
}

function renderPostCard(article, options = {}) {
    const {
        relativePath = '',
        headingLevel = 'h3',
        showTags = true
    } = options;

    const tagsHtml = showTags ? renderTagList(article.tags, relativePath, 'Post tags') : '';
    const excerpt = article.shortDescription || article.description || '';

    return `
        <article class="post-card">
            <div class="post-card-meta">
                <time datetime="${escapeHtml(article.isoDate)}">${escapeHtml(article.date)}</time>
                <span class="meta-sep" aria-hidden="true">&middot;</span>
                <span class="reading-time">${escapeHtml(article.readingTime)}</span>
            </div>
            <${headingLevel} class="post-card-title">
                <a href="${relativePath}${article.relativeArticleUrl}">${escapeHtml(article.title)}</a>
            </${headingLevel}>
            <p class="post-card-excerpt">${escapeHtml(excerpt)}</p>
            ${tagsHtml}
        </article>`;
}

function renderFeaturedProjectCard(project, relativePath = '') {
    const primary = project.primaryAction || {};
    const firstSecondary = (project.secondaryActions || [])[0];
    const articleLink = project.articleSlug
        ? `<a class="project-link-muted" href="${relativePath}articles/${encodeURIComponent(project.articleSlug)}/index.html">Build log &rarr;</a>`
        : '';
    const secondaryLink = firstSecondary
        ? `<a class="project-btn-secondary" href="${escapeHtml(firstSecondary.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(firstSecondary.label)} ${EXTERNAL_ARROW_SVG}</a>`
        : '';

    return `
        <article class="project-card" data-category="${escapeHtml(project.category)}">
            <a class="project-media" href="${escapeHtml(primary.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(project.name)} — ${escapeHtml(primary.label || 'Open')}">
                <img src="${relativePath}${escapeHtml(project.image)}" alt="${escapeHtml(project.imageAlt)}" width="960" height="600" loading="eager" decoding="async">
                <span class="project-type-pill project-type-pill--${escapeHtml(project.category)}">${escapeHtml(project.categoryLabel || project.category)}</span>
            </a>
            <div class="project-card-body">
                <div class="project-meta">
                    <span>${escapeHtml(project.platform)}</span>
                </div>
                <h3 class="project-title">
                    <a href="${escapeHtml(primary.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(project.name)}</a>
                </h3>
                <p class="project-tagline">${escapeHtml(project.tagline)}</p>
                <div class="project-actions">
                    <a class="project-btn-primary" href="${escapeHtml(primary.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(primary.label || 'Open')} ${EXTERNAL_ARROW_SVG}</a>
                    ${secondaryLink}
                    ${articleLink}
                </div>
            </div>
        </article>`;
}

function renderDetailedProjectCard(project, relativePath = '') {
    const primary = project.primaryAction || {};
    const secondaryLinks = (project.secondaryActions || [])
        .map(
            (action) =>
                `<a class="project-btn-secondary" href="${escapeHtml(action.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(action.label)} ${EXTERNAL_ARROW_SVG}</a>`
        )
        .join('');
    const articleLink = project.articleSlug
        ? `<a class="project-link-muted" href="${relativePath}articles/${encodeURIComponent(project.articleSlug)}/index.html">Read the build log &rarr;</a>`
        : '';
    const highlightsHtml = (project.highlights || []).length
        ? `<ul class="project-highlights">${project.highlights
              .map((item) => `<li>${escapeHtml(item)}</li>`)
              .join('')}</ul>`
        : '';
    const techHtml = (project.tech || []).length
        ? `<ul class="tag-list project-tech-list" aria-label="Built with">${project.tech
              .map((item) => `<li><span class="tag tag--static">${escapeHtml(item)}</span></li>`)
              .join('')}</ul>`
        : '';

    return `
        <article class="project-showcase-card" data-category="${escapeHtml(project.category)}">
            <a class="project-media project-media--showcase" href="${escapeHtml(primary.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(project.name)} — ${escapeHtml(primary.label || 'Open')}">
                <img src="${relativePath}${escapeHtml(project.image)}" alt="${escapeHtml(project.imageAlt)}" width="960" height="600" loading="eager" decoding="async">
                <span class="project-type-pill project-type-pill--${escapeHtml(project.category)}">${escapeHtml(project.categoryLabel || project.category)}</span>
            </a>
            <div class="project-showcase-body">
                <div class="project-meta">
                    <span>${escapeHtml(project.platform)}</span>
                    <span class="meta-sep" aria-hidden="true">&middot;</span>
                    <span class="project-status">${escapeHtml(project.status)}</span>
                </div>
                <h2 class="project-showcase-title">
                    <a href="${escapeHtml(primary.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(project.name)}</a>
                </h2>
                <p class="project-tagline">${escapeHtml(project.tagline)}</p>
                ${highlightsHtml}
                ${techHtml}
                <div class="project-actions">
                    <a class="project-btn-primary" href="${escapeHtml(primary.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(primary.label || 'Open')} ${EXTERNAL_ARROW_SVG}</a>
                    ${secondaryLinks}
                    ${articleLink}
                </div>
            </div>
        </article>`;
}

function renderArticleProjectCallout(project, relativePath = '') {
    if (!project) {
        return '';
    }
    const primary = project.primaryAction || {};
    const firstSecondary = (project.secondaryActions || [])[0];
    const secondaryHtml = firstSecondary
        ? `<a class="project-btn-secondary" href="${escapeHtml(firstSecondary.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(firstSecondary.label)} ${EXTERNAL_ARROW_SVG}</a>`
        : '';

    return `
        <aside class="article-project-callout" aria-label="Try ${escapeHtml(project.name)}">
            <a class="callout-thumb" href="${escapeHtml(primary.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(project.name)}">
                <img src="${relativePath}${escapeHtml(project.image)}" alt="${escapeHtml(project.imageAlt)}" width="960" height="600" loading="eager" decoding="async">
            </a>
            <div class="callout-content">
                <div class="callout-meta">
                    <span class="project-type-inline project-type-inline--${escapeHtml(project.category)}">${escapeHtml(project.categoryLabel || project.category)}</span>
                    <span class="meta-sep" aria-hidden="true">&middot;</span>
                    <span>${escapeHtml(project.status)}</span>
                </div>
                <p class="callout-title">${escapeHtml(project.name)}</p>
                <p class="callout-desc">${escapeHtml(project.platform)}</p>
                <div class="callout-actions">
                    <a class="project-btn-primary" href="${escapeHtml(primary.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(primary.label || 'Open')} ${EXTERNAL_ARROW_SVG}</a>
                    ${secondaryHtml}
                </div>
            </div>
        </aside>`;
}

function buildJsonLdScript(data) {
    return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

function minifyHtml(html) {
    return minify(html, HTML_MINIFY_OPTIONS);
}

function getCurrentYear() {
    return new Date().getFullYear();
}

module.exports = {
    SITE_URL,
    SITE_NAME,
    SITE_DESCRIPTION,
    SOCIAL_PROFILES,
    escapeHtml,
    slugifyTag,
    formatIsoDate,
    loadAllArticles,
    loadAllProjects,
    compileLayout,
    renderTagList,
    renderPostCard,
    renderFeaturedProjectCard,
    renderDetailedProjectCard,
    renderArticleProjectCallout,
    buildJsonLdScript,
    minifyHtml,
    getCurrentYear
};
