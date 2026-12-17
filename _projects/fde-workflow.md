---
title: "FDE Workflow"
description: "Twenty-seven agent skills that take an enterprise AI project from one sentence of customer need to tested, delivered software, for Codex and Claude Code."
lede: "Twenty-seven agent skills that take an enterprise AI project from customer need to tested, delivered software: understand, specify, build and verify, deliver."
order: 1
channel: code
period: "Oct – Dec 2026"
role: "Author and maintainer"
keywords: [Enterprise AI, Spec-Driven Development (SDD)]
stack: [Agent Skills, Claude Code, Codex, Python, Markdown]
status: "Public on GitHub, English and Chinese editions. All rights reserved; no open-source license is granted. Third-party components keep their own licenses."
cover: /assets/img/projects/fde-workflow.png
cover_alt: "Hand-drawn graphic titled Need to tested software: a customer asks whether AI can help their team, then four numbered steps (Understand, Spec, Build and verify, Deliver) with a per-function loop over step 3, an amber gate that asks first before delivery, a dashed feedback arrow from Deliver back to Spec, a REQ-01 tag traced from notes to PRD to spec to code, and a delivery record with three green checks beside a large 27 skills. Bottom line: AI demo, struck through, becomes real customer work."
cover_caption: "Need to tested software: four steps, one traceable ID, a gate before anything irreversible, and feedback that goes back only as far as it must."
thumb: /assets/img/projects/fde-workflow-thumb.webp
thumb_alt: "Project card graphic titled FDE Workflow, from customer needs to tested software: a conveyor runs from a chat bubble and a spec through a robot arm building code blocks, a verification arch with a check mark, to a laptop with a checked list, labeled Define, Build, Verify and Deliver, with an arrow looping back from Deliver. Footer: 27 skills for Codex and Claude Code."
repo: "https://github.com/sys0507/fde-workflow"
video:
  src: /assets/video/FDE-Workflow-explainer.mp4
  caption: "An introduction to FDE Workflow."
outcomes:
  - value: "27"
    label: "skills across four steps, from customer need to delivery"
  - value: "2"
    label: "complete editions, English and Chinese, each tested on its own"
  - value: "16"
    label: "real agent trial cases, reported with their limits"
---

## Project introduction

{% include video.html video=page.video title=page.title %}

## Why

A forward deployed engineer (FDE) works inside the customer's business and gets an AI project into real use. The demo is rarely the hard part. The hard part is everything around it: finding out what the customer actually does, promising behavior someone can check, proving each function works, and handing over something another person can maintain. Coding agents are fast at writing code, but left alone they skip those steps, guess at numbers and call a page that opens "done". I wanted a way of working the agent follows from the first customer sentence to the last delivery record.

## What it is

A package of 27 agent skills for Codex and Claude Code, plus one entry, `/fde-workflow` (`$fde-workflow` in Codex), that reads the project's current state and picks where to start. It takes over where [FDE Research](/projects/fde-research/) ends: once implementation begins.

- **Understand the problem.** Turn interviews and documents into a requirement index with sources, ask one question at a time when the business is unclear, take over an existing system, and build a board or a clickable prototype when the customer needs to see it.
- **Write the basis for development.** A PRD, a product spec for the objects and rules several functions share, and a feature map with a spec, plan and task list for each function, plus guides for choosing a retrieval or agent architecture.
- **Develop and verify function by function.** Acceptance criteria become checks that really run, and a script keeps the verification record. Skills for classifying messy data, parsing documents and building a business ontology come in when a function needs them.
- **Deliver.** Combined acceptance across functions, then delivery material someone else can take over, with unfinished items listed.

Only a new project walks the whole chain. A bug fix or a customer's "this is wrong" starts at the maintenance skill and goes back only to the step it affects.

## Design choices

- **One ID, end to end.** Every requirement keeps an ID from the customer's notes through the PRD and specs down to code and its checks.
- **Not verified is written as not verified.** A successful build or a page that opens is not acceptance. Metrics, dates and customer opinions without a basis stay "to be confirmed".
- **Ask before anything irreversible.** Going live, deleting or bulk-rewriting data, sending things to outsiders, paid calls and writes to external systems are confirmed separately every time, after the safe preparation (affected objects listed, backup made) is done.
- **Customer material is protected.** Originals in `Raw/` are read-only, delivered files are not overwritten, and the customer's own scripts and configuration get a proposal, not a direct edit.
- **Two editions, honest trials.** English and Chinese editions install, run and test on their own, with CI on Ubuntu and Windows. The skills were tried on 16 real agent cases with the Chinese edition; the results, including partial passes and known limits, are published with the package.
