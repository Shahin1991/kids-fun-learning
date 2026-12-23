# Car Wash from the ground up: making it a game kids love (December 2026)

This builds on `CAR_WASH_AND_POLLY_RESEARCH.md` (effects, sounds) and `CAR_WASH_UX_RESEARCH.md` (touch, hints, exit), most of which is now built. Those notes asked "how do we polish the wash?". This one asks "why would a child ask to play it again?".

**Status:** stage 0 (both bugs), the car picker and hidden friends (stage 2), the full-screen bay (stage 1) the lever, brushes and dryer (stage 3), and the soaps, wheels and puddle are now built. Section 1 describes the game before that.

Labels: **Measured** = I ran the current build. **Source** = I read the linked page or abstract. **Judgement** = my design opinion, to be tested with children.

## Short answer

1. **Fix two bugs first.** A child who finishes the sparkles quickly can freeze the game for good, and the car never actually drives away at the end. Both measured (section 1).
2. **The wash is too short and too small.** Scrub and rinse take 8 swipes in total, and on a phone the car fills 20 % of the screen.
3. **The child has almost no choices.** They don't pick the car, the tool, the soap, the mess or the ending. Choice is the best-supported way to raise motivation, and it is what rival apps and their reviewers talk about.
4. **Nothing is a surprise and nobody needs help.** Every car is the same brown mud, and no character asks for anything.
5. **The big idea:** turn "clean this picture" into **"look after my little car friends"**: a car with a reason to be dirty, tools you pick up, things hidden in the mud, a silly drive-through, and a drive back through a puddle so you can do it all again.

## 1. What is wrong today

### Bugs (Measured, production build, 1024 x 768)

| Bug | What happens | Cause |
|---|---|---|
| **The game can freeze for good** | Finish the six sparkles in a few seconds and press the horn. The next car arrives, then about 14 s after the *first* car's shine step began, the new car cheers while still muddy. About 8 s later every step shows as done, rubbing does nothing, and no new car ever comes. Only leaving the game fixes it. | `later(finishShine, SHINE_MAX_MS)` and `later(leave, 8000)` in `CarWash.tsx` are never cancelled, and `shined` is reset for the new car. The old timer ends the new car's wash, then sets the car count to the value it already has. |
| **The car never drives off** | After the horn, the car's position does not change for 1.2 s, then it is swapped for the next one. The wind-up-and-zoom animation exists but is never seen. | `carMove` checks `cheer` before `phase === "leave"`, and `cheer` is still true while leaving. |

The first is most likely to hit confident, fast players. The second removes the ending of every round. "Stuck" is also a top complaint about rival apps (section 2).

### Design gaps

| Finding | Evidence |
|---|---|
| **Over in 8 swipes** | Measured: 8 edge-to-edge sweeps finished scrub *and* rinse. At an unhurried half second or so each, that took 8 to 13 s. The earlier note's guess of 30 to 90 s per car was far too high for a steady swiper. A 2-year-old's small dabs will take longer. |
| **Tiny on a phone** | Measured: the car box is 334 x 200 on a 390 x 844 screen (20 %). More than half the screen below it is empty. On a phone held sideways (844 x 390) the car is taller than the space left, so its lower part is off screen. |
| **Steps blur together** | Seen in testing: one unbroken swipe finished the scrub and carried on rinsing. The tool changes under the finger, so the child never *does* the change. |
| **Wheels are never washed** | From the code: mud is clipped to the body outline. Wheels are decoration. |
| **No choices** | From the code: car order, tool, mess and ending are all fixed. The horn is the only decision. |
| **Same mess every time** | From the code: 26 random brown circles on every car. |
| **Emoji tools** | The sponge, shower, drops and sparkles are emoji on a drawn car, so they look different on each device and don't match the art. |

**Keep:** the face that worries, giggles and follows the finger; no fail state; sound tied to finger travel; idle hints; hold-to-leave; calm mode.

## 2. What the evidence says kids want

### Reviews of rival car wash apps (Source)

I read the "most helpful" US App Store reviews of five kids' car wash apps (219 reviews: [1](https://apps.apple.com/us/app/id691038835), [2](https://apps.apple.com/us/app/id1010683035), [3](https://apps.apple.com/us/app/id936716958), [4](https://apps.apple.com/us/app/id634299627), [5](https://apps.apple.com/us/app/id1608660594)). Counts are rough keyword matches. Adults wrote most of them, and some read like paid reviews, so treat this as a hint, not proof.

| Theme | Reviews | Lesson for us |
|---|---|---|
| Paying, locks | 56 | We have none. Keep it so: every car open from the start. |
| Broken or stuck | 31 | "The screen would freeze", "does not let you wash the cars". Fix our freeze first. |
| Ads | 25 | We have none. |
| Lots of cars or tools (mostly praise) | 18 | Variety is the most common reason given for liking a game. |
| Sound (mostly praise) | 14 | One asks for the brush to go "swish swish" and a twinkle. |
| Too little to do | 12 | "Would get bored easily", only four tools. |
| Slow, too many steps | 4 | "Way too long to wash one car." More depth must not mean more waiting. |

Three comments worth designing around:

- A parent of a 2-year-old: "She is always telling us 'oh no! Cars dirty again!'" They use it for counting and colours. **The dirty moment is a favourite moment.**
- "Make the car dirty and wash it." One of these apps sells dirtying the car as its unique feature.
- "When they are done let them drive it in a city."

### Child development and design (Source)

| Finding | What it means here |
|---|---|
| Nearly a third of young children in a survey of 177 parents had an "extremely intense interest", far more often boys ([DeLoache 2007](https://pubmed.ncbi.nlm.nih.gov/18020834/); the title begins "Planes, trains, automobiles"). | Real vehicle variety matters to the fans. Welcome everyone else through faces, animals and colour. |
| Choice raises intrinsic motivation, more for children than adults. It works best with small choices that don't affect the task, 2 to 4 in a row, and no reward afterwards ([Patall 2008](https://pubmed.ncbi.nlm.nih.gov/18298272/), 41 studies). | Offer about three small choices per car: which car, which soap, which finish. |
| 11-month-olds explored an object more after it did something unexpected ([Stahl & Feigenson 2015](https://pubmed.ncbi.nlm.nih.gov/25838378/)). | Hide things in the mud. Let a car sneeze. (Our players are older, so this is an extension.) |
| 20-month-olds given a material reward later helped less than those given praise or nothing ([Warneken & Tomasello 2008](https://pubmed.ncbi.nlm.nih.gov/18999339/)). | Make the thank-you come from the car, not from stars or coins. |
| 3-year-olds learned new words well when the same story was repeated, and poorly from different stories ([Horst 2011](https://pubmed.ncbi.nlm.nih.gov/21713179/)). | Keep the wash ritual and its words identical each time. Vary the car and the surprise. |
| Toddlers play at cleaning because they copy adults, and it makes them feel capable, according to a neuropsychologist ([Romper](https://www.romper.com/parenting/toddlers-play-pretend-clean-benefits)). | Real tools and a "you did it" feeling, not an abstract meter. |
| Sago Mini began with pure open play, but children kept asking "What should I do?" When characters asked for things in thought bubbles, engagement "skyrocketed". They also found chaotic, over-sensitive control frustrating ([Apple interview](https://developer.apple.com/news/?id=3t6o5jec), ages 3 to 6). | The car shows a **picture request**. Free play sits around it. |
| In a Sago Mini train toy, the train drove off while children were still telling a story with it. The fix was to leave only after a period of inactivity ([interview](https://joanganzcooneycenter.org/2014/11/14/qa-with-sago-sagos-jason-krogh/)). | Our car leaves on a fixed 8 s timer. Leave only when the child says so, or after real inactivity. |
| PowerWash Simulator's makers credit immediate visual progress, no enemies and no timers. "Satisfying" is the word they hear most. They added *layers of dirt* for depth ([Kotaku](https://kotaku.com/powerwash-sim-devs-on-making-cleaning-fun-advanced-cro-1847319502)). | Depth should come from different kinds of dirt, not from difficulty. |

## 3. The new Car Wash

**Promise to the child:** "My car friends get messy, and I make them happy."

One round is about 60 to 90 s (Judgement; tune by watching children), always in the same order:

| # | Beat | What the child does | Why they will love it |
|---|---|---|---|
| 1 | **Who's next?** | Three dirty cars peek over the garage door. Tap one. | First choice. They can pick the fire truck ten times in a row. |
| 2 | **Oh no!** | The car rolls in and a picture bubble shows what happened: a puddle, a farm, a birthday cake, paint. | A tiny story and a reason to help. |
| 3 | **Blast** | Hold to spray big lumps. They wobble, slide and *plop*. | Instant, huge result. |
| 4 | **Soap** | Pick one of three soaps (pink, blue, rainbow), then rub. Foam piles up and can be shaped into a beard or a hat. | The messiest and funniest part. Second choice. |
| 5 | **Surprise** | Something is hiding: a frog, a duck, a sock, a lost teddy. It giggles and hops out. | The reason to wash every corner. |
| 6 | **Wheels** | Rub or flick a wheel and it spins and flings mud. | New movement; washes a part that is ignored today. |
| 7 | **Whoosh!** | Pull one big lever. The car goes through floppy brushes, then a dryer that blows its cheeks out. | The real car wash moment. Big effect from one easy action. |
| 8 | **Finish** | Choose a sticker, a flag or a bow, and it stays on that car. | Third choice; "I made that". |
| 9 | **Beep beep!** | The child honks. The car says thank you and really drives off. | Pride, and the child decides when it ends. |
| 10 | **Splash!** | Sometimes the road has a puddle. Tap it: *splat*, muddy again, giggling. | "Oh no! Dirty again!" An invitation to replay, not a trick. |

Rules that keep it toddler-safe:

- **One action per beat.** No beat can fail, and each helps itself along if the child stops.
- **Tools live on a big shelf** and are picked up with a tap. A step ends when the finger lifts, so tools never change mid-swipe. Any tool does *something* funny at any time.
- **Younger and older children play the same game.** A 2-year-old can only rub and still finish. A 4-year-old hunts for surprises and matches requests.
- **Calm mode** keeps every beat but slows the brushes, drops the splatter and shows one surprise quietly.
- **A soft ending** after about four cars: the cars park, yawn and wave. "One more" stays available.

### Mess and surprise menu

| Mess | How it comes off | Good for |
|---|---|---|
| Mud | Spray, then rub | Everyone |
| Leaves and hay | Flick them away one by one (count them) | Tractor |
| Paint splats | Rub; the soap mixes the colour | Bus |
| Birthday cake and sprinkles | Wipe; crumbs go to a small bird | Ice cream van |
| Snow | Warm air melts it | Snow plough |
| Pink monster goo | Stretches, then *pops* | Monster truck |

### Cars as characters

Give each a name, a voice sound, one habit and one favourite mess: a sneezy fire truck, a ticklish bus, a shy little car, a proud tractor. Add a tractor, digger, ice cream van and monster truck first, since these silhouettes are clearly different (today eight cars share three shapes). Later: a train, a rocket or an elephant for a joke.

### Look and sound

- **Size:** fill the space. On phones held upright, give the wash bay the full height with the tools on a shelf at the bottom. On short, wide screens, size the bay by height. Aim for the bay to cover at least 60 % of the screen (20 % today).
- **Art:** replace the emoji tools and drops with drawn ones in the car's style. Show a clear dirty-to-shiny contrast: dull paint first, glossy after.
- **Sound:** a "voice" per tool (spray, squeak, squelch, brush *swish-swish*, dryer) and rising notes with progress. Leave quiet between steps so the voice is heard.
- **Words:** repeat a few each time: *dirty/clean, wet/dry, splash, scrub, rinse, shiny*. Say them as the action happens.

### Deliberately not doing

Coins, shops, locked cars, daily streaks, random prize boxes, scores or time limits. Rival reviews resent locks, and the reward study above points the same way. The existing star can stay, quietly.

## 4. Build plan

Effort: **S** under half a day, **M** one to two days, **L** more. Estimates are judgement.

| Stage | Work | Effort | Why now |
|---|---|---|---|
| **0. Fix** | Cancel a car's timers when it leaves; let `leave` win over `cheer`; add browser tests for "fast finish" and "car drives off" | S | The game can freeze |
| **1. Bigger and better paced** | Fill the screen; finish a step on finger lift; wash the wheels; leave only on the horn or real inactivity | M | Improves every session |
| **2. Choices and surprises** | Pick from three cars; three soaps; hidden friends in the mud; distinct mess types | M | Best evidence, reuses the canvas code |
| **3. The big moments** | Lever, brush tunnel and dryer; puddle splash on the way out | L | The part children will talk about |
| **4. Characters** | Tractor, digger, ice cream van and monster truck; names, habits, picture requests; stickers that stay | L | Long-term attachment |
| **5. Polish** | Drawn tools, tool sounds, new voice clips, soft ending, calm versions | M | Finish |

If only three things get built, build **stage 0, the car picker and the surprises in the mud**.

Code notes: `CarWash.tsx` is about 900 lines with many refs and loose timers, which is how the freeze got in. Before stage 2, move the round's beats into a pure, tested state machine in `src/lib/car-wash/`, with timers owned by the current car. Draw all particles on the existing canvas instead of React elements.

## 5. How we will know they love it

Watch three to five children aged 2 to 5, one at a time, on a phone and a tablet. Say nothing.

| Look for | Good sign |
|---|---|
| Do they start without help? | Rubbing within about 5 s |
| Do they laugh or talk to the car? | At least once per car |
| Do they ask for another car? | "Again!" by the second car |
| Do they get stuck or look at the adult? | Never in the wash steps |
| Which beat do they repeat? | Expand that one, cut the one they skip |
| Can they stop? | Leaves without a fight at the soft ending |

## 6. Limits of this research

- No children were observed. The loop, the timings and the cars are judgement until a playtest.
- The studies were read as abstracts, not full papers, and none is about car wash games.
- Rival apps were judged from their listings and reviews; I did not play them.
- The bugs were reproduced in desktop Chromium with a scripted mouse, not on a real tablet.
