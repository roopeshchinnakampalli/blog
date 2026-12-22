const fs = require('fs-extra');
const path = require('path');
const { minify } = require('terser');
const CleanCSS = require('clean-css');

async function minifyJS(inputPath, outputPath) {
    const code = await fs.readFile(inputPath, 'utf8');
    const result = await minify(code, {
        compress: true,
        mangle: true,
        format: {
            comments: false
        }
    });
    await fs.outputFile(outputPath, result.code);
}

async function minifyCSS(inputPath, outputPath) {
    const code = await fs.readFile(inputPath, 'utf8');
    const result = new CleanCSS({
        level: 2
    }).minify(code);
    if (result.errors && result.errors.length > 0) {
        throw new Error(`CSS minification failed: ${result.errors.join('; ')}`);
    }
    await fs.outputFile(outputPath, result.styles);
}

async function build() {
    const distDir = path.resolve(__dirname, 'dist');
    await fs.ensureDir(distDir);
    await fs.emptyDir(distDir);

    await minifyJS('script.js', path.join(distDir, 'script.js'));
    await minifyCSS('styles.css', path.join(distDir, 'styles.css'));

    // Copy favicons
    if (await fs.pathExists('favicon.ico')) {
        await fs.copy('favicon.ico', path.join(distDir, 'favicon.ico'));
    }
    if (await fs.pathExists('favicon.svg')) {
        await fs.copy('favicon.svg', path.join(distDir, 'favicon.svg'));
    }

    // Copy generated HTML and exclude raw source files
    await fs.copy('index.html', path.join(distDir, 'index.html'));
    if (await fs.pathExists('projects.html')) {
        await fs.copy('projects.html', path.join(distDir, 'projects.html'));
    }
    if (await fs.pathExists('assets')) {
        await fs.copy('assets', path.join(distDir, 'assets'));
    }
    await fs.copy('articles', path.join(distDir, 'articles'), {
        filter: (src) => {
            const base = path.basename(src);
            return (
                !src.includes('node_modules') &&
                !src.includes('.git') &&
                base !== 'metadata.json' &&
                base !== 'template.html' &&
                base !== 'content.html' &&
                !base.endsWith('.md')
            );
        }
    });

    if (await fs.pathExists('tags')) {
        await fs.copy('tags', path.join(distDir, 'tags'));
    }

    for (const staticFile of ['rss.xml', 'sitemap.xml', 'robots.txt']) {
        if (await fs.pathExists(staticFile)) {
            await fs.copy(staticFile, path.join(distDir, staticFile));
        }
    }

    console.log('Build completed successfully!');

    const crucialFiles = [
        'index.html',
        'projects.html',
        'favicon.ico',
        'favicon.svg',
        'styles.css',
        'script.js',
        path.join('assets', 'projects', 'walkingclub.webp'),
        path.join('assets', 'projects', 'roadrash-3d.webp'),
        path.join('assets', 'projects', 'roadrash.webp'),
        path.join('tags', 'introduction.html'),
        'rss.xml',
        'sitemap.xml',
        'robots.txt'
    ];
    for (const rel of crucialFiles) {
        const exists = await fs.pathExists(path.join(distDir, rel));
        console.log(`Verification: dist/${rel} exists? ${exists}`);
        if (!exists) {
            throw new Error(`Missing expected build output: dist/${rel}`);
        }
    }
}

build().catch((err) => {
    console.error(err);
    process.exit(1);
});