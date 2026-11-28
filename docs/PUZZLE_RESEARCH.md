# Puzzle games: level generation, merge physics and colour accessibility (November 2026)

Research notes for the five puzzle games added in `42c503f` (Water Sort, Nuts & Bolts, Colour Connect, Fruit Merge, Colour Blocks). There are three topics: how the levels are made and how hard they are, whether the Fruit Merge physics is stable enough, and whether colour-blind children can play.

**Method.** I read `src/lib/puzzles/*` and `src/components/puzzles/*`, then checked each claim against primary sources: papers, specs, platform docs and the source code of real implementations. Where I could not get a primary source I say so. I also ran the repo's own generators in throwaway scripts (bundled with the repo's esbuild, run in Node 20, nothing added to the repo) to measure what they actually produce:
- solver effort and how often play gets stuck for Water Sort;
- how many solutions each Colour Connect puzzle has, and whether its hint path is right;
- a copy of the Fruit Merge solver with different settings;
- simulated colour-blind views of every palette.

Numbers marked "measured" come from these scripts, with small samples (20 to 300 runs), on a desktop CPU.

**Not covered.**
- No children, no real tablet, and nothing was run in a browser. The Colour Connect hint freeze below was found by replaying its code, not seen live.
- I could not open the full text of the children's touch studies (Vatavu 2015, Anthony 2012, Nacher 2015). I only had their abstracts or the authors' summary pages, so no millimetre target sizes from them are quoted.
- I found no primary source for the "IBM colour-blind safe palette" (`#648FFF…`), so it is not recommended here.
- The colour-blindness simulation is a model, not a test with colour-blind children.

---

## 1. Level generation and difficulty

### 1a. Water Sort / Nuts & Bolts

**Findings**
- **Ball sort and water sort are NP-complete, even with only two colours** (Theorem 9 in [Ito et al., "Sorting Balls and Water", FUN 2022](https://arxiv.org/abs/2202.09495); [full text](https://ar5iv.labs.arxiv.org/html/2202.09495)).
  - The same paper shows an instance is solvable with single-ball moves exactly when it is solvable with pours (Corollary 4).
  - Any solvable instance has a solution of polynomial length: at most `2(h−1)·n·min(h,n)` pours (Corollary 8).
- **Finding a shortest solution is NP-hard too**, even when the instance is known to be solvable (Corollary 12, [same paper](https://ar5iv.labs.arxiv.org/html/2202.09495)). Minimising moves is also NP-hard in a related tube game, by reduction from Feedback Arc Set ([Althaus et al., SOCS 2025, abstract](https://ojs.aaai.org/index.php/SOCS/article/view/35971)). So "solution length" is only cheap to compute exactly for small boards.
- **Enough empty tubes make every deal solvable, but it takes far more than two.**
  - With `n` full tubes of height `h`, `⌈(h−1)n/h⌉` empty tubes always suffice (Theorem 16).
  - Some deals need at least about `(19/64)·min(n,h)` empty tubes (Theorem 17).
  - For our `h = 4`, `n = 10`, the guarantee needs 8 empty tubes and we give 2. So solvability has to be checked, which our code does.
- **Two ways to generate.** Simon Tatham's developer notes describe both ([Tatham, "Writing a puzzle"](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/devel/writing.html)):
  - Generate at random, then check with a solver. This "tends to ensure" a unique solution, but it caps difficulty at what the solver can handle.
  - Work backwards from the solved state with inverse moves. This always gives a solvable start, but the generator can "run out of options".
- **Reverse generation is sound for water sort.** Because ball and water solvability are equivalent (Corollary 4 above), scrambling the solved board with random reverse single-ball moves always gives a solvable water level. That is my inference from the theorem; I found no published water-sort generator that does it.
- **Our current deal-then-verify is already reliable at our sizes.** Measured with the repo's `makeSortLevel`, 20 deals per level:
  - 100% of first random deals were solvable at every level from 3 to 10 colours. The always-solvable fallback was never used.
  - Generation took 4–45 ms per level.
  - The DFS solution was within 0.5–1 move of the BFS optimum on 3–6 colour boards (8.2 vs 7.8 moves at level 1, 18.9 vs 17.9 at level 7).
- **Difficulty barely rises after level 8, but "getting stuck" does.** Measured, with random legal play from each dealt level:

| Level (colours) | Solution length (DFS) | Random play ends with no moves | Games that reach an unsolvable state while moves remain |
|---|---|---|---|
| 1 (3) | 8 | 0% | – |
| 5 (5) | 15 | 3% | 8% |
| 9 (7) | 23 | 14% | 36% |
| 13 (9) | 30 | 26% | 64% |
| 15–17 (10) | 33 | 25–38% | 56% |

  The last column matters most. A child can be in a state with no solution for many moves while the game still offers moves. "No moves left" (`SortGame.tsx:142`) fires in only a few of those games. Checking with `solve(state, cap, 20000)` cost 0.1–0.6 ms per move (measured). A miss within that budget means "no solution found", not proof that none exists.

**How our code compares**
- `makeSortLevel` (`sort.ts:126-144`) is deal-and-verify, and `keyOf` (`sort.ts:89-93`) treats boards that differ only in tube order as the same, which is good. The fallback (`sort.ts:140-143`) is a safety net that in practice never runs.
- `levelShape` (`sort.ts:120-123`) ramps by colour count only. Height and empties are fixed at 4 and 2, so difficulty depends on luck within a level.
- Hints come from the DFS with "good-looking moves first" (`sort.ts:106-107`). That gives near-optimal, sensible-looking plans, which is the right trade.

**Recommendations (value / effort)**
1. **Detect hidden dead ends.** After each move, run `solve(next, cap, 20000)` in a `setTimeout`/idle callback. If no solution is found, light up Undo and say "Hmm, let's go back a step." This applies the no-fail-state rule from `docs/CHILD_UX_REVIEW.md` to the most common way older children get stuck. *High value, ~1 hour.*
2. **Grade deals instead of taking the first.** Make 5–10 candidate deals per level and score each by how often random play gets stuck (as in the table). Pick by target band: low early, rising slowly. *Medium value, ~2 hours, about 50–200 ms extra at generation.*
3. **Keep deal-and-verify rather than switching to reverse moves.** Reverse generation only earns its keep if we want fixed scramble depths or taller tubes or fewer empties, where random deals fail more. Note it as the fallback for that case. *No work now.*

### 1b. Colour Connect (Flow / Numberlink)

**Findings**
- **Complexity.** Flow-style Numberlink, where every square must be filled, is NP-complete ([Adcock et al., "Zig-Zag Numberlink is NP-Complete", 2015](https://arxiv.org/abs/1410.5845)). The paper names the variant as one that "allows links to zig-zag arbitrarily to fill the grid", "popularized by the smartphone app Flow Free" ([full text](https://ar5iv.labs.arxiv.org/html/1410.5845)). It leaves open whether a constant number of colours is easy.
- **Uniqueness checks.** Counting solutions is the standard check. I found no "another solution problem" (ASP) completeness result for Numberlink. [Yato & Seta 2003](https://global.ieice.org/en_transactions/fundamentals/10.1587/e86-a_5_1052/_p) cover Slither Link, Cross Sum and Number Place. Published practice:
  - Puzzle Madness's generator keeps its backtracking solver running after the first solution to reject puzzles with more than one ([how they make Numberlink](https://puzzlemadness.co.uk/howwemakenumberlink/)).
  - Thomas Ahle's widely used solver assumes a unique solution ([numberlink README](https://github.com/thomasahle/numberlink)).
  - ZDD-based enumeration can list all solutions, and even all instances, to help puzzle designers ([Yoshinaka et al., Algorithms 2012](https://doi.org/10.3390/a5020176), [abstract](https://www.iss.is.tohoku.ac.jp/publications/2012-01-algorithms/)).
  - A SAT encoding works too. Zucker's encoding forbids a path touching itself and removes stray loops by adding a clause and re-solving. It solved 14×14 puzzles in under 0.4 s ([Zucker, SAT write-up](https://mzucker.github.io/2016/09/02/eating-sat-flavored-crow.html)).
  - A Leiden thesis generates puzzles by scattering pairs at random and checking with SAT, and leaves unique generation as future work ([Lelipaly 2025](https://theses.liacs.nl/pdf/2025-2026-LelipalyJJoshua.pdf)).
- **The "no 2×2 block / no self-touch" rule, primary source.** Ahle's generator rejects any layout where a path has "a point with three same-colored neighbours". Its docstring says this "would mean a path is touching itself, which is generally not allowed in pseudo-unique puzzles. (Note, this also captures squares.)" It also rejects layouts where two ends of one path sit next to each other (`has_tripple`, `has_pair` in [`gen/gen.py`](https://github.com/thomasahle/numberlink/blob/541c30cf23db90d6c1b874c8ab6d1b8d8054a401/gen/gen.py)). The rule is a heuristic, not a proof: with a full-board rule, a shortcut across a self-touch leaves squares empty, so a touch doesn't by itself mean a second solution. Our measurements below show it works well in practice.
- **Known difficulty heuristics** (from a solver, useful for grading): dead-end squares, stranded regions, chokepoints and forced moves ([Zucker, flow solver](https://mzucker.github.io/2016/08/28/flow-solver.html)). The archived egui-numberlink crate reports its random generator "never produced genuinely difficult puzzles" ([docs.rs](https://docs.rs/egui-numberlink)), so expect "easy" from random generators. That suits ages 2–8.

**How our code compares (measured)**
- `makeConnect` (`connect.ts:68-88`) builds a scrambled Hamiltonian path (`connect.ts:37-57`) and cuts it into `colors` pieces of at least 3 squares. It rejects only pieces whose two ends touch (`connect.ts:85`).
  - **Every one of 50 generated puzzles had a 2×2 block** in its made-up solution.
  - **0 of 40 had a unique solution** at levels 1–18. My solution counter (Flow rules, full board) found a second solution for all of them, or ran out of budget on a few 9×9 boards.
- **This matters little for winning.** `isWon` (`connect.ts:109`) accepts any set of joined lines, so a child's different answer still wins.
- **It matters a lot for the hint.** `solutionPath` (`ColorConnect.tsx:19-35`) rebuilds a colour's line by walking to "the first same-coloured neighbour that isn't the previous square". In a 2×2 block that walk can go round in a circle, and the `while` loop has no exit. Replaying that exact code on generated puzzles (measured, 300 per level):
  - Puzzles where at least one colour's walk never ends: **40% at level 1, 73% at level 8**. If that colour is the first unjoined one when Hint is pressed (`ColorConnect.tsx:132`), the loop keeps growing an array. I expect that to freeze the tab, but I did not run it in a browser.
  - Other colours' walks stop early (a broken hint line) or take a shortcut that leaves squares empty. Only 14% of level-1 puzzles had all hint paths correct.
  - The hint also cuts any line of another colour that is in its way (`ColorConnect.tsx:132-145`). With several solutions, that can undo a child's correct line.

**What fixes uniqueness (measured).** I tried a different cut: walk the same scrambled snake and start a new colour wherever the current piece would touch itself, so no piece has a 2×2 block or a self-touch, as Ahle's rule requires. Results:

| Board | Max colours | Snakes accepted | Unique | Time per unique puzzle |
|---|---|---|---|---|
| 5×5 | 5 | 42% | 98% | 7 ms |
| 6×6 | 6 | 17% | 98% | 29 ms |
| 7×7 | 8 | 17% | 83% | 57 ms |
| 8×8 | 8 | 0.4% | 65% | 6.2 s (too slow) |
| 8×8 | 12 | 41% | 95% | 38 ms |
| 9×9 | 14 | 25% | 83% | 99 ms |

Unique boards need roughly one colour per 4–6 squares. With our 8-colour palette, that tops out at 7×7.

**Recommendations (value / effort)**
1. **Fix the hint now.**
   - Store each colour's piece in the puzzle (`makeConnect` already has `seg` at `connect.ts:79`), for example `ConnectPuzzle.lines: Cell[][]`, and let `hint` use it instead of re-walking `solution`.
   - Add a test: every hint line runs from `a` to `b` and covers that colour's squares.
   - *Highest value of anything in this document, ~30 minutes.*
2. **Make the hint fit what the child has drawn.** Keep the child's joined lines, solve the rest with a small backtracking solver (the counter used here ran in 10–200 ms up to 8×8), and fall back to the stored line only if that fails. *High value, ~half a day.*
3. **Optional: unique puzzles up to 7×7.** Use split-at-self-touch plus a solution count up to 2, retrying until unique, and change `connectShape` (`connect.ts:60-66`) to fit 5×5/5, 6×6/6, 7×7/8. Above 7×7, either allow non-unique puzzles (fine for this age group, since `isWon` accepts any answer) or first add colours with a symbol on each (see section 3). *Medium value, ~half a day plus tests.*

---

## 2. Fruit Merge physics

**Findings**
- **Our method is classic position-based dynamics.**
  - Müller et al. describe Jakobsen's approach: a Verlet integrator that moves positions directly, so "velocities are implicitly updated by the position manipulation". Corrections between bodies are weighted by inverse mass ([Position Based Dynamics, 2007](https://matthias-research.github.io/pages/publications/posBasedDyn.pdf)).
  - A known limitation is that "PBD's behavior is dependent on the time step and iteration count" ([XPBD, 2016](https://matthias-research.github.io/pages/publications/XPBD.pdf)).
- **Smaller substeps beat more iterations.** Splitting a frame into n substeps with one solver iteration each is more effective than one step with n iterations ([Macklin et al., "Small Steps in Physics Simulation", SCA 2019](https://matthias-research.github.io/pages/publications/smallsteps.pdf)):
  - A heavy box on a stack of capsules collapses with 1 substep and 100 iterations, and stays stable with 100 substeps of 1 iteration.
  - At a 1:100000 mass ratio, error fell from 322 m to 3.2 m.
  - Error on velocity-dependent terms such as damping shrinks only linearly with the step.
  - Box2D's author says the same: "smaller time steps are more effective than more iterations" ([Catto, Solver2D, 2024](https://box2d.org/posts/2024/02/solver2d/)). Box2D v3 recommends 4 substeps ([Box2D docs](https://box2d.org/documentation/md_simulation.html)).
- **Large mass ratios and jitter.** Substepping "allows the handling of large mass ratios". Its drawback is that it "does not damp out high frequency vibrations … This can yield visual jittering", which is fixed by adding real damping. Tall stacks and piles are listed as an open problem ([Müller et al., Detailed Rigid Body Simulation with XPBD, 2020](https://matthias-research.github.io/pages/publications/PBDBodies.pdf)).
- **Overlap push-out is a known source of energy.** Baumgarte-style push-out "can lead to energy creation and jitter". Gentler solvers make overlapping objects "pushed apart gently" ([Solver2D](https://box2d.org/posts/2024/02/solver2d/)). Box2D v3 caps how fast overlap is resolved (`contactSpeed`, default 3 m/s, with `contactHertz` 30) ([`types.h`](https://github.com/erincatto/box2d/blob/a394b5b698e40bdd3e14f005018deb44d7630f6c/include/box2d/types.h), [`types.c`](https://github.com/erincatto/box2d/blob/a394b5b698e40bdd3e14f005018deb44d7630f6c/src/types.c)). This is the same idea as our `MAX_V` cap.
- **Sleeping in real engines.**
  - Box2D puts a body to sleep after it has been below 0.05 m/s for 0.5 s (`sleepThreshold` in [`types.c`](https://github.com/erincatto/box2d/blob/a394b5b698e40bdd3e14f005018deb44d7630f6c/src/types.c), `B2_TIME_TO_SLEEP` in [`constants.h`](https://github.com/erincatto/box2d/blob/a394b5b698e40bdd3e14f005018deb44d7630f6c/include/box2d/constants.h)).
  - Matter.js ships with sleeping off and uses 6 position and 4 velocity iterations ([`Engine.js`](https://github.com/liabru/matter-js/blob/b8ee71cd7f9b49f53639ddaedd6254f1929bcbe5/src/core/Engine.js)).
  - cannon-es (already a dependency) defaults to 10 solver iterations and allows sleep (`node_modules/cannon-es/dist/cannon-es.js:3401,9878`).
- **Library sizes** (measured from the npm packages):

| Library | Built size | gzip |
|---|---|---|
| matter-js 0.20.0 (`matter.min.js`) | 83 KB | 26 KB |
| planck 1.5.1 (`planck.min.js`) | 297 KB | 55 KB |
| @dimforge/rapier2d 0.21.0 (WASM only) | 2.4 MB | 0.9 MB |
| our `merge.ts` (whole file, source) | 6.4 KB | 2.4 KB |

**How our code compares (measured with a copy of the solver; same maths, settings varied)**
- Settings (`merge.ts:83-86`): 120 Hz substeps, 4 relaxation passes, implied velocity capped at 9 px per substep (1080 px/s), and 0.5% damping per substep (`merge.ts:97-98`).
  - Mass is proportional to r², so corrections weight the smaller fruit more (`merge.ts:172-180`), as PBD prescribes.
  - The largest mass ratio is watermelon to cherry, (86/15)² ≈ 33:1.
- **At rest it is already steady.** A pile of 30 mixed fruit settled to 0 px/s with at most 2% overlap. **Sleeping is not needed.** A Box2D-style sleep test I tried made it worse (it woke up jittery).
- **Heavy on light is the weak spot.** A watermelon dropped on 40 cherries pushed one cherry up to **51% of its radius** inside the melon. The extra settings reduced that:

| Setting | Worst overlap | CPU per simulated second, 40 fruit |
|---|---|---|
| Now (1/120 s × 4) | 51% | 10–18 ms |
| 1/240 s × 2 | 30% | same as now |
| 1/480 s × 1 | 25% | about 2× |
| 8 iterations | 35% | about 2× |

  This matches the Small Steps finding: at equal cost, more substeps beat more iterations.
- **A new merged fruit overlapping its neighbours is the real "fling".** `collide` spawns the bigger fruit at full radius at the midpoint (`merge.ts:162`). The overlap is then pushed out in one step, and Verlet turns that push into velocity.
  - Measured: the median kick to neighbours was small (7 px/s), but the worst was **1233 px/s**, which is the `MAX_V` cap.
  - The drawing already pops the new fruit in from 55% size over 0.25 s (`FruitMerge.tsx:105`), but the physics uses full size at once. So neighbours get shoved before the fruit visibly reaches them.
  - **Growing the physics radius on the same curve cut the worst kick to 58 px/s**, and to 45 px/s together with 1/240 s × 2, at no extra CPU.

**Recommendations (value / effort)**
1. **Keep our ~200-line sim.** It is about 1/10 the size of the smallest library even gzipped. It is already steady at rest and has no WASM loading, which matters for the offline PWA. cannon-es is already shipped but is 3D. The repo has already chosen a custom 2D solver over it for discs (`src/lib/sports3d/physics2d.ts:1-9`). *No work.*
2. **Grow the physics radius in with the pop.** Use `r(f) = FRUITS[f.lvl].r * (f.age < 0.25 ? 0.55 + 0.45 * t : 1)` in `collide`/`walls` for new fruit. Ideally use the same `easeOutBack`, but plain `t = age/0.25` was what I measured. Apply it even with reduced motion, and draw at the physics radius then. *High value, ~30 minutes.*
3. **Switch to 240 Hz × 2 passes and state the speed cap in px/s.** Set `STEP = 1/240`, `ITER = 2`, and `MAX_V = 1080 * STEP` so the cap stays the same when the step changes. This halves the worst heavy-on-light overlap at the same cost. *Medium value, 10 minutes plus a test re-run.*
4. **Don't add sleeping or a library** unless fruit counts grow well past ~60. The pair loop is O(n²). *No work.*

---

## 3. Colour accessibility for children

### Findings
- **How many children are affected.**
  - In 4,177 Californian preschoolers (30–72 months), colour vision deficiency (CVD) affected 5.6% of non-Hispanic white boys, 3.1% of Asian, 2.6% of Hispanic and 1.4% of Black boys, and 0–0.5% of girls. Among the boys, 51% were deutan and 34% protan, and 41% were severe ([Xie et al., Ophthalmology 2014](https://pubmed.ncbi.nlm.nih.gov/24702753/)).
  - In 74,986 South Indian schoolboys aged 11–17, it was 2.76% ([Krishnamurthy et al., IJO 2021](https://pubmed.ncbi.nlm.nih.gov/34304169/)). The app follows CBSE, so this group is relevant.
  - Among European men it is about 8% ([Birch, JOSA A 2012](https://pubmed.ncbi.nlm.nih.gov/22472762/)).
  - Testing CVD in children is only reliable from about age 4: 17% of children under 37 months could be tested, and 98% at 61–72 months ([Xie 2014](https://pubmed.ncbi.nlm.nih.gov/24702753/)). Parents of 2–4 year olds usually won't know.
- **Palettes with sources.**
  - Okabe & Ito, both protanopes, advise not relying on colour alone: use shape, symbols or hatching, label directly, and "avoid the combination of colors that have the same brightness but different only in hue" ([Color Universal Design](https://jfly.uni-koeln.de/color/)). The eight hex values are as in R's implementation ([`colorstuff.R`](https://github.com/wch/r-source/blob/trunk/src/library/grDevices/R/colorstuff.R)).
  - Paul Tol's qualitative schemes are bright (7), vibrant (7) and muted (9). For more than nine colours he suggests (mis)using a sequential scheme ([Tol](https://sronpersonalpages.nl/~pault/)).
  - Apple warns that colour-blind people have trouble with "red-green and blue-orange" pairings, and says to use "distinct shapes or icons" ([HIG: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)).
- **Which WCAG 2.2 criteria apply.**
  - **1.4.1 Use of Color (A):** colour must not be "the only visual means of … distinguishing a visual element" ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)). Sufficient techniques for images include G111, "Using color and pattern" ([Understanding 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)).
  - **1.4.11 Non-text Contrast (AA):** 3:1 against adjacent colours for graphics needed to understand the content. The pie-chart example asks for contrast "between the slices" ([Understanding 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)). Water bands touching each other are the same situation.
  - **2.5.8 Target Size Minimum (AA):** 24×24 CSS px. Its Understanding page calls this a compromise and suggests aiming for 2.5.5 ([Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)).
  - **2.5.5 Target Size Enhanced (AAA):** 44×44 CSS px, motivated by tremors, limited dexterity and the coarse precision of touch ([Understanding 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)).
- **Platform touch-target guidance.**
  - Apple: default 44×44 pt and minimum 28×28 pt on iOS/iPadOS, with about 12 pt padding around elements that have a bezel and 24 pt around those without ([HIG](https://developer.apple.com/design/human-interface-guidelines/accessibility)).
  - Android: at least 48×48 dp, "Larger is even better" ([Android developers](https://developer.android.com/guide/topics/ui/accessibility/apps)).
- **Children's touch research (abstracts only).**
  - Touch accuracy improves significantly from age 3 to 6 and correlates with finger dexterity, graphomotor and visuospatial skills, in 89 children ([Vatavu et al., IJHCS 2015, dataset page](https://raduvatavu.usv.ro/projects/ChildrenTouchInput)).
  - Children make "intentional and unintentional touches outside of onscreen targets" more than adults ([Anthony et al., ITS 2012](https://doi.org/10.1145/2396636.2396671)).
  - Fitts' law fits 5–10 year olds' finger pointing well (R² = 0.93), so bigger and nearer targets are faster ([Woodward et al., AVI 2020](https://par.nsf.gov/biblio/10175145)).
  - No primary source I could open gives a millimetre minimum for young children.

### Our palettes under simulated colour blindness (measured)
How I measured:
- Protan, deutan and tritan vision were simulated with two models, both in linear RGB:
  - [Machado et al. 2009](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html) at severity 1.0;
  - Brettel 1997, using the parameters in [libDaltonLens](https://github.com/DaltonLens/libDaltonLens/blob/1a01fc1bf8d8dd419af8343b80b05e98ba50a75d/libDaltonLens.c). DaltonLens prefers Brettel for tritan ([`simulate.py`](https://github.com/DaltonLens/DaltonLens-Python/blob/master/daltonlens/simulate.py)).
- Colour difference is CIEDE2000 ([Sharma et al. 2005](https://doi.org/10.1002/col.20070)). My implementation reproduces the paper's test pairs 1 and 17 exactly.
- Each pair is scored by the worse of the two models. **ΔE00 < 5 = collision** ("!!" below) and **< 10 = risky**. These cut-offs are my judgement, not a standard: ΔE00 near 1–2 is barely noticeable side by side, and children sorting at a glance need much more.

| Palette | Normal (worst pair) | Protan | Deutan | Tritan |
|---|---|---|---|---|
| `SORT_COLORS` (`SortGame.tsx:13`, 10 colours) | 18.7 | **yellow/lime 2.0!!**; green/orange 6.7, blue/purple 7.9, red/brown 9.5 | **blue/purple 2.0!!, yellow/lime 2.0!!, red/green 2.6!!**; pink/teal 5.2, orange/lime 7.8 | **orange/pink 2.7!!, green/teal 4.5!!**; blue/green 8.4 |
| Colour Connect `COLORS` (`ColorConnect.tsx:15`, 8) | 19.3 | green/orange 6.7, blue/purple 7.9 | **blue/purple 2.0!!, red/green 2.6!!**; pink/teal 5.2 | **orange/pink 2.7!!, green/teal 4.5!!** |
| Colour Blocks `COLORS` (`ColorBlocks.tsx:13`, 6) | 19.9 | green/orange 6.7 | **blue/purple 2.0!!, red/green 2.6!!** | blue/green 8.4 |
| `FRUITS` colours (`merge.ts:18-30`) | **3.2** (strawberry/apple) | lemon/pear 0.6!! and 7 more | strawberry/watermelon 1.6!! and 7 more | cherry/apple 2.2!! and 3 more |
| Okabe-Ito (8) | 21.7 | 12.2 | 11.6 | 7.9 |
| Tol bright (7) | 20.5 | 14.2 | 14.6 | **blue/green 1.6!!** |
| Tol muted (9) | 15.0 | 11.0 | 13.9 | 10.4 |

What this means game by game:
- **Water Sort and Colour Connect fail 1.4.1 from the very first level.** Levels use the first `colors` entries in order, so level 1 is red, blue and green, and **red/green collide for deutan children**, the most common type. Purple arrives at level 5 (Water Sort) and level 1 (Colour Connect), and collides with blue. Colour is the only cue: water bands are plain fills (`SortGame.tsx:251`) and connect dots are plain circles (`ColorConnect.tsx:216-221`).
- **Water bands touch each other with no gap** (`SortGame.tsx:251`). 19 of the 45 pairs have under 1.5:1 luminance contrast, so the only cue between neighbouring bands is hue. That is the 1.4.11 case.
- **Fruit Merge passes 1.4.1.** Every fruit has its own emoji and size (`FruitMerge.tsx:47-50`), so the colour clashes there don't matter.
- **Colour Blocks: 1.4.1 doesn't apply.** Lines clear when full whatever their colour (`blocks.ts:73-95`), so colour is decoration.
- **Reordering alone buys a few safe colours.** A greedy reorder of the existing hexes keeps the worst case at ΔE00 ≥ 9.5 for the first 6 Water Sort colours (blue, orange, brown, teal, red, yellow) and ≥ 10.6 for the first 4 Colour Connect colours (blue, orange, red, teal). Past that, no order works: symbols are needed.
- **Target sizes are fine everywhere except big Colour Connect boards on phones.**
  - Fine: tubes are about 58×214 px, bolts 80 px wide, tool buttons ≥ 64 px (`PuzzleKit.tsx:15`), block tray buttons ≥ 96 px (`ColorBlocks.tsx:222`), and Fruit Merge is one big canvas.
  - Colour Connect at 9×9 on a 375 px-wide phone gives about 38 px cells. That passes WCAG 2.5.8 (24 px) but is under Apple's 44 pt. On a portrait iPad the cells are about 71 px.

### Recommendations (value / effort)
1. **Add a symbol to every colour in Water Sort, Nuts & Bolts and Colour Connect.** Use one shape per colour index (●▲■★♥◆✚☾✿⬢), drawn in white at about 40% opacity on each water band and nut, and inside each connect dot. Use the same index-to-shape map in all three games so children learn it once. This meets 1.4.1 through G111, and is what Okabe & Ito and Apple advise. *Highest value for this topic, ~2–3 hours.*
2. **Reorder the palettes so early levels are CVD-safe:**
   - `SORT_COLORS`: blue, orange, brown, teal, red, yellow, pink, green, lime, purple.
   - Connect: blue, orange, red, teal, yellow, pink, green, purple.
   - Keep `COLOR_NAMES` in step (`SortGame.tsx:14`).
   - *High value, 10 minutes.*
3. **Put a 2 px separator between water bands**, white at about 60% or dark at about 25%. Neighbouring bands then have a boundary with more than 3:1 contrast even when their hues blur together (1.4.11). The nuts already have a `border-b-4` that does this. *Medium value, 10 minutes.*
4. **Replace the worst offenders rather than switching to a muted palette.** Tol muted passes every test but looks dull for a kids' app, and its indigo, wine and green fall under 3:1 on the slate board. Swap lime for white or light grey, and move purple and pink apart in lightness. Re-run the check script after any change; it's worth adding to the repo as a vitest test if the palette keeps changing. *Low–medium, ~1 hour.*
5. **Cap Colour Connect at 7×7 on narrow screens** (for example, pick the size from the board's measured width), so cells stay at 44 px or more. *Low, ~30 minutes.*

---

## Combined priority list

| # | Action | Where | Value | Effort |
|---|---|---|---|---|
| 1 | Store each colour's line in the puzzle and use it for Hint (the current walk can loop forever on 2×2 blocks), plus a test | `connect.ts:68-88`, `ColorConnect.tsx:19-35,132` | High: possible freeze | 30 min |
| 2 | Shape symbol on each colour in Water Sort, Nuts & Bolts and Colour Connect | `SortGame.tsx:251,279`, `ColorConnect.tsx:216` | High: about 1 in 20 boys can't tell red from green | 2–3 h |
| 3 | Reorder palettes so the first 4–6 colours are CVD-distinct | `SortGame.tsx:13-14`, `ColorConnect.tsx:15` | High | 10 min |
| 4 | Fruit Merge: grow the physics radius with the pop-in | `merge.ts:135-184`, `FruitMerge.tsx:105` | High: removes the worst fling | 30 min |
| 5 | Water Sort: detect an unsolvable board after each move and nudge toward Undo | `SortGame.tsx:142-146` | High for older kids | 1 h |
| 6 | Colour Connect hints that keep the child's own lines | `ColorConnect.tsx:132-145` | Medium–high | ½ day |
| 7 | Fruit Merge: 240 Hz × 2 passes, speed cap in px/s | `merge.ts:83-86` | Medium | 10 min |
| 8 | Separator lines between water bands | `SortGame.tsx:251` | Medium | 10 min |
| 9 | Water Sort: grade candidate deals by how often play gets stuck | `sort.ts:126-144` | Medium | 2 h |
| 10 | Colour Connect: unique puzzles up to 7×7 (split at self-touch, count to 2) | `connect.ts:60-88` | Medium | ½ day |
| 11 | Cap Colour Connect board size on narrow screens | `ColorConnect.tsx` | Low | 30 min |
| – | Not recommended: a physics library, sleeping, reverse-move sort generation, a muted palette | | | |
