"""Writes index.html. The text of the page lives here. Run: python3 tools/build.py"""
import re, time, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); V = str(int(time.time())); old = open(os.path.join(R, 'tools/icons.html'), encoding='utf8').read()
HUB = 'https://abdulloh-apex.github.io/ad-games/'; X = 'target="_blank" rel="noopener noreferrer"'
P = [ # picture, name, kind, address, text, site or game
 ('rift', 'Rift Rush', 'Arena shooter', HUB, 'My most ambitious game: fast-paced arena duels and team battles against other players or bots, with ranked matches for those who seek a genuine challenge.', 0),
 ('archery', 'Bullseye Valley', 'Bow and arrow', HUB + 'archery/', 'Pull the bow, read the wind and hit the gold on four ranges, in a cup, a one minute rush or 24 trick shots.', 0),
 ('chameleon', 'Crown Chameleon', 'Hide and seek', HUB + 'chameleon/', 'Paint your own body to match the wall, hold very still and hope that nobody sees you.', 0),
 ('zone', 'Zone Royale', 'Battle royale', HUB + 'zone/', 'Land on Maple Island with only a pistol, find better weapons and be the last one standing.', 0),
 ('soccer', 'Crown Soccer', 'Soccer', HUB + 'soccer/', 'Quick soccer matches with big jumps and hard shots, against a bot, a friend or someone online.', 0),
 ('dragon-hall', 'Dragon Hall', '3D, three.js, Gallery', 'https://abdulloh-apex.github.io/dragon-hall/', 'A three-dimensional gallery in which visitors walk through a hall of golden dragon paintings.', 1),
 ('umbra', 'Umbra', 'Website, React, Lenis', 'https://abdulloh-apex.github.io/space/', 'A website for dark-sky stargazing trips, built around seven nights beneath an untouched night sky.', 1),
 ('waterline', 'Waterline', 'Website, React, GSAP', 'https://abdulloh-apex.github.io/waterline/', 'A calm lakeside website with four atmospheric modes: rain, frost, mist and dust.', 1),
 ('course-of-empire', 'The Course of Empire', '3D, Museum, React', 'https://abdulloh-apex.github.io/the-course-of-empire/', 'A three-dimensional museum presenting Thomas Cole’s series <i>The Course of Empire</i> (1833–1836).', 1),
 ('blocks', 'Block Burst', 'Puzzle', HUB + 'blocks/', 'Drop blocks, clear lines and chain together enormous combos.', 0),
 ('merge', 'Gem Merge', 'Puzzle', HUB + 'merge/', 'Slide matching gems together and merge them all the way up to the crown.', 0),
 ('stack', 'Sky Stack', 'Arcade', HUB + 'stack/', 'A one-tap game: place each block perfectly and build a tower to the sky.', 0),
 ('chess', 'Crown Chess', 'Strategy', HUB + 'chess/', 'Classic chess against computer opponents, complemented by puzzles and online matches.', 0),
 ('judo', 'Judo Clash', 'Fighting', HUB + 'judo/', 'Secure your grip, break your opponent’s balance and execute the throw for ippon.', 0),
 ('dash', 'Crown Dash', 'Rhythm platformer', HUB + 'dash/', 'Leap in time with the music and design levels of your own.', 0),
 ('kart', 'Rift Kart', 'Racing', HUB + 'kart/', 'Drift boosts, rift rockets and tracks themed in neon and frost.', 0),
 ('obby', 'Sky Rift Obby', 'Obstacle course', HUB + 'obby/', 'Fifty stages across five distinct worlds, with checkpoints that preserve your progress.', 0),
 ('mystery', 'Shadow Manor', 'Mystery', HUB + 'mystery/', 'Play as an Innocent, the Sheriff or the hidden Shade: gather coins and uncover the culprit.', 0),
 ('pool', 'Crown Pool', 'Billiards', HUB + 'pool/', 'Eight-ball billiards with spin control, a dedicated cue camera and realistic physics.', 0),
 ('cards', 'Crown Cards', 'Card game', HUB + 'cards/', 'Match colors and numbers at an elegantly rendered card table.', 0),
 ('domino', 'Domino Duel', 'Tile game', HUB + 'domino/', 'All Fives dominoes with a spinner, played on a rich leather surface.', 0),
 ('word', 'Word Crown', 'Daily puzzle', HUB + 'word/', 'A daily puzzle built around five formal English words, complete with audio.', 0)]
N = '<span data-since>1 year and 3 months</span>'; YF = 'Yawara Force Judo and Sambo Club'
STEP = [('Uzbekistan', 'Where my story begins', 'I come from Uzbekistan, and Uzbek is the language I grew up speaking. It is the foundation of who I am, and I carry it with me into everything I attempt, from the classroom to the mat.'),
 ('September 2025', 'A new country, a new beginning', f'In <b>September 2025</b>, I moved from Uzbekistan to the United States, and I have now been here for {N}. Starting over meant adapting quickly to a new school, a new routine and a language I was still mastering. I decided early on to treat every difficulty as a lesson rather than an obstacle, and that decision has shaped everything since.'),
 ('The classroom', 'Excelling in a new language', 'Today I am a seventh-grade student in Pennsylvania, and I approach my coursework with the same discipline I bring to the mat. Alongside my studies, I am improving my English every day.'),
 ('The mat', "From the kids' team to the professional team", f"I train judo at {YF}. My coach moved me up from the kids' team to the club's professional team, and I went on to earn second place at the Liberty Bell Judo Classic 2026 in the 55 kg division."),
 ('The screen', 'Building games, websites and a channel', 'I started designing my own browser games and websites. I come up with every idea, decide how each one should look and play, and make it. That work grew into my own game hub. I also started a Telegram channel about my life and studies.'),
 ('Most recently', 'The first steps into cyber security', 'Most recently, I began learning cyber security, practising through hands-on challenges and exploring which area of the field fits me best. It is the beginning of what I hope will become my career, and I am approaching it with the same patience and persistence that judo has taught me.')]
TAG = [('Uzbekistan', 'Where it began'), ('United States', 'Since September 2025'), ('English', 'Improving every day'), ('55 kg', 'Liberty Bell Judo Classic 2026, second place'), ('29 games', 'The AD Games hub'), ('Cyber security', 'Learning by doing')]
GOAL = [('Every day', 'Speak English with confidence', 'I intend to speak and write English with the same confidence as my native Uzbek. I am improving my English every day, so that practice becomes a habit rather than a choice.'),
 ('On the mat', 'Grow as a judoka', f'Having earned a place on the professional team, I want to keep developing my technique, strength and competitive experience, and to represent {YF} with pride in every tournament I enter.'),
 ('Long term', 'Become a cyber security specialist', 'I plan to build a deep foundation in cyber security, keep completing hands-on challenges and discover which area of the field suits me best, so that I can one day protect the systems people rely on.'),
 ('Always', 'Keep building', 'I will continue conceiving games and websites, refining my craft with every project and deepening my understanding of programming and software design, so that I create work people genuinely enjoy using and returning to.')]
LINK = [('gmail', 'Email', 'abdulloh.apex@gmail.com', 'mailto:abdulloh.apex@gmail.com'), ('instagram', 'Instagram', '@abdulloh.apex', 'https://www.instagram.com/abdulloh.apex'), ('youtube', 'YouTube', '@abdullohdovlatboev', 'https://www.youtube.com/@abdullohdovlatboev'), ('telegram', 'Telegram', '@Abdulloh_apex', 'https://t.me/Abdulloh_apex'), ('telegram', 'Telegram channel', '@abdulloh_dovlatboev', 'https://t.me/abdulloh_dovlatboev'), ('discord', 'Discord', 'abdulloh.apex', 'https://discord.com/users/1573153257931407382'), ('github', 'GitHub', 'abdulloh-apex', 'https://github.com/abdulloh-apex')]
NAV = [('about', 'About'), ('journey', 'Journey'), ('judo', 'Judo'), ('security', 'Cyber security'), ('projects', 'Projects'), ('goals', 'Goals'), ('ideas', 'Ideas'), ('connect', 'Contact')]
ico = lambda i: f'<svg aria-hidden="true"><use href="#i-{i}"/></svg>'; img = lambda i, a='': f'<img src="assets/img/covers/{i}.webp" alt="{a}" width="960" height="540" loading="lazy" decoding="async">'
stage = lambda s, p='mid', c='': f'<div class="stage {c}" data-scene="{s}" data-p="{p}" style="--poster:url(posters/{s}.webp);--posterm:url(posters/{s}-m.webp)" aria-hidden="true"></div>'
tile = '<div class="band" aria-hidden="true"></div>'
B = f'''<body>
{old}
<a class="skip" href="#main">Skip to content</a>
<canvas id="world" aria-hidden="true"></canvas>
<header class="bar" id="top"><a class="mark" href="#hero" aria-label="Back to top"><img src="img/logo.png" alt="AD" width="474" height="248"></a>
<nav aria-label="Main">{''.join(f'<a href="#{i}">{t}</a>' for i, t in NAV)}</nav><button class="menu-b" aria-expanded="false" aria-controls="sheet"><span>Menu</span></button></header>
<div class="sheet" id="sheet" hidden><nav aria-label="Menu">{''.join(f'<a href="#{i}">{t}</a>' for i, t in NAV)}</nav></div>
<main id="main">
<section class="hero" id="hero">{stage('registan', 'top')}
<div class="hero-t"><h1>Abdulloh<br>Dovlatboev</h1><p class="lead">Seventh-grade student, judoka and young builder, learning something new every day.</p><p class="go"><a class="btn" href="#projects">View projects</a><a class="btn alt" href="#connect">Get in touch</a></p></div>
<div class="hero-b"><button class="medal" data-medal aria-label="Open the medal picture"><img src="assets/img/medal/medal-160.webp" alt="" width="160" height="160"><span><b>2<sup>nd</sup> place</b>Liberty Bell Judo Classic 2026<br>55 kg division</span></button><p>From Uzbekistan to Pennsylvania: building a future through discipline on the mat, curiosity in cyber security and code.</p></div></section>
{tile}
<section class="split right" id="about">{stage('globe')}<div class="col"><h2>About me</h2><p class="lead">I am a seventh-grade student in Pennsylvania who believes that steady effort, repeated every day, is what turns an unfamiliar place into home.</p>
<dl class="facts"><div><dt>Name</dt><dd>Abdulloh Dovlatboev</dd></div><div><dt>Based in</dt><dd>Pennsylvania, United States</dd></div><div><dt>Originally from</dt><dd>Uzbekistan</dd></div><div><dt>In the US since</dt><dd>September 2025</dd></div><div><dt>Languages</dt><dd>Uzbek and English</dd></div><div><dt>Studies</dt><dd>Cyber security</dd></div><div><dt>Sport</dt><dd>Judo, {YF}</dd></div></dl>
<p>My name is Abdulloh Dovlatboev. In <b>September 2025</b>, I moved from Uzbekistan to the United States, where I have now lived for {N}, learning to study, compete and build in a new country and, in many ways, a new language. I speak Uzbek and English, and I am improving my English every day.</p>
<p>I have recently begun studying cyber security, and I practise regularly with hands-on challenges that sharpen my understanding of how digital systems are attacked and defended. Before committing to a single path, I am deliberately exploring which area of the field suits me best.</p><ul class="plain"><li>Network security</li><li>Ethical hacking</li><li>Digital forensics</li></ul>
<p>Outside school, most of my time goes to three things: judo at {YF}, cyber security, and building my own games and websites. Judo teaches me discipline, cyber security teaches me to think carefully, and building teaches me how to turn an idea into something other people actually use.</p>
<p>I am improving my English every day. Every class, every training session and every project is a chance to speak a little more clearly and confidently, because I want my words to be as clear as my thinking.</p></div></section>
<section class="bday" aria-label="My birthday"><div><p>My birthday:</p><h3>December 28</h3><p data-bmsg>Counting down to my next birthday.</p></div><div class="clock" role="timer" aria-live="off"></div></section>
<section class="head" id="journey"><h2>My journey</h2><p class="lead">The path so far has been short in time but rich in lessons, and every step has prepared me for the one that followed.</p></section>
<section class="steps" aria-label="Six steps">{stage('journey')}<div class="walk">{''.join(f'<article><p class="when">{a}</p><h3>{b}</h3><p>{c}</p><p class="tag"><b>{d}</b>{e}</p></article>' for (a, b, c), (d, e) in zip(STEP, TAG))}</div></section>
{tile}
<section class="split left" id="judo">{stage('dojo')}<div class="col"><h2>Judo</h2><p class="lead">Judo has taught me that progress is earned one session, one fall and one correction at a time.</p><p class="belt"><i></i>Current rank: half white, half yellow belt</p>
<button class="prize" data-medal><img src="assets/img/medal/medal-480.webp" alt="Silver medal of the Liberty Bell Judo Classic 2026" width="480" height="480" loading="lazy"><span>Featured achievement<b>2nd Place</b>Liberty Bell Judo Classic 2026<br>55 kg</span></button>
<p>I train at <b>{YF}</b>, where I currently hold a half white, half yellow belt. For me, judo is far more than a sport. It is a discipline that demands balance, timing, respect for every opponent and the humility to keep learning from each mistake.</p>
<p>An important step in my development came when my coach moved me up from the kids' team to the club's professional team. Training alongside more experienced athletes raised the standard I hold myself to, and it showed me how much further consistent effort can take me.</p>
<p>At the <b>Liberty Bell Judo Classic 2026</b>, I competed in the 55 kg division and earned second place. That medal reflects the work done in training, but more importantly, it reminds me that every result is built long before the day of competition, and that the next one will be built the same way.</p>
<dl class="nums"><div><dt>2<sup>nd</sup></dt><dd>Place at the Liberty Bell Judo Classic 2026</dd></div><div><dt>55 kg</dt><dd>Weight division</dd></div><div><dt>Pro</dt><dd>Moved up from the kids' team to the professional team</dd></div></dl></div></section>
{tile}
<section class="split right" id="security">{stage('security')}<div class="col"><h2>Cyber security</h2><p class="lead">I want to understand how digital systems are protected, and one day, to be one of the people who protect them.</p>
<p>I recently began my journey in cyber security, and I practise with hands-on challenges that introduce the fundamentals of the field one exercise at a time. Working through these challenges has shown me how much careful thinking, patience and curiosity the work requires, and that is precisely what draws me to it.</p>
<p>My goal is to become a cyber security specialist. The field is broad, and I am still exploring which area suits me best, whether that proves to be network security, ethical hacking or digital forensics. Rather than rushing that decision, I am focused on building strong foundations, asking thoughtful questions and learning something new with every challenge I complete.</p>
<p>What I appreciate most is that security rewards the same qualities that judo does: discipline, attention to detail and the determination to keep going when a problem does not give way on the first attempt.</p>
<h3>Where I am now</h3><dl class="facts"><div><dt>Stage</dt><dd>Recently started, building strong foundations</dd></div><div><dt>Practice</dt><dd>Hands-on challenges</dd></div><div><dt>Exploring</dt><dd>Network security<br>Ethical hacking<br>Digital forensics</dd></div><div><dt>Ambition</dt><dd>Cyber security specialist</dd></div></dl>
<p class="say">Every system I study teaches me to look closer, think further and never stop asking how something really works.</p></div></section>
<section class="head" id="projects"><h2>Projects</h2><p class="lead">Game development is a pursuit I return to whenever a new idea captures my curiosity, and every concept begins as a vision of my own.</p></section>
<section class="hub"><a class="hub-p" href="{HUB}" {X} aria-label="AD Games hub (opens in a new tab)"><img src="assets/img/covers/hub.webp" alt="The AD Games hub" width="1280" height="760" loading="lazy"></a><div><h3>AD Games</h3><p>My game hub puts all of my browser games in one place. Every game started as my own idea, and I made each one. It runs in the browser with nothing to install, so anyone can start playing in seconds, on a computer or a phone.</p><dl class="nums two"><div><dt>29</dt><dd>Games in the hub</dd></div><div><dt>Web</dt><dd>Plays on phones and computers</dd></div></dl><a class="btn" href="{HUB}" {X}>Open the game hub</a></div></section>
<section class="hall" aria-label="All projects" style="--n:{len(P)}">{stage('arcade', 'pin')}<div class="hall-t"><p class="hint"><span class="h-d">Keep scrolling to move through every project</span><span class="h-m">Swipe to see every project</span></p><div class="cards">{''.join(f'<article data-name="{n}" data-img="assets/img/covers/{i}.webp">{img(i, "Screenshot of " + n)}<div><p class="when">{k}</p><h3>{n}</h3><p>{t}</p><a class="btn" href="{u}" {X}>{"Visit site" if s else "Play"}<span class="sr"> {n} (opens in a new tab)</span></a></div></article>' for i, n, k, u, t, s in P)}</div><div class="step-b"><button data-go="-1" aria-label="Previous project">{ico('arrow')}</button><button data-go="1" aria-label="Next project">{ico('arrow')}</button></div></div></section>
<section class="after"><p class="say">Every project begins with a question: what would make this worth playing?</p><div><p>I make my own games and websites. I come up with each idea, plan how it should look and work, and build it. Then comes the long part: I test every version for hours, find what feels wrong, and decide what to change, again and again, until it plays the way I imagined it.</p><p>Most of my games have been through many rounds of changes, with new features added after my friends played them and told me what they wanted. Along the way I am learning more of the code myself, and every project, this website included, raises the standard for the next one.</p></div></section>
{tile}
<section class="head" id="goals"><h2>Goals</h2><p class="lead">My goals are ambitious, but each of them rests on habits I am practising today.</p></section>
<section class="steps" aria-label="Four goals">{stage('mountain')}<div class="walk">{''.join(f'<article><p class="when">{a}</p><h3>{b}</h3><p>{c}</p></article>' for a, b, c in GOAL)}</div></section>
<section class="ideas" id="ideas">{stage('lanterns')}<div class="ideas-t"><h2>Game ideas</h2><p class="lead">Have an idea for a game? Share it here. Everyone can read the ideas, like their favourites, and the best ones might become my next game.</p></div>
<div class="ideas-g"><form class="idea-form" id="idea-form" novalidate><h3>Share your idea</h3>
<div class="idea-field"><label for="idea-name">Your name</label><input id="idea-name" name="name" type="text" maxlength="40" autocomplete="nickname" placeholder="What should we call you?" required></div>
<div class="idea-field"><label for="idea-email">Your email</label><input id="idea-email" name="email" type="email" maxlength="120" autocomplete="email" placeholder="you@example.com" required><p class="idea-hint"><b>Private.</b> Only I can see your email. It never shows on the board.</p></div>
<div class="idea-field"><label for="idea-text">Your game idea</label><textarea id="idea-text" name="idea" maxlength="4000" placeholder="Describe the game: how it plays, what makes it fun, anything you like." required></textarea><p class="idea-hint idea-count">0 / 4000</p></div>
<input class="idea-trap" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="idea-send btn" type="submit">Share my idea</button><p class="idea-msg" role="status" aria-live="polite"></p></form>
<div class="ideas-wall"><div class="ideas-bar"><span id="ideas-count">Loading ideas</span><div class="ideas-sort" role="group" aria-label="Sort ideas"><button type="button" data-sort="new" aria-pressed="true">Newest</button><button type="button" data-sort="top" aria-pressed="false">Most liked</button></div></div><p class="ideas-owner" hidden>Owner view: you can see emails and delete ideas. Visitors only see names and ideas.</p><ol class="ideas-list" id="ideas-list" aria-live="polite"></ol></div></div></section>
{tile}
<section class="split right connect" id="connect">{stage('square')}<div class="col"><h2>Connect with me</h2><p class="lead">Whether you would like to follow my progress, talk about a project or share an opportunity to learn, I would be glad to hear from you.</p><ul class="links">{''.join(f'<li><a href="{u}" {X}>{ico(i)}<span>{n}<b>{h}</b></span>{ico("arrow")}<span class="sr">(opens in a new tab)</span></a></li>' for i, n, h, u in LINK)}</ul></div></section>
</main>
<footer><a href="#hero" aria-label="Back to top"><img src="img/logo.png" alt="AD" width="474" height="248"></a><p>&copy; <span data-year>2026</span> Abdulloh Dovlatboev. All rights reserved.</p><p>My birthday: December 28</p><p class="cred">Dragon model by endlessvoidmc, CC BY 4.0, recoloured</p></footer>
<dialog class="light"><button aria-label="Close">Close</button><img src="" data-src="assets/img/medal/medal-1200.webp" alt="Silver medal" width="1200" height="1200"><p>2nd Place, Liberty Bell Judo Classic 2026, 55 kg</p></dialog>
<script type="module" src="assets/v3/app.js?v={V}"></script><script type="module" src="assets/motion/ideas.js?v={V}"></script><script type="module" src="assets/motion/dragon3d.js?v={V}"></script>
</body></html>
'''
D = 'Abdulloh Dovlatboev is a seventh-grade student in Pennsylvania, originally from Uzbekistan, who trains judo, studies cyber security and creates browser games and websites.'
H = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Abdulloh Dovlatboev | Student, judoka and builder</title>
<meta name="description" content="{D}"><meta name="theme-color" content="#04060e"><meta name="color-scheme" content="dark">
<link rel="icon" type="image/png" sizes="32x32" href="assets/icons/favicon-32.png"><link rel="icon" type="image/png" sizes="192x192" href="assets/icons/favicon-192.png"><link rel="apple-touch-icon" href="assets/icons/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:title" content="Abdulloh Dovlatboev"><meta property="og:description" content="Student, judoka and builder. Judo, cyber security and browser games."><meta property="og:image" content="https://abdulloh-apex.github.io/portfolio/assets/img/og.jpg"><meta property="og:url" content="https://abdulloh-apex.github.io/portfolio/"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="https://abdulloh-apex.github.io/portfolio/">
<link rel="preload" href="assets/v3/forum.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="assets/v3/golos.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/v3/site.css?v={V}">
</head>
'''
open(os.path.join(R, 'index.html'), 'w', encoding='utf8').write(H + B)
