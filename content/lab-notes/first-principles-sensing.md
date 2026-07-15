---
date: 2024-11-15
title: "First Principles of Embedded Sensing"
---
Every sensor lies. Not maliciously, but because physics doesn't care about precision the way engineers do. When you're designing a sensing layer for a device meant to operate in the real world, you quickly learn that the signal you want and the signal you get are two different things entirely. Noise is not a bug to be patched; it is the environment speaking. Our approach has been to treat every measurement as a probabilistic estimate rather than a ground truth. This shifts the design problem from "how do I get a clean signal" to "how do I build a system that reasons well under uncertainty." The difference in resulting architecture is profound.
