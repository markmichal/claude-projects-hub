/* The built-in project list.
   This is what the site shows before it hears back from Supabase, and what it
   falls back to if Supabase is unreachable. Keeping it here means the page is
   never blank, even with no internet.

   ORDER MATTERS: newest first. A new project goes at the TOP of its list and
   everything else slides down. The `created` date is what that order is based
   on, so keep the two in step.

   `created` is the date Mark wants shown, which is usually when he started a
   project. The Flashcards app is the exception: he worked on it from August to
   October and October is the date that feels right to him, so that is what it
   says. His call, not a rule to correct.

   id       a short name that never changes. Screenshots and saved edits are
            matched to a project by this id, so do not rename one after launch.
   created  YYYY-MM-DD, taken from when the GitHub repo was made.
   device   "laptop" or "phone". Picks which frame the screenshot sits in.
   accent   the Cru color behind the frame.
   shot     file in screenshots/, or "" for an empty frame.
   learned  what Mark took away from building it. His words.
   group    optional. Projects with the same group stay next to each other in
            the order, placed where the newest of them falls. They are drawn
            as ordinary cards: no label, no box, no special size.
*/
window.HUB_PROJECTS = {
  main: [
    {
      id: 'six-months-of-ai',
      title: 'Six Months of Using AI',
      created: '2026-12-19',
      what: 'A short report on what I learned in about six months of using AI for everything: my projects, the skills I taught Claude, the lessons, and what I think comes next. It looks like a field notebook, with a three minute video at the top.',
      why: 'I wanted one place someone could stop by and scan to see what I have done and learned so far. If someone only watches the video, they get it.',
      learned: 'I learned some cool effects that I can add to a website as the user scrolls down. And I learned that I can use the API with Nano Banana to make images for the website and videos, which worked really well. I also learned that projects.crutastic.com works differently from crutastic.com/projects, and the /projects kind is a lot easier to set up.',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://crutastic.com/six-months-of-ai/',
      device: 'laptop',
      accent: 'var(--cs-color-navy)',
      shot: 'six-months-of-ai.jpg'
    },
    {
      id: 'art-director',
      group: 'The Studio',
      title: 'Art Director',
      created: '2026-12-12',
      what: 'A free picture editor for Mac that I make cards, posts and flyers in with Claude. Claude makes the first draft, and I make the small changes by hand: drag, resize, retype, swap a photo. Claude designs. You tweak.',
      why: 'Claude made me a pretty good flyer, but I could not get the small changes just right. Doing it all by hand in Canva would have taken hours. Art Director is the best of both: Claude makes the design and keeps adjusting it, I fine-tune by hand in the same app, and I can click any part and ask Claude to change just that. It opens as its own Mac app, next to Director.',
      learned: '',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://artdirector.wonkyforge.com',
      device: 'laptop',
      accent: 'var(--cs-color-orange)',
      shot: 'art-director.jpg'
    },
    {
      id: 'qr-maker',
      title: 'QR Code Maker',
      created: '2026-12-14',
      what: 'A QR code maker for Cru High School staff that counts scans. After I made it, I found out Cru already has a tool that is even better for this, called Beacon. I am going to use Beacon, and I\'d encourage you to use it too.',
      why: 'So Claude could make QR codes for me directly, other High School staff could make their own, and a scan would show a real Cru address people can trust.',
      learned: 'AI tools are moving so quickly that other people are solving the same problems I\'m trying to solve. Cru built Beacon just this past October. It would be good for us to have a way to communicate well about what tools we\'re making and what\'s available. I don\'t count the time I worked on this as a loss at all. I learned a lot, and I\'m continuing to grow in my ability to solve problems with AI.',
      status: 'Demo',
      statusVariant: 'information',
      url: 'qrmaker/',
      device: 'laptop',
      accent: 'var(--cs-color-lemon-50)',
      shot: 'qr-maker.jpg'
    },
    {
      id: 'tool-health',
      title: 'Tool Health',
      created: '2026-12-08',
      what: 'A robot that checks all my sites and apps every hour. If something breaks, Claude finds out first, fixes what it safely can, and sends me a short note about what happened.',
      why: 'I love building tools, but I do not want to maintain them. When my Daily app asked me to sign in again out of nowhere, I realized I would only hear about problems when someone complained. Now I hear about them first, or not at all.',
      learned: '',
      status: 'In use',
      statusVariant: 'information',
      url: 'toolhealth/',
      device: 'laptop',
      accent: 'var(--cs-color-green)',
      shot: 'tool-health.jpg'
    },
    {
      id: 'voice-journal',
      title: 'Voice Journal',
      created: '2026-12-04',
      what: 'My own journal app on my phone. I talk for 10 to 20 minutes, Claude cleans up my words so they read like I wrote them, and the entry goes into my monthly Google Doc journal.',
      why: 'I think best out loud, but a raw transcript is messy to read and slow to type up. Now I just talk, and a clean entry in my own words is waiting in my journal.',
      learned: '',
      status: 'In use',
      statusVariant: 'information',
      url: 'voicejournal/',
      device: 'phone',
      accent: 'var(--cs-color-navy)',
      shot: 'voice-journal.jpg'
    },
    {
      id: 'director-mode',
      group: 'The Studio',
      title: 'Director',
      created: '2026-12-04',
      what: 'A free video editor for Mac that I make videos in with Claude. I bring the photos and clips and say what I want. Claude does about 95% of the editing, and I add the finishing touches. You direct. AI edits.',
      why: 'For our family trip videos I had two choices. Ask Claude, which was fast but made the little things hard to fix. Or edit it all myself, which took hours. Director is the best of both: Claude does most of the work, I tweak by hand, and I can click any part and ask Claude to change just that. It opens as its own Mac app, next to Art Director.',
      learned: '',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://director.wonkyforge.com',
      device: 'laptop',
      accent: 'var(--cs-color-navy)',
      shot: 'director-mode.jpg'
    },
    {
      id: 'slideshow-creator',
      title: 'Slideshow Creator',
      created: '2026-11-04',
      what: 'My own slideshow maker on my Mac. I pick photos, swap in the short moving clips from iPhone Live Photos, choose a song and a look, add titles, and it builds a finished video in about two minutes.',
      why: 'It started as a birthday video for my daughter and turned into a tool I can use for years. Family photos never leave my Mac, so nothing private gets uploaded.',
      learned: '',
      status: 'In use',
      statusVariant: 'information',
      url: 'slideshow/',
      device: 'laptop',
      accent: 'var(--cs-color-cerise)',
      shot: 'slideshow-creator.jpg'
    },
    {
      id: 'home-base',
      title: 'Home Base',
      created: '2026-10-27',
      what: 'My own phone app for my Idea Parking Lot. I see what\'s parked and what\'s in the Carport, tap a circle when something is built, swipe to park or delete, and add new ideas in seconds.',
      why: 'My ideas from car chats with Claude land in Notion, but Notion is clunky on a phone. Now I can sort them on the go, and Claude still reads the same list when it\'s time to build.',
      learned: 'Apps I build can help make me more effective in my work. This makes me wonder how long it will be before 1/2 of the apps I use on my phones are ones that I personally have made.',
      status: 'Live',
      statusVariant: 'success',
      url: 'homebase/',
      urlLabel: 'See what it is, and try the screens',
      altUrl: 'https://home-base.mark-michal.workers.dev',
      altLabel: 'Open the app (my sign in only)',
      device: 'phone',
      accent: 'var(--cs-color-brand-fill-loud)',
      shot: 'home-base.jpg'
    },
    {
      id: 'workout-app',
      title: 'Daily',
      created: '2026-10-26',
      what: 'My own workout app on my phone. It shows today\'s session from my Notion plan, logs sets with big buttons, times rest and dead hangs, and works with no signal. The demo runs on sample data.',
      why: 'Strong did the job but felt stale, and my training plan lives in Notion. Now everything I log goes straight back to Notion, so Claude can coach me from the same numbers.',
      learned: 'That creating my own personalized apps may be a new norm for me. It\'s so easy and really hits at what I need so much better than using a general app.',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://workout-demo.mark-michal.workers.dev',
      urlLabel: 'Open the demo',
      device: 'phone',
      accent: 'var(--cs-color-orange)',
      shot: 'workout-app.jpg'
    },
    {
      id: 'theme-lab',
      title: 'Cru Theme Lab',
      created: '2026-10-22',
      what: 'A place to see all my Cru branded themes as a slide deck, a wide video and a vertical video. I rank them, archive the ones I do not like, and grab a prompt plus a sample PDF to use one.',
      why: 'My slide themes were scattered and hit or miss. Ranking them shows Claude what I like, so each new round of themes gets closer, and the best ones can become skills.',
      learned: 'That I can make and rank themes to help me make better slide decks and videos.',
      status: 'Live',
      statusVariant: 'success',
      url: 'themelab/',
      urlLabel: 'See all thirteen themes',
      altUrl: 'https://claude.ai/artifact/EL3HEvQCFPPndjD93e1D5a',
      altLabel: 'Open Theme Lab (Cru sign in)',
      device: 'laptop',
      accent: 'var(--cs-color-brand-fill-loud)',
      shot: 'theme-lab.jpg'
    },
    {
      id: 'thrive-instagram',
      title: 'Thrive Instagram',
      created: '2026-10-16',
      what: 'Instagram posts for Thrive Studies that make themselves. Claude drafts each month from the real studies, I approve them on one review page, and they post on their own every Monday and Thursday.',
      why: 'The Thrive account sat quiet for a year. Student leaders need steady help leading their groups, and I did not have time to make posts by hand.',
      learned: 'That Claude can help me manage my social media with very low touch, at least the posting.',
      status: 'Live',
      statusVariant: 'success',
      // The real review page is a Claude artifact and Cru has public artifact
      // sharing switched off, so no visitor could ever open it. The card now
      // points at a static walkthrough of it instead. Mark's own link to the
      // live page is in the ThriveInstagram README.
      url: 'thrive/',
      urlLabel: 'See how the review page works',
      altUrl: 'https://www.instagram.com/thrivestudies/',
      altLabel: 'See it on Instagram',
      device: 'laptop',
      accent: 'var(--cs-color-navy)',
      shot: 'thrive-instagram.jpg'
    },
    {
      id: 'design-templates',
      title: 'Design Templates',
      created: '2026-10-15',
      what: 'A free gallery of Cru\'s Canva templates. Volunteers tap a design and get their own copy in Canva. Designers add new ones from a simple manager, with no spreadsheet editing.',
      why: 'Movements without Canva Enterprise had no easy way to get our designs. Now they can browse by event and make a design their own in a minute.',
      learned: 'This has been a long-term problem, and this fixed it in a couple of hours. AI makes simple solutions possible for problems that were hard to solve before.',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://templates.crutastic.com',
      device: 'laptop',
      accent: 'var(--cs-color-cyan)',
      shot: 'design-templates.jpg'
    },
    {
      id: 'hub',
      title: 'Claude Projects Hub',
      created: '2026-10-10',
      what: 'This site. Every project in one place, with a link, a short note on each, and what I learned building it.',
      why: 'So I can find the things I have made, and show someone without digging back through old messages.',
      learned: 'That a site can have a real login, so I can edit it from the site itself instead of asking Claude for every small change.',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://projects.crutastic.com',
      device: 'laptop',
      accent: 'var(--cs-color-lemon-50)',
      shot: 'hub.jpg'
    },
    {
      id: 'pdf-framework',
      title: 'Ministry Product Framework',
      created: '2026-10-09',
      what: 'A shared way for Cru Campus Ministry to take a ministry idea from a hunch to a tool that truly serves people. A quick overview site with the full manual, the roles, a toolbox, flashcards, and Bright, a helper that answers questions from the manual.',
      why: 'So every team uses the same steps and words, builds the right things, and keeps a tool alive after it launches, instead of hunting through slide decks.',
      learned: 'Connected Claude to ChatGPT to make better images, and built a chat bot that answers questions straight from the document.',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://mpf.crutastic.com',
      device: 'laptop',
      accent: 'var(--cs-color-green)',
      shot: 'pdf-framework.jpg'
    },
    {
      id: 'flashcards',
      title: 'Flashcards app',
      created: '2026-10-08',
      what: 'A study app that sorts cards into Leitner boxes.',
      why: 'Cards you know well come back less often, so study time goes to what you are missing.',
      learned: 'That I can build a web app fairly easily. I learned to use Supabase to hold the content, and that Claude Design can make characters, sounds and animations.',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://flashcards.crutastic.com',
      device: 'phone',
      accent: 'var(--cs-color-brand-fill-loud)',
      shot: 'flashcards.jpg'
    },
    {
      id: 'flashcards-deck',
      title: 'Building the Flashcard App (slides)',
      created: '2026-10-06',
      what: 'A nine slide deck walking through how the Flashcards app got built, the tools behind it and what surprised me.',
      why: 'So the team could see how it came together, not just that it exists.',
      learned: 'That I can make a whole slide deck just by talking it through with Claude. I do not think I will ever build one by hand again.',
      status: 'Live',
      statusVariant: 'success',
      url: 'files/building-the-flashcard-app.pdf',
      urlLabel: 'Read the slides (PDF)',
      altUrl: 'https://claude.ai/artifact/5yVVz1FD3KZJ8uizuS2oBs',
      altLabel: 'Open the live deck (Cru sign in)',
      device: 'laptop',
      accent: 'var(--cs-color-navy)',
      shot: 'flashcards-deck.jpg'
    },
    {
      id: 'gttc-revamp',
      title: 'GTTC revamp',
      created: '2026-09-10',
      what: 'A wireframe of a redesigned GoToTheCampus, built from the real site content.',
      why: 'To test a cleaner layout before anyone spends time building it for real.',
      learned: 'That I can clone a website pretty easily.',
      status: 'Prototype',
      statusVariant: 'warning',
      url: 'https://markmichal.github.io/gttc-revamp/',
      device: 'laptop',
      accent: 'var(--cs-color-cerise)',
      shot: 'gttc-revamp.jpg'
    },
    {
      id: 'gttc-cw',
      title: 'GoToTheCampus Content Workflow',
      created: '2026-07-17',
      what: 'A script that moves GoToTheCampus content from draft to published.',
      why: 'It saves hours of copying and pasting and cuts down on mistakes.',
      learned: 'My first time working with an outside API. The key sits in a .env file on my Mac, so it never goes up to GitHub.',
      status: 'In use',
      statusVariant: 'information',
      url: '',
      device: 'laptop',
      accent: 'var(--cs-color-purple)',
      shot: ''
    },
    {
      id: 'launchweek',
      title: 'LaunchWeek site',
      created: '2026-07-13',
      what: 'The home page for LaunchWeek, with how to take part and where to get materials.',
      why: 'So students and leaders can find everything for the week without digging through emails.',
      learned: 'That I can build a whole site from my phone. I took a picture of a flyer and Claude turned it into this.',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://launchweek.crutastic.com',
      device: 'laptop',
      accent: 'var(--cs-color-turquoise)',
      shot: 'launchweek.jpg'
    },
    {
      id: 'legacy',
      title: 'Cru HS Legacy site',
      created: '2026-06-10',
      what: 'A website celebrating 60 years of Cru High School ministry, with stories and a timeline.',
      why: 'So alumni and staff have one place to remember the history and add their own story.',
      learned: 'My introduction to GitHub. The content lives in a spreadsheet and Apps Script moves it onto the site, and I learned to use the API for the entry forms.',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://highschoollegacy.crutastic.com',
      device: 'laptop',
      accent: 'var(--cs-color-orange)',
      shot: 'legacy.jpg'
    },
    {
      id: 'ai-hub',
      title: 'Cru Innovation AI Hub',
      created: '2026-05-04',
      what: 'A guide to using Claude and Gemini at work, with a side by side comparison, tips and training.',
      why: 'So the Innovation team can get going with AI without needing a computer science degree first.',
      learned: 'My first website build. I learned I could make a whole site, and change it later, just by talking to Claude instead of editing it myself.',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://aihub.crutastic.com',
      device: 'laptop',
      accent: 'var(--cs-color-cyan)',
      shot: 'ai-hub.jpg'
    }
  ],
  small: [
    {
      id: 'sound-machine',
      title: 'Sound Machine',
      created: '2026-10-16',
      what: 'An iPhone style sound board with 12 big photo buttons and real recorded sounds, like applause, a drumroll and a sad trombone.',
      why: 'A fun tool for events and meetings that fits on one phone screen. Every sound and photo is free to use, with credits.',
      learned: 'I made an idea parking lot in Notion. I talk an idea through with Claude by voice in the car or on a run and park it there. When I get home, Claude Code picks it up and builds it. Now my ideas turn into action even when I am away from my desk.',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://sounds.crutastic.com',
      device: 'phone',
      accent: 'var(--cs-color-pink-60)',
      shot: 'sound-machine.jpg'
    },
    {
      id: 'chs-store',
      title: 'CHS Cru Store sales dashboard',
      created: '2026-10-11',
      what: 'A live dashboard of CHS sales, reorders, spending and profit from the Cru Store reports, with sections for Soularium cards and THE FOUR bands.',
      why: 'So we can see how sales are going, what to reorder, and what we actually make on each product.',
      learned: 'That I can put together a dashboard that keeps me on top of what we sell, and tells me what to do next.',
      status: 'Live',
      statusVariant: 'success',
      url: 'store/',
      urlLabel: 'See the dashboard (sample numbers)',
      altUrl: 'https://claude.ai/artifact/Ns5y5n5Z9wULRQmTYdWmwQ',
      altLabel: 'Open the real one (Cru sign in)',
      device: 'laptop',
      accent: 'var(--cs-color-green)',
      shot: 'chs-store.jpg'
    },
    {
      id: 'soundboard',
      title: 'Sound Board',
      created: '2026-10-06',
      what: 'A board of 20 sound effect buttons, like an airhorn, a rimshot and applause. You can install it as an app on your desktop.',
      why: 'A quick, fun tool for events and meetings. It works offline, and every sound is made by the browser, so there are no files to manage.',
      learned: 'I wanted to see if I could make a quick app from my phone with just one prompt, during a break at an event. This is what came out.',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://flashcards.crutastic.com/soundboard/',
      device: 'laptop',
      accent: 'var(--cs-color-orange)',
      shot: 'soundboard.jpg'
    },
    {
      id: 'captions',
      title: 'Caption Cleanup',
      created: '2026-09-25',
      what: 'A page that fixes "Crew" to "Cru" and removes um and uh from caption files.',
      why: 'It saves cleaning up every caption file by hand. Runs offline in the browser.',
      learned: 'That I can make simple web tools that solve a real problem for people.',
      status: 'Live',
      statusVariant: 'success',
      url: 'https://markmichal.github.io/caption-cleanup/',
      device: 'laptop',
      accent: 'var(--cs-color-cyan)',
      shot: 'captions.jpg'
    }
  ]
};
