# Car Wash: visual design (December 2026)

Why the game looks the way it does. What to build, and why children would replay it, is in `CAR_WASH_REDESIGN_RESEARCH.md`.

## The problem

- **Cars floated in the sky.** The picker put three cars on a plain blue gradient. In the wash, the floor began at about hub height, so the car hung in front of it.
- **It was bland.** No place, no character, blue on blue, flat cars, and emoji for tools (which look different on every device).

## What the research says

| Finding | Source | What we did |
|---|---|---|
| Babies already react to objects that hover: 11-month-olds shown a "floating" toy went on to drop it to test it | [Johns Hopkins](https://hub.jhu.edu/2015/04/02/surprise-babies-learning) | Things rest on something, unless floating is the joke |
| The ground surface tells viewers how far away things are, and touching the ground sets an object's place; seen in infants and adults | [Kavšek & Granrud](https://pmc.ncbi.nlm.nih.gov/articles/PMC3505277), search summary only | Tyres meet a road or floor that continues behind them; the shadow stays down when a car hops |
| Interactive things should stand out through a broader palette, outlines and shadows; ages 2 to 5 like bold colour and high contrast | [UXmatters](https://www.uxmatters.com/mt/archives/2011/10/effective-use-of-color-and-graphics-in-applications-for-children-part-i-toddlers-and-preschoolers.php) | Dark ink outlines for cars, tools and friends; scenery is paler, with outlines in its own colours |
| Removing irrelevant detail from story pictures helped attention and understanding, without making them less enjoyable (first and second graders, so older than our players) | [Keep it simple, 2020](https://www.nature.com/articles/s41539-020-00073-5), search summary only | One idea per scene. Everything in the bay belongs to a car wash |
| Children "tend to touch everything they see" | [UX Magazine](https://uxmag.com/articles/designing-experiences-for-young-kids) | No loose toys in the scenery that look tappable but do nothing |
| Engagement "skyrocketed" once a character asked for something | [Sago Mini, Apple](https://developer.apple.com/news/?id=3t6o5jec) | A host who watches, giggles and cheers |
| "There is always a weird, quirky element" | [Toca Boca](https://motionographer.com/2016/04/27/the-design-process-behind-toca-bocas-infectious-apps/) | The host is an octopus: eight arms, a job that needs them |
| Real washes sell the show: hanging curtains, spinning brushes, coloured foam, lit arches | [Tommy](https://tommycarwash.com/equipment/), [Belanger](https://www.opwvws.com/products/belanger-products/car-wash-equipment/spinlite.html) (makers' marketing) | Curtain strips, big brushes, and a row of lights that fills as the car gets clean, in the colour of the soap |

## The design

**One idea: an octopus runs the car wash.** Spend the boldness there and keep the rest calm.

- **Outside:** hills, the wash building with the octopus on its roof, and a road. Wide screens show three cars in a row. Tall screens show three lanes, with nearer cars bigger.
- **Inside:** a tiled wall, windows onto the same hills, the octopus in its water tank, a wet floor with a wheel track, and a counter holding the tools. Its own arms swing the brushes.
- **Colours:** pale tile `#dcefe6`, lagoon `#2c6e7f`, coral `#ff7a63`, butter `#ffd65c`, octopus `#8c62d9`, wet floor `#8fb0b8`. Night versions sit beside them in `car-wash.module.css`.
- **Drawn tools:** sponge, sprayer, sparkles, drops and horn, all in one style.

## Rules for changes

1. Anything with weight touches a surface marked `data-ground`. A browser test checks the cars at four screen sizes.
2. New scenery uses the scene colours and no dark ink outline. Ink means "you can touch this", or a character.
3. All scenery movement stops with reduced motion or calm mode.
4. The finger's view of the car comes first: scenery never sits in front of it.

## Limits

No children were observed. Rows marked "search summary only" were not read in full (the study site blocked automated reading). The octopus and the palette are design judgement, to be tested by watching children play.
