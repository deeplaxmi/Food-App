"""Build the universities.larzo.app site from the prototype and presentation files."""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://universities.larzo.app'
def head(title, desc, path):
    return f'''<meta name="description" content="{desc}">
<meta name="robots" content="noindex,nofollow">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Larzo">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{BASE}{path}">
<meta property="og:image" content="{BASE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1d5fe0">'''
ANALYTICS = '<script defer src="/_vercel/insights/script.js"></script>\n</body>'
def build(src, out, title, desc, path):
    s = (root / src).read_text()
    s = re.sub(r'<meta name="claude:search"[^>]*>', head(title, desc, path), s, count=1)
    s = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', s, count=1)
    s = s.replace('</body>', ANALYTICS, 1)
    (root / out).parent.mkdir(parents=True, exist_ok=True)
    (root / out).write_text(s)
build('prototype/larzo-university-demo.html', 'site/index.html',
      'Larzo for Universities: interactive prototype',
      'A personal, proactive companion for students and families, by text. Explore the parent, student and university views of an illustrative prototype.', '/')
build('prototype/larzo-university-presentation.html', 'site/demo/index.html',
      'Larzo for Universities: 90-second demo',
      'See how Larzo texts families and students before they need to ask, and what a university sees. A 90-second walkthrough.', '/demo')
