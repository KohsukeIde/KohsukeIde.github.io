---
title: "Intelligence Learns How to Find Out"
subtitle: "Perception, action, and the making of evidence."
author: "Kohsuke Ide"
lang: en
---

# Intelligence Learns How to Find Out

*Perception, action, and the making of evidence.*

> The world hands out outcomes, not lessons.  
> Turning one into the other is the work that belongs to the learner.

In [*Where Do Good Vision Targets Come From?*](https://kohsukeide.github.io/blog/posts/where-good-vision-targets-come-from/), I argued that in learning the bottleneck can lie not only in the loss function we apply to targets, but also in the observations we use to create the targets themselves. So, too, I would claim, visual knowledge is best characterized by what it can predict about change, not only by the similarity of internal spaces.

Taken together, these points suggest a practical requirement. A prediction can only be tested with evidence capable of supporting or challenging it. When the evidence at hand leaves competing predictions unresolved, another view or a revealing action can make their consequences distinguishable. **Can a visual learner arrange those observations for itself?**

And that leads us back to a problem left over from the first blog. A learning agent may be collecting experience for itself, but a kitchen does not have a built-in score function.[^targets] For an experiment with a fixed task, we determine what we want to measure and what counts as success or error. Those choices are not automatically supplied for each new question about a kitchen.

It might seem easy to solve this simply by saying that the world grades our predictions. We predict that a cup will tip over, push it, and see what happens. But the world doesn’t explain what the outcome establishes. The cup could fall out of sight, we might not have pushed exactly as intended, and even when the result fits our prediction, it may still leave several explanations open.

Turning outcomes into something we can learn from is already work.

I think the learner should be more responsible for doing that. Beyond improving its answers from the evidence it receives, a general visual intelligence should learn how to gather and interpret evidence for questions that matter, and extend the range of questions it can investigate.

## 1. An outcome is not yet a learning signal

Consider a robot trying to find out if two parts of an object are rigidly connected. It pushes one, and they move together. This does not settle the question. Perhaps contact and friction moved the parts together.

In order to know whether the parts are rigidly connected, it may help to try pushing one part while keeping the other stationary and see if they move relative to each other. Performing such a test might first require the robot to have a better view of the joint, a more reliable grip on one part, or the ability to isolate the movement of one part from the movement of the camera. The aim here is not just to act, but to choose an action and a view that can tell competing predictions apart.

Here I use *evidence* to mean an observation interpreted in relation to a question and to the conditions under which it was made. This kind of observation can shift support between predictions, but this shift might not be enough for the question to be settled. Obtaining useful evidence therefore requires linking a question to an action or observation and a measurement that bears on that question. Installing a camera on the robot is not by itself sufficient.

Pulling gently without seeing any detectable movement between the parts does not establish that they are rigidly attached. Again, it might be friction, or motion that is below the resolution of the camera. Such observations can give us evidence under specified conditions, but do not give a complete explanation of the mechanism. Finally, learning also involves recognizing what is still unresolved.

![Three stages: an outcome, evidence for a question, and knowledge worth learning. Question and measurement connect the first two; purposes and future use connect the last two.](assets/figure-1-en-desktop.svg)

*Figure 1. From an outcome to something worth learning. A measurement bears on a question under stated conditions; it need not settle the question. Whether learning from it is worthwhile also depends on purposes and future use. The arrows identify work for the learner, not automatic implications.*

Some of this work may already have been done by the people creating datasets, who choose a viewpoint, record an action, or retain the frames that reveal a change. A learner can learn from a recorded interaction without repeating the action. A dataset of recorded observations is not separate from the world. It contains a selection of observations of the world.

**What agency adds is the ability to influence which observations the learner acquires next.**

## 2. A new skill can be a new way of knowing

Once a learner can obtain evidence for one question, what does it retain that could be helpful in investigating another one? I care about visual knowledge for the predictions it supports about what remains the same, what changes over time, and what would happen in other conditions.

And this does not require words or a store of explicit propositions. Some kind of general-purpose internal visual representation may allow a learner to answer a new question through a task-specific readout learned after pretraining. My worry is about the situation where the available observations are not sufficient, or the learner’s way of using them is not.

Let’s return to the robot and the two parts. Learning to keep one of them still may look like just a manipulation skill, but it can also make otherwise ambiguous motion informative. Learning to rotate an object can reveal surfaces the original camera never saw. Learning to use a mirror can make a different line of sight available.

In each case, the skill also enlarges the capacity to learn about the world.

A new viewpoint might resolve an immediate problem but not teach the system anything it can use when new situations arise. For this to be developmental learning, the learner has to retain something that will be a useful resource later, such as a relation it discovered, a better way to measure, or a way to set up the right conditions to produce evidence. Having a motor skill opens the door to evidence. Learning from the resulting observations is an additional step.

That is the kind of developmental loop I want to build. Knowledge lets the agent act to obtain informative observations, and the interpretation of these observations can bring new knowledge. What the agent retains should help it obtain or interpret evidence under different conditions. It should do more than repeat the original task.

![A cycle links what the system knows, what it can do, what evidence it can reach, and what it can learn next. Its focus is learning new ways to acquire evidence, not repeating a fixed loop.](assets/figure-2-en-desktop.svg)

*Figure 2. A skill can open a new route to evidence. A skill can make an informative observation accessible. The loop develops only when interpreting that observation leaves knowledge or a way of investigating that can be reused. This is a developmental possibility, not a guarantee of unlimited growth.*

The goal isn’t to indiscriminately challenge every prediction. The aim is for the system to learn to discover when predictions are wrong or underdetermined, including ones the model was initially sure of.

<details>
<summary>Side note · One representation, many questions</summary>

A broadly reusable encoder can complement an evidence-gathering system. If a representation already contains what a new question requires, then we can adapt the readout from that representation instead of performing more experiments.

In Steerable Visual Representations,[^steer] the text we supply guides the visual encoder to emphasize different concepts within the image. Conditioning changes how the model uses the information already available. A prompt can also convey priors or a task description to the model. However, this steering doesn’t create a new measurement of the scene. Changing the question, acquiring evidence, and updating knowledge are each distinct operations.

</details>

**Learning changes what can be learned.**

## 3. Not everything checkable is worth learning

Allowing a learning agent to set its own questions runs the risk that it will choose badly. It may become excellent at creating easy questions, or identifying irrelevant regularities, or constantly reaffirming what it already believes. High performance on self-generated tasks would not establish that the agent had learned anything useful beyond those tasks.

But the issue is not peculiar to vision. In discussions about AI-assisted mathematics, a distinction is drawn between formal proof verification and checking whether the formalized statement captures the intended claim, and between a correct result and an intellectually valuable one.[^tao] The same two tests are in play here. The evidence must be relevant to the question actually asked, and answering it must be worth the learner’s effort.

To say why a distinction is worth learning, we first need to say what it amounts to. For example, the claim that two parts of a structure are “rigidly attached” should make a difference to predictions about how their relative positions change if a force is applied. Merely assigning a different label would not supply that content.

I draw on pragmatism here. In *How to Make Our Ideas Clear*, Charles S. Peirce suggests that one should clarify a concept by considering the practical consequences it could conceivably have.[^peirce] I use this suggestion to connect a representation to testable predictions, by asking what differences there would be, under what circumstances, if the distinction were correct.

A distinction can have clear consequences without being relevant for the learner’s purposes. Whether it matters also depends on the system’s goals, available sensors and effectors, and resources. The Umwelt Representation Hypothesis emphasizes this relationship.[^urh] Still, convenience isn’t a test of truth. A prediction that seems useful can still be wrong.

Consider the two-part assembly. Suppose that a visible indicator light is always on, regardless of whether the parts are connected. From the same recorded interaction, the learner can check a prediction about the light and a prediction about the relative motion of the parts. Only the prediction about motion is helpful in determining how the parts are connected in this example. Merely being testable does not make a prediction worth learning.

![Two prediction targets use the same recorded interaction. Under the goal of learning how parts are connected, predicting a constant independent indicator is verifiable but uninformative about the connection. Predicting relative motion is also verifiable and may inform the connection. Transfer to another assembly remains an open question.](assets/figure-3-en-desktop.svg)

*Figure 3. Verifiable predictions can differ in learning value. Illustrative comparison, not measured model performance. The indicator is assumed independent of the connection. Both targets can be checked from the same interaction; their relevance differs under the stated goal. Colour could matter for another task. Reuse on unfamiliar assemblies is a possibility to test, not a result established by this example.*

My additional step is to count future learning as a gain that knowledge brings. For example, knowing how to hold a part in place can make the joint observable, while understanding that joint can make exploring an unfamiliar mechanism easier. So the reward is not just about getting an answer right now but about enabling future exploration. If a way of investigating transfers, its value can extend beyond the task that first made it useful.

Thus, the developmental loop has a purpose beyond the immediate reward. The target is not to collect every possible distinction, but to acquire knowledge that improves decisions or opens worthwhile paths of inquiry, given the learner’s purposes and constraints.

**Some of the value of knowledge lies in what it makes possible to learn next.**

## 4. World models for exploration and training

The learner now needs to select an action or viewpoint that is likely to provide useful evidence. This might involve learning that choice directly from experience, or it might involve evaluating potential actions using predictions. The latter possibility allows us to assign a practical role to a *world model*. Here, that means a learned predictive model of how the environment and its observations might change, including under candidate actions.

Being able to predict possible consequences before acting can make it easier to choose which action to take.[^hoki] Some actions will be taken in order to gather evidence. The model need not already know the answer. It only needs to help find a candidate observation where different possible answers lead to different consequences.

For instance, it could predict that the parts would move differently if they are linked by a rigid joint or simply carried together by contact. That comparison could suggest keeping one part still while watching their relative motion. The result would still need to be interpreted under the measurement limits discussed earlier. If the true mechanical structure isn’t among the simulated options, this also needs to be accounted for, and the observation needs to be used to help revise the options under consideration.

The same model is also useful for generating simulated experiences on which an agent can train itself. Rather than only choosing the next action in the real environment, a controllable world model can generate variations of a situation in which the agent can learn or evaluate its behavior. That is the promise of using world models as training and evaluation resources.[^christian] In this sense, knowing is part of the infrastructure for acquiring more knowledge.

It should be remembered, however, that different kinds of experience (simulated experience generated by a model and evidence taken from the current situation) serve different ends. Simulation can help expose the consequences of the assumptions that go into the simulation model, and help train the agent’s behavior under those assumptions. Getting more examples generated by the same model doesn’t provide independent verification that the model is correctly characterizing the external scene. Any improvement in performance in the simulation still needs to transfer to the real world.

![A world model generates candidate outcomes and simulated experience. Proposed actions lead to interaction with the real environment. Observations return from that interaction and can update predictions. A boundary separates model-generated outcomes from independently acquired observations.](assets/figure-4-en-desktop.svg)

*Figure 4. Model predictions guide interaction; observations can update the model. A world model can compare candidate actions and generate simulated experience for training. A new observation can test a prediction only if it measures a relevant difference. Model-generated experience is not an independent measurement of the real environment.*

<details>
<summary>Side note · Thinking longer, seeing something new</summary>

With a fully visible maze, more computation may reveal a route already determined by the information at hand. But if the actual state of a door is unknown, and there are no clues that help identify its state, then drawing a detailed future does not reveal the door’s actual state. There may be a prior favoring one of the two states, but it provides no new observation that can reveal the hidden state.

Generated alternatives may provide insight on what to observe next. What matters isn’t how vivid they are, but how much they help us find out. The same applies regardless of which generation architecture is used.

</details>

This separates two timescales, not two distinct modules. Within a single interaction, the learner uses perceptual information to choose an action. Across multiple interactions, the learner can train itself to carry out new actions and interpret their outcomes, and so broaden the range of observations it is able to gain and comprehend.

**Within a decision, perception may precede action. Across learning, action can change what perception becomes capable of.**

## 5. Generality beyond pretraining

For generality, I want a system able to do more than apply pretrained knowledge to new tasks. If this knowledge isn’t enough, it should also be able to adapt through new experience. These are two distinct capabilities. Having a good representation helps with generalization from pretraining and provides a base for future learning.

There’s a limit to what we can confirm with the evidence at hand. For example, suppose that two different situations produce the same available observations but require different answers. The observations alone can’t tell the learner which situation it faces. Prior knowledge may make one answer more plausible, and some further calculation could bring out implications that had been overlooked, but that still doesn’t add any real new evidence about the difference between the two situations. This is a limit of the evidence for that question, but this doesn’t imply that there’s a limit to passive learning in general.

When informative observations are accessible, the next challenge is acquiring and interpreting them without making us redesign data collection and learning targets for every new task. Our goal, then, is not just for the learner to answer unfamiliar questions on the basis of pretrained knowledge, but also to adapt how it acquires knowledge when pretrained knowledge is not enough.

In our contribution to *Visual General Intelligence: A White Paper*, we described visual general intelligence (VGI) in terms of acquiring usable structure of the world from partial visual experience and applying this structure to new tasks.[^vgi] This blog extends the acquisition aspect beyond cases where experiences are already arranged for the learner to cases where the learner can learn to set up its own experiences.

<details>
<summary>Side note · Limits and lineage</summary>

This position does not imply that every question becomes answerable. The constraints of available sensors and resources, the safety requirements, and the boundaries of the world itself all restrict the questions that an agent can pursue. And yet, an autonomous learner should be able to discover useful intermediate questions while remaining accountable to the goals and constraints that it was given, and without replacing them with whatever seems easiest to measure.

As a research program, curiosity-driven developmental learning already studies how acquired skills become stepping stones for further learning.[^development] From a perception-action perspective, autonomous acquisition of experience is regarded as part of the learning problem itself.[^vincent] Here, the emphasis is on making the acquisition and interpretation of useful evidence a capability that transfers across situations.

This argument isn’t tied to a single internal representation, nor does it require that every action be preceded by a rendered video. The learned way of gathering evidence needn’t be an explicit procedure. What matters is whether it allows the system to learn in some other situation.

</details>

My bet is that **the ability to find out should itself transfer.**

Transfer would mean more than learning one successful motion and repeating it on a different object. A learner should be able to adapt an existing way of revealing, isolating, comparing, or testing so that a new situation becomes informative. The new task need not have been anticipated when that way of investigating was learned.

I expect this reusable ability to become a major source of generality in sustained physical interaction. For systems with broad pretrained visual knowledge, I think that the value of improved capacity to acquire missing evidence will outweigh the value of additional comparable passive observations in unfamiliar physical situations. It’s a hypothesis worth testing, one that doesn’t follow just from the premise that active observations can be useful.

If every new set of questions still requires us to make a new dataset, specify a new learning target, and build a new yardstick for success, then we have kept a substantial part of the learning process outside the agent.

Conversely, if newly learned ways of gathering evidence are only helpful for the tasks they were originally learned in, the developmental loop I’m wagering on is far more limited than I hope it will be.

The goal isn’t to make a machine that has seen everything. Our goal is to build a machine that can use what it knows to find out what it doesn’t know, and use what it finds out to improve its ability to learn.

**The bet**

> **Generality in vision will come less from what a system has seen than from what it has learned how to find out.**

## References

[^targets]: Kohsuke Ide. [Where Do Good Vision Targets Come From?](https://kohsukeide.github.io/blog/posts/where-good-vision-targets-come-from/). The starting question: where learning targets come from, and the difficulty of interpreting feedback outside a prepared task.


[^steer]: Jona Ruthardt, Manu Gaur, Deva Ramanan, Makarand Tapaswi & Yuki M. Asano · 2026. [Steerable Visual Representations](https://arxiv.org/abs/2604.02327). A concrete example of conditioning visual computation on a supplied question or concept; distinct from obtaining new sensory evidence.

[^tao]: Tanya Klowden & Terence Tao · 2026. [Mathematical methods and human thought in the age of AI](https://arxiv.org/abs/2603.26524). §4.4 separates formal correctness from fidelity to an intended mathematical statement; §§4.6–4.7 separate correctness from broader understanding and value. The application to visual learning here is an analogy, not a claim proved in that paper.

[^peirce]: Charles S. Peirce · 1878. [How to Make Our Ideas Clear](https://www.peirce.org/writings/p119.html). A method for clarifying conceptual meaning through conceivable practical consequences. The further claim that knowledge can be valuable for enabling future learning is the position developed in this blog, not a consequence established by the maxim.

[^urh]: Victoria Bosch, Rowan Sommers, Adrien Doerig & Tim C. Kietzmann · 2026. [The Umwelt Representation Hypothesis: Rethinking Universality](https://arxiv.org/abs/2604.17960). Box 1 and §2 connect useful distinctions and representational alignment to goals, sensing and action capabilities, and resource constraints.

[^hoki]: Hokin Deng. [Coding Is All You Need? Why We Need a World Model!](https://hokindeng.com/coding-is-all-you-need-why-we-need-a-world-model/). Considering consequences before acting; the companion blog discusses deliberation during video generation. See also [Schrödinger’s Cat in Video Models](https://hokindeng.com/schrodingers-cat-in-video-models/).

[^christian]: Christian Rupprecht · 2026. [World Models at Third Dimension AI](https://thirddimension.ai/blog/posts/world-models-at-third-dimension-ai). World models as controllable resources for training and evaluation, including the difficulty of generalizing beyond their own training data. The blog uses that role, not a guarantee that simulated experience transfers to reality.

[^vgi]: Hirokatsu Kataoka et al. · 2026. [Visual General Intelligence: A White Paper](https://arxiv.org/html/2608.25924#S2.SS10). §2.10: usable knowledge acquired from partial visual experience and applied to prediction, imagination, reconstruction, and new tasks.

[^development]: Sébastien Forestier, Rémy Portelas, Yoan Mollard & Pierre-Yves Oudeyer · 2017 / JMLR 2022. [Intrinsically Motivated Goal Exploration Processes with Automatic Curriculum Learning](https://arxiv.org/abs/1708.02190). Autonomous goal exploration and skills that become stepping stones for further learning.

[^vincent]: Vincent Sitzmann · 2026. [The flavor of the bitter lesson for computer vision](https://www.vincentsitzmann.com/blog/bitter_lesson_of_cv/). The perception-action loop and the problem of acquiring experience autonomously.

