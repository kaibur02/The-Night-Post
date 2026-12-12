export const people = {
  kit: "Kit",
  gil: "Dad",
  nell: "Nell",
  fin: "Finch",
  sol: "Sol",
  little: "Kit, aged eight",
  moon: "The Moon",
  me: "",
  voice: "",
  cat: "Marmalade",
};
const lines = (s) =>
  s
    .trim()
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
const ask = (label, ...options) => ({
  ask: label,
  options: options.map(([text, v]) => [text, typeof v === "string" ? lines(v) : v]),
});
const set = (key, value = true) => ({ set: key, value }),
  score = (music) => ({ music }),
  frame = (cut, duration, caption = "") => ({ cut, duration, caption }),
  game = (play) => ({ play }),
  letter = (page) => ({ page }),
  sound = (sfx) => ({ sfx });
export const trio = ["oven", "bells", "scope"];
export const total = (f) => trio.filter((k) => f[k]).length;
export const sideKeys = ["wash", "swim", "roost", "phone", "seat", "east", "home"];
export const names = {
  oven: "The bread stamp",
  bells: "The tide bells",
  scope: "The swallow",
  wash: "Eight white shirts",
  swim: "Deep end",
  roost: "Edward",
  phone: "A trunk call",
  seat: "Return fare",
  east: "The boat survey",
  home: "A correction",
  last: "Change of address",
};
export const letters = {
  oven: [
    "A sprinkle of flour",
    "Dear Moon,",
    "Is it true you get smaller because people are cutting bits off you and having them with tea?",
    "If so I am sorry. I have been eating the edges of my toast in your shape.",
    "Can you tell my dad that the yellow bowl is the right size for two? He keeps using the big one.",
    "Kit Bell, 8",
  ],
  bells: [
    "Written on a tide table",
    "Dear Moon,",
    "An important question about the sea.",
    "When you pull the tide in, is it very heavy? Do you ever get blisters? If you let go for one whole night would anybody be cross?",
    "I am good at knots and can do a Wednesday.",
    "Kit Bell, 8 and a half",
  ],
  scope: [
    "Three pinholes in the fold",
    "Dear Moon,",
    "Please find enclosed a drawing of my mum. I did her arms twice because you couldn’t see in the first one how long they were.",
    "This is not a lost notice. I know where Mum is.",
    "It’s so if you see my dad out at night you will know which of the men in the blue hats to look after. He is the one who fits in the arms.",
    "Kit",
  ],
  wash: [
    "To the shirt department",
    "Dear Gil,",
    "Since you asked, yes, I have noticed that you have worn the same shirt eight mornings running.",
    "Since you have not noticed, I have washed it eight afternoons running.",
    "Grief is dreadful. The collar is coming along nicely. Bring me another one and I can have a day off.",
    "June, next door",
  ],
  swim: [
    "Certificate of distinction",
    "Miss Katherine Bell",
    "has today swum the width of the baths without once putting her feet down.",
    "She insists that the man swimming alongside in full uniform be disqualified on the grounds that he is her father.",
    "In the opinion of this office, both swimmers may progress to the deep end.",
    "Rosa, duty lifeguard",
  ],
  roost: [
    "A rent dispute",
    "Dear occupant of Box 4,",
    "In spite of your many fine qualities as a singer, the committee cannot in good conscience award the title of Bird of the Year to the same bird fourteen years running.",
    "We do, however, accept your point about the absence of a rule to that effect.",
    "Congratulations, Edward.",
    "The committee",
  ],
  phone: [
    "One free call",
    "Gil,",
    "Here’s what I do. I phone her to tell her I’m putting the kettle on. An hour later I phone again to say I forgot to put water in it.",
    "Our girls think they have to save up a whole interesting life to tell us about. I think we might have taught them that.",
    "Love, Sol",
  ],
  seat: [
    "Two tickets, one way",
    "Jo —",
    "By the time you get this there will be a little white ferry from the station. I’ll have a red scarf on.",
    "I am growing a moustache. Please do not feel obliged to make a fuss of it. If you hate it, the word is marmalade.",
    "I have put your books on the sunny side.",
    "G.",
  ],
  east: [
    "Condition of vessel",
    "THE KATHERINE, age 11",
    "One oar missing. One oar not technically an oar but a large wooden spoon. Hull unsound owing to experiments with windows.",
    "I have explained to the owners that fish can be observed quite satisfactorily over the side.",
    "Bill waived in exchange for a promise.",
    "Finch Marine",
  ],
  home: [
    "From the bottom of the bag",
    "Correction, page 7",
    "The Post Office regrets an error in its guide to the hours of delivery.",
    "Where it says “until six” please read “until six, except if you have something you really need to tell somebody, in which case try the kitchen door.”",
    "J. Bell, assistant postmaster",
  ],
  last: [
    "Form 13 • permanent redirection",
    "To the night post,",
    "My address is changing. As of tomorrow I shall no longer be at the round white house at the very top of the hill.",
    "Please forward all correspondence to the blue door behind the post office. Ring twice. Wait for me.",
    "I am slower than I was. I am still very interested in everything.",
    "The Moon",
  ],
};
export const intro = [
  score("harbour"),
  sound("horn"),
  frame("intro", 10.3, "I bought a return ticket for the six ten."),
  ...lines(`me The man at the window said, “That’s cutting it fine, Kit.” He used to sell me sweets out of an old film canister.
 me I said I was only here to help Dad empty the post office.
 me He looked at the size of my bag and gave me a toothbrush.`),
  set("started"),
];
const greeting = [
  ...lines(`me He’s shorter. Or the ground slopes down towards the door.
 gil Kit.
 kit Hello, Dad.
 me He holds my face in both hands and turns it from side to side, like he’s looking for a good place to put a stamp.
 gil Thin.
 kit You too.
 me He pats his stomach, considering this. Decides against it.`),
  ask(
    "He taps the brim of my cap.",
    [
      "Straighten it.",
      `kit How’s that?
 me He straightens it by a sixteenth of an inch.
 gil Post.
 kit Deputy postmaster, if you don’t mind.`,
    ],
    [
      "Try the old salute.",
      `me Two fingers to the peak. Then pick your nose.
 me Dad laughs through his nose. We invented the salute at a funeral, unfortunately.`,
    ],
  ),
  ...lines(`kit I got your list. I’ve brought labels. Red for the things going into storage, blue for the flat.
 me He points over his shoulder. Through the glass I can see a tower of boxes. All taped up.
 kit Oh. You’ve done it.
 gil June. And … and …
 me His fingers go round and round, winding something in.
 kit Finch?
 gil Finch. Yes.
 me I’d promised myself, the whole way over, that I wouldn’t finish his sentences.
 kit Sorry.
 me He takes a pen from behind his ear. On the back of my hand he draws a circle. A nose. A long, enormously satisfied smile.
 kit Oh, you’re joking.
 me He adds three craters.
 kit The Moon’s still getting post?`),
  score("letters"),
  ...lines(`me When I was eight I wrote to the Moon every night. I was very particular about the capital M.
 me Every morning there was an answer on the mat. Pale blue paper. A smell of peppermints.
 kit You kept those?
 me He fishes three little delivery slips out of his breast pocket.
 gil Nell. Finch. And …
 me This time I wait. Somewhere inside, the radiator gives a tremendous clang.
 gil … our Sol.
 kit What have they got?
 gil Yours. The … first ones.
 kit You gave them my letters?
 me A nod. Three taps on the empty mail bag. Then he turns it upside down and shakes it with great emphasis.
 kit You’d like them back. All right. One last collection.
 me Dad takes my wrist. His thumb sits in the middle of the little moon.
 gil Together.
 kit I’ll bring them straight back here. You can show me what you mean then.
 me It takes him a moment to let go.`),
  set("met"),
  score("harbour"),
];
const before = {
  nell: `nell Katie Bell! Have you seen your dad yet?
 kit Just off the ferry.
 nell Well, get yourself round to the post. I’ve been told in no uncertain terms that I’m to come second.
 kit He said that?
 nell He drew me on the back of a till receipt. Underneath a great big number two.`,
  fin: `fin Look who’s home! I’d come down and give you a squeeze, only I’ve got varnish all up my front.
 kit You haven’t changed.
 fin You have. I nearly called you Jo.
 me He gives me a moment with that.
 fin Gil’s been standing outside the post office since half three, you know.`,
  sol: `sol To what do we owe the pleasure?
 kit Taking the post office apart. Bit by bit.
 sol Poor old place. Your father must be pleased to have you here.
 kit I haven’t actually seen him yet.
 sol In that case he’ll have worn a hole in the grass by now.`,
};
const starts = {
  nell: [
    score("kitchen"),
    ...lines(`nell I’m glad you’re here, love. Hold a hand out.
 me Nell presses something into it. The heat goes straight through the paper.
 kit A moon bun.
 nell We call it a cheese roll now. They were very hard to shift under the old name.
 me For years Nell used my head to measure the height of the awning. Every spring I’d come in and bang it again.`),
    ask(
      "She’s looking at my hand.",
      [
        "Give her half.",
        `me We split it down the seam. The two halves come away on a little bridge of cheese.
 nell Oh, I am good.`,
      ],
      [
        "Keep it for Dad.",
        `nell For Gil? Take another. He just likes the soft bit in the middle these days.
 kit That’s always been his favourite bit.
 nell I know, pet. He used to give it to you.`,
      ],
    ),
    ...lines(`kit Dad says you have some of my post.
 nell Emergency supplies. Back of the bread stamp. Your mother had a little tin made to fit the handle.
 kit The one you used to put the pattern on the crust?
 nell That’s the one. You remember what it looked like?
 kit A sheaf of wheat. All the tips bent the same way.
 nell Well, you remember more than me. I’ve been going at that tin with a butter knife since Easter.
 me She nods at the red handle between the rolls.
 nell Line the picture up the way Jo had it and the back should come right off.`),
    set("nell"),
  ],
  fin: [
    ...lines(`fin Morning, Knuckles.
 kit Evening, Finch.
 me We bump our fists. He still has a single wiry hair growing out of his third knuckle. It used to be blond.
 fin Sorry about the post office. First the bank, now you lot. The new machine won’t take a wet envelope.
 kit Who’s posting wet envelopes?
 fin People who work on boats.
 kit Fair.`),
    ask(
      "There’s a fresh coat of blue on the old dinghy.",
      [
        "Ask if she still floats.",
        `fin She did this morning. Three of us spent yesterday finding the hole.
 kit Where was it?
 fin Other boat.`,
      ],
      [
        "Ask about the name.",
        `fin Still the Katherine. I had to paint it a little smaller to fit the new stern.
 kit You can just put Kit.
 fin Have some respect. She’s a married woman.`,
      ],
    ),
    ...lines(`kit I’m collecting letters. Very old ones. Possibly damp.
 fin Ah. The one in the bell.
 kit How on earth did it get in there?
 fin We hid your letters up and down the island when you learnt to pick the lock on the sorting room. We were running out of places.
 me I’d been extraordinarily good with a hairpin.
 fin Anyway that bit of paper’s all tucked up in the middle bell. You want to shake it loose.
 kit We used to play a tune on those, didn’t we?
 fin Your mum’s call to come in for tea. I’ll play her part. You play yours.
 me The three bells on the rack turn a little in the wind.
 fin Same as mine, Knuckles. Only prettier.`),
    set("fin"),
  ],
  sol: [
    ...lines(`sol Hold still, Katherine. You’ve got something.
 me Sol picks a white hair off my shoulder and holds it up to the light.
 sol Could be a dog. Could be the beginning of the end.
 kit It’ll be the dog on the boat.
 sol That’s the spirit.`),
    ask(
      "The light comes round again.",
      [
        "“Still writing down the weather?”",
        `sol I’ve done it every hour for forty-six years. There are some lovely bits in the middle.
 kit Read me one.
 sol August the ninth. “Fog so thick the light’s come indoors to sit with us.”`,
      ],
      [
        "“Do you sleep up there?”",
        `sol In the little room under the lamp. The mattress is round.
 kit Is it really?
 sol No, dear. I’ve just always wanted to say that to somebody.`,
      ],
    ),
    ...lines(`kit I’m supposed to pick up a letter from you. For Dad.
 sol I know. Come to think of it I’m supposed to give it to you.
 me Her hand rests on the brass tube by the tower.
 sol I rolled it round the eyepiece the night you left for college. It made a very good shim.
 kit Sol.
 sol I’ll get it out. In the meantime you can do a job for me.
 sol At this hour there ought to be a swallow over the bay. Your mother marked the stars on the glass herself.
 kit I thought the swallow was a summer one.
 sol Look through there. Start at the left wing and trace the bright ones, all the way over to the right. Tell me if she’s back.`),
    set("sol"),
  ],
};
const complete = {
  oven: [
    game("oven"),
    sound("ink"),
    ...lines(`me The lid comes off with a little cough. There’s a twist of greaseproof paper in the hollow. A tooth, too.
 nell Yours, I should think. Don’t look at me like that. I’ve had a lot to keep track of.`),
    letter("oven"),
    ...lines(`kit I remember that bowl. Flowers on the outside. Small chip in the lip.
 nell Your dad used to make enough porridge for three. For a good year after she died.
 kit I thought he was doing it because he couldn’t work out the sums.
 nell He could do the sums. It’s difficult to stop a hand once it’s got going. I still get up at three on Sundays.
 kit What did the Moon say back?
 nell “The yellow bowl has been examined and approved by our engineers.”
 kit I remember!
 nell “Please disregard all advice from the Sun, who eats every meal in a bucket.”
 me I can hear her writing it. Exactly where she paused, pen in the air, to think of the bucket.
 kit That one was you?
 nell I did Tuesdays. Your dad had choir.
 kit He never went to choir.
 nell No. Mostly he’d get to the door and come back. But it was important to keep Tuesdays free.`),
    set("oven"),
    score("letters"),
    sound("rise"),
    frame("oven", 10, "For a second the flour in the air has wings."),
    ...lines(`nell There. That’s all I was holding for you.
 me She slips the tooth into the bag as well.`),
  ],
  bells: [
    game("bells"),
    ...lines(`me Something white works its way out of the bell. Finch catches it before it touches the wet grass.
 fin Ha! There you are. Mind the rust.`),
    letter("bells"),
    ...lines(`fin We went through three sheets of good paper over that one.
 kit We?
 fin Me and Gil. How heavy is the sea? I got the almanac. We had the surface area. Had a devil of a time with the depth.
 kit I wasn’t really asking about the weight.
 fin No. Gil got there first. Gave me a look. Very gently put the book away.
 fin We wrote back that the Moon had taken her first Wednesday off in four thousand million years. Had a bath and a boiled egg.
 kit And you put up that sign!
 fin “No tide today. By arrangement with K. Bell.”
 kit But the tide came in.
 fin Well, it would. I spent my entire lunch break walking along the beach moving your little flag up the sand.
 me I remember being utterly certain that the great grey mass of the sea had stopped for me.
 kit I’ve told people about that day. I always say I spent it with Dad.
 fin You did. He was the one keeping you looking the other way.`),
    set("bells"),
    score("letters"),
    sound("rise"),
    frame("bells", 11.6, "Wednesday. High water, four fifteen."),
    ...lines(`fin You know, I didn’t mind minding the sea.
 fin It was a nice thing to be asked to do.`),
  ],
  scope: [
    game("scope"),
    sound("rustle"),
    ...lines(`kit There. Just where she ought to be.
 sol Good. Hold this.
 me The paper has gone so stiff it keeps curling back up. We each take a corner.`),
    letter("scope"),
    score(null),
    ...lines(`me There’s an empty square in the middle where another piece of paper used to be.
 kit Where’s the drawing?
 sol Oh, he’s had that in his wallet since the night we opened it. You can ask him.
 kit You read this one together?
 sol That was the arrangement. He came up here with a bag of chips and we did the Friday post.
 sol We had an argument about whether the Moon should know what death was.
 kit What did you decide?
 sol We sat up till five and wrote you a letter about the birds.
 sol Every autumn the swallows go. For a few days after, if you sit very still on that bench, you think you can see one coming.
 sol Something in your eye goes on making swallows.
 kit That was the only answer I took with me when I left.
 sol We were so worried you’d think we were changing the subject.
 kit You were.
 me She squeezes the end of my little finger.
 kit I liked it, though.`),
    set("scope"),
    score("letters"),
    sound("rise"),
    frame("scope", 10.4, "The little scratch she put on the glass. It goes all the way across the sky."),
    ...lines(`sol I’d like you to tell him I can still do Fridays.
 sol If he’d like me to.`),
  ],
};
const midway = {
  nell: `nell You’ll want the little stamp on the bread table. You’re looking for the wheat. Long stalk, all the way up through the middle.
 kit And if that doesn’t work?
 nell We’ve always got the butter knife.`,
  fin: `fin Go on and give those bells a go. I’ll start us off.
 kit No more varnish?
 fin I’ve varnished all I can reach.`,
  sol: `sol Your mother used to press her eye so hard to the telescope that she’d have a perfect circle on her face at breakfast.
 sol It’s all in the glass. Five stars, tip to tip.`,
};
const extras = {
  nell: `kit Why is the sign still “Bun & Son”? You’ve got three daughters.
 nell It was up when I got here. The first week I had a man in asking to see Mr Bun.
 kit And?
 nell I said he’d gone to Paris to study. Now every year in June we send ourselves a postcard.
 kit How’s he getting on?
 nell Terrible. They’ve asked him to leave France.`,
  fin: `fin Has your dad told you what happened down at the hospital?
 kit No. People keep telling me it all went well.
 fin I took him a model of the Katherine. Couple of days after the stroke. He looked at it for a long time.
 fin Then he took the oars out, turned the whole thing upside down and started making little snoring noises.
 kit You’ve lost me.
 fin Sleeping berths, Kit. I’d forgotten to put in the sleeping berths.
 kit He made a joke?
 fin Oh, he’s been making them the whole time. Terrible effort sometimes. Not for him. For us.`,
  sol: `sol I spoke to your mother on the last day she worked here.
 me There’s no way to prepare for a sentence like that.
 sol Would you like to know what she said? It was very ordinary.
 kit I’d love to.
 sol “If that’s my pencil behind your ear, whose have I been chewing?”`,
};
const side = {
  wash: [
    sound("rustle"),
    ...lines(`me Eight shirts. The pegs all face the same way. Somebody has left a note under a stone.`),
    letter("wash"),
    ...lines(`me June’s washing used to arrive warm, in a basket made to fit her hips.
 me I can smell the steam when I put my face to the page.`),
  ],
  swim: [
    ...lines(`me The old changing sheds. I can still undo the bolt from outside with my little finger.
 me I’ve been here once since they took the pool out. I found a pound under the shallow end.`),
    letter("swim"),
    ...lines(
      `me He gave me a piggyback home. Every step, a little fountain of water squirted out of the eyelets in his shoes.`,
    ),
  ],
  roost: [
    ...lines(`me A neatly folded letter. Five small objections in the margin. All in the same hand.`),
    letter("roost"),
    ...lines(`me I can’t honestly say I would recognise Edward. Dad could pick him out in a flock of fifty.
 me He was, apparently, the one who stood like the mayor.`),
  ],
  phone: [
    sound("phone"),
    ...lines(`me There’s a number written on the wall. It’s my number, with the last two digits the wrong way round.
 me A piece of paper has blown up against the bench leg.`),
    letter("phone"),
    ...lines(`me My phone is full of calls I’ve let go to voicemail. A kettle, the sports results, somebody in the room asking where the batteries are.
 me I go through and press Keep on every one.`),
  ],
  seat: [
    ...lines(`me I can see where the ferry takes the corner too wide and cuts a little silver slice out of the sky.
 me Under the seat. Somebody’s been using an envelope to stop it rocking.`),
    letter("seat"),
    ...lines(`me On the back, in Mum’s hand, one word circled twice.
 me “Keep.”`),
  ],
  east: [
    sound("rustle"),
    ...lines(`me There’s a terrible smell of varnish. Under it, a much older smell of seaweed and wood.
 me A paper’s pinned to the top of the crate with a bent nail.`),
    letter("east"),
    ...lines(`me The promise was never to attempt the crossing alone.
 me Finch was very precise about that last word. When I turned sixteen he came with me.`),
  ],
  home: [
    ...lines(
      `me The blue bench. Officially the waiting area for parcels over five kilos. For several months in 2009 it was also my pirate ship.`,
    ),
    letter("home"),
    ...lines(`me It’s her real handwriting. Fast and low to the ground.
 me She crossed the two t’s in “little” with one line. I do that too. I didn’t know who I got it from.`),
  ],
};
function confession(f) {
  const response = ask(
    "He waits.",
    [
      "“I thought you’d be relieved.”",
      `kit I thought if I stopped, you could sleep. You’d have your evenings. You could go to choir.
 me He looks puzzled.
 kit On Tuesdays. Nell told me.
 gil Hate … choir.
 kit Oh.
 gil Hate it.
 me I laugh and to my horror I start to cry at the same time.`,
    ],
    [
      "“I was embarrassed.”",
      `kit I was thirteen. Somebody at school saw the blue paper in my bag. I said it was a stupid thing you made me do.
 kit I threw that one in the bin. I went back for it after swimming but the cleaners had been through.
 me He reaches for a handkerchief. When it comes out there’s a small brass key tied in the corner.
 kit Dad. Why on earth do you keep your key in there?`,
    ],
  );
  return [
    score("paper"),
    ...lines(`me He’s got his magnifying glass out. A row of three peppermints on the sill.
 kit One from Nell. One from Finch. One from Sol.
 me He takes the letters out very carefully. I’ve never seen him do anything left-handed before.
 kit How many people were the Moon, Dad?
 me He holds up five fingers. Thinks. Puts up two more.
 kit Seven.
 gil Eight.
 me He points at the yellow kitchen window.`),
    ...(f.home
      ? lines(`kit Mum. I found her amendment to the postal guide.
 me He smiles. Two little taps on the door behind him. Try the kitchen.`)
      : []),
    ...lines(`kit I thought I started writing after she died.
 me He shakes his head. Out of his wallet comes a drawing. Mum with her long, long arms. Behind it, a scrap of pale blue paper.
 me There’s a shopping list in her handwriting. On the other side a single line.
 moon Dear Kit, I can see the top of your head.
 kit I had a bald patch. I cut my fringe off with your nail scissors and I was worried people could see.
 me I can remember standing in the garden with a tea towel on my head, shouting up at the sky.
 kit She wrote the first one?
 gil First. And … and …
 me He makes a little pile with his hands. Quite a lot, then.
 kit I don’t remember her voice any more.
 me He thinks about this. Reaches out and puts two fingers lightly against my throat.
 gil Here.
 me I don’t know what to do with that. For a while we watch the light go round.`),
    frame("quiet", 6.65),
    ...lines(`kit There’s something I was going to tell you when I was older. And then I was older and we never talked about it.
 kit I knew it was you.
 me He takes his glasses off.
 kit I didn’t know about the others. But I knew you did the long ones, because every time you wrote “beautiful” you’d get to the end and put the A in above the line.
 kit I used to listen for the typewriter upstairs. If it got to nine and I couldn’t hear it I’d come down and push another question under your door.
 kit Then the typing would start. And I’d know where you were.
 me On the glass of the window he writes a very slow question mark.
 kit Why did I stop?`),
    response,
    ...lines(`me He pulls a fresh buff envelope out of his jacket and turns the flap back.
 me Inside is a printed form. The letters are cut, one by one, from the local paper.
 kit You made this?
 gil Took … ages.`),
    letter("last"),
    set("ready"),
    ...lines(`kit You want me to post this to myself?
 gil North.
 kit The old box out past the light? Dad, they stopped collecting from there before I was born.
 me He looks at me over his glasses.
 kit Right. Sorry. Different service.
 me He draws a looping line between the little pictures on my letters. Three parts of a bird.
 gil All … together.
 kit I can do that.
 me He puts the three peppermints in my pocket. One of them, I find later, is a button.`),
    score("lamplight"),
  ];
}
const endpost = [
  ...lines(`me In the slot is a nest of dry grass. I ease it to one side.
 me There are grooves in the metal. I know the shape of the little bird now.`),
  game("join"),
  set("sent"),
  score(null),
  sound("ink"),
  ...lines(`me The envelope lands with a very small sound.
 me I wait for another. A flap, a footstep, the wheels of a bicycle.
 me Nothing.
 kit You can come out now. I’ve known for years.`),
  frame("silence", 4.1),
  sound("wings"),
  score("flight", 0.6),
  frame(
    "rise",
    10.3,
    "And then, from the bottom of the box, a noise like everyone in a theatre turning the page.",
  ),
  { fly: true },
  frame("arrival", 8.1),
  score(null),
  frame("dark", 3),
  ...lines(`little Dear Moon.
 little Are you very far away tonight? Could you come a bit closer?
 little There is a man in the kitchen who keeps putting out three bowls. I’ve seen him do it six times.
 little He takes the third one back before I come in so that I won’t be sad.
 little I am waiting on the stairs so he can do it.
 little I would like very much to come in.`),
  frame("dark", 3.1),
  { childhood: true },
  ...lines(`gil Kit?
 me It takes me a little while to work out which Kit he’s asking for.
 kit Here.
 me We’re outside the post office. There are two bowls on the table. One of them is yellow.
 me Across the water the six ten is just pulling out.
 gil Boat.
 kit I can see it.
 gil Boat!
 kit I know, Dad.
 me We watch it go. He looks at me as if he’s going to ask a question and then very deliberately doesn’t.`),
  score("dawn"),
  ask(
    "There’s a pencil on the table.",
    [
      "Draw him a map of my flat.",
      [
        set("reply", "flat"),
        ...lines(`me I put in the bed, the sink, the terrible view of a brick wall. I draw a star where the phone is.
 kit I’m here most nights. Usually I’m trying to get the lid off something.
 me He takes the pencil and adds a little person outside my door. With a very big spanner.`),
      ],
    ],
    [
      "Tell him about last Wednesday.",
      [
        set("reply", "day"),
        ...lines(`kit On Wednesday I followed a man for three streets because he had the same coat as you. I wanted to see what he looked like from the front.
 gil And?
 kit Unbelievably handsome.
 me Dad sits up a little straighter.`),
      ],
    ],
  ),
  { after: true },
];
function finale(f) {
  return [
    ...(f.phone
      ? lines(`kit I found Sol’s note about the kettle. I wish you’d rung and told me about the water.
 me He draws a little zero. Then another.
 kit No, you’ve got those two the wrong way round. Here.
 me I put my number in his book again, in thick soft pencil.`)
      : []),
    ...(f.seat
      ? lines(`kit By the way, I’m glad she let you keep the moustache.
 gil Marmalade.
 kit Did she really say it?
 me He looks wounded even now. Then he mouths “twice”.`)
      : []),
    ...(f.cat
      ? lines(`me Something heavy and warm arrives on my foot. A tail makes one slow pass through Dad’s tea.
 gil Your … cat.
 kit Convenient how he’s mine now.`)
      : []),
    ...(f.swim
      ? lines(`kit Do you remember swimming in your uniform?
 me He holds up one shoe. Presses an imaginary fountain out of the leather.
 me I’d been hoping all night to find somebody who remembered it exactly the way I did.`)
      : []),
    ...lines(`kit Dad. When you first came home from hospital I used to sit with the phone in my hand until it stopped ringing.
 kit I kept thinking I’d slip up and rush you, or guess wrong and spoil it. Or you’d get tired.
 kit I let you keep trying. I’m sorry.
 me He takes a long breath in. My hand starts towards the pencil. I put it under my leg.
 gil I … like …
 me There’s a spoonful of porridge halfway to his mouth. It stays there.
 gil … when …
 me A gull comes down and has a good look at the sugar.
 gil … you …
 me He looks straight at me. He’s angry with the word. I’ve seen him like this with a jammed window.
 gil Oh, bloody hell.
 me The spoon goes down. He takes the pencil and writes on the back of my ticket.
 gil I LIKE WHEN YOU GO ON AND ON.
 kit Do you?
 me He underlines the second ON.
 kit Oh, Dad. I’ve got so much to tell you.`),
    frame("breakfast", 7.4),
    ...lines(`kit Right. There’s a woman downstairs from me who’s teaching her dog to use the lift.`),
    ...(f.stones >= 5
      ? lines(`kit Oh, I got ${f.stones === 6 ? "six" : "five"} out of a stone today. Down at the boatyard.
 me He turns his hand over. A little flat stone in his palm. A much better one than mine.
 me He’s been saving it for me.`)
      : []),
    ...(f.roost
      ? lines(`kit He’s got exactly the same stance as Edward. You know, the mayor.
 me Dad points his toes out under the table. Exactly.`)
      : []),
    ...lines(`kit He’s got the button outside worked out. It’s the one inside he’s having trouble with.
 kit So the lift opens, and there’s this small brown dog looking up at you, waiting for you to ask which floor.
 gil Which … floor?
 kit Four.
 me He laughs before I get to the good bit.
 me I start again. This time I tell it much, much longer.`),
    frame("out", 14.6),
    { credits: true },
  ];
}
export const resolveFinal = finale;
export function story(id, f) {
  if (id === "gil") {
    if (!f.met) return greeting;
    if (f.ready)
      return lines(`me Dad draws a little red box beyond the lighthouse. A long line of water on either side.
 gil Up … there.
 kit The box at the end of the north pier. I remember.`);
    if (total(f) === 3) return confession(f);
    const text = [
      !f.oven ? "Nell at the bakery" : "",
      !f.bells ? "Finch over at the boatyard" : "",
      !f.scope ? "Sol by the light" : "",
    ].filter(Boolean);
    return [
      ...lines(`me He peers into the bag, holding the flap open with one finger.
 kit Still to see ${text.join(" and ")}.
 gil Good.`),
      ask(
        "He shifts along to make room.",
        [
          "Stay for a minute.",
          [
            frame("quiet", 7),
            ...lines(`me He puts his hand on my sleeve, just above the wrist.
 me This is how he used to check whether I’d done the washing up. If the cuffs were dry I was in trouble.`),
          ],
        ],
        [
          "Head off.",
          `kit I’ll be back before the tea goes cold.
 me He tastes it and winces.`,
        ],
      ),
    ];
  }
  if (starts[id]) {
    let key = { nell: "oven", fin: "bells", sol: "scope" }[id];
    if (!f.met) return lines(before[id]);
    if (!f[id]) return starts[id];
    if (!f[key]) return lines(midway[id]);
    if (id === "fin" && f.east && !f.promise)
      return [
        ...lines(`kit I found the survey. You didn’t put in the bit about us setting out with two days’ supplies.
 fin Remind me.
 kit Two pieces of bread and an orange.
 fin Ah. And a change of shoes.
 kit You remembered.
 fin They were my shoes.`),
        set("promise"),
      ];
    if (id === "nell" && f.wash && !f.june)
      return [
        ...lines(`kit Did you know about June washing Dad’s shirt every day?
 nell Only because she came in for a bun one afternoon and fell asleep with her head on the counter.
 nell We used to look down the road, the lot of us, and see the light on in the upstairs window of the post office and think, what can I do? 
 nell June had the right idea. Go through the front door and take his shirt off him.`),
        set("june"),
      ];
    if (id === "sol" && f.phone && !f.kettle)
      return [
        ...lines(`kit Sol, the letter about the kettle. Does your daughter ring you?
 sol Every time she sees a horse.
 kit Oh.
 sol She’s a vet, Katherine. Sometimes I have to take the phone off the hook.`),
        set("kettle"),
      ];
    if (!f[id + "extra"]) return [...lines(extras[id]), set(id + "extra")];
    return lines(
      {
        nell: "nell The bread for the morning boat’s already in. We could just tell them it burnt, couldn’t we?",
        fin: "fin Careful on the boards, Knuckles. Dew’s coming down.",
        sol: "sol Give your dad my love. And if he asks, I’ve still got her pencil.",
      }[id],
    );
  }
  if (complete[id]) {
    if (f[id]) return [game(id, true)];
    if (!f[{ oven: "nell", bells: "fin", scope: "sol" }[id]])
      return lines(
        {
          oven: "me A little red bread stamp. There’s something rattling in the handle. Nell would have my hand off if I touched it.",
          bells: "me One low bell and two high. I can see Finch watching to see if I remember.",
          scope: "me There’s a paper collar round the telescope. I’d better ask Sol before I move it.",
        }[id],
      );
    let steps = [...complete[id]];
    if (total(f) === 2)
      steps.push(
        ...lines(
          `me Three old letters. The inside of the bag is warm. I picture Dad waiting outside the post office, pretending he hasn’t been looking for me.`,
        ),
      );
    return steps;
  }
  if (id === "north")
    return f.ready
      ? endpost
      : lines(`me The enamel plate says “Next collection” and then a question mark in place of the time.
 me Under it, someone’s scratched a bird into the paint.`);
  if (id === "cat")
    return [
      sound("cat"),
      ...lines(
        f.cat
          ? `me He makes a noise like a chair being dragged across a floor.`
          : `kit Marmalade?
 me He sniffs my fingers in order of preference. It’s an old ritual and I’ve missed it more than I knew.
 me When Mum brought him home I was still small enough to get down on the rug and look straight into his eyes.
 me I get down now. It’s a good deal further than I remember.`,
      ),
      set("cat"),
    ];
  if (side[id]) return f[id] ? [letter(id)] : [...side[id], set(id)];
  return lines("me A warm breeze.");
}
