const fs = require('fs-extra');
const path = require('path');
const { SITE_URL, SITE_NAME, SITE_DESCRIPTION, loadAllArticles } = require('./lib/blog-utils');

const rssOutputFile = path.join(__dirname, 'rss.xml');

function escapeXml(unsafe) {
    if (typeof unsafe !== 'string') {
        return '';
    }
    return unsafe.replace(/[<>&'"]/g, function (c) {
        switch (c) {
            case '<': return '&lt;';
            case '>': return '&gt;';
            case '&': return '&amp;';
            case '\'': return '&apos;';
            case '"': return '&quot;';
        }
    });
}

async function generateRssFeed() {
    try {
        const articlesData = loadAllArticles(__dirname).filter(
            (article) => article.title && article.slug && article.description && article.publishedDate
        );

        const now = new Date();
        const channelLastBuildDate = now.toUTCString();

        let rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${SITE_URL}/</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>en-us</language>
    <lastBuildDate>${channelLastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
`;

        for (const article of articlesData) {
            const articlePubDate = new Date(article.publishedDate).toUTCString();
            const categoriesXml = article.tags
                .map((tag) => `        <category>${escapeXml(tag.name)}</category>`)
                .join('\n');

            rssXml += `
    <item>
        <title>${escapeXml(article.title)}</title>
        <link>${escapeXml(article.canonicalUrl)}</link>
        <guid isPermaLink="true">${escapeXml(article.canonicalUrl)}</guid>
        <pubDate>${articlePubDate}</pubDate>
        <description>${escapeXml(article.description)}</description>
${categoriesXml}
    </item>
`;
        }

        rssXml += `
</channel>
</rss>`;

        await fs.writeFile(rssOutputFile, rssXml.trim() + '\n');
        console.log(`RSS feed generated: ${rssOutputFile}`);
    } catch (error) {
        console.error('Error generating RSS feed:', error);
        process.exitCode = 1;
    }
}

generateRssFeed();
