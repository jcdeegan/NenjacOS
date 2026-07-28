/* ============================================================
   NenjacOS — THE NENJAC INTERNET
   Every site Skylark can reach. Wondex indexes all of them and
   has done since 1998.
   ------------------------------------------------------------
   Each entry: { url, title, render(ctx) -> HTML string }
   ctx gives helpers: esc, link(url,label), char(id), img(src)
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  const esc = U.esc;
  const link = (url, label) => '<a class="nj-link" data-go="' + esc(url) + '">' + esc(label || url) + '</a>';
  const charImg = (id, w) => '<img src="' + N.chars.img(id) + '" alt="' + esc(N.chars.name(id)) +
    '" style="width:' + (w || 90) + 'px;object-fit:contain;vertical-align:middle">';

  /* ---------- shared chrome for in-universe sites ---------- */
  function page(opts) {
    const o = opts || {};
    return '<div class="web">' +
      (o.banner || '') +
      '<div class="web-pad">' + (o.body || '') + '</div>' +
      (o.footer ? '<div style="background:#eef4f9;border-top:1px solid #d8e3ec;padding:14px 32px;' +
        'font-size:11px;color:#6b7f92">' + o.footer + '</div>' : '') +
      '</div>';
  }
  function banner(bg, title, sub) {
    return '<div style="background:' + bg + ';padding:22px 32px;color:#fff;' +
      'text-shadow:0 2px 6px rgba(0,0,0,.35)">' +
      '<div style="font-size:27px;font-weight:700;font-family:Trebuchet MS,sans-serif">' + title + '</div>' +
      (sub ? '<div style="opacity:.9;font-size:13px;margin-top:3px">' + sub + '</div>' : '') +
      '</div>';
  }

  /* ============================================================
     SITES
     ============================================================ */
  const SITES = {

    /* ---------- WONDEX — the search engine ---------- */
    'wondex.nj': {
      title: 'Wondex — What Do You Wonder?',
      render(q) {
        if (q && q.search) return wondexResults(q.search);
        return '<div class="web" style="text-align:center;padding:52px 24px;' +
          'background:linear-gradient(180deg,#eaf5ff,#fff)">' +
          '<img src="' + N.chars.img('wondex') + '" alt="Wondex" style="width:110px;object-fit:contain">' +
          '<div style="font-size:46px;font-weight:700;font-family:Trebuchet MS,sans-serif;' +
          'color:#1f6fbe;letter-spacing:-.02em;margin:6px 0 2px">Wondex</div>' +
          '<div style="color:#6b7f92;font-size:13px;margin-bottom:22px">What Do You Wonder?</div>' +
          '<form data-search style="display:flex;gap:8px;max-width:460px;margin:0 auto">' +
          '<input class="nj-input" name="q" placeholder="Search the Nenjac internet…" style="flex:1" autocomplete="off">' +
          '<button class="nj-btn primary" type="submit">Wonder</button></form>' +
          '<div style="margin-top:30px;font-size:12px;color:#6b7f92">' +
          'Indexing <b>11</b> websites since 1998.</div>' +
          '<div style="margin-top:26px;display:flex;gap:14px;justify-content:center;flex-wrap:wrap;font-size:12px">' +
          link('nenjacwiki.nj', 'Nenjac Wiki') + link('ncpd.nj', 'Nenjac City PD') +
          link('nenjactheater.nj', 'Nenjac Theater') + link('molougney.nj', 'Molougney') +
          link('nenjacnews.nj', 'Nenjac News') + '</div>' +
          '</div>';
      }
    },

    /* ---------- NENJAC WIKI ---------- */
    'nenjacwiki.nj': {
      title: 'Nenjac Wiki',
      render(q) {
        const article = (q && q.article) || 'Nenjac_City';
        return page({
          banner: banner('linear-gradient(135deg,#5c7085,#2c3f52)', 'Nenjac Wiki',
            'The free encyclopedia that anyone can edit, and several people should not'),
          body: (WIKI[article] || WIKI.Nenjac_City),
          footer: 'Content is available under a licence nobody has read. ' +
            'This page was last edited by an account that has since been deleted.'
        });
      }
    },

    /* ---------- NENJAC CITY PD ---------- */
    'ncpd.nj': {
      title: 'Nenjac City Police Department',
      render() {
        return page({
          banner: banner('linear-gradient(135deg,#2a5b9c,#0f2d55)', 'NENJAC CITY POLICE DEPARTMENT',
            'To Protect. And.'),
          body:
            '<div style="display:flex;gap:20px;align-items:flex-start;margin-bottom:20px">' +
            charImg('chief', 110) +
            '<div><h1 style="margin:0 0 4px">A MESSAGE FROM THE CHIEF</h1>' +
            '<p style="font-size:15px;line-height:1.7">Citizens of Nenjac City. I come to you today ' +
            'through the miracle of the internet, which I am told is a series of tubes that I am not ' +
            'permitted to enter.</p>' +
            '<p>Crime in Nenjac City is at an all-time low. This is because I have been extremely ' +
            'thorough. Some of you have expressed concerns about my methods. I have reviewed those ' +
            'concerns. I have also reviewed the people who submitted them.</p>' +
            '<p>Sleep with one eye open, defenseless citizens.</p>' +
            '<p style="font-weight:700">— THE CHIEF</p></div></div>' +

            '<h2>DEPARTMENT SERVICES</h2>' +
            '<ul style="line-height:1.9">' +
            '<li><b>Cop Tag</b> — a community outreach programme. Scheduled weekly. You are not "it".</li>' +
            '<li><b>Target Practice</b> — held across the street from the new rehab centre. All welcome.</li>' +
            '<li><b>Truncheon Digital Division</b> — publishers of Truncheon Guard, ' +
            'pre-installed on your machine at no cost and at no option.</li>' +
            '<li><b>Records</b> — extensive. Very extensive. Ask about yours.</li>' +
            '</ul>' +

            '<h2>MOST WANTED</h2>' +
            '<div style="display:flex;gap:16px;flex-wrap:wrap;margin:12px 0">' +
            ['monoleg', 'tony', 'bananinem'].map(id =>
              '<div style="text-align:center;width:120px"><div style="background:#f0f5fa;border:1px solid #d8e3ec;' +
              'border-radius:8px;padding:8px"><img src="' + N.chars.img(id) + '" style="width:74px;object-fit:contain">' +
              '</div><div style="font-size:12px;font-weight:700;margin-top:4px">' + esc(N.chars.name(id)) + '</div>' +
              '<div style="font-size:11px;color:#6b7f92">WANTED</div></div>').join('') +
            '</div>' +
            '<p class="muted">Note: none of the above individuals are wanted for a crime. The Chief ' +
            'maintains this list separately, on a personal basis.</p>' +

            '<hr><h2>DEPUTY’S CORNER</h2>' +
            '<div style="display:flex;gap:16px;align-items:flex-start;background:#f4f8fb;padding:14px;' +
            'border-left:4px solid #c8a02e;border-radius:6px">' +
            charImg('mccormack', 62) +
            '<div><p style="margin:0 0 8px">Hello. This is Deputy McCormack.</p>' +
            '<p style="margin:0 0 8px">I maintain this section of the website. It is the only part ' +
            'the Chief does not read, because he does not scroll.</p>' +
            '<p style="margin:0">If you need help — real help — email me. I probably cannot do ' +
            'anything. But I will read it, and lately that is what I have got.</p></div></div>',
          footer: 'Nenjac City Police Department. Est. 1897. Under current management since ' +
            'a date the department declines to specify.'
        });
      }
    },

    /* ---------- NENJAC THEATER ---------- */
    'nenjactheater.nj': {
      title: 'Nenjac Theater',
      render() {
        return page({
          banner: banner('linear-gradient(135deg,#8f0d14,#3a0406)', 'NENJAC THEATER',
            'Est. 1961 · "The show will go on. Probably."'),
          body:
            '<div style="background:#fff6d8;border:1px solid #e0c878;border-radius:8px;padding:14px;margin-bottom:20px">' +
            '<b>⚠ NOTICE:</b> The theater is currently closed for repairs. Do not come here. ' +
            'This notice has been posted continuously since 2019 and has been accurate on all but ' +
            'eleven days in that period.</div>' +

            '<div style="display:flex;gap:20px;align-items:flex-start">' +
            charImg('warren', 96) +
            '<div><h1 style="margin:0 0 4px">FROM THE DIRECTOR</h1>' +
            '<p>Hello. I am Warren Outt. I direct here.</p>' +
            '<p>People ask me what our artistic vision is. We do not have one. We have a stage, a ' +
            'lighting board that has caught fire twice, and roughly nine teenagers who I am legally ' +
            'obligated to keep in one room for two hours after school.</p>' +
            '<p>If you would like to audition, auditions are Monday. Do not be late. I will not wait.</p>' +
            '<p style="color:#6b7f92;font-size:12px">— W. Outt</p></div></div>' +

            '<h2>THE COMPANY</h2>' +
            '<div style="display:flex;gap:14px;flex-wrap:wrap;margin:12px 0">' +
            ['starr', 'deegs', 'cas', 'spencer', 'elea', 'neen', 'travis', 'dean'].map(id => {
              const c = N.chars.get(id);
              return '<div style="width:104px;text-align:center;background:#f7fafd;border:1px solid #e0e8ef;' +
                'border-radius:8px;padding:10px 6px">' +
                '<img src="' + c.img + '" style="width:56px;height:56px;object-fit:contain"><br>' +
                '<b style="font-size:12px">' + esc(c.name) + '</b>' +
                '<div style="font-size:10px;color:#6b7f92;line-height:1.3;margin-top:2px">' +
                esc(c.object || '') + '</div></div>';
            }).join('') + '</div>' +

            '<h2>SEASON HISTORY</h2>' +
            '<table style="width:100%;border-collapse:collapse;font-size:13px">' +
            [['2026', 'To be announced', 'Warren has not announced it'],
             ['2025', '"A Night To Remember"', 'Performed twice. Building damaged.'],
             ['2024', '"A Night To Remember"', 'Cancelled. Building damaged.'],
             ['2023', '"A Night To Remember"', 'Cancelled.'],
             ['1996', '"A Night To Remember"', 'Performed once. See archive.']]
              .map(r => '<tr><td style="padding:6px 10px;border-bottom:1px solid #e8eef4;font-weight:700">' + r[0] +
                '</td><td style="padding:6px 10px;border-bottom:1px solid #e8eef4">' + r[1] +
                '</td><td style="padding:6px 10px;border-bottom:1px solid #e8eef4;color:#6b7f92">' + r[2] + '</td></tr>').join('') +
            '</table>' +
            '<p class="muted" style="margin-top:14px">The theater has staged the same production every ' +
            'year since 1996. Nobody on the current staff knows why. The one person who does know ' +
            'has declined to discuss it.</p>',
          footer: 'Nenjac Theater · Outt Media Group · It’s fine. It’s fine.'
        });
      }
    },

    /* ---------- MOLOUGNEY ---------- */
    'molougney.nj': {
      title: 'Molougney Microsystems',
      render() {
        const c = N.lore.COMPANIES.molougney;
        return page({
          banner: banner('linear-gradient(135deg,#4aa3e8,#0d4f8b)', 'MOLOUGNEY MICROSYSTEMS',
            c.slogan),
          body:
            '<h1>One Step Ahead.</h1>' +
            '<p style="font-size:15px">' + esc(c.about) + '</p>' +

            '<h2>OUR PRODUCTS</h2>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;margin:12px 0">' +
            N.apps.list().filter(a => a.company === 'molougney').map(a =>
              '<div style="display:flex;gap:9px;padding:10px;background:#f7fafd;border:1px solid #e0e8ef;border-radius:8px">' +
              '<img src="' + a.icon + '" style="width:32px;height:32px;object-fit:contain">' +
              '<div><b style="font-size:13px">' + esc(a.name) + '</b>' +
              '<div style="font-size:11px;color:#6b7f92">' + esc(a.tagline) + '</div></div></div>').join('') +
            '</div>' +

            '<h2>LEADERSHIP</h2>' +
            '<div style="display:flex;gap:16px;align-items:flex-start;background:#f4f8fb;padding:14px;border-radius:8px">' +
            charImg('monoleg', 78) +
            '<div><b>M. Molougney</b> — Chief Executive Officer<br>' +
            '<span class="muted">Mr. Molougney has led Molougney Microsystems since 1994. He is the ' +
            'wealthiest individual in Nenjac City and is assaulted at municipal gatherings on a ' +
            'roughly weekly basis. He has declined to comment on this, on the record, forty-one times.</span>' +
            '</div></div>' +

            '<h2>PRESS</h2>' +
            '<ul style="line-height:1.9">' +
            '<li>Molougney reports fourteenth consecutive record quarter</li>' +
            '<li>Molougney declines to comment on NenjacOS ME</li>' +
            '<li>Molougney declines to comment on NenjacOS ME (2)</li>' +
            '<li>Molougney declines to comment on Unknown Device</li>' +
            '<li>Molougney would like to move forward</li>' +
            '</ul>' +

            '<h2>SUPPORT</h2>' +
            '<p>Molougney Microsystems does not offer telephone support.<br>' +
            'Molougney Microsystems does not offer email support.<br>' +
            'Molougney Microsystems does not offer live chat support.<br>' +
            'Molougney Microsystems believes in you.</p>',
          footer: N.lore.SYSTEM.copyright
        });
      }
    },

    /* ---------- NENJAC NEWS ---------- */
    'nenjacnews.nj': {
      title: 'Nenjac City Herald',
      render() {
        const story = (h, sub, body, tag) =>
          '<div style="border-bottom:1px solid #dde5ec;padding:16px 0">' +
          (tag ? '<span class="nj-badge" style="font-size:10px">' + tag + '</span><br>' : '') +
          '<div style="font-size:19px;font-weight:700;margin:4px 0 3px">' + h + '</div>' +
          '<div style="color:#6b7f92;font-size:12px;margin-bottom:7px">' + sub + '</div>' +
          '<p style="margin:0">' + body + '</p></div>';
        return page({
          banner: '<div style="background:#1b2c3d;color:#fff;padding:18px 32px;border-bottom:4px double #fff">' +
            '<div style="font-family:Georgia,serif;font-size:34px;font-weight:700;letter-spacing:-.01em">' +
            'The Nenjac City Herald</div>' +
            '<div style="font-size:11px;opacity:.7;letter-spacing:.16em;text-transform:uppercase;margin-top:3px">' +
            'Founded 1902 · "All The News We Are Allowed To Print"</div></div>',
          body:
            story('THEATER CLOSED FOR REPAIRS, LOCALS UNSURPRISED',
              'Arts desk · 2 hours ago',
              'Nenjac Theater has closed for repairs for the fourth time this quarter. Director Warren ' +
              'Outt declined to specify the nature of the damage, telling this paper only that he had ' +
              '"decided not to say" before returning indoors. Attempts to reach the theater by telephone ' +
              'were answered by a student who identified himself only as "a skull" and then hung up.',
              'LOCAL') +
            story('MOLOUGNEY POSTS RECORD QUARTER; CEO POSTS BAIL',
              'Business · 6 hours ago',
              'Molougney Microsystems reported its fourteenth consecutive record quarter Tuesday. ' +
              'CEO M. Molougney was unavailable for the earnings call, having been detained at a ' +
              'municipal town square gathering earlier that morning. He joined the call late, from ' +
              'a hospital, and described the quarter as "fine, all things considered".',
              'BUSINESS') +
            story('CHIEF ANNOUNCES NEW COMMUNITY PROGRAMME',
              'City desk · 11 hours ago',
              'The Chief of Police announced a new weekly community engagement initiative, "Cop Tag", ' +
              'at a mandatory town square meeting. Attendance at the announcement was mandatory. ' +
              'Attendance at the programme is also mandatory. When asked who would be "it", the Chief ' +
              'stated that he would be "it", and that the matter was not open to discussion. ' +
              'One resident was hospitalised during the announcement.',
              'CITY') +
            story('BANANINEM RELEASES SINGLE; INSISTS IT IS NOT A METAPHOR',
              'Culture · 1 day ago',
              'Nenjac City’s biggest musical export released "PEEL" on Friday. In a statement, ' +
              'the artist said the song is about bananas and is "not a metaphor". Critics have ' +
              'described the record as "a metaphor".',
              'CULTURE') +
            story('MYSTERY SURROUNDS FOURTH-STREET RESIDENCE',
              'Crime · 2 days ago',
              'Police continue to investigate an incident at a residence on Fourth Street. ' +
              'The Chief has taken personal charge of the case and has stated that he is ' +
              '"scouring the streets like a polar bear on a puppy farm". No arrests have been made. ' +
              'The department has confirmed that no arrests are expected.',
              'CRIME') +
            story('LOCAL MAN CORRECTS SCHEDULE; TOLD TO BE QUIET',
              'Community · 3 days ago',
              'A Nenjac High School student correctly identified an error in a published rehearsal ' +
              'schedule for the fourth consecutive week. He was told to be quiet. The schedule was ' +
              'subsequently amended to match his correction. He was not credited.',
              'COMMUNITY'),
          footer: 'The Nenjac City Herald. Independent since 1902. Independent of what, we no longer say.'
        });
      }
    },

    /* ---------- DEAN'S SITE ---------- */
    'mcqueen.nj': {
      title: 'McQueen',
      render() {
        return page({
          banner: banner('linear-gradient(135deg,#7fbf6f,#2f6b24)', 'McQUEEN', 'Be Seen.'),
          body:
            '<div style="text-align:center;padding:10px 0 20px">' +
            charImg('dean', 150) +
            '<h1 style="margin:12px 0 2px">DEAN McQUEEN</h1>' +
            '<div class="muted">Founder · Chief Executive · Chief Creative Officer · Face</div></div>' +
            '<p style="font-size:15px;text-align:center;max-width:56ch;margin:0 auto 22px">' +
            '"People ask me what McQueen Media does. We connect people. Mostly to me."</p>' +
            '<h2>OUR PLATFORMS</h2>' +
            '<div style="display:flex;gap:12px;flex-wrap:wrap">' +
            ['nenjigram', 'shoort'].map(id => {
              const a = N.apps.get(id);
              return '<div style="flex:1;min-width:200px;padding:14px;background:#f7fafd;border:1px solid #e0e8ef;border-radius:8px">' +
                '<img src="' + a.icon + '" style="width:38px;height:38px;object-fit:contain"><br>' +
                '<b>' + esc(a.name) + '</b><div class="muted" style="font-size:12px">' + esc(a.desc) + '</div></div>';
            }).join('') + '</div>' +
            '<h2>CAREERS</h2>' +
            '<p>McQueen Media is not currently hiring. McQueen Media has never been hiring. ' +
            'McQueen Media has forty-one employees, all of whom are named McQueen.</p>',
          footer: '© McQueen Media. Be Seen.™'
        });
      }
    },

    /* ---------- OREGANO ---------- */
    'oregano.nj': {
      title: 'Oregano Networks — Free Software',
      render() {
        return page({
          banner: banner('linear-gradient(135deg,#6f9c0e,#2e4a06)', 'OREGANO NETWORKS',
            'Family Owned. Family Operated.'),
          body:
            '<h1>Free Software For Everybody</h1>' +
            '<p style="font-size:15px">Everything on this page is free. It will always be free. ' +
            'We would never ask you for anything.</p>' +
            '<div style="background:#f0f6e8;border:1px solid #c9dca0;border-radius:8px;padding:14px;margin:16px 0">' +
            '<b>A note on our licence:</b><br>' +
            'If we ever do ask you for something, you will say yes. That is not a condition of the ' +
            'licence. It is simply what will happen.</div>' +
            '<h2>DOWNLOADS</h2>' +
            '<ul style="line-height:2">' +
            '<li><b>Strongbox 1.4</b> — archive utility. Free.</li>' +
            '<li><b>setup_totallyfine.exe</b> — free. (Already in your Downloads folder. You are welcome.)</li>' +
            '<li><b>Oregano Update Assistant</b> — free. Already running.</li>' +
            '</ul>' +
            '<h2>ABOUT US</h2>' +
            '<p>Oregano Networks is a software distribution company headquartered in a restaurant.</p>' +
            '<p>Just a restaurant.</p>' +
            '<p>Nothing else.</p>' +
            '<div style="display:flex;gap:14px;align-items:center;margin-top:18px;background:#f4f8fb;padding:12px;border-radius:8px">' +
            charImg('tony', 66) + charImg('lorenzo', 66) + charImg('rocco', 66) +
            '<div class="muted">Our founders. They are restaurateurs.</div></div>',
          footer: 'Oregano Networks is legally distinct from any other organisation. Legally.'
        });
      }
    },

    /* ---------- A TERRIBLE PERSONAL SITE ---------- */
    'starrpower.nj': {
      title: "STARR'S HOMEPAGE!!!",
      render() {
        return '<div class="web" style="background:#000;color:#0f0;font-family:Comic Sans MS,Tahoma,sans-serif">' +
          '<div style="text-align:center;padding:20px;background:repeating-linear-gradient(45deg,#001a00 0 10px,#000 10px 20px)">' +
          '<div style="font-size:30px;color:#ff0;text-shadow:2px 2px 0 #f0f">★ STARR\'S HOMEPAGE ★</div>' +
          '<div style="color:#0ff;font-size:13px">UNDER CONSTRUCTION SINCE 2019</div>' +
          '<div style="margin-top:8px">' + charImg('starr', 120) + '</div></div>' +
          '<div class="web-pad" style="font-size:14px;line-height:1.9">' +
          '<p style="color:#ff0">WELCOME 2 MY WEBSITE!!!!</p>' +
          '<p>hey!! its me starr. i made this website in web design class. ' +
          'i got an A- because mr computerman said the colors were "an accessibility issue" ' +
          'but i think he just doesnt get it</p>' +
          '<p style="color:#0ff">ABOUT ME:</p>' +
          '<p>- i do theater (LEAD ROLE. every year. gets boring after a while)<br>' +
          '- i am NOT gay<br>' +
          '- i am extremely normal about my friend dean mcqueen<br>' +
          '- my best friend is deegs. he is a totally normal guy<br>' +
          '- i love being super positive!!!</p>' +
          '<p style="color:#f0f">MY FRIENDS:</p>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0">' +
          ['deegs', 'cas', 'spencer', 'elea', 'neen'].map(id =>
            '<div style="text-align:center"><img src="' + N.chars.img(id) + '" style="width:60px;object-fit:contain">' +
            '<div style="font-size:11px;color:#0f0">' + esc(N.chars.name(id)) + '</div></div>').join('') +
          '</div>' +
          '<p style="color:#ff0">GUESTBOOK:</p>' +
          '<div style="background:#001a00;border:1px solid #0f0;padding:10px;font-size:12px">' +
          '<p><b>deegs:</b> good website</p>' +
          '<p><b>spencer:</b> this is the worst thing i have ever seen. real though</p>' +
          '<p><b>elea:</b> starr the colors are actually hurting me</p>' +
          '<p><b>nerd:</b> Your HTML has 41 validation errors. I have attached a corrected version.</p>' +
          '<p><b>spencer:</b> SHUT THE FUCK UP NERD</p>' +
          '<p><b>dean:</b> cool site</p>' +
          '<p><b>starr:</b> DEAN COMMENTED ON MY SITE. DEAN COMMENTED ON MY SITE. ' +
          'everyone be normal. BE NORMAL</p>' +
          '</div>' +
          '<p style="margin-top:20px;color:#666;font-size:11px">this site is best viewed in Skylark 4.0 ' +
          'at 800x600. visitor count: <span style="color:#0f0">000041</span></p>' +
          '</div></div>';
      }
    },

    /* ---------- CONSPIRACY SITE ---------- */
    'thetruth.nj': {
      title: 'THE TRUTH ABOUT NENJAC CITY',
      render() {
        return '<div class="web" style="background:#0d0d10;color:#d8d8d8;font-family:Courier New,monospace">' +
          '<div class="web-pad" style="line-height:1.85;font-size:13px">' +
          '<div style="color:#ff4040;font-size:23px;font-weight:700;letter-spacing:.05em">THE TRUTH ABOUT NENJAC CITY</div>' +
          '<div style="color:#666;font-size:11px;margin-bottom:20px">THEY DO NOT WANT YOU READING THIS. ' +
          'I AM STILL HERE. FOR NOW.</div>' +
          '<p style="color:#ffd23d">FACT 1: THE THEATER HAS PUT ON THE SAME PLAY SINCE 1996.</p>' +
          '<p>Nobody will tell you why. Ask the director. He will say he "decided not to say". ' +
          'That is not an answer. That is a decision.</p>' +
          '<p style="color:#ffd23d">FACT 2: THERE IS A DEVICE IN YOUR COMPUTER THAT NOBODY CAN IDENTIFY.</p>' +
          '<p>Open Redwing Vitals. Look at the process list. There is a process called "unknown". ' +
          'It uses 0% CPU and 0 MB of memory. You cannot end it. There is nothing to end. ' +
          'It has been there since the factory.</p>' +
          '<p style="color:#ffd23d">FACT 3: truncheon.sys STARTS BEFORE THE OPERATING SYSTEM.</p>' +
          '<p>Read your own boot log. C:/System/boot.log. It is right there. It starts before POST. ' +
          'That is not possible. I have written to Molougney four times. ' +
          'They have replied once, and the reply said "stop asking".</p>' +
          '<p style="color:#ffd23d">FACT 4: THE PRINCIPAL.</p>' +
          '<p>Ask anyone at Nenjac High School who the principal is. They will not remember. ' +
          'Not "they will get it wrong" — they will not remember that there IS one. ' +
          'I have a yearbook. He is in the yearbook. HE IS IN THE YEARBOOK.</p>' +
          '<p style="color:#ff4040;margin-top:24px">I am not paranoid. I am the only one taking notes.</p>' +
          '<p style="color:#666;font-size:11px">Last updated: a while ago. If this page stops updating, ' +
          'you know why. Actually you do not. That is the whole problem.</p>' +
          '</div></div>';
      }
    },

    /* ---------- FORUM ---------- */
    'nenjacboards.nj': {
      title: 'The Nenjac Boards',
      render() {
        const post = (who, ts, body) =>
          '<div style="display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #dde5ec">' +
          '<div style="width:74px;text-align:center;flex:0 0 74px">' +
          '<img src="' + N.chars.img(who) + '" style="width:48px;height:48px;object-fit:contain"><br>' +
          '<b style="font-size:11px">' + esc(N.chars.handle(who)) + '</b></div>' +
          '<div style="flex:1"><div class="muted" style="font-size:11px;margin-bottom:4px">' + ts + '</div>' +
          '<div>' + body + '</div></div></div>';
        return page({
          banner: banner('linear-gradient(135deg,#6b5b95,#2f2846)', 'THE NENJAC BOARDS',
            'est. 2003 · be civil (unenforced)'),
          body:
            '<h1 style="font-size:20px">Thread: does anyone else think the theater kids are ' +
            'like... dangerous</h1>' +
            '<div class="muted" style="margin-bottom:10px">/nenjac/ · 412 replies · 8,801 views</div>' +
            post('citizen', '3 days ago',
              'genuine question. i walked past nenjac theater last week and heard what i am ' +
              'fairly confident was a shotgun. is that normal. is that a normal theater thing') +
            post('travis', '3 days ago',
              'thats normal') +
            post('citizen', '3 days ago',
              'ok but is it') +
            post('spencer', '3 days ago',
              'bro theyre fine. we are fine. i am a skull and i am fine') +
            post('elea', '2 days ago',
              'we are not fine but we are not dangerous. those are different things and i need ' +
              'people to understand that') +
            post('nerd', '2 days ago',
              'Statistically, incidents at Nenjac Theater have increased 340% year over year. ' +
              'I have attached the data.') +
            post('spencer', '2 days ago', 'SHUT THE FUCK UP NERD') +
            post('starr', '2 days ago',
              'guys we are SO normal. we are the most normal group in this city. name one ' +
              'thing weve done thats weird. ill wait :)') +
            post('mccormack', '2 days ago',
              'I am not going to name one thing. I am going to close this thread.') +
            post('chief', '1 day ago',
              'McCormack. Do not close the thread. I am reading it. I am taking notes. ' +
              'This is the most productive investigative work this department has done in a decade.') +
            post('mccormack', '1 day ago', 'Chief we have an actual case open') +
            post('chief', '1 day ago', 'And I am solving it. In here.') +
            post('deegs', '22 hours ago',
              'anyway this thread is crazy. we are just normal kids doing normal theater. ' +
              'nothing to see here. locking this in my head personally'),
          footer: 'The Nenjac Boards · Moderated by nobody since 2011'
        });
      }
    },

    /* ---------- WEATHER ---------- */
    'nenjacweather.nj': {
      title: 'Nenjac City Weather',
      render() {
        const days = ['Today', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'];
        return page({
          banner: banner('linear-gradient(135deg,#6fbdf0,#0d4f8b)', 'NENJAC CITY WEATHER',
            'Municipal Meteorological Service'),
          body:
            '<div style="text-align:center;padding:16px 0">' +
            '<div style="font-size:66px;font-weight:300;font-family:Trebuchet MS,sans-serif">18°</div>' +
            '<div style="font-size:16px">Partly Cloudy</div>' +
            '<div class="muted">Feels like 18°. Wind 11 km/h. Humidity 61%.</div></div>' +
            '<div style="display:flex;gap:6px;margin:18px 0">' +
            days.map((d, i) => '<div style="flex:1;text-align:center;background:#f4f8fb;border:1px solid #e0e8ef;' +
              'border-radius:8px;padding:10px 4px"><b style="font-size:12px">' + d + '</b>' +
              '<div style="font-size:22px;margin:4px 0">' + ['⛅', '☀', '⛅', '🌧', '🌧', '☀', '⛅'][i] + '</div>' +
              '<div style="font-size:12px"><b>' + (17 + i) + '°</b> <span class="muted">' + (9 + i) + '°</span></div></div>').join('') +
            '</div>' +
            '<h2>MUNICIPAL ADVISORY</h2>' +
            '<div style="background:#fff6d8;border:1px solid #e0c878;border-radius:8px;padding:14px">' +
            '<b>⚠ ADVISORY IN EFFECT</b><br>' +
            'The Nenjac City Police Department has advised residents that conditions are ' +
            '"good for Cop Tag". The Municipal Meteorological Service has not been consulted ' +
            'on this advisory and does not endorse it.</div>' +
            '<p class="muted" style="margin-top:16px">Forecasts for Nenjac City are accurate to within ' +
            'four degrees and two entire weather systems.</p>',
          footer: 'Nenjac City Municipal Meteorological Service · Est. 1948'
        });
      }
    },

    /* ---------- 404 ---------- */
    '__404': {
      title: 'Site not found',
      render(q) {
        return '<div class="web" style="text-align:center;padding:60px 30px">' +
          '<img src="' + N.chars.img('wondex') + '" style="width:96px;object-fit:contain;opacity:.5">' +
          '<h1 style="margin:14px 0 6px">Site not found</h1>' +
          '<p class="muted">Skylark could not reach <b>' + esc((q && q.url) || '') + '</b>.</p>' +
          '<p class="muted" style="max-width:44ch;margin:14px auto">The Nenjac internet has eleven ' +
          'websites. Wondex indexes all of them. If it is not in Wondex, it is not out there.</p>' +
          '<p style="margin-top:20px">' + link('wondex.nj', 'Go to Wondex') + '</p></div>';
      }
    }
  };

  /* ---------- WIKI ARTICLES ---------- */
  const WIKI = {
    Nenjac_City:
      '<h1>Nenjac City</h1>' +
      '<p><i>Nenjac City</i> is a city. It is the setting of essentially everything, and the ' +
      'origin point of most of it.</p>' +
      '<h2>Government</h2>' +
      '<p>Nenjac City is governed by a Mayor, who is technically in charge, and a Chief of Police, ' +
      'who is actually in charge. The Mayor has issued eleven public statements confirming that he ' +
      'is the Mayor. The Chief has never disputed this and has never once acted as though it were true.</p>' +
      '<h2>Landmarks</h2><ul>' +
      '<li><b>Nenjac Theater</b> — closed for repairs. See ' + link('nenjacwiki.nj?article=Nenjac_Theater', 'Nenjac Theater') + '.</li>' +
      '<li><b>Nenjac High School</b> — staffed by teachers named after the subjects they teach.</li>' +
      '<li><b>Molougney Tower</b> — the tallest building in the city and the only one with a lift.</li>' +
      '<li><b>The rehab centre on Fourth Street</b> — opened directly across from a known mob base. ' +
      'Municipal planning has declined to comment.</li></ul>' +
      '<h2>Crime</h2>' +
      '<p>Crime in Nenjac City is officially at an all-time low. This statistic is compiled by the ' +
      'Nenjac City Police Department, which also compiles the list of what counts as a crime.</p>' +
      '<h2>See also</h2><ul>' +
      '<li>' + link('nenjacwiki.nj?article=The_Chief', 'The Chief') + '</li>' +
      '<li>' + link('nenjacwiki.nj?article=Molougney_Microsystems', 'Molougney Microsystems') + '</li>' +
      '<li>' + link('nenjacwiki.nj?article=NenjacOS', 'NenjacOS') + '</li></ul>',

    Nenjac_Theater:
      '<h1>Nenjac Theater</h1>' +
      '<div style="float:right;width:190px;margin:0 0 12px 16px;background:#f4f8fb;border:1px solid #dde5ec;' +
      'border-radius:8px;padding:10px;font-size:12px">' +
      '<img src="assets/backgrounds/nenjac-theater-exterior.jpg" style="width:100%;border-radius:4px">' +
      '<b>Nenjac Theater</b><br>Est. 1961<br>Director: W. Outt<br>Status: <span style="color:#b3141c">Closed for repairs</span></div>' +
      '<p><i>Nenjac Theater</i> is a community theater. It has staged the same production, ' +
      '"A Night To Remember", every year since 1996.</p>' +
      '<h2>The 1996 season</h2>' +
      '<p>The 1996 production of "A Night To Remember" was performed once. The remainder of the ' +
      'season was cancelled and the theater closed for repairs. No public record of the reason exists. ' +
      'Director Warren Outt has directed every season since and has declined to discuss 1996 in ' +
      'all recorded interviews.<sup>[citation needed]</sup></p>' +
      '<h2>Structural damage</h2>' +
      '<p>The theater sustains structural damage at an average rate of 3.8 incidents per quarter. ' +
      'Causes on record include: a lighting board fire (twice), a shotgun, an unspecified event ' +
      'in the prop closet, and "Travis".</p>' +
      '<h2>Company</h2>' +
      '<p>The current company includes ' + link('nenjacwiki.nj?article=Starr', 'Starr') + ', ' +
      link('nenjacwiki.nj?article=Deegs', 'Deegs') + ', Cas, Spencer, Elea, Neen, Travis Corbin, ' +
      'and Dean McQueen.</p>',

    The_Chief:
      '<h1>The Chief</h1>' +
      '<div style="float:right;width:170px;margin:0 0 12px 16px;text-align:center">' +
      '<img src="' + N.chars.img('chief') + '" style="width:130px;object-fit:contain"></div>' +
      '<p><i>The Chief</i> is the Chief of Police of Nenjac City. His given name does not appear ' +
      'in any municipal record.</p>' +
      '<h2>Policing philosophy</h2>' +
      '<p>The Chief has described his approach as "thorough". Independent observers have described ' +
      'it using other words. He is the founder of Cop Tag, a mandatory community engagement ' +
      'programme in which he is "it".</p>' +
      '<h2>Relationship with Deputy McCormack</h2>' +
      '<p>The Chief works closely with ' + link('nenjacwiki.nj?article=Deputy_McCormack', 'Deputy McCormack') +
      ', whom he has publicly described as "the only thing in the world I almost consider human. Almost."</p>' +
      '<h2>Relationship with M. Molougney</h2>' +
      '<p>The Chief has assaulted Molougney Microsystems CEO M. Molougney at municipal gatherings ' +
      'on approximately a weekly basis since 2011. No charges have ever been filed. ' +
      'Mr. Molougney has declined to comment forty-one times.</p>',

    Deputy_McCormack:
      '<h1>Deputy McCormack</h1>' +
      '<p><i>Deputy McCormack</i> is a deputy with the Nenjac City Police Department. ' +
      'He is widely regarded as the worst police officer in Nenjac City, a description he has ' +
      'not disputed.</p>' +
      '<h2>Career</h2>' +
      '<p>McCormack has served under the Chief for his entire career. He has filed eleven requests ' +
      'for leave. All eleven have been denied.</p>' +
      '<h2>Personal life</h2>' +
      '<p>This section has been repeatedly edited and reverted. It currently reads, in full:</p>' +
      '<blockquote style="border-left:4px solid #d8e3ec;margin:10px 0;padding:6px 14px;color:#6b7f92">' +
      'He had a family.</blockquote>' +
      '<p class="muted">This article is protected from editing.</p>',

    Molougney_Microsystems:
      '<h1>Molougney Microsystems</h1>' +
      '<p><i>Molougney Microsystems</i> is a technology company headquartered in Molougney Tower, ' +
      'Downtown Nenjac City. Founded in 1978, it produces ' + link('nenjacwiki.nj?article=NenjacOS', 'NenjacOS') +
      ' and roughly forty percent of the software running on it.</p>' +
      '<h2>History</h2>' +
      '<p>Founded in a garage by the Molougney family. Led since 1994 by M. Molougney, the ' +
      'wealthiest individual in Nenjac City.</p>' +
      '<h2>NenjacOS ME</h2>' +
      '<p>In 1999 the company released NenjacOS ME "Molougney Edition", named after its CEO. ' +
      'It is widely regarded as the worst thing to happen to Nenjac City, a city in which a ' +
      'quadruple homicide once occurred at a dinner table. Molougney Microsystems does not comment ' +
      'on NenjacOS ME and would like to move forward.</p>' +
      '<h2>Corporate culture</h2>' +
      '<p>The Quality Assurance department has been vacant since 1999.</p>',

    NenjacOS:
      '<h1>NenjacOS</h1>' +
      '<p><i>NenjacOS</i> is an operating system developed by Molougney Microsystems. ' +
      'The current release is version 7, codenamed "Bluefield".</p>' +
      '<h2>Version history</h2><ul>' +
      N.lore.RELEASES.map(r => '<li><b>' + esc(r.name) + '</b> (' + r.year + ') — ' + esc(r.note) + '</li>').join('') +
      '</ul>' +
      '<h2>Bundled software</h2>' +
      '<p>NenjacOS ships with a security suite, Truncheon Guard, published by the Nenjac City ' +
      'Police Department. It cannot be uninstalled or disabled. Molougney Microsystems has ' +
      'stated that this arrangement was "not our choice".</p>' +
      '<h2>Unknown Device</h2>' +
      '<p>Every NenjacOS machine reports an unidentified device on bus 0, slot 7. It has no driver, ' +
      'no vendor ID, and no function. It has been present since the factory on every unit ever ' +
      'shipped. Molougney has declined to comment.</p>',

    Starr:
      '<h1>Starr</h1>' +
      '<div style="float:right;width:150px;margin:0 0 12px 16px;text-align:center">' +
      '<img src="' + N.chars.img('starr') + '" style="width:110px;object-fit:contain"></div>' +
      '<p><i>Starr</i> is a member of the Nenjac Theater company. He is a piece of lined paper.</p>' +
      '<h2>Theater</h2>' +
      '<p>Starr has received the lead role in every Nenjac Theater production he has auditioned for. ' +
      'He has described this as "boring after a while" in each of the last three years.</p>' +
      '<h2>Personal life</h2>' +
      '<p>Starr maintains that he is not gay. He has also stated, on record, that Dean McQueen is ' +
      '"super fucking hot". Both statements appear in the same conversation.</p>' +
      '<p class="muted">This section has been flagged for tone.</p>',

    Deegs:
      '<h1>Deegs</h1>' +
      '<div style="float:right;width:150px;margin:0 0 12px 16px;text-align:center">' +
      '<img src="' + N.chars.img('deegs') + '" style="width:110px;object-fit:contain"></div>' +
      '<p><i>Deegs</i> is a member of the Nenjac Theater company and a cheeseburger. He is best ' +
      'friends with ' + link('nenjacwiki.nj?article=Starr', 'Starr') + '.</p>' +
      '<h2>Personality</h2>' +
      '<p>Deegs is widely regarded as normal.</p>' +
      '<h2>Sleep</h2>' +
      '<p>Deegs has reported that he sleepwalks. He has further reported that other aspects of his ' +
      'daily life have "made their way into" his sleep.</p>' +
      '<p class="muted">The remainder of this section has been removed pending review.</p>' +
      '<h2>See also</h2><ul><li>Heisenburger <span class="muted">(no relation)</span></li></ul>'
  };

  /* ---------- Wondex search ---------- */
  function wondexResults(q) {
    const query = String(q).toLowerCase().trim();
    const index = [
      { url: 'nenjacwiki.nj', t: 'Nenjac Wiki — Nenjac City', d: 'The free encyclopedia that anyone can edit, and several people should not.', k: 'nenjac city wiki encyclopedia history' },
      { url: 'ncpd.nj', t: 'Nenjac City Police Department', d: 'To Protect. And. Official department site. Cop Tag schedule inside.', k: 'police chief cop tag mccormack law truncheon' },
      { url: 'nenjactheater.nj', t: 'Nenjac Theater', d: 'Est. 1961. Currently closed for repairs. Auditions Monday.', k: 'theater warren outt starr deegs play auditions drama' },
      { url: 'molougney.nj', t: 'Molougney Microsystems', d: 'One Step Ahead.™ Makers of NenjacOS.', k: 'molougney nenjacos software computer monoleg company' },
      { url: 'nenjacnews.nj', t: 'The Nenjac City Herald', d: 'All The News We Are Allowed To Print. Founded 1902.', k: 'news herald newspaper current events' },
      { url: 'mcqueen.nj', t: 'McQueen Media', d: 'Be Seen. Nenjigram and Shoort. Founded by Dean McQueen.', k: 'mcqueen dean social media nenjigram shoort' },
      { url: 'oregano.nj', t: 'Oregano Networks — Free Software', d: 'Family Owned. Family Operated. Everything is free.', k: 'oregano free software download morelli mafia strongbox' },
      { url: 'starrpower.nj', t: "STARR'S HOMEPAGE!!!", d: 'UNDER CONSTRUCTION SINCE 2019. Visitor count: 000041.', k: 'starr homepage personal website guestbook' },
      { url: 'thetruth.nj', t: 'THE TRUTH ABOUT NENJAC CITY', d: 'THEY DO NOT WANT YOU READING THIS.', k: 'truth conspiracy unknown device truncheon principal theater 1996' },
      { url: 'nenjacboards.nj', t: 'The Nenjac Boards', d: 'est. 2003 · be civil (unenforced)', k: 'forum boards discussion thread theater kids dangerous' },
      { url: 'nenjacweather.nj', t: 'Nenjac City Weather', d: 'Municipal Meteorological Service. Advisory in effect.', k: 'weather forecast temperature rain advisory' }
    ];
    const hits = query
      ? index.filter(s => (s.t + ' ' + s.d + ' ' + s.k).toLowerCase().indexOf(query) > -1)
      : index;

    return page({
      banner: '<div style="background:linear-gradient(180deg,#fff,#eaf3fb);padding:12px 24px;' +
        'border-bottom:1px solid #d8e3ec;display:flex;gap:14px;align-items:center">' +
        '<img src="' + N.chars.img('wondex') + '" style="width:34px;object-fit:contain">' +
        '<div style="font-size:24px;font-weight:700;color:#1f6fbe;font-family:Trebuchet MS,sans-serif">Wondex</div>' +
        '<form data-search style="flex:1;display:flex;gap:8px;max-width:420px">' +
        '<input class="nj-input" name="q" value="' + esc(query) + '" style="flex:1" autocomplete="off">' +
        '<button class="nj-btn" type="submit">Wonder</button></form></div>',
      body:
        '<div class="muted" style="margin-bottom:14px">About ' + hits.length +
        ' result' + (hits.length === 1 ? '' : 's') + ' (0.0' + (1 + hits.length) + ' seconds). ' +
        'Wondex indexes all 11 websites on the Nenjac internet.</div>' +
        (hits.length ? hits.map(s =>
          '<div style="margin-bottom:20px">' +
          '<div style="font-size:11px;color:#3c8a15">' + esc(s.url) + '</div>' +
          '<div style="font-size:17px;margin:1px 0 3px">' + link(s.url, s.t) + '</div>' +
          '<div style="font-size:13px;color:#4a5c6e">' + esc(s.d) + '</div></div>').join('')
          : '<div style="padding:30px 0;text-align:center"><p><b>No results for “' + esc(query) + '”.</b></p>' +
            '<p class="muted">Wondex has checked all eleven websites. It was quick.</p></div>'),
      footer: 'Wondex Corporation · What Do You Wonder? · Indexing since 1998'
    });
  }

  N.web = {
    SITES, WIKI,
    /** Resolve a URL to { title, html }. */
    visit(url) {
      const clean = String(url).replace(/^https?:\/\//i, '').replace(/\/$/, '');
      const qi = clean.indexOf('?');
      const host = (qi < 0 ? clean : clean.slice(0, qi)).toLowerCase();
      const query = {};
      if (qi > -1) {
        clean.slice(qi + 1).split('&').forEach(pair => {
          const [k, v] = pair.split('=');
          query[decodeURIComponent(k)] = decodeURIComponent((v || '').replace(/\+/g, ' '));
        });
      }
      const site = SITES[host];
      if (!site) return { title: 'Site not found', html: SITES.__404.render({ url: clean }) };
      return { title: site.title, html: site.render(query) };
    },
    list: () => Object.keys(SITES).filter(k => k.indexOf('__') !== 0)
  };

})(window.N = window.N || {});
