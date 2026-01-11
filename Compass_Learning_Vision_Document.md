# Compass Learning
### A Vision Document
*Version 0.3*

---

## The Idea (One Sentence)

A click-based AI learning companion that adapts to how you think, uses what you already know to teach what you don't, and removes the shame and social cost from learning.

---

## Target Users

**Primary:** ADHD learners who struggle with traditional linear learning and the social dynamics of asking for help.

**Secondary:** Anyone who learns better through exploration than instruction - neurodivergent or not.

**All ages:** The setup process captures age, reading level, and interests. The core mechanics (selection over generation, anchor-based analogies) work universally; the content and tone adapt per learner.

### Who This Is NOT For

- Learners who need formal certification or accreditation
- Those who prefer structured, linear curricula with clear progression (at least for v1)
- Users looking for test prep or assessment tools

---

## The Problem

Traditional learning assumes a linear path: start at the beginning, master each step, proceed in order. But many minds—especially neurodivergent ones—don't work this way. They jump ahead, circle back, make unexpected connections, and need to approach the same concept from multiple angles before it clicks.

Current tools put the burden on the learner to:

- Know what they don't know
- Articulate what kind of help they need
- Manage the social dynamics of asking "too many" questions
- Prove understanding through tests and typed responses
- Pretend they followed a linear path when they didn't

This creates friction, shame, and slower learning.

---

## The Core Insight

**Flip the cognitive load.** Instead of asking learners to generate what they need, present options and let them choose. Selection is easier than articulation. The learner steers, but by picking from paths—not by having to name the destination.

**Use what they already know.** Everyone is an expert in something—a sport, a video game, a hobby, how their favorite show works. These "anchor interests" become bridges. New concepts aren't learned from scratch; they're translated from something already understood.

**Check in, don't test.** Never put the learner on the spot. Instead of quizzes that demand proof, offer gentle checkpoints: "Are you following, or should we try a different path?" Understanding is self-reported, not extracted.

---

## Key Differentiator

**Click-based interaction eliminates the blank prompt intimidation.**

Unlike ChatGPT or other AI tools where learners must articulate their needs in text, Compass Learning presents options and lets learners select. The only typing required is:
- Initial setup (who is the student - age, reading level, interests)
- What topic to learn today

Everything else is selection-based. This dramatically reduces cognitive load, especially for ADHD learners who struggle with executive function demands like articulating "what kind of help do I need?"

---

## What We're Building

A private, AI-only learning companion - a safe place to learn at your pace with no judgment. The system:

### 1. Learns the learner first

- Collects a small set of "anchor interests"—things the user knows deeply
- Understands age/education level and comfort with the topic
- This happens once, then informs all future learning
- Anchors can be updated over time

### 2. Presents, not interrogates

- Introduces topics and offers multiple paths forward
- User selects from options rather than typing open-ended responses
- Paths include: go deeper / zoom out / see an example / try it yourself / connect to something else / different angle

### 3. Draws on anchors

- Uses analogies from the learner's interests to explain new concepts
- "Think of it like inventory management in Minecraft..."
- "It's similar to how a point guard reads the defense..."

### 4. Handles prerequisites without gatekeeping

- When a topic requires foundational knowledge, the companion doesn't block—it probes gently
- Presents a question with the answer and asks: "Do you already know this, or should we cover it first?"
- Example: "This builds on how data packets work. Quick check: do you know why information gets broken into small pieces before being sent? (The answer is so it can travel faster and reassemble at the destination.) If that's familiar, we can keep going. If not, want to explore that first?"
- The learner never has to perform or prove—they just say "yes I've got it" or "let's cover that"

### 5. Checks in regularly

- Frequently asks: "Are you following, or should we try a different path?"
- This is an invitation, not a test
- Offers alternatives immediately: a new analogy, a simpler explanation, a different angle
- Treats "I'm lost" as useful navigation information, not failure

### 6. Normalizes non-linear learning

- Encourages circling back
- Never implies "you should know this already"
- Treats spiraling as deepening, not regression

### 7. Removes social cost

- No judgment for asking the same thing five ways
- No pressure to "keep up" or follow a prescribed pace
- Minimal typing required—learning through selection and acknowledgment
- Curiosity leads; the companion follows

### 8. Handles any content

The system can teach:
- **General concepts** - "How do laws get created in the UK government?"
- **User-provided content** - "Help me understand this GitHub repo" or a specific article, document, or link

When the AI needs to build context on unfamiliar material, it researches and structures the content before presenting the click-based learning paths. No artificial limits on what can be explored.

---

## The Experience (Example Flow)

### Setup:

> "Before we start, tell me a few things you know really well—games, sports, hobbies, anything. I'll use these to help explain new stuff."

**User:** Basketball, Zelda games, cooking

> "Got it. And what do you want to explore today?"

**User:** How the internet works

### Learning:

> "Cool. Here are a few entry points—pick whatever sounds interesting:
> - How does a website actually get to your screen?
> - What happens when you hit 'send' on a message?
> - Why is some internet fast and some slow?"

**User picks:** How does a website get to my screen?

> "Think of it like ordering food at a restaurant. You (the browser) ask the waiter (the network) for a specific dish (the website). The waiter takes your order to the kitchen (the server), and they send back what you asked for..."

> "Are you following, or should I try a different angle?"

**User:** Following

> "Nice. Now, this next part builds on something called IP addresses—basically, every device has a unique address so the network knows where to send things. Do you already know how that works, or should we explore it first?"

**User:** Let's explore it

> "Okay. Think of it like how every house has a street address..."

---

## Principles

| Principle | What it means |
|-----------|---------------|
| No wrong doors | Any starting point is valid. Backfill as needed. |
| Selection over generation | Present choices; don't require articulation. |
| Anchor-based analogies | Map new concepts onto existing knowledge. |
| Pace follows curiosity | No gates, no prerequisites, no "you should know this." |
| Spiral welcomed | Returning to concepts is deepening, not regression. |
| Multiple angles | If one explanation doesn't land, offer another without judgment. |
| Check in, don't test | Self-reported understanding. No quizzes, no performance. |
| Probes, not blocks | Prerequisites are offered gently, with answers provided, not demanded. |

---

## What Success Looks Like

A learner finishes a session and:

- Feels like they *discovered* something, not like they were *taught*
- Never felt stupid, tested, or behind
- Never had to type more than a few words
- Can explain the concept in their own words, possibly through their own analogy
- Knows where they could explore next
- Wants to come back

**Personal success criteria:** The app works. If it helps the creator (an ADHD learner) actually learn a topic through personal testing, it's successful. The target user is the first tester.

---

## Origin Story

This project was born from a personal realization during an AI conversation:

> "I just realized the reason I think I am learning so fast and developing things so quickly is because I always had ideas that needed to evolve faster than I could write them down... I have ADHD. And sometimes I just keep jumping ahead, because..."

The AI completed the thought:

> "...because your brain is already three steps ahead and you need something that can keep up without making you feel bad for jumping around?"

The insight: **AI removes the social cost of learning non-linearly.** There's no judgment for asking the same thing five times from different angles. No need to manage someone else's patience. No pretending you followed a linear path. You can just think the way you actually think.

Compass Learning is the intentional productization of that experience - building the learning companion that ADHD learners (and anyone who thinks non-linearly) deserve.

---

## Risks & Concerns

No specific risks identified yet. The approach is grounded in lived experience with ADHD learning patterns. Risks and edge cases will emerge through building and testing with real learners.

---

## Out of Scope (for v1)

- **Learning paths** - Structured, curriculum-style progressions (future feature)
- **Specialization for other neurodivergent profiles** - Autism, dyslexia, etc. may have different needs; ADHD-first for v1
- **Certification or assessment** - No tests, no credentials, no proof of learning
- **Multi-user/classroom features** - This is a private 1:1 experience

---

## Open Questions

- How do we know when an anchor analogy is helping vs. confusing?
- Should anchors be weighted by how often they successfully land?
- How do we handle very complex topics with many layers of prerequisites?
- How does the companion adapt if the learner consistently says "following" but later reveals confusion?
- Can the learner save/resume learning paths across sessions?
- How does the AI research and structure user-provided content (repos, articles, docs) before presenting it?
- What's the right balance of click options to present at each step?

---

## What Happens Next

This Vision Document goes to a **Lead Architect** session where we'll figure out the technical implementation: tech stack, architecture, content ingestion, deployment, etc.

This document covers the **what** and **why**. The architect session covers the **how**.
