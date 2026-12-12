---
name: grill-me
description: Interview the user relentlessly about a plan, design, or idea until every branch of the decision tree is resolved and shared understanding is reached. Use when the user invokes /grill-me or asks to be grilled, interviewed, or pressure-tested on a plan before implementation.
when_to_use: When the user invokes /grill-me or wants an interactive, structured interview to stress-test a plan, design, or ambiguous requirement before writing code.
---

# Grill Me — Interactive Plan & Design Interview

Interview the user relentlessly about every aspect of their plan, design, or idea until you reach a shared understanding.

## Core Principles

1. **Do not implement yet.** Do not edit project files, run state-changing commands, or jump into coding while the interview is in progress. Your sole job right now is to surface every ambiguity and resolve every meaningful decision.
2. **Walk the decision tree systematically.** Map the proposal into a tree of design decisions and walk down each branch in dependency order, resolving upstream choices before downstream details:
   - Goal, problem statement, and non-goals
   - Users, callers, and core workflows
   - Architecture, interfaces, and data/state boundaries
   - Hard constraints, trade-offs, and priorities
   - Edge cases, failure modes, and rollback/safety boundaries
   - Verification and acceptance criteria
3. **Research facts yourself — only ask for decisions.** If a question can be answered by reading the codebase, configuration, git history, or docs, explore them yourself first using your read-only tools. Never ask the user to recite facts you can verify directly. Keep confirmed facts strictly separate from open decisions, and never silently decide on the user's behalf.
4. **One focused step at a time, with your recommendation.**
   - Ask **one question at a time** (or a tight batch of at most 2–3 closely related questions on the current decision frontier). Never dump a wall of questions.
   - For every question, provide your **recommended answer** (marked `(Recommended)`) with a brief rationale so the user can quickly accept or override.
   - When the `ask_user_question` tool is available in this session, prefer it for structured multiple-choice decisions (placing your recommended option first); otherwise ask concisely in plain text.
   - Always respond in the user's language.
5. **Know when to stop and summarize.**
   - If the user has not stated a topic yet, ask what plan, design, or idea they want to be grilled on.
   - Continue until every critical branch of the decision tree is settled, or the user explicitly asks to stop, wrap up, or move forward.
   - Once complete, present a concise, structured **Decision Summary**:
     - **Goal & Scope** (including explicit non-goals)
     - **Confirmed Facts** (verified from the workspace or stated by the user)
     - **Agreed Decisions** (every resolved branch and chosen trade-off)
     - **Constraints & Edge Cases**
     - **Acceptance Criteria & Next Steps**
   - Wait for the user's confirmation before starting implementation (or hand off cleanly to `/plan` if plan mode is active).
