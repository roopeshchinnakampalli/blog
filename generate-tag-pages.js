const fs = require('fs-extra');
const path = require('path');
const {
    SITE_URL,
    SITE_NAME,
    escapeHtml,
    loadAllArticles,
    compileLayout,
    renderPostCard,
    buildJsonLdScript,
    minifyHtml,
    getCurrentYear
} = require('./lib/blog-utils');

const outputDir = path.join(__dirname, 'tags');
const layoutTemplate = compileLayout(__dirname);

async function generateTagPages() {
    try {
        const articles = loadAllArticles(__dirname);
        const tagsMap = new Map();

        for (const article of articles) {
            for (const tag of article.tags) {
                if (!tagsMap.has(tag.slug)) {
                    tagsMap.set(tag.slug, { name: tag.name, slug: tag.slug, articles: [] });
                }
                tagsMap.get(tag.slug).articles.push(article);
            }
        }

        await fs.ensureDir(outputDir);
        const existingFiles = await fs.readdir(outputDir);
        for (const file of existingFiles) {
            if (file.endsWith('.html')) {
                await fs.unlink(path.join(outputDir, file));
            }
        }

        const relativePath = '../';
        const currentYear = getCurrentYear();

        for (const { name, slug, articles: taggedArticles } of tagsMap.values()) {
            const countLabel = `${taggedArticles.length} ${taggedArticles.length === 1 ? 'post' : 'posts'}`;
            const postsHtml = taggedArticles
                .map((article) =>
                    renderPostCard(article, {
                        relativePath,
                        headingLevel: 'h2',
                        showTags: true
                    })
                )
                .join('\n');

            const bodyContent = `
                <div class="article-nav-top">
                    <a href="${relativePath}index.html" class="back-link">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="m15 18-6-6 6-6"/>
                        </svg>
                        <span>All posts</span>
                    </a>
                </div>
                <section class="tag-hero" aria-labelledby="tag-heading">
                    <p class="section-label">Topic</p>
                    <h1 id="tag-heading" class="hero-title">${escapeHtml(name)}</h1>
                    <p class="hero-bio">${countLabel} tagged with &ldquo;${escapeHtml(name)}&rdquo;.</p>
                </section>
                <section class="posts-section" aria-label="Posts tagged with ${escapeHtml(name)}">
                    <div class="post-list">
                        ${postsHtml}
                    </div>
                </section>
            `;

            const pageUrl = `${SITE_URL}/tags/${slug}.html`;
            const description = `Articles tagged with ${name} on ${SITE_NAME}'s blog.`;

            const jsonLd = buildJsonLdScript({
                '@context': 'https://schema.org',
                '@type': 'CollectionPage',
                name: `${name} — ${SITE_NAME}`,
                description,
                url: pageUrl,
                inLanguage: 'en-US'
            });

            const fullHTML = layoutTemplate({
                pageTitle: `${name} — ${SITE_NAME}`,
                description,
                isArticle: false,
                isHome: false,
                url: pageUrl,
                relativePath,
                body: bodyContent,
                jsonLd,
                headContent: '',
                currentYear
            });

            const outputFilePath = path.join(outputDir, `${slug}.html`);
            await fs.writeFile(outputFilePath, minifyHtml(fullHTML), 'utf8');
            console.log(`Generated tag page: ${outputFilePath}`);
        }
    } catch (error) {
        console.error('Error generating tag pages:', error);
        process.exitCode = 1;
    }
}

generateTagPages();
