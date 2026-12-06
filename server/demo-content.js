// Showcase demo content: an illustrated comic, a novel, a magazine and a poetry collection, all original.
// Added by title, so it is safe to run on every boot and on databases seeded before these existed.
const { db } = require('./db');
const { pagesOf, EPISODES, STORIES } = require('./story-comic');
const DAY = 24 * 3600 * 1000;

const NOVEL = {
  title: 'The Monsoon Letters', genres: 'Romance,Drama,Mystery',
  synopsis: 'When Meera inherits her grandmother\'s crumbling house in Shimla, she finds forty unopened letters hidden behind a loose brick — every one addressed to a man who never existed.',
  chapters: [
    ['The House on Mall Road', `The bus from Chandigarh coughed its way up the last hairpin bend just as the clouds came down to meet it. Meera pressed her forehead to the cold glass and watched the pine trees vanish, one by one, into white.

"Shimla," the conductor announced, as if she might have forgotten where she was going. She hadn't. She had been going here, in one way or another, for twenty-six years.

Nani's house stood exactly where it always had, at the quiet end of Mall Road where the tourists stopped bothering to walk. The green paint on the shutters had peeled into the shape of continents. The brass knocker — a lion with one ear missing — still stared at her with mild disappointment.

"You came," said Mr. Thakur, the lawyer, who had been waiting under the porch with an umbrella that was more hole than umbrella. "Good. The house is yours now. All of it. Even the parts that leak."

Inside, the air smelled of camphor and old books and something sweeter underneath — cardamom, maybe, or memory. Meera walked through the rooms slowly, touching things. The piano no one could play. The calendar still turned to March. The chair by the window where Nani had sat every evening, writing.

Writing what, Meera had never once thought to ask.

That night the rain came in properly, drumming on the tin roof like a crowd that wanted to be let in. Meera couldn't sleep. At two in the morning she went down to the kitchen for water, and that was when she noticed the brick beside the old stove. It was the only one that wasn't blackened by smoke.

It came out far too easily. Behind it, wrapped in a faded blue dupatta and tied with string, were letters. Dozens of them. Every envelope was sealed. Every envelope was addressed, in Nani's careful hand, to the same name:

Mr. Arjun Sehgal. Room 7. The Cecil Hotel. Shimla.

Not one of them had a stamp.`],
    ['Room 7', `The Cecil Hotel had been grand once, in the way that old hill-station hotels are grand: too many staircases, chandeliers that only half worked, and portraits of people nobody remembered.

"Room 7?" The receptionist, a young man named Kabir with ink on his fingers and a crossword under the desk, frowned at her. "We've never had a Room 7, ma'am. The numbers go six, eight, nine. Old superstition. The owner's grandfather thought seven was unlucky."

"Then who is Arjun Sehgal?"

Kabir checked the register, then the older register, then a ledger so old its pages had gone the colour of tea. He shook his head. "No Sehgal. Not in sixty years of guests."

Meera should have gone home then. Instead she sat in the empty lobby with the bundle of letters on her knees and, for the first time, she opened one.

My dear Arjun, it began. The rain has started again, and I am thinking of the evening you taught me to whistle through a blade of grass. I was terrible at it. You laughed so hard the tea-seller dropped his kettle. I have never told anyone about you. I think I never will. Some things are only real as long as you keep them quiet.

The letter was dated the fourteenth of July, 1971.

Kabir had stopped pretending to do his crossword. "Ma'am," he said softly, "the owner keeps a box of things from the old days. Lost property. Photographs. If your grandmother came here often…"

"She did," Meera said. She didn't know how she knew. She simply did. "Every monsoon."

The box was in the basement, under a staircase that groaned at every step. Inside, between a moth-eaten hat and a broken fountain pen, was a black-and-white photograph of two young people standing in the rain outside the Cecil. The girl was laughing. She had Nani's face — the young, unguarded version Meera had only ever seen in wedding albums.

The boy beside her was holding a blade of grass.

On the back, in the same careful handwriting, someone had written a single line: Room 7 is wherever we are.`],
    ['What the Rain Remembers', `It took Meera three more letters and two more days to understand.

Arjun Sehgal had never been a guest at the Cecil. He had been the boy who lit the lamps along Mall Road each evening — a job that no longer existed, done by a boy that nobody had thought to write down. He and Nani had met under the lamp outside the hotel, and because neither of them had anywhere to go that belonged to only the two of them, they had invented one. Room 7. A room with no door, no number, no key.

And then, in the autumn of 1971, Arjun had gone to the border with the army, and the letters had kept coming — from Nani, to nowhere — for forty years.

"She never posted them," Meera told Kabir on the hotel steps, the rain softer now, almost apologetic. "Not because she didn't know where he was. Because she knew he couldn't read them. She wrote them anyway."

Kabir was quiet for a long while. Then he went inside and came back with a small brass plate and a screwdriver.

"The owner won't mind," he said. "Probably."

Together they fixed it to the empty space between Room 6 and Room 8. It was crooked. It was perfect.

ROOM 7.

That evening Meera sat in Nani's chair by the window, a fresh sheet of paper in front of her and a pen that still had ink in it. Outside the rain went on, remembering everything.

My dear Nani, she wrote. I found your room.`],
  ],
};

const MAGAZINE = {
  title: 'InkVerse Monthly', genres: 'Lifestyle,Science',
  synopsis: 'Our free monthly magazine: creator interviews, reading lists, how-to guides and a little bit of science — all from the InkVerse community.',
  chapters: [
    ['Issue #1 — The Comeback of Reading', `EDITOR'S NOTE
Welcome to the very first issue of InkVerse Monthly! Every month we will bring you the best new comics and stories, behind-the-scenes interviews with creators, and practical guides for anyone who wants to start publishing their own work.

COVER STORY: WHY READING ON YOUR PHONE IS NOT "LESS REAL"
For years people argued that reading on a screen does not count. The numbers say otherwise. Vertical-scroll comics, chapter-by-chapter web novels and short-form poetry have brought millions of new readers into stories — many of whom never enjoyed the textbooks they were handed at school. A story is a story whether it lives on paper or on glass. What matters is that someone finishes a chapter and immediately wants the next one.

5 HABITS OF READERS WHO FINISH BOOKS
1. Read a little every day — even ten minutes keeps the story alive in your head.
2. Keep a "currently reading" list of no more than three titles.
3. Talk about what you read. Comment, join a channel, argue about theories.
4. Give a slow book 50 pages. If it still does not click, it is okay to stop.
5. Re-read your favourites. You notice new things every time.

CREATOR SPOTLIGHT: NOVAINK
Q: How did you start making comics?
A: Honestly? Drawing in the back of my maths notebook. My teacher confiscated it, read it, and gave it back with a note saying "page 4 is your best one." That was the first review I ever got.
Q: What advice would you give a new creator?
A: Publish before you feel ready. Your tenth chapter will be better than your first, but only if the first one exists.

THIS MONTH'S PICKS
• Chintu & Bolt — a boy, a robot, and a lot of bad ideas. Perfect for younger readers.
• The Monsoon Letters — bring tissues. And a cup of chai.
• Moonlight & Monsoon — short poems for the rainy season.`],
    ['Issue #2 — Make Your First Comic', `EDITOR'S NOTE
Last month you told us the thing you wanted most was a beginner's guide to making a comic. So here it is: no expensive tablet required.

HOW TO MAKE YOUR FIRST COMIC IN ONE WEEKEND
Saturday morning — The idea. Write your story in one sentence. "A lazy kid gets a robot that refuses to do his homework" is a whole series in twelve words.
Saturday afternoon — The script. Break it into pages and each page into three or four panels. Write who is in each panel and what they say. Keep speech bubbles short: if a line has more than fifteen words, cut it.
Sunday morning — Thumbnails. Draw tiny rough boxes with stick figures. You are planning camera angles, not making art yet.
Sunday afternoon — Final pages. Pencil, ink, colour. Phone photos of paper drawings are completely fine to start with.
Sunday evening — Publish! In InkVerse Creator Studio choose New series, pick "Comic", and upload your pages in order.

SCIENCE CORNER: WHY DOES RAIN SMELL GOOD?
That earthy smell after the first rain has a name: petrichor. Plants release oils during dry weather, and a bacteria in the soil produces a compound called geosmin. When raindrops hit dry ground they trap tiny bubbles of air that burst and throw these scents up into the air. Human noses are incredibly sensitive to geosmin — we can detect it at just a few parts per trillion.

READER LETTERS
"I started reading on InkVerse to pass time on the bus. Now I miss my stop on purpose." — Riya, Pune
"Please make Bolt the robot a plushie." — Aarav, age 9 (We are working on it, Aarav.)

NEXT ISSUE: The art of the cliffhanger — why you always want one more chapter.`],
  ],
};

const POETRY = {
  title: 'Moonlight & Monsoon', genres: 'Poetry,Romance,Slice of Life',
  synopsis: 'A small collection of original poems about rain, home, friendship and the moon — written to be read slowly, ideally with chai.',
  chapters: [
    ['Part I — Rain', `First Rain

The sky held its breath for a whole long summer,
then let it go all at once —
and the dust on the road
remembered it was earth.

Paper Boats

We folded our worries
into small white boats
and sent them down the gutter-river.
None of them came back.
That was the whole point.

Window Seat

The bus is slow, the glass is fogged,
I draw a smile with one finger.
It drips. It stays.
Some days that is enough.`],
    ['Part II — Home', `Mother's Kitchen

Turmeric on the counter,
mustard seeds that crackle like applause,
a radio singing old songs half in tune —
if home has a sound,
it is this one.

Grandfather's Chair

It still faces the door
as if he might come in,
take off his slippers,
and ask if I have eaten.
I always say yes.
I always mean it now.

Streetlight

Every evening at seven
the lamp outside our gate blinks twice
before it decides to shine.
I like to think
it is just nervous, like me.`],
    ['Part III — The Moon', `The Moon Has Office Hours

It shows up late,
leaves early,
and never answers questions —
yet every night
a whole city looks up
and waits.

For a Friend Far Away

The moon you see tonight
is the same one over my roof.
So when you look up,
I am looking too —
two people,
one light,
no distance at all.

Last Poem

If you have read this far,
thank you.
Close the book gently.
Go to the window.
The rest of the poem
is outside.`],
  ],
};

function ensureSeries(creator, title, type, genres, synopsis, cover, chapters, opts = {}) {
  if (!creator || db.prepare('SELECT 1 FROM series WHERE title=?').get(title)) return;
  const sid = db.prepare('INSERT INTO series(creator_id,title,type,synopsis,genres,cover,schedule,mature,views,status,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
    .run(creator.id, title, type, synopsis, genres, cover, 'bulk', 0, opts.views || 3000, opts.status || 'ongoing', Date.now() - 12 * DAY).lastInsertRowid;
  chapters.forEach((c, i) => {
    const at = Date.now() - (chapters.length - i) * DAY;
    db.prepare('INSERT INTO chapters(series_id,number,title,content,pages,price_coins,publish_at,free_at,notified,created_at,author_note) VALUES(?,?,?,?,?,?,?,?,1,?,?)')
      .run(sid, i + 1, c.title, c.content || null, c.pages ? JSON.stringify(c.pages) : null, 0, at, null, at, c.note || null);
  });
  for (let d = 29; d >= 0; d--) db.prepare('INSERT OR IGNORE INTO view_log VALUES(?,?,?)').run(sid, new Date(Date.now() - d * DAY).toISOString().slice(0, 10), Math.floor(40 + Math.random() * 80 + (30 - d) * 3));
}

function demoComments(title, list) {
  const ch = db.prepare('SELECT c.id FROM chapters c JOIN series s ON s.id=c.series_id WHERE s.title=? ORDER BY c.number LIMIT 1').get(title);
  if (!ch || db.prepare('SELECT 1 FROM comments WHERE chapter_id=?').get(ch.id)) return;
  const uid = n => db.prepare('SELECT id FROM users WHERE username=?').get(n)?.id;
  list.forEach(([who, body, likers], i) => {
    if (!uid(who)) return;
    const cid = db.prepare('INSERT INTO comments(chapter_id,user_id,body,created_at) VALUES(?,?,?,?)').run(ch.id, uid(who), body, Date.now() - (i + 1) * 3600e3).lastInsertRowid;
    for (const l of likers) if (uid(l)) db.prepare('INSERT OR IGNORE INTO comment_likes VALUES(?,?)').run(cid, uid(l));
  });
}

function run() {
  require('./discover'); // makes sure the comment_likes table exists
  const nova = db.prepare("SELECT * FROM users WHERE username='NovaInk'").get();
  const kai = db.prepare("SELECT * FROM users WHERE username='KaiWrites'").get();
  ensureSeries(nova, 'Chintu & Bolt', 'comic', 'Comedy,Kids,Sci-Fi',
    'Ten-year-old Chintu never finishes his homework. Then a box from the year 2126 starts beeping under his bed — and out rolls BOLT-7, a robot who refuses to cheat but is very, very good at chaos.',
    '/gen/story/cover.svg',
    Object.entries(EPISODES).map(([ep, e]) => ({ title: e.title, pages: pagesOf(ep), note: ep === '1' ? 'Thanks for reading our first episode! Leave a 🔥 if you want more Bolt.' : null })),
    { views: 8200 });
  ensureSeries(kai, 'Bolt Ka Jugaad (Hinglish)', 'comic', 'Comedy,Kids,Hinglish',
    'Gully cricket, ek fast bowler bimaar, aur ek robot jo cheating nahi karta. Chintu aur Bolt ki Hinglish comic — full masti, full jugaad!',
    '/gen/s/jugaad/cover.svg', Object.entries(STORIES.jugaad.eps).map(([ep, e]) => ({ title: e.title, pages: pagesOf(ep, 'jugaad') })), { views: 6100 });
  ensureSeries(nova, 'दिवाली की रोशनी (हिंदी कॉमिक)', 'comic', 'Kids,Drama,Hindi',
    'दिवाली की रात अचानक बिजली चली जाती है। क्या चिंटू और उसका रोबोट दोस्त बोल्ट पूरी कॉलोनी को फिर से रोशन कर पाएँगे? एक प्यारी हिंदी कॉमिक।',
    '/gen/s/diwali/cover.svg', Object.entries(STORIES.diwali.eps).map(([ep, e]) => ({ title: e.title, pages: pagesOf(ep, 'diwali') })), { views: 5300 });
  demoComments('Chintu & Bolt', [
    ['ReaderRay', 'TOASTER?! 😂 Bolt is my favourite character already.', ['NovaInk', 'KaiWrites']],
    ['KaiWrites', 'The turbo-sneakers panel has so much energy. Great paneling!', ['ReaderRay']],
    ['ReaderRay', '7 x 8 = 56 forever stuck in my head now.', []],
  ]);
  demoComments('Bolt Ka Jugaad (Hinglish)', [['ReaderRay', 'Sharma Uncle ka badla dekhna hai!! Next episode jaldi laao 🏏', ['NovaInk', 'KaiWrites']]]);
  demoComments('दिवाली की रोशनी (हिंदी कॉमिक)', [['ReaderRay', 'बहुत प्यारी कहानी! दादी वाला पैनल सबसे अच्छा है। 🪔', ['KaiWrites']]]);
  ensureSeries(kai, NOVEL.title, 'novel', NOVEL.genres, NOVEL.synopsis, null, NOVEL.chapters.map(([title, content]) => ({ title, content })), { views: 5400, status: 'completed' });
  ensureSeries(nova, MAGAZINE.title, 'magazine', MAGAZINE.genres, MAGAZINE.synopsis, null, MAGAZINE.chapters.map(([title, content]) => ({ title, content })), { views: 2600 });
  ensureSeries(kai, POETRY.title, 'poetry', POETRY.genres, POETRY.synopsis, null, POETRY.chapters.map(([title, content]) => ({ title, content })), { views: 1900, status: 'completed' });
}

module.exports = { run };
