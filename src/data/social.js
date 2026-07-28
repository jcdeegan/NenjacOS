/* ============================================================
   NenjacOS — SOCIAL CONTENT
   Posts, chats, videos and music from the Nenjac Universe.
   ------------------------------------------------------------
   Characters behave consistently with canon:
     Starr   — relentless positivity, in denial, obsessed with Dean
     Deegs   — normal on the surface, alarming underneath
     Cas     — lowercase, chill, "peak"
     Spencer — brainrot, "real", calls everyone ballsacks
     Elea    — chatty, energy drinks, the only realist
     Warren  — exhausted, permissive, terrible role model
     Chief   — enthusiastic municipal violence
     Dean    — himself, mostly
     Nerd    — correct, unwanted
   ============================================================ */
(function (N) {
  'use strict';

  const HOUR = 3600000, DAY = 86400000;
  const t = h => Date.now() - h * HOUR;

  /* ================= NENJIGRAM ================= */
  const NENJIGRAM = [
    {
      by: 'dean', ts: t(2),
      media: { type: 'char', id: 'dean' },
      cap: 'no caption needed',
      likes: 412,
      comments: [
        ['starr', 'YOOO looking good man!! not in a weird way. normal way. bro way'],
        ['cdgirl', '😍😍😍'],
        ['deegs', 'the theater has a $0 budget and this guy owns four mirrors'],
        ['spencer', 'real']
      ]
    },
    {
      by: 'starr', ts: t(5),
      media: { type: 'bg', src: 'assets/backgrounds/nenjac-theater-exterior.jpg' },
      cap: 'ANOTHER opening night!! got the lead AGAIN (gets boring after a while) 🎭',
      likes: 88,
      comments: [
        ['elea', 'you have said this exact sentence for three years'],
        ['starr', 'and it has been true for three years'],
        ['warren', 'Please stop tagging the theater in things.'],
        ['cas', 'yooo congrats kid']
      ]
    },
    {
      by: 'cas', ts: t(9),
      media: { type: 'char', id: 'cas' },
      cap: 'guitar lesson number 412. still not good. still going.',
      likes: 156,
      comments: [
        ['spencer', 'bro you ARE a guitar'],
        ['cas', 'and yet'],
        ['nerd', 'Technically that makes you uniquely qualified.'],
        ['spencer', 'SHUT THE FUCK UP NERD'],
        ['cas', 'nah he cooked']
      ]
    },
    {
      by: 'elea', ts: t(14),
      media: { type: 'char', id: 'elea' },
      cap: 'day 40 of the energy drink. i can hear colours. i can see the number 7.',
      likes: 203,
      comments: [
        ['deegs', 'is this a cry for help'],
        ['elea', 'its a cry for another one'],
        ['drdoctor', 'Please come in for a consultation.'],
        ['elea', 'no']
      ]
    },
    {
      by: 'spencer', ts: t(20),
      media: { type: 'char', id: 'spencer' },
      cap: 'gm ballsacks 💀',
      likes: 341,
      comments: [
        ['starr', 'good morning spencer!!'],
        ['spencer', 'real'],
        ['elea', 'it is 4pm']
      ]
    },
    {
      by: 'travis', ts: t(26),
      media: { type: 'prop', src: 'assets/props/pickup-truck.png' },
      cap: 'she runs again boys 🇺🇸🇺🇸 nothing a weekend and zero training cant fix',
      likes: 97,
      comments: [
        ['starr', 'LETS GOOO travis!!'],
        ['deegs', 'I hope it explodes'],
        ['travis', 'love you too deegs'],
        ['deegs', 'I meant that']
      ]
    },
    {
      by: 'chief', ts: t(31),
      media: { type: 'prop', src: 'assets/props/truncheon.png' },
      cap: 'NEW EQUIPMENT DAY. citizens of nenjac city: behave.',
      likes: 12,
      comments: [
        ['monoleg', 'oh good'],
        ['chief', 'MOLOUGNEY'],
        ['monoleg', 'i regret commenting'],
        ['mccormack', 'Chief please stop posting from the department account']
      ]
    },
    {
      by: 'warren', ts: t(38),
      media: { type: 'bg', src: 'assets/backgrounds/theater-lobby.jpg' },
      cap: 'Theater is closed for repairs. Again. Do not come here. I mean it this time.',
      likes: 24,
      comments: [
        ['spencer', 'what happened'],
        ['warren', 'I have decided not to say.'],
        ['deegs', 'good call'],
        ['warren', 'I did not like that you said that.']
      ]
    },
    {
      by: 'deegs', ts: t(46),
      media: { type: 'char', id: 'deegs' },
      cap: 'normal day. normal night. slept great. no notes.',
      likes: 134,
      comments: [
        ['starr', 'love that for you buddy!!'],
        ['elea', 'why does this read like an alibi'],
        ['deegs', 'haha what'],
        ['elea', 'nothing']
      ]
    },
    {
      by: 'bananinem', ts: t(54),
      media: { type: 'char', id: 'bananinem' },
      cap: 'NEW SINGLE OUT NOW. it is about bananas. it is not a metaphor. stop asking.',
      likes: 8842,
      comments: [
        ['cas', 'yooo its actually kinda hard tho'],
        ['spencer', 'BANANINEM IN MY CITY'],
        ['warren', 'Thank you for the grant.']
      ]
    },
    {
      by: 'tony', ts: t(62),
      media: { type: 'char', id: 'tony' },
      cap: 'Family dinner. Everyone came. Everyone left.',
      likes: 271,
      comments: [
        ['lorenzo', 'YEAH!! GREAT DINNER BOSS!!'],
        ['rocco', '(grunts)'],
        ['lorenzo', 'yeah you said it rocco'],
        ['gianni', 'You did great, boss. I mean it. You did… great.'],
        ['tony', 'Gianni.']
      ]
    },
    {
      by: 'nerd', ts: t(70),
      media: { type: 'char', id: 'nerd' },
      cap: 'I have corrected an error in the rehearsal schedule. The corrected version is attached. ' +
           'This is the fourth time I have done this.',
      likes: 3,
      comments: [
        ['spencer', 'SHUT THE FUCK UP NERD'],
        ['elea', 'he is right though'],
        ['spencer', 'yeah but still']
      ]
    },
    {
      by: 'monoleg', ts: t(80),
      media: { type: 'char', id: 'monoleg' },
      cap: 'Molougney Microsystems reports its fourteenth consecutive record quarter. ' +
           'I was assaulted at a town meeting on Tuesday. Both things are true.',
      likes: 1904,
      comments: [
        ['chief', 'IT WAS MONDAY'],
        ['monoleg', 'it was tuesday'],
        ['chief', 'I DO IT SO OFTEN I LOSE TRACK, THAT IS FAIR']
      ]
    },
    {
      by: 'neen', ts: t(90),
      media: { type: 'char', id: 'neen' },
      cap: '',
      likes: 666,
      comments: [
        ['starr', 'i felt that one'],
        ['cas', 'yeah me too'],
        ['deegs', 'we all did'],
        ['elea', 'can we PLEASE talk about how neen posts nothing and we all understand it']
      ]
    }
  ];

  /* ================= BLABBER ================= */
  const BLABBER_CHANNELS = [
    {
      id: 'theater', name: 'nenjac-theater', topic: 'the group chat. warren is in here. remember that.',
      messages: [
        ['warren', t(30), 'Rehearsal Thursday. Not Wednesday. Thursday.'],
        ['nerd', t(30), 'That is what I said. On Monday. In this channel.'],
        ['spencer', t(30), 'SHUT THE FUCK UP NERD'],
        ['nerd', t(29.9), 'I am simply establishing a timeline.'],
        ['starr', t(28), 'GUYS. GUYS. i have an idea'],
        ['elea', t(28), 'no'],
        ['starr', t(28), 'you dont even know what it is'],
        ['elea', t(27.9), 'starr the last three ideas were: solve a murder, start a band, and solve a different murder'],
        ['starr', t(27.8), 'ok so this one is ALSO a murder but hear me out'],
        ['cas', t(27), 'yooo peak idea kid'],
        ['starr', t(27), 'THANK YOU CAS'],
        ['deegs', t(26), 'which murder'],
        ['starr', t(26), 'ANY of them! this city has SO many! its like a buffet!'],
        ['deegs', t(25.9), 'right. right yeah. haha. which one specifically though'],
        ['elea', t(25), 'why do you always do this'],
        ['deegs', t(25), 'do what'],
        ['elea', t(24.9), 'that'],
        ['spencer', t(20), 'gm ballsacks'],
        ['starr', t(19), 'GOOD MORNING SPENCER'],
        ['elea', t(19), 'it is 4pm'],
        ['spencer', t(18), 'real'],
        ['travis', t(12), 'boys the truck is fixed'],
        ['deegs', t(12), 'unfortunate'],
        ['travis', t(11.9), 'deegs one day me and you are gonna sit down and work this out'],
        ['deegs', t(11.8), 'one day yeah'],
        ['travis', t(11.7), '🇺🇸'],
        ['warren', t(6), 'Theater is closed. Do not come here.'],
        ['spencer', t(5.9), 'what happened'],
        ['warren', t(5.8), 'I have decided not to say.'],
        ['cas', t(5), 'yooo did the thing in the prop closet finally do something'],
        ['warren', t(4.9), 'Cas.'],
        ['cas', t(4.8), 'sorry'],
        ['starr', t(2), 'ok well since the theater is closed. movie night at my place?'],
        ['starr', t(2), 'DEAN if youre reading this youre invited. casually. its a casual invite'],
        ['elea', t(1.9), 'starr'],
        ['starr', t(1.9), 'WHAT'],
        ['elea', t(1.8), 'nothing. nothing man. see you at movie night'],
        ['neen', t(1), '…'],
        ['spencer', t(0.9), 'yeah neen makes a good point actually']
      ]
    },
    {
      id: 'general', name: 'nenjac-city', topic: 'city-wide. the chief has admin. we have asked.',
      messages: [
        ['chief', t(48), 'ATTENTION CITIZENS. I have joined your chat application.'],
        ['monoleg', t(47.9), 'how'],
        ['chief', t(47.8), 'MOLOUGNEY.'],
        ['monoleg', t(47.7), 'i am going to log off'],
        ['chief', t(47), 'A REMINDER: Cop Tag is scheduled for this afternoon. You are not "it".'],
        ['mccormack', t(46), 'Chief, we talked about using official channels for this.'],
        ['chief', t(45.9), 'McCormack. Good. You are here. Bring the rifles.'],
        ['mccormack', t(45.8), 'It is a chat application, Chief.'],
        ['chief', t(45.7), 'BRING THEM ANYWAY.'],
        ['mayor', t(40), 'Hello everyone. As Mayor, I would like to formally—'],
        ['chief', t(39.9), 'Nobody is reading that.'],
        ['mayor', t(39.8), 'I am the Mayor.'],
        ['chief', t(39.7), 'And I am touched that you still believe that.'],
        ['drdoctor', t(30), 'Reminder: Nenjac General is at capacity following the town square meeting.'],
        ['monoleg', t(29.9), 'i was at that meeting'],
        ['drdoctor', t(29.8), 'I know. I treated you.'],
        ['monoleg', t(29.7), 'right'],
        ['bananinem', t(14), 'new single out now 🍌'],
        ['spencer', t(13.9), 'BANANINEM IS IN THE CHAT'],
        ['chief', t(13.8), 'Nobody is above the law, Bananinem.'],
        ['bananinem', t(13.7), 'i literally just posted a song'],
        ['chief', t(13.6), 'And I will be listening to it. Closely.']
      ]
    },
    {
      id: 'morelli', name: 'family-business', topic: 'nothing illegal is discussed here.',
      messages: [
        ['tony', t(36), 'Nothing illegal is to be discussed in this channel.'],
        ['lorenzo', t(35.9), 'YEAH!! NOTHING ILLEGAL BOSS!!'],
        ['tony', t(35.8), 'Lorenzo. Lower case.'],
        ['lorenzo', t(35.7), 'yeah!! nothing illegal boss!!'],
        ['tony', t(35.6), 'Better.'],
        ['rocco', t(34), '(grunt)'],
        ['lorenzo', t(33.9), 'rocco says the thing is handled'],
        ['tony', t(33.8), 'What thing.'],
        ['lorenzo', t(33.7), 'the thing we are not discussing in this channel'],
        ['tony', t(33.6), 'Good. Do not discuss it again.'],
        ['gianni', t(30), 'Hey boss — great work everyone. Really. Whatever it was. You all did… fine.'],
        ['tony', t(29.9), 'Gianni.'],
        ['gianni', t(29.8), 'Sorry, Don Morelli.'],
        ['valentina', t(20), 'Are we seriously running the family through a group chat.'],
        ['tony', t(19.9), 'It is encrypted.'],
        ['valentina', t(19.8), 'It is made by Molougney. Nothing they make is encrypted.'],
        ['tony', t(19.7), '…Lorenzo, close the channel.'],
        ['lorenzo', t(19.6), 'ON IT BOSS'],
        ['lorenzo', t(19.5), 'how do i close a channel'],
        ['valentina', t(19.4), 'and there it is']
      ]
    }
  ];

  /* ================= SHOORT ================= */
  const SHOORT = [
    { by: 'spencer', cap: 'ballsacks 💀 #real #nenjac', likes: '412K', comments: '9,201', sound: 'original sound — spencerskull' },
    { by: 'cas', cap: 'guitar lesson 412 (i am a guitar)', likes: '1.1M', comments: '44K', sound: 'original sound — caszz' },
    { by: 'starr', cap: 'POV: you get the lead role AGAIN 🎭 (gets boring after a while)', likes: '88K', comments: '2,104', sound: 'nenjac theme — Nenjac Theater' },
    { by: 'elea', cap: 'day 40. i can see the number 7.', likes: '640K', comments: '31K', sound: 'original sound — eleaaa' },
    { by: 'chief', cap: 'COP TAG. YOU ARE NOT IT. RUN.', likes: '2', comments: '0', sound: 'original sound — chief' },
    { by: 'deegs', cap: 'normal night routine ✌️ nothing weird', likes: '134K', comments: '8,442', sound: 'original sound — deegs' },
    { by: 'lorenzo', cap: 'BOSS SAID MAKE A SHOORT SO I MADE A SHOORT', likes: '77K', comments: '1,203', sound: 'original sound — lorenzo' },
    { by: 'bananinem', cap: 'new single. it is about bananas. IT IS NOT A METAPHOR', likes: '4.2M', comments: '201K', sound: 'PEEL (feat. nobody) — Bananinem' },
    { by: 'travis', cap: 'she runs 🇺🇸', likes: '97K', comments: '4,110', sound: 'original sound — travisc_1776' },
    { by: 'nerd', cap: 'A correction to a previous video', likes: '11', comments: '3', sound: 'original sound — actually_nerd' },
    { by: 'monoleg', cap: 'Molougney Microsystems Q4 earnings call highlights', likes: '203', comments: '18', sound: 'original sound — m.molougney' },
    { by: 'warren', cap: '', likes: '9', comments: '1', sound: 'original sound — directorwarren' },
    { by: 'neen', cap: '', likes: '666K', comments: '66K', sound: '—' },
    { by: 'dean', cap: 'just woke up like this', likes: '3.1M', comments: '412K', sound: 'original sound — deanmcqueen' },
    { by: 'rocco', cap: '', likes: '88K', comments: '2', sound: 'original sound — rocco' },
    /* the real video asset from the show */
    { by: 'starr', cap: 'shoort', likes: '512K', comments: '19K', sound: 'nenjac theme',
      video: 'assets/audio/shoort.mp4' }
  ];

  /* ================= LOUDMOUTH ================= */
  const LOUDMOUTH = [
    {
      album: 'Nenjac Theater — Original Cast Recording', artist: 'Nenjac Theater Company',
      art: 'starr', year: 2024,
      tracks: [
        { t: 'Opening Night (Again)', d: '3:12', src: 'assets/audio/theme.mp3' },
        { t: 'I Love Being Super Positive', d: '2:48' },
        { t: 'Warren’s Tale', d: '4:31' },
        { t: 'It’s Different Today', d: '3:05' },
        { t: 'Curtain (Outro)', d: '1:54', src: 'assets/audio/outro.wav' }
      ]
    },
    {
      album: 'ATTENTION CITIZENS', artist: 'The Chief', art: 'chief', year: 2023,
      tracks: [
        { t: 'Attention Citizens', d: '2:02' },
        { t: 'Cop Tag', d: '3:44' },
        { t: 'Be Less Evil (Rejected)', d: '2:59' },
        { t: 'Sleep With One Eye Open', d: '5:12' },
        { t: 'Dinner', d: '6:40' }
      ]
    },
    {
      album: 'PEEL', artist: 'Bananinem', art: 'bananinem', year: 2025,
      tracks: [
        { t: 'PEEL', d: '2:51' },
        { t: 'Not A Metaphor', d: '3:18' },
        { t: 'Bunch', d: '2:33' },
        { t: 'Slip', d: '3:59' },
        { t: 'The Grant (Interlude)', d: '0:48' }
      ]
    },
    {
      album: 'Family Business', artist: 'The Morelli Family', art: 'tony', year: 2022,
      tracks: [
        { t: 'Mafia Song', d: '3:33' },
        { t: 'Honorable', d: '4:02' },
        { t: 'Rocco’s Theme (Instrumental)', d: '2:14' },
        { t: 'Yeah!! (Lorenzo’s Interlude)', d: '0:31' },
        { t: 'The Cartel Episode', d: '5:05' }
      ]
    },
    {
      album: 'lowercase', artist: 'cas', art: 'cas', year: 2025,
      tracks: [
        { t: 'lesson 412', d: '3:21' },
        { t: 'peak', d: '2:44' },
        { t: 'speedy', d: '1:58' },
        { t: 'yooo', d: '3:36' }
      ]
    }
  ];

  /* ================= POSTMARK (email) ================= */
  const MAIL = [
    {
      from: 'Molougney Microsystems', addr: 'noreply@molougney.nj', ts: t(1), unread: true,
      subject: 'Welcome to NenjacOS 7 “Bluefield”',
      body: 'Thank you for choosing NenjacOS.\n\n' +
        'Your Molougney Aerodesk 4400-XL is now registered. Your warranty covers manufacturing defects ' +
        'for ninety (90) days. It does not cover fire, flood, theft, structural collapse, police action, ' +
        'mob action, or "the thing that happened at the theater".\n\n' +
        'Molougney Microsystems does not offer telephone support.\n' +
        'Molougney Microsystems does not offer email support.\n' +
        'Please do not reply to this email. We will not see it.\n\n' +
        'One Step Ahead.™'
    },
    {
      from: 'Starr', addr: 'starrpower@nenjac.nj', ts: t(3), unread: true, character: 'starr',
      subject: 'YOOOO NEW COMPUTER',
      body: 'ok so first of all congrats on the computer!! second of all i need a favor\n\n' +
        'so you know how i do the lighting board at the theater. and you know how last time the ' +
        'lighting board caught fire. and you know how warren said if it happened again he would ' +
        '"simply allow the building to burn"\n\n' +
        'it happened again\n\n' +
        'anyway if warren asks, you were with me all night and we were doing homework. ' +
        'you dont even have to lie really. we WILL do homework. eventually\n\n' +
        '- starr\n\n' +
        'ps. if you see dean tell him i said nothing. do not bring me up at all. be normal about it'
    },
    {
      from: 'W. Outt', addr: 'director@nenjactheater.nj', ts: t(7), unread: true, character: 'warren',
      subject: 'The lighting board',
      body: 'I know.\n\n' +
        'I am not angry. I want to be clear about that, because everyone keeps asking if I am angry ' +
        'and the honest answer is that I have not been angry since 1996 and I am not starting now.\n\n' +
        'Rehearsal is Thursday. Bring a pencil.\n\n' +
        'W.'
    },
    {
      from: 'Nenjac City Police Department', addr: 'chief@ncpd.nj', ts: t(11), unread: true, character: 'chief',
      subject: 'FRIENDLY NEIGHBOURHOOD CHECK-IN',
      body: 'CITIZEN.\n\n' +
        'This is a routine, friendly, non-threatening check-in from your Chief of Police.\n\n' +
        'It has come to my attention that you have recently acquired a computer. Good. Computers are ' +
        'excellent for record-keeping, and I am a great admirer of records.\n\n' +
        'Truncheon Guard has been pre-installed on your machine at no cost to you. Do not attempt to ' +
        'remove it. You will not succeed, and I will find the attempt personally hurtful.\n\n' +
        'Sleep well. I am scouring the streets like a polar bear on a puppy farm.\n\n' +
        'THE CHIEF'
    },
    {
      from: 'Deputy McCormack', addr: 'mccormack@ncpd.nj', ts: t(19), character: 'mccormack',
      subject: 'please disregard the previous email',
      body: 'Please disregard the previous email.\n\n' +
        'The Chief has been asked repeatedly not to contact residents directly. He has been asked by ' +
        'me, by the Mayor, and by a judge. He has outlived two of those three.\n\n' +
        'If you need anything from the department, contact me. I will not be able to help, but I will ' +
        'try, and lately that has been the best I have got.\n\n' +
        'Dep. McCormack'
    },
    {
      from: 'Oregano Networks', addr: 'family@oregano.nj', ts: t(28),
      subject: 'A gift for you',
      body: 'Friend,\n\n' +
        'You downloaded software from us. We noticed. We notice everything, in a warm way.\n\n' +
        'Please accept this email as a token of our appreciation. There is nothing attached. The email ' +
        'IS the gift. We wanted you to know that we are thinking of you.\n\n' +
        'You do not owe us anything.\n\n' +
        'You will never owe us anything.\n\n' +
        'Unless.\n\n' +
        '— Oregano Networks. Family Owned. Family Operated.'
    },
    {
      from: 'Quotient Labs', addr: 'nerd@quotient.nj', ts: t(34), character: 'nerd',
      subject: 'Abacus 9.0.0 — Release Notes',
      body: 'Release notes for Abacus 9.0.0:\n\n' +
        'It was already correct. I made it correct differently.\n\n' +
        '—\n\n' +
        'Additional note, appended after feedback: several users have written to say that these ' +
        'release notes are "not helpful" and "sort of hostile". I have reviewed the notes. ' +
        'The notes are accurate.\n\n' +
        'I have not changed the notes.'
    },
    {
      from: 'The Depot', addr: 'depot@molougney.nj', ts: t(44),
      subject: 'New this week in The Depot',
      body: 'NEW AND UPDATED\n\n' +
        '  Chroma Deluxe 8.1 — Rainbarrel Interactive\n' +
        '  Sixstring 4.0 — Amp & Ash Audio\n' +
        '  Cop Tag 1.0 — Truncheon Digital Division\n' +
        '  Sandbar Paint 95 — Molougney (Legacy)\n\n' +
        'Somebody has to look at it.\n\n' +
        '— The Depot'
    },
    {
      from: 'Molougney Microsystems', addr: 'legal@molougney.nj', ts: t(72),
      subject: 'Re: NenjacOS ME',
      body: 'We have received your enquiry regarding NenjacOS ME "Molougney Edition".\n\n' +
        'Molougney Microsystems does not comment on NenjacOS ME.\n' +
        'Molougney Microsystems has never commented on NenjacOS ME.\n' +
        'Molougney Microsystems would like to move forward.\n\n' +
        'We are so sorry.\n\n' +
        '— Molougney Legal'
    }
  ];

  N.social = { NENJIGRAM, BLABBER_CHANNELS, SHOORT, LOUDMOUTH, MAIL };

})(window.N = window.N || {});
