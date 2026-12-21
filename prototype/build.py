import sys
src=open('companion/index.html').read()
def rep(s,a,b):
    assert a in s, a[:60]; return s.replace(a,b,1)
# Prototype: no presentation entry point
p=src
p=rep(p,'''    <a class="tab present" href="#present" id="nav-present"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor"/></svg>Presentation</a>\n''','')
p=rep(p,"const v = ['parent', 'student', 'university', 'present'].includes(h) ? h : 'parent';","const v = ['parent', 'student', 'university'].includes(h) ? h : 'parent';")
p=rep(p,"['parent', 'student', 'university', 'present'].forEach(x => { const a = document.getElementById('nav-' + x);","['parent', 'student', 'university'].forEach(x => { const a = document.getElementById('nav-' + x);")
open('proto/index.html','w').write(p)
# Presentation: always plays, no exit
q=src
q=rep(q,'<title>Larzo university companion</title>','<title>Larzo for Universities: 90-second demo</title>')
q=rep(q,'<a href="#parent" id="p-exit">Exit</a>','')
q=rep(q,"const h = location.hash.slice(1);","const h = 'present';")
q=rep(q,"else if (e.key === 'Escape' && !document.fullscreenElement) location.hash = '#parent';","")
open('present/index.html','w').write(q)
