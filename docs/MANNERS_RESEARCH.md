# Manners Builder: what to teach, what works, and a design sketch (November 2026)

Research notes for the "manner builder" entry in `idea.md`: a game that teaches children aged 2-8 good manners and social behaviour. There are five topics: what is right for each age, what helps children learn it, how existing children's apps present it, what to avoid, and a design sketch that fits this app.

**Method.** I read `docs/GAME_RESEARCH.md`, `docs/PUZZLE_RESEARCH.md`, `docs/CHILD_UX_REVIEW.md`, `docs/ROADMAP.md`, the design-principles memory file and the shared game code (`PickRound`, `ChoiceQuiz`, `SpeakTitle`, `finishActivity`, Road Safety, Dress for the Weather, Feelings, Lunchbox, audio). I then checked each claim against the source that owns it:
- developmental frameworks, read in full where possible: CDC milestone pages, HealthyChildren.org (AAP), Head Start ELOF, the UK EYFS statutory framework (September 2026), the DfE relationships education guidance (in force September 2026), CASEL, and NCERT's foundational-stage learning outcomes;
- papers, through their PubMed or Europe PMC records or the publisher abstract via Crossref and OpenAlex;
- vendors' own pages and App Store listings.

Two PDFs (EYFS and DfE) wouldn't render, so I pulled their text out with a throwaway script and quote it here. Evidence strength is labelled **strong**, **moderate**, **mixed** or **weak**. Those labels are my judgement, explained each time.

**Not covered.**
- No children, no prototype, and nothing was playtested. Everything in section 5 is a design proposal.
- Several sources I could only read in part:
  - For most papers I read the abstract, not the full text, so effect sizes are quoted only where the abstract gives them.
  - Mares & Pan's Sesame Street meta-analysis (2013) had no reachable abstract, so it isn't used.
  - Cingel et al. (2019, *Media Psychology*) is cited through UC Davis's press release.
  - The NSPCC site blocked automated access, so the PANTS rule is quoted from a Welsh Government page.
  - Khan Academy Kids' help-centre pages returned 403, so their SEL content is described only from search-engine excerpts.
- No primary source I found lists "please" and "thank you" as an age milestone. The frameworks speak of greetings, "respectful language" and "courtesy and manners" in general. Gleason's classic studies of how children pick up "hi, thanks, bye" (1976, 1980) were only available as scanned JSTOR PDFs I couldn't read.
- Cultural claims are kept to what a source supports: eye contact, helping as a duty, and the moral versus custom distinction. I give no specific claims about eating customs in any particular culture. Where examples such as eating with hands appear, they illustrate that families differ, not a sourced fact.
- I found no trial of a manners app for this age, and no study of the "choose the polite answer" mechanic itself. The game-media evidence below is for TV, apps in general and video games, mostly with older participants.

---

## Summary

1. **Knowing the rule comes years before doing it.** Children aged 3-8 say they should share equally, but they don't actually share equally until about 7-8 ([Smith, Blake & Harris 2013](https://doi.org/10.1371/journal.pone.0059510); [Fehr et al. 2008](https://doi.org/10.1038/nature07155)). A choose-the-kind-answer quiz mostly tests knowledge most 4-year-olds already have. The game should practise *what to say and do* and *how the other person feels*, and must not claim to change behaviour.
2. **What children can manage changes a lot with age.** At 2-3: noticing someone is upset, helping tidy up, playing next to others. At 3-5: taking turns in small groups, asking politely, comforting a friend. At 5-8: following game rules, solving conflicts, including others, reasons for rules (CDC, AAP, ELOF and EYFS, section 1).
3. **Repair beats "say sorry".** For 6-7 year olds, an apology repaired the friendship, but only an offer to fix the harm made the hurt child feel better ([Drell & Jaswal 2016](https://doi.org/10.1111/sode.12168)). The AAP advises asking for an apology only once a child understands what they did ([HealthyChildren 2024](https://www.healthychildren.org/English/ages-stages/preschool/Pages/Social-Development-in-Preschoolers.aspx)).
4. **The in-game reward should be the other character's reaction, not stickers.** Material rewards for helping or sharing reduced later helping in 20-month-olds and 3-year-olds; praise did not ([Warneken & Tomasello 2008](https://pubmed.ncbi.nlm.nih.gov/18999339/); [Ulber et al. 2016](https://pubmed.ncbi.nlm.nih.gov/27084549/)).
5. **Prosocial media has small-to-moderate positive effects, and talking about it with an adult matters.** The meta-analyses agree ([Mares & Woodard 2005](https://doi.org/10.1207/s1532785xmep0703_4); [Coyne et al. 2018](https://pubmed.ncbi.nlm.nih.gov/29083208/)). Daniel Tiger's benefits for empathy showed up in children whose viewing was usually talked about with a parent ([Rasmussen et al. 2016](https://doi.org/10.1080/17482798.2016.1203806)). Its app did improve the use of its coping strategies a month later ([Rasmussen et al. 2018](https://doi.org/10.1080/15213269.2018.1476890)).
6. **Show the unkind act briefly, then state the lesson plainly.** Children of 4-6 struggled with lessons about inclusion when episodes spent most of their time on exclusion. A 30-second explicit explanation fixed much of it ([UC Davis on Cingel et al. 2019](https://www.ucdavis.edu/news/moral-lessons-childrens-television-programs-may-require-extra-explanation-be-effective)).
7. **Separate kindness from customs.** Children treat hurting someone as wrong whatever the rule, and customs as changeable ([Yoo & Smetana 2022 meta-analysis](https://pubmed.ncbi.nlm.nih.gov/35311313/)). Eye contact, greetings and table customs vary by culture ([Akechi et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23516627/)). The game should treat "be gentle, wait, help, fix it" as universal, and greetings and meals as "lots of good ways".
8. **Never reward a hug.** A child's "no" to touch should be shown as respected, and greeting options should include a wave or high five ([ZERO TO THREE 2025](https://www.zerotothree.org/resource/high-five-or-hug-teaching-toddlers-about-consent/); [DfE 2025](https://assets.publishing.service.gov.uk/media/6970e7e67e827090d02d42e0/Relationships_education_relationships_and_sex_education__RSE__and_health_education__for_intro_1_September_2026_.pdf) para 27).

---

## 1. What to teach, by age

### How to read the milestones
- **CDC milestones are a floor, not an average.** Since the 2022 revision, each milestone is one that at least 75% of children reach by that age. Social-emotional milestones had the least normative data ([Zubler et al., Pediatrics 2022](https://pubmed.ncbi.nlm.nih.gov/35132439/)). Many children do these things earlier.
- **The CDC pages stop at 5 years.** For 6-8 I used the end-of-reception EYFS goals (age 5), the DfE primary relationships curriculum, CASEL and NCERT Grades 1-2.
- **The app's bands are 2-3, 4-6 and 7-8** (`AGE_GROUP_LABELS` in `src/data/modules.ts`). The research bands below (2-3, 4-5, 6-8) map onto them closely enough. Section 5 uses the app's bands.

### What the frameworks say

| Age | What most children do (source) | What that means for manners |
|---|---|---|
| **2** | "Notices when others are hurt or upset, like pausing or looking sad when someone is crying" ([CDC 2 years, updated May 2026](https://www.cdc.gov/act-early/milestones/2-years.html)). "May refuse to share things that interests them"; empathy is starting; pretend play helps them learn "what it's like to be in someone else's shoes" ([AAP, 2 year olds](https://www.healthychildren.org/English/ages-stages/toddler/Pages/social-development-2-year-olds.aspx), 2022) | Notice feelings, comfort with an object (blanket, toy). Refusing to share is normal: don't treat it as a failure |
| **2½** | "Plays next to other children and sometimes plays with them"; "Follows simple routines when told, like helping to pick up toys" ([CDC 30 months](https://www.cdc.gov/act-early/milestones/30-months.html)) | Tidy-up, simple helping, parallel play |
| **By 3** | "Notices other children and joins them to play"; two back-and-forth exchanges in conversation ([CDC 3 years](https://www.cdc.gov/act-early/milestones/3-years.html)). By 36 months: comforting others and "tries to help others with simple tasks"; "sometimes taking turns" ([Head Start ELOF IT-SE 5, 8](https://headstart.gov/school-readiness/article/social-infant), 2015) | Greet and say bye, short turn-taking, comfort, help |
| **3-4** | "Learn to take turns and share toys in small groups"; "work out solutions to disputes by taking turns or trading toys"; "they'll actually ask politely much of the time" ([AAP, preschoolers](https://www.healthychildren.org/English/ages-stages/preschool/Pages/Social-Development-in-Preschoolers.aspx), Dec 2024). "Sometimes engages in prosocial behavior with adults, such as greeting the teacher or saying goodbye" ([ELOF P-SE 2](https://headstart.gov/school-readiness/article/social-preschool)) | Asking politely instead of grabbing, turns, trading, greetings |
| **4** | "Comforts others who are hurt or sad"; "Likes to be a 'helper'"; "Changes behavior based on where she is (place of worship, library, playground)"; asks to play with others ([CDC 4 years](https://www.cdc.gov/act-early/milestones/4-years.html)). Apology explanations "will begin to mean something" by 4 ([AAP](https://www.healthychildren.org/English/ages-stages/preschool/Pages/Social-Development-in-Preschoolers.aspx)) | Comforting, helping, "inside voice" behaviour that fits the place, sorry with a reason |
| **5** | "Follows rules or takes turns when playing games with other children"; "Does simple chores at home, like… clearing the table after eating"; more than three conversational exchanges ([CDC 5 years](https://www.cdc.gov/act-early/milestones/5-years.html)) | Game rules, waiting, helping at the table, listening in conversation |
| **By 5 (60 months)** | "Engages in prosocial behaviors with adults, such as using respectful language or greetings"; "Asks or waits for adult permission before doing something when they are unsure" (P-SE 2). "Uses basic strategies for dealing with common conflicts, such as sharing, taking turns, and compromising" (P-SE 5). "Demonstrates willingness to include others' ideas" (P-SE 4). "Makes empathetic statements" (P-SE 7) ([ELOF preschool](https://headstart.gov/school-readiness/article/social-preschool)) | Asking permission, conflict strategies, including others, kind words |
| **End of reception (5)** | Self-Regulation: "being able to wait for what they want and control their immediate impulses"; "Give focused attention to what the teacher says". Managing Self: "Explain the reasons for rules, know right from wrong". Building Relationships: "Work and play cooperatively and take turns with others"; "Show sensitivity to their own and to others' needs" ([EYFS statutory framework, dated 13 July 2026, effective 1 September 2026](https://assets.publishing.service.gov.uk/media/6a5f8e4fb00f3323bf1a23a1/EYFS_group_and_school_based_from_September_2026.pdf), p. 13) | Waiting, listening, reasons behind rules, turn-taking |
| **3-8 (India)** | CG-4 is "respond positively to social norms". C-4.5 runs from "Waits for their turn… with teachers support" (Balvatika) to negotiating tasks with others (Grades 1-2). C-4.6 is "Shows kindness and helpfulness to others (including animals and plants)". C-4.7 is playing with children of different "gender, ethnicity, spoken language, age, special education needs" and noticing "other children use different words for the same object". CG-5 is "Seva": putting toys back, helping ([NCERT, Learning Outcomes for the Foundational Stage](https://ncert.nic.in/pdf/publication/otherpublications/Learning_Outcome_for_the_Foundational_Stage.pdf), undated, built on NCF-FS) | Turn-taking, kindness to people and animals, including children who are different, helping. The app follows CBSE, so this one matters |
| **5-11 (England)** | "Respectful, kind relationships" includes "The conventions of courtesy and manners", "setting and respecting healthy boundaries… with friends, family, peers and adults" and respecting "those who are different". "Caring friendships": friendships "do not make others feel lonely or excluded"; "resorting to violence is never right" ([DfE statutory guidance, July 2025, in force 1 September 2026](https://assets.publishing.service.gov.uk/media/6970e7e67e827090d02d42e0/Relationships_education_relationships_and_sex_education__RSE__and_health_education__for_intro_1_September_2026_.pdf), pp. 8-9) | Courtesy, boundaries, inclusion, standing up for others, no hitting |
| **All ages (framework)** | Social Awareness includes "Showing concern for the feelings of others", "Understanding and expressing gratitude" and "Identifying diverse social norms, including unjust ones". Relationship Skills includes "Resolving conflicts constructively" and "Seeking or offering support and help when needed" ([CASEL framework](https://casel.org/fundamentals-of-sel/what-is-the-casel-framework/), 2020) | Gratitude, empathy, the idea that norms differ |

### Skill by skill

| Skill | 2-3 | 4-5 | 6-8 | Notes |
|---|---|---|---|---|
| Please / thank you | Hear it modelled; say it with a prompt | Asks politely "much of the time" (AAP) | Use it on their own; thank someone for the thought behind a gift | No milestone source names these words. Treat them as part of "respectful language" (ELOF) and "courtesy" (DfE) |
| Greetings | Wave, say hi and bye | Greet adults and friends (ELOF P-SE 2) | Greet someone new; learn a friend's word for hello (NCERT C-4.7) | The *form* varies by family and culture (section 4) |
| Sharing and turns | Often refuses to share, which is normal (AAP); short turns with adult help | Turns and trading in small groups (AAP); game rules at 5 (CDC) | Fair splitting; children only *act* on equal sharing at about 7-8 ([Smith 2013](https://doi.org/10.1371/journal.pone.0059510); [Fehr 2008](https://doi.org/10.1038/nature07155)) | Teach "my turn, your turn" before "share it all" |
| Waiting | Very short, with a visible cue | "Wait for what they want" (EYFS, by 5); waits for turn (NCERT) | Wait in line, don't interrupt | Pair with a visible timer or count |
| Sorry and repair | Shows guilt and tries to repair at 2-3 ([Vaish 2018](https://pubmed.ncbi.nlm.nih.gov/28830002/)) | Explanations mean something from about 4 (AAP) | Sorry plus fixing it ([Drell & Jaswal 2016](https://doi.org/10.1111/sode.12168)) | Always pair "sorry" with a way to help |
| Asking permission | Not yet expected | "Asks or waits for adult permission… when they are unsure" (ELOF, by 60 months) | Ask before borrowing; accept "no" | Also teaches consent from the other side |
| Gentle hands | Gentle with pets and friends, with adult help | Uses words instead of grabbing (AAP); "basic problem-solving" (ELOF P-SE 5) | "Resorting to violence is never right" (DfE) | |
| Listening | Two back-and-forth exchanges (CDC 3) | More than three exchanges (CDC 5); attends to the teacher (EYFS) | Don't interrupt; listen to the end | |
| Helping | Tidy up when asked (CDC 30 months) | "Likes to be a helper" (CDC 4); chores (CDC 5) | Offer help without being asked | |
| Empathy and comfort | Notices upset (CDC 2) | Comforts (CDC 4); empathetic statements (ELOF) | Takes others' perspective (CASEL) | |
| Inclusion | Plays next to others | Includes others' ideas (ELOF P-SE 4) | Notices and invites someone left out (DfE "Caring friendships") | 4-6 year olds find inclusion lessons hard (section 2) |
| Table manners | Sits for a meal, says ta | Helps clear the table (CDC 5) | Passes food, waits for others | Mostly custom, which varies. Keep it to helping and asking |

---

## 2. What works for teaching it

| Approach | What the evidence says | Strength | What it means for the game |
|---|---|---|---|
| **Universal SEL programmes in preschool** | 63 studies of children aged 2-6 in childcare settings: social competence d = 0.30, emotional competence d = 0.54, self-regulation d = 0.28 ([Blewitt et al., JAMA Netw Open 2018](https://pubmed.ncbi.nlm.nih.gov/30646283/)) | **Strong** for teacher-led programmes, **not** for apps | An app is at best a supplement to what adults do |
| **Modelling** | "Children learn by watching everyone around them, especially their parents" ([AAP 2018](https://www.healthychildren.org/English/family-life/family-dynamics/communication-discipline/Pages/How-to-Shape-Manage-Young-Child-Behavior.aspx)). In TV studies, effects were largest for altruism "primarily because such content tended to involve explicit modeling" ([Mares & Woodard 2005](https://doi.org/10.1207/s1532785xmep0703_4)) | **Moderate** | Characters should *show and say* the kind act, out loud, every time. The voice is the model |
| **Describing the behaviour when praising** | The AAP recommends "describing their behaviors and praising them", e.g. "Good job using your inside voice" ([2018](https://www.healthychildren.org/English/family-life/family-dynamics/communication-discipline/Pages/How-to-Shape-Manage-Young-Child-Behavior.aspx)). Praise or criticism of the *person* led to more "helpless" responses after a setback than praise of the *process*, in 5-6 year olds ([Kamins & Dweck 1999](https://pubmed.ncbi.nlm.nih.gov/10380873/)) | **Moderate** (lab role-play) | Say what the child's choice *did* ("You asked for a turn, so Omar shared"), not "Good girl" or "You're so kind" |
| **"Be a helper" versus "help"** | Asking 3-6 year olds to "be a helper" raised helping more than asking them "to help" ([Bryan et al. 2014](https://pubmed.ncbi.nlm.nih.gov/24779480/)). But after setbacks, the "be helpers" wording made 4-5 year olds' attitudes worse and reduced helping ([Foster-Hanson et al. 2020](https://pubmed.ncbi.nlm.nih.gov/30230532/)) | **Mixed** | Use "helper" only as an invitation before an easy task. After a non-preferred choice, talk about actions, never identity |
| **Rewards versus praise** | Material reward reduced later helping in 20-month-olds; praise did not ([Warneken & Tomasello 2008](https://pubmed.ncbi.nlm.nih.gov/18999339/)). Same for costly sharing in 3-year-olds ([Ulber et al. 2016](https://pubmed.ncbi.nlm.nih.gov/27084549/)). Across 128 studies, tangible and expected rewards undermined intrinsic motivation and were "more detrimental for children", while positive feedback raised it ([Deci, Koestner & Ryan 1999](https://pubmed.ncbi.nlm.nih.gov/10589297/)) | **Strong** (consistent lab findings, several labs) | The reward for a kind choice is the character's happy reaction and thanks. No points per kind act |
| **Perspective-taking and theory of mind** | Training programmes for children (mean age 5) raised theory-of-mind scores, Hedges' g = 0.75 ([Hofmann et al. 2016](https://pubmed.ncbi.nlm.nih.gov/26901235/)). Prosocial TV improved 4-6 year olds' perspective-taking, which then improved moral judgements ([Cingel & Krcmar 2017](https://doi.org/10.1177/0093650217733846)) | **Moderate** (lab measures, not everyday behaviour) | Ask "How does Maya feel?" before "What should Leo do?" |
| **Emotion labelling** | The ELOF expects preschoolers to use "words to describe the feelings of adults or other children" (P-SE 6). Emotional competence had the largest SEL effect (Blewitt 2018). Daniel Tiger app play raised emotion knowledge in 3-4 year olds a month later ([Rasmussen et al. 2018](https://doi.org/10.1080/15213269.2018.1476890)) | **Moderate** | Every reaction names the feeling: "Omar feels sad." Reuse the app's feelings vocabulary (`src/data/emotions.ts`) |
| **Pretend and role play** | "Existing evidence does not support strong causal claims about the unique importance of pretend play"; for social skills the research "leans against the crucial causal position" ([Lillard et al. 2013](https://pubmed.ncbi.nlm.nih.gov/22905949/)) | **Weak** as a cause; fine as a format | Role play is a good *frame* for the game, but not a proven teaching method in itself |
| **Social Stories** (Carol Gray) | Designed for autistic people. Single-case meta-analysis: "low to questionable overall effectiveness", better for reducing inappropriate behaviours than for teaching social skills ([Kokina & Kern 2010](https://pubmed.ncbi.nlm.nih.gov/20054628/)). For 3-5 year olds with challenging behaviour, rigour and effects were "variable" ([Wahman et al. 2019, preprint](https://doi.org/10.31234/osf.io/fch6t)) | **Weak** for typically developing children | Borrow the *writing rules*, not the claims (below) |
| **Repair after harm** | Only restitution made 6-7 year olds feel better. Spontaneous or prompted apologies, and restitution, all led them to share more with the transgressor than no apology did ([Drell & Jaswal 2016](https://doi.org/10.1111/sode.12168)). Guilt "motivates reparative behavior in children 2-3 years of age" ([Vaish 2018](https://pubmed.ncbi.nlm.nih.gov/28830002/)) | **Moderate** | Sorry scenes end with fixing it: rebuild the tower, fetch a tissue |
| **Prosocial TV** | 34 studies, 5,473 children: "consistent moderate positive effects". "Strong negative effects" in the few studies where the prosocial content was itself aggressive ([Mares & Woodard 2005](https://doi.org/10.1207/s1532785xmep0703_4)) | **Moderate** | No slapstick violence in the scenes, even played for laughs |
| **Prosocial media in general** | 72 studies: higher prosocial behaviour and empathic concern, lower aggression. Moderated by age and by active versus passive media. Effects were stronger for helping than for donating ([Coyne et al. 2018](https://pubmed.ncbi.nlm.nih.gov/29083208/)) | **Moderate**, small effects | Supports trying, not big promises |
| **Prosocial video games** | 98 studies, 36,965 participants: prosocial games raise prosocial outcomes, violent games lower them ([Greitemeyer & Mügge 2014](https://pubmed.ncbi.nlm.nih.gov/24458215/)) | **Moderate** overall; samples are mostly not young children (I couldn't check the age breakdown) | Plausible, not shown, for ages 2-8 |
| **Daniel Tiger's Neighborhood** | 127 children aged 2-6, 10 episodes: higher empathy, self-efficacy and emotion recognition, but only "when their regular TV-watching experiences are frequently accompanied by active mediation", especially for younger and low-income children ([Rasmussen et al. 2016](https://doi.org/10.1080/17482798.2016.1203806)). With 121 families, children who played the app used the show's emotion-regulation strategies more often a month later ([Rasmussen et al. 2018](https://doi.org/10.1080/15213269.2018.1476890)) | **Moderate** for the app plus show; mediation matters | Give parents a one-line "talk about it" prompt |
| **How explicit the lesson is** | In two 2019 studies of 4-6 year olds, inclusion lessons were hard to grasp. Without inserts most children "expressed more exclusionary attitudes". A 30-second literal explanation helped, most of all for children low in theory of mind ([UC Davis summary](https://www.ucdavis.edu/news/moral-lessons-childrens-television-programs-may-require-extra-explanation-be-effective); [paper](https://doi.org/10.1080/15213269.2019.1601570)) | **Moderate** (two studies) | State the lesson in one plain sentence. Keep the unkind part short |
| **Educational apps in general** | Apps teach when they are "active, engaged, meaningful, and socially interactive" within "a supported learning goal" ([Hirsh-Pasek et al. 2015](https://pubmed.ncbi.nlm.nih.gov/25985468/)). The AAP stresses "parent-child shared media use" for ages 0-5 ([Media and Young Minds 2016](https://pubmed.ncbi.nlm.nih.gov/27940793/)) | **Consensus review**, not a trial | Real-life scenes ("meaningful"), and a hook for parent talk ("socially interactive") |

**The gap between knowing and doing.**
- Children aged 3-6 correctly predicted they would favour themselves, and 7-8 year olds correctly predicted they would share equally ([Smith, Blake & Harris 2013](https://doi.org/10.1371/journal.pone.0059510)). So the gap is not a lack of willpower or knowledge: younger children simply give the norm less weight when it costs them.
- An app quiz can rehearse scripts ("Can I have a turn, please?") and name feelings. Whether children *use* them is up to the adults around them, which is consistent with the mediation findings above.
- The parent area should say this honestly.

**Carol Gray's Social Story writing rules, used as a style guide** ([Social Stories 10.4 Criteria, Gray, Faherty, Timmins & Lanou, 2023](https://carolgraysocialstories.com/wp-content/uploads/2023/11/2023-Social-Stories-10.4-Criteria.pdf); the document is copyrighted, so this is a paraphrase):
- Describe much more than you direct: at least four descriptive sentences per coaching sentence, and at most one sentence that coaches the audience.
- Use only first- or third-person sentences, in a "patient and positive" tone. Describe without "judgment, devaluation, or unidentified opinion".
- "A minimum of 50% of all Social Stories developed for an Audience praise what the Audience is doing well."
- Answer where, when, who, what, how and why, including *why* people do things.

For this game that means:
- Scenes about a character (Riya, Omar), not about "you".
- Mostly describe what happens and how people feel; one line of coaching at most.
- At least half of the scenes simply show and celebrate a kind act, with no dilemma.

---

## 3. Mechanics in existing children's products

These are the mechanics only, for an original game. No characters or art are to be copied.

| Product (vendor source) | Mechanic | Take | Avoid |
|---|---|---|---|
| **Daniel Tiger's Neighborhood** (PBS KIDS) | **Strategy songs**: short tunes pairing a feeling with a concrete action, such as breathing, asking for help or using words. They are easy to recall mid-meltdown ([PBS KIDS for Parents, 2021](https://www.pbs.org/parents/thrive/daniel-tigers-neighborhood-songs-for-every-kind-of-meltdown)). **Guess the Feeling**: feelings charades from faces and body language ([PBS show page](https://www.pbs.org/parents/shows/daniel)). **Routine games** like bedtime and bathroom, in an app "designed to extend the series' social-emotional curriculum" ([App Store](https://apps.apple.com/us/app/daniel-tigers-play-at-home/id553211336)) | One short, original jingle per skill, e.g. "My turn, your turn". Read-the-face rounds | Don't reuse their lyrics, tunes or characters |
| **Breathe, Think, Do with Sesame** (Sesame Workshop) | The child helps a monster calm down and solve everyday problems: tap to help it breathe, think of plans, try one. Encouraging phrases the parent can personalise; a parent section; ages 2-5 ([App Store](https://apps.apple.com/us/app/breathe-think-do-with-sesame/id721853597), last updated 2022) | **Help a character** rather than be tested. Parent-recorded or parent-chosen praise lines | Some App Store reviews say a 5-year-old found the monster scary, so keep characters soft |
| **Khan Academy Kids** | A "Hello Song" that greets the child and asks them to tap the picture matching their mood. Library lessons on sharing, helping, faces and manners (vendor help-centre pages, [here](https://khankids.zendesk.com/hc/en-us/articles/360006993852-Sing-Dance-and-Learn-with-Super-Simple-Songs-and-Khan-Academy-Kids) and [here](https://khankids.zendesk.com/hc/en-us/articles/360013113232-Get-ready-for-school-with-Khan-Academy-Kids), seen only as search excerpts) | A mood check-in at the start | |
| **Sago Mini Friends** | "Choose a character and guide them to a friend's house", "ring the doorbell", then "a short activity for the two friends to do together", where "they get to take turns, share and help out". Built for the shift from parallel to social play ([Sago Mini letter to parents](https://sagomini.com/article/friends-letter-to-parents/), about 2016) | **Visit and do something together**: the kind act is the activity itself, so there is no quiz | |
| **Toca Boca** | Open-ended toys: "No rules apply to these roads" (Toca Cars); kids "free to learn and play their way" ([tocaboca.com](https://tocaboca.com/app/toca-blocks/)) | A free-play sandbox for 2-3 year olds, for example setting the table for teddy | Hard to teach a specific skill this way |
| **Pok Pok** | "No rules, no levels to beat, no 'just one more go'"; "no right or wrong, no winning or losing"; no ads or in-app purchases; ages 2-7 ([Pok Pok FAQ](https://playpokpok.com/faqs/)) | Calm, no-pressure pacing; easy to walk away | |

**The mechanics, in general terms:**
1. **Scenario, then choose a response.** A short scene and 2-3 options. This is the most direct way to teach a script, but it tests knowledge, and a "wrong" choice can feel like a fail state.
2. **Help a character.** The character shows a need (a sad face, a dropped toy) and the child does the helpful action by tap or drag. Nothing is wrong, and it fits 2-3 year olds.
3. **Feelings reaction.** The other character's face and voice change after the choice. This is the consequence, without any buzzer or scoring.
4. **Read the face.** Show a face and body; ask "How does Omar feel?"
5. **Routine sequencing.** Put the steps of a polite routine in order: knock, wait, say hello.
6. **Strategy jingle.** A 3-5 second sung line, repeated in every scene of that skill.
7. **Sandbox role play.** A tea party or a visit with no right answers; the characters react warmly to kind acts.

---

## 4. Pitfalls

**Shaming and "wrong answer" feedback.**
- Person-level criticism leads to helpless responses and self-blame in 5-6 year olds ([Kamins & Dweck 1999](https://pubmed.ncbi.nlm.nih.gov/10380873/)). Guilt about a *specific act* motivates repair from age 2-3 ([Vaish 2018](https://pubmed.ncbi.nlm.nih.gov/28830002/)).
- So feedback should point to the act, its effect on the other person, and a way to fix it. It should never be about what kind of child this is.
- Banned words in any spoken line: *wrong, bad, naughty, rude, no!*, *shame*, *you should be ashamed*.
- `PickRound` plays a soft "failure" bloop and wobbles the picked card (`src/components/games/PickRound.tsx:85-89`). In a manners game even that reads as "you were bad", so use the other character's reaction instead (section 5).

**Moralising and long "bad behaviour" scenes.**
- In TV, a typical segment spends about nine minutes on exclusion and three on resolution. Children then took away the exclusion ([UC Davis summary of Cingel et al. 2019](https://www.ucdavis.edu/news/moral-lessons-childrens-television-programs-may-require-extra-explanation-be-effective)).
- Keep any unkind act under about 2 seconds, then state the lesson in one literal sentence.
- Don't make the unkind option the funny one. Prosocial content that was itself aggressive had "strong negative effects" ([Mares & Woodard 2005](https://doi.org/10.1207/s1532785xmep0703_4)).

**Over-claiming.** Knowing is not doing (section 2). The parent area should say "practises what to say and how others feel", not "teaches your child manners".

**Forced or empty apologies.**
- The AAP: ask for an apology "once they understand what they've done wrong—but not before". Simply saying "I'm sorry" may not help; they "need to know why" ([HealthyChildren 2024](https://www.healthychildren.org/English/ages-stages/preschool/Pages/Social-Development-in-Preschoolers.aspx)).
- Sorry scenes should explain the effect, then show the repair ([Drell & Jaswal 2016](https://doi.org/10.1111/sode.12168)).

**"Always share."**
- Two-year-olds "may refuse to share", and that is ordinary ([AAP](https://www.healthychildren.org/English/ages-stages/toddler/Pages/social-development-2-year-olds.aspx)).
- A child who has to hand over a toy at once, every time, isn't the goal. Taking turns, trading and "when I'm finished" are the strategies the AAP and ELOF name.
- The game should accept "Can I have it when you're done?" as a kind answer, and let the character with the toy finish first.

**Cultural variation: teach kindness as universal and customs as varied.**
- Children separate moral rules (don't hurt) from conventions (how we eat), and the distinction grows with age ([Yoo & Smetana 2022](https://pubmed.ncbi.nlm.nih.gov/35311313/)). The game should do the same.
- **Eye contact.** Finnish and Japanese adults reacted alike physiologically to eye contact. But the Japanese participants rated faces making eye contact as angrier, less approachable and more unpleasant ([Akechi et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23516627/)). Don't teach "look people in the eye" as a rule. Use "turn towards them and listen" instead.
- **Helping as a duty or a choice.** Indian adults and children treated failing to help in moral terms in all conditions; Americans mostly only when the need was life-threatening ([Miller, Bersoff & Harwood 1990](https://pubmed.ncbi.nlm.nih.gov/2308074/)). Families in the app's CBSE audience may expect more helping than the US sources assume. That is a reason to show helping often, not to argue about it.
- **How feelings are shown.** The ELOF notes toddlers adjust how they express emotions "based on the child's cultural background" (IT-SE 6). CASEL lists "Identifying diverse social norms".
- **In practice:**
  - Greetings are a set of equally good choices: wave, "hello", namaste, salaam, handshake, high five, and a hug *if both want one*.
  - Meals: spoon, fork, hands and chopsticks are all fine. The manners are washing hands, waiting for everyone, asking for a dish to be passed, and thanking the cook.
  - At a friend's house: "Every family has its own way. We can follow the host's way." This doubles as a lesson for 7-8 year olds.
  - Use a mix of names and skin tones, as Lunchbox already does (`src/components/lunchbox/Lunchbox.tsx:11-18`). Use NCERT's "different words for the same object" (C-4.7) as a scene.

**Consent and body autonomy.**
- ZERO TO THREE: ask "Do you want to give Grandma a hug, high-five, or wave?" rather than "making the child hug automatically", and "always respect their 'no,' whether it's a hug, tickle, kiss, or other touch" ([High Five or Hug?, November 2025](https://www.zerotothree.org/resource/high-five-or-hug-teaching-toddlers-about-consent/)).
- DfE: primary relationships education should cover "boundaries, privacy, and children's rights over their own bodies" (para 27). The NSPCC's PANTS rule says "Always remember your body belongs to you" and "No means no" ([quoted by the Welsh Government](https://www.gov.wales/parenting-give-it-time/guidance-and-advice/tricky-moments-and-behaviours/keeping-your-child-safe-from-abuse)).
- For the game:
  - A hug or kiss is never the single "polite" answer.
  - A character who says "no hugs, please" is always respected, and the scene praises the child who accepts it.
  - A "stop" in a rough or tickle game means stop at once.
  - No scene rewards keeping a secret, or obeying an adult who makes a character uncomfortable.
  - Asking-permission scenes use familiar adults and objects.

**Reward design.**
- Material rewards for prosocial acts undermine them in toddlers and preschoolers; praise doesn't (Warneken 2008; Ulber 2016). The app has already flagged the overjustification effect (`docs/CHILD_UX_REVIEW.md` #9).
- So:
  - No "kindness points", no star per kind choice, no ranking.
  - The in-world reward is the character's smile and "Thank you!".
  - App stars come only every 5 scenes via `finishActivity`, like every other game. Strictly, Deci et al. found even expected completion rewards undermine interest (d = -0.36). Keeping stars rare and the same everywhere is a compromise, not something the research shows is free.

**Characters whose mood is used to pressure the child.**
- In apps used by 3-5 year olds, "parasocial relationship pressure" appeared in about a fifth to a quarter of apps with characters ([Radesky et al. 2022](https://pubmed.ncbi.nlm.nih.gov/35713902/)). This means a character used to push the child to keep playing or to buy.
- A character whose mood changes must react only to the scene. It must never look sad when the child stops, leaves or hasn't played today.

**Fear.** Keep faces soft. Sadness should be mild and brief, and there should be no shouting adults: reviews of Breathe, Think, Do mention a 5-year-old finding the monster scary.

---

## 5. Recommendations for this app

### Shape
One shared engine and three modules, one per age band, following the house pattern:
- pure rules and data in `src/lib/…` with a vitest file;
- the game in `src/components/…`;
- a thin page using `ActivityHeader` and `ClientOnly`, like `src/app/early-learning/road-safety/page.tsx`;
- entries in `src/data/modules.ts`.

| Band | Module (working title) | Interaction | Session |
|---|---|---|---|
| 2-3 (`toddler`) | **Kind Helper** | Help a character: one big tap or drag target. No choice and no wrong answer | 5 short scenes, about 2 min |
| 4-6 (`early-learning`) | **Manners Builder** | Scene, then 2 choices (3 after a few rounds), then the other character's reaction, then a one-line lesson. Every third round a face-reading round ("How does Omar feel?") | 5 scenes per star, as house rule |
| 7-8 (`advanced`) | **Kind Choices** | Scene, then 3 choices, including "more than one good answer" scenes and two-step scenes (say sorry, *then* choose how to fix it) | 5 scenes per star |

This also covers the roadmap's **Calm Corner** idea of "kind-choice stories" (`docs/ROADMAP.md` item 1). It extends **Feelings** (`src/app/toddler/emotions`) from naming feelings to acting on them, as `docs/CHILD_UX_REVIEW.md` #14 asks.

### The interaction model (4-6 and 7-8)
1. **Set the scene in two spoken sentences at most**, about named characters in the third person: "Riya wants the red crayon. Omar is using it." Tapping the scene repeats it, as `PickRound` does, and it repeats after 9 s of silence.
2. **Ask a feelings question first** in about one in three rounds: "How does Omar feel?" Use three faces from `src/data/emotions.ts`, drawn with the existing `drawFace` (`src/lib/toy3d/faces.ts:24`) or as simple SVG faces like the `Kid` in `src/components/dress-up/DressUp.tsx:35`, which already has a `happy` state.
3. **Speak the choices, because non-readers can't read them.** Each choice is a big picture card (160 px, as house rule) that speaks its line on the first tap and glows. A second tap, or a tap on a ✓ under it, picks it. The question can also name both options: "Should Riya grab it, or ask for a turn?"
4. **Kind choice:**
   - the character smiles and says thanks in its own voice, with a short particle burst;
   - then **one** literal lesson line that describes the action: "Riya asked for a turn. Omar was happy to share when he finished."
   - Use process wording, not "good girl" or "you're so kind".
5. **Non-preferred choice:**
   - **no failure sound and no wobble**;
   - the unkind act plays for under 2 s and the other character's face turns mildly sad;
   - the narrator says what happened, how the other character feels and why, then invites another try (wording below);
   - after a second miss, the kind card glows, as in `PickRound`. The child always ends the scene on the kind choice and its happy reaction.
6. **More than one good answer.** Greetings, "ask" or "wait", "sorry and help" or "fetch a tissue": any respectful answer counts. `PickRound` takes one `answerId` (`src/components/games/PickRound.tsx:23`), so either add `answerIds: string[]` or build a sibling `ScenarioRound` on the same pattern.
7. **At least half of the scenes are "celebrate" scenes** with no dilemma, following Gray's 50% rule: "Zara held the door for Grandpa. Grandpa said thank you!" The child just taps to make it happen.
8. **Stars:** `finishActivity(moduleId)` every 5 scenes, as house rule. Then the session-arc screen from `docs/CHILD_UX_REVIEW.md` #7 (play again, something else, all done).
9. **Parent hook:**
   - each scenario has a one-line "Try at home" prompt in the parent area, e.g. "At snack time, ask: how could we take turns with the last biscuit?";
   - an honest line that the game practises words and feelings, and grown-ups make it real (Rasmussen 2016; AAP 2016).

**2-3 (Kind Helper)** uses the help-a-character mechanic only:
- One action per scene: drag the teddy to the crying friend, drag toys into the box, stroke the cat slowly. The character reacts warmly.
- The one "gentle hands" scene answers a fast swipe with a startled cat and "Kitty likes slow, gentle strokes. Let's try slowly." It is the same pattern as Dress for the Weather's "Not today!" line (`src/components/dress-up/DressUp.tsx:111`).
- Use hold-to-exit in the header (`HoldToExitButton`), as `docs/CHILD_UX_REVIEW.md` #4 recommends for every 2-3 game.

### Feedback wording for a non-preferred choice
Template: **[what happened] + [how they feel, and why] + [invitation to try another way]**. It matches the app's "say what the child picked and what to look for" rule from `docs/GAME_RESEARCH.md`.

| Situation | Say this | Not this |
|---|---|---|
| Grabbed the crayon | "Oh! Omar was still using the crayon. He feels sad. What could Riya say to get a turn?" | "No! That's rude." |
| Walked away from a knocked-over tower | "The tower fell down, and Zara feels upset. What could Leo do to help?" | "Wrong! You have to say sorry." |
| "Just sorry" (fine, but more is possible; 7-8) | "Saying sorry helps Zara feel friends again. Can Leo help fix the tower too?" | "Not enough." |
| Shouted to get Mum's attention | "Mum is talking on the phone and the shout made her jump. Riya can say 'excuse me' and wait." | "Naughty!" |
| Kept hugging after "no" | "Arjun said 'no hugs'. When someone says no, we stop. Maybe a high five?" | (Never present hugging as the polite default) |
| Left a child out | "Maya is sitting all by herself and feels lonely. How could Omar include her?" | "That's mean." |
| Second miss (the kind card glows) | "Let's try this one together." | "Try again." |

Rules a vitest file can check (cheap, in `src/lib/manners/scenarios.test.ts`):
- every scenario has at least one kind answer;
- every choice has its own reaction line;
- no spoken line contains *wrong / bad / naughty / rude / shame*;
- no scenario's only kind answer is a hug or kiss;
- every reaction to a non-preferred choice names a feeling and ends with an invitation.

### Scenario ideas

**2-3 (Kind Helper): help a character, no choices**

| # | Scene | Child's action | Skill (source) |
|---|---|---|---|
| 1 | A friend falls over and cries | Drag teddy or a blanket to them; they smile | Comfort (ELOF IT-SE 8 "offer something, such as a blanket… or a soft toy") |
| 2 | "It's clean-up time!" | Drag toys into the box; a jingle plays | Helping routine (CDC 30 months) |
| 3 | Grandma arrives | Pick a hello: wave, namaste, salaam, high five or hug. All are welcome; Grandma answers in kind | Greeting, choice, consent (ZTT 2025) |
| 4 | A kitten wants a stroke | Stroke slowly by dragging; it purrs | Gentle hands |
| 5 | Slide at the park | Tap "my turn", then "your turn", alternating with a friend | Turn-taking (ELOF IT-SE 5) |
| 6 | A friend is thirsty | Give them the cup; they say "Thank you!" (modelled) | Helping; hearing thank you |
| 7 | Rolling a ball | Roll to the friend, wait, catch it back | Turns, waiting |
| 8 | Teddy is sad and wants a story | Tap to "read" to teddy; teddy cheers up | Empathy, care |
| 9 | Snack is given | Tap the speech bubble; the voice says "Thank you!" and the giver beams | Modelling please and thank you |

**4-6 (Manners Builder): two choices, three later**

| # | Scene | Kind answer(s) | Other choice | Skill (source) |
|---|---|---|---|---|
| 1 | Riya wants the crayon Omar is using | "Can I have a turn, please?" / wait | Grab it | Asking politely, turns (AAP) |
| 2 | Leo knocks over Zara's tower by accident | Say sorry and help rebuild | Walk away | Repair (Drell & Jaswal) |
| 3 | Maya sits alone at play time | "Do you want to play with us?" | Keep playing without her | Inclusion (ELOF P-SE 4) |
| 4 | Mum is on the phone; Arjun needs her | "Excuse me", then wait | Shout "MUM!" | Waiting, interrupting politely |
| 5 | Omar wants to play with Zara's new car | "May I play with it?", and accept "not now" | Just take it | Asking permission, accepting no (ELOF P-SE 2) |
| 6 | Auntie says "Hug?" and Riya feels shy | Wave, high five, namaste or "no thank you" (all fine; Auntie is happy) | (none is wrong; Auntie models respect) | Consent (ZTT 2025, PANTS) |
| 7 | At dinner Leo wants the dal | "Please can you pass the dal?" | Reach across and pull it | Asking at the table |
| 8 | A queue for the swing | Wait and count to 10 with a sand timer | Push to the front | Waiting (EYFS Self-Regulation) |
| 9 | Zara's friend loses a race and is sad | "Good try! Race again?" | Laugh | Comforting (CDC 4), being a good sport |
| 10 | Celebrate: Arjun helps Grandpa carry the bag | Tap to make it happen | none | Helping (CDC 4, NCERT CG-5 Seva) |

**7-8 (Kind Choices): three choices, more than one good answer, two-step scenes**

| # | Scene | Kind answer(s) | Skill (source) |
|---|---|---|---|
| 1 | A new girl speaks a different language | Smile, show her the class, learn her word for hello | Inclusion; "different words for the same object" (NCERT C-4.7) |
| 2 | Two friends both want the same game | Take turns with a timer / choose a game together | Compromise (ELOF P-SE 5) |
| 3 | You win a board game | "Good game!" and shake hands or high five | Being a good winner |
| 4 | A child is being teased | Stand with them / tell a grown-up | Bystander (DfE "Caring friendships") |
| 5 | Omar breaks a borrowed pencil | Tell Zara, say sorry, offer his own pencil (two steps) | Repair (Drell & Jaswal) |
| 6 | At a friend's house the family takes shoes off, eats with their hands or says a prayer first | Follow the host's way: "Every family has its own way" | Cultural customs (Yoo & Smetana; CASEL "diverse social norms") |
| 7 | In a tickle game Leo says "Stop!" | Stop at once and check he's OK | Consent ("No means no", PANTS) |
| 8 | Grandpa tells a long story | Listen to the end, then ask a question | Listening (EYFS; CDC conversation) |
| 9 | A present you don't like | "Thank you for thinking of me" | Gratitude (CASEL); kindness with honesty |
| 10 | Celebrate: Maya notices someone dropped their lunch and helps pick it up | Tap to make it happen | Offering help (CASEL) |

### Fit with the app's conventions
- **Voice for non-readers:**
  - `SpeakTitle` comes in through `ActivityHeader` (`src/components/ActivityHeader.tsx`);
  - every line goes through `audioManager.speak` (`src/lib/audio/AudioManager.ts:149`);
  - greetings in Hindi or Arabic ("Namaste", "As-salamu alaykum") can use `audioManager.speakIn` with an English fallback (`AudioManager.ts:185`), as the Hindi & Arabic module does.
- **No fail states:** scenes always finish on the kind choice; stars are never taken away; there is no timer.
- **Rounds:** reuse `PickRound`'s spoken question, 9-second repeat, glow after two misses and star every 5 (`src/components/games/PickRound.tsx`). Change it to allow several right answers, and replace the failure sound and wobble with the character's reaction.
- **Pure rules plus tests:** write the scenario data and a `respond(scene, choiceId)` function returning `{ kind: "kind" | "notYet", say, mood }`, the same shape as Road Safety's `act()` (`src/lib/road-safety/road.ts`). Put it in `src/lib/manners/scenarios.ts` with the wording tests above.
- **Characters:** reuse the name list style from Lunchbox (`src/components/lunchbox/Lunchbox.tsx:11-18`), the `Emotion` type and faces (`src/lib/toy3d/faces.ts`), and the `Kid` happy/neutral SVG pattern (`src/components/dress-up/DressUp.tsx:35`). Add a mildly sad face.
- **Celebration:** use `Burst`/`StarBurst` for particles, with confetti on kind choices. `RewardCelebration` plays the star jingle; don't also play `"reward"` in the game (`docs/CHILD_UX_REVIEW.md` #6).
- **Reduced motion:** every reaction animation checks `useAppReducedMotion`.
- **Optional parent setting:** `src/lib/storage/settings.ts` already keeps app settings, and Coin Shop's currency is suggested from the device locale. A "greeting styles to show" setting could follow that pattern, but showing all greetings as equally good may be enough.

### Priority list

| # | Action | Value | Effort |
|---|---|---|---|
| 1 | Scenario data, `respond()` and the wording tests in `src/lib/manners/` (4-6 set first) | High: fixes the tone before any art | ½ day |
| 2 | `ScenarioRound`, or `PickRound` with several right answers, tap-to-hear choices and character reactions instead of a buzz | High | ½-1 day |
| 3 | 4-6 module with 10 scenarios and a face-reading round every third | High: the SEL gap named in the roadmap | 1-2 days with art |
| 4 | 2-3 Kind Helper (drag-to-help scenes) | Medium | 1 day |
| 5 | 7-8 Kind Choices (two-step and several-right-answer scenes) | Medium | 1 day |
| 6 | Parent-area "Try at home" prompts and an honest description | Medium: mediation is where the evidence says the effect comes from | 2 hours |
| 7 | One original jingle per skill (turns, sorry-and-fix, gentle hands) | Low-medium | depends on audio work in `docs/TODO.md` |
| – | Not recommended: points per kind act, a hug as the only polite answer, "look me in the eye" rules, long unkind scenes, characters sad when the child leaves | | |
