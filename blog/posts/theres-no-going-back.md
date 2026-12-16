---
title: "There's no going back"
slug: "theres-no-going-back"
date: "2026-12-16"
updated: "2026-12-16"
description: "Why we'll never write code by hand again, learning to trust coding agents, and what remains for software engineers."
tags: ["ai","career"]
---

Despite the ominous title, I'm actually quite excited by the changes agents have brought. I started using GitHub Copilot back in 2021, and I sort of understood where it was all heading when I wrote [this post](https://lnkd.in/p/gqtQivWD) back in Mar 2023 after using the first version of Cursor, but I don't think I quite understood the magnitude of change that I said was coming. DHH best described the feeling in [his Rails World keynote](https://youtu.be/vDjW_dRyKXY?si=sOzSPT9bEaQiSGvL).

Agents of late 2026 are not the ones we used in 2024 or 2025. Opus 4.5 brought a change in how I develop software. Things went from AI-assisted to fully AI-generated with just me in the loop for judgement. The biggest hurdle, by far, was trusting what the agents had built. Looking at the code itself is neither possible nor required to maintain velocity. I do trust the agents a lot more too. If they tell me X file has Y content, I trust them on that and don't check myself. They also allow me to operate in environments with which I'm not entirely familiar, e.g. web apps. Good software engineering skill transfers everywhere regardless of language or platform.

That's not to say I'm not looking at ANY code. I still skim the diff before committing, not to read every line, but because I know agents LOVE to overengineer and generate too much code. Code was, and still is, a liability, whether for me or the agent. So you have to find those cases and ask for a trim. But I also very well know, based on what I have seen in the last 3-5 years, that these smells will be trained away eventually.

There was a time I used to believe that the code written by agents would have to be untangled by human developers, in times of a crisis or if the model is truly not able to understand it. I no longer believe that is the case. Model improvement has not, and I believe will not, hit a wall. Models of today: Claude Opus 5.5 and Gemini 4 Neon, are enough to handle the complexity of most software work. Even as work gets more complex, there's reason to believe better models will be available to tackle harder problems. If agents can solve the Riemann Hypothesis, it's difficult to imagine code will be much harder for them. Only thing I can think of is that no one will be willing to throw that kind of money on a shader 😂

There's no going back, we'll unfortunately never write code by hand again. This is sad as I have spent a considerable amount of my life learning how to write good code and how to debug it even better, but all of that is now moot.

What remains then?

Human communication, decision making and judgement. I constantly remind myself that 95% of stuff on X and other social media platforms is incorrect, though the remaining 5% is useful and revolutionary. Consider agent swarms for example. Fantastic for closed problems where solutions can be verified easily. Feature work that requires a lot of decision making and judgement? Single threaded work still wins out there in terms of both attention and cost.

![Example of human judgement still being important](/blog/assets/theres-no-going-back/developer-judgement.png)

They say focus on being a more complete software engineer. You know, before software became a thing, most engineers weren't translating spec to code. I was recently reading *The Idea Factory*, and engineers at Bell Labs were very different from what I have seen at most SWE places. The work they did laid the foundation of our world today. They were talking to business, customers and figuring out how to solve a problem within the constraints while also being super ambitious. That's engineering at its core, and requires a lot of human interaction still, which won't really change. For anyone thinking product or sales people can do an engineer's job: Good luck with that!

## Conclusion

Agents of today are ridiculously capable. Good models + harnesses are capable of executing anything you can think of in the digital space, and all priors have to be questioned. If in 2025 you thought something was not doable, or would take too much time, try again. Might not be the same result this time.

What they do need though, is verification and occasional human judgement. Agents currently make a lot of mistakes in long-horizon work, and verification engineering is a really important topic since we can't review the current output volumes, so you start asking for proofs. There's still work to be done, it's just more ambiguous now.
