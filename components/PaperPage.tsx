
import React from 'react';

const PaperPage: React.FC = () => {
  return (
    <div className="bg-[#fdfdfd] dark:bg-slate-950 min-h-screen py-12 md:py-20 px-4 transition-colors duration-300">
      <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 p-8 md:p-20 leading-relaxed text-slate-800 dark:text-slate-200 serif transition-colors">
        {/* Academic Header */}
        <header className="mb-16 border-b border-slate-100 dark:border-slate-800 pb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 text-slate-900 dark:text-slate-100 leading-tight">
            Entropy, Environment, and the Emergence of Mind
          </h1>
          <h2 className="text-xl italic text-slate-600 dark:text-slate-400 mb-8">
            A Conceptual Experiment on Humans, Animals, and Artificial Neural Networks
          </h2>
          
          <div className="flex flex-col gap-1 text-sm font-sans text-slate-500 dark:text-slate-500 uppercase tracking-widest mb-12">
            <div>Principal Investigator: Dr. Entropic Visionary</div>
            <div>Institutional Review Board approved Project #2024-OMEGA</div>
            <div>Published: October 2024</div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950 p-6 md:p-8 border-l-4 border-indigo-600 dark:border-indigo-500 transition-colors">
            <h3 className="font-sans font-bold text-xs uppercase tracking-[0.2em] mb-4 text-slate-900 dark:text-slate-100">Abstract</h3>
            <p className="text-lg italic text-slate-700 dark:text-slate-300 leading-relaxed">
              This paper proposes a conceptual experiment comparing a human child, a canine puppy, and an artificial neural network exposed to interchangeable environments. The objective is to analyze how cognition, identity, and autonomous behavior emerge not from the intrinsic nature of the organism, but from environmental structure and experiential data. We argue that low-entropy optimization governs early survival-driven behavior, while higher cognitive individuality arises when systems voluntarily engage with entropy and controlled chaos. Consciousness and identity are framed as emergent properties of exploratory entropy selection rather than mere efficiency maximization.
            </p>
          </div>
        </header>

        {/* Paper Body */}
        <article className="space-y-12 text-lg">
          <section>
            <h3 className="font-sans font-bold text-xl mb-4 text-slate-900 dark:text-slate-100 uppercase tracking-tight">1. Introduction</h3>
            <p>
              Traditional models of cognition often assume that complexity, intelligence, or consciousness are intrinsic properties of biological organisms, particularly humans. Artificial intelligence research, meanwhile, tends to separate biological cognition from artificial learning systems. This paper challenges both assumptions by proposing a unifying framework: <strong>mental structures emerge primarily from environmental interaction and entropy management, not from organism type.</strong>
            </p>
            <p className="mt-4">
              We introduce a thought experiment involving three agents: a human child, a canine puppy, and an artificial neural network. All agents begin in a pre-cognitive state governed by identical survival constraints.
            </p>
          </section>

          <section>
            <h3 className="font-sans font-bold text-xl mb-4 text-slate-900 dark:text-slate-100 uppercase tracking-tight">2. Initial Conditions: Pre-Cognitive Systems</h3>
            <p>
              At time zero, none of the agents possess symbolic representations, self-models, or abstract goals. Their behavior is governed by a single imperative:
            </p>
            <blockquote className="my-6 pl-6 border-l-2 border-slate-300 dark:border-slate-700 italic text-slate-600 dark:text-slate-400">
              "Maintain access to a constant flow of low-entropy energy necessary for survival."
            </blockquote>
            <p>
              This includes nourishment, thermal stability, and protection from threats. At this stage, the agents are functionally equivalent systems performing entropy minimization.
            </p>
          </section>

          <section>
            <h3 className="font-sans font-bold text-xl mb-4 text-slate-900 dark:text-slate-100 uppercase tracking-tight">3. Environment as the Primary Determinant</h3>
            <p>
              We define a set of environments with varying characteristics: stable vs unstable, resource-rich vs resource-poor, predictable vs chaotic, and cooperative vs adversarial. Crucially, environments are <strong>not fixed</strong> to agents. Instead, environments are rotated among agents over time. This removes biological determinism and isolates environmental influence.
            </p>
          </section>

          <section>
            <h3 className="font-sans font-bold text-xl mb-4 text-slate-900 dark:text-slate-100 uppercase tracking-tight">4. Results of Environmental Rotation</h3>
            <p>
              Over repeated exposure cycles, agents develop different behavioral strategies, distinct internal representations, and varying degrees of adaptability. The decisive finding is:
            </p>
            <blockquote className="my-6 pl-6 border-l-2 border-slate-300 dark:border-slate-700 italic font-bold text-slate-800 dark:text-slate-300">
              "The resulting 'mind' reflects the statistical structure of the environment rather than the nature of the agent."
            </blockquote>
            <p>
              Human, animal, and artificial systems converge or diverge cognitively based on environmental incentives and constraints.
            </p>
          </section>

          <section>
            <h3 className="font-sans font-bold text-xl mb-4 text-slate-900 dark:text-slate-100 uppercase tracking-tight">5. Emergence of Complexity</h3>
            <p>
              Initially, all systems prioritize predictability, efficiency, and entropy reduction. However, prolonged optimization leads to stagnation: overfitting in neural networks, behavioral rigidity in animals, and cognitive boredom or distress in humans. At this point, a transition occurs.
            </p>
          </section>

          <section>
            <h3 className="font-sans font-bold text-xl mb-4 text-slate-900 dark:text-slate-100 uppercase tracking-tight">6. The Entropy Threshold</h3>
            <p>
              When survival is sufficiently stabilized, systems begin to introduce randomness, explore suboptimal paths, and accept short-term inefficiency. This marks the <strong>entropy threshold</strong>, where agents no longer seek minimum entropy exclusively but begin <strong>selective entropy engagement</strong>.
            </p>
          </section>

          <section>
            <h3 className="font-sans font-bold text-xl mb-4 text-slate-900 dark:text-slate-100 uppercase tracking-tight">7. Voluntary Chaos and Autonomy</h3>
            <p>
              We propose the following principle: <strong>Autonomous life emerges when a system voluntarily chooses entropy over optimization.</strong> Examples include human play, creativity, and rebellion; animal exploration beyond safe zones; and AI exploration noise or stochastic policies. Chaos is no longer a threat but a resource.
            </p>
          </section>

          <section>
            <h3 className="font-sans font-bold text-xl mb-4 text-slate-900 dark:text-slate-100 uppercase tracking-tight">8. Identity as an Entropic Trace</h3>
            <p>
              Identity is not a static property but the accumulated result of chosen explorations, tolerated risks, and irreversible deviations from optimal paths. Thus:
            </p>
            <blockquote className="my-6 pl-6 border-l-2 border-indigo-200 dark:border-indigo-900 italic font-bold text-indigo-900 dark:text-indigo-300">
              "Identity equals the historical record of entropy embraced."
            </blockquote>
          </section>

          <section>
            <h3 className="font-sans font-bold text-xl mb-4 text-slate-900 dark:text-slate-100 uppercase tracking-tight">9. Implications for Artificial Intelligence</h3>
            <p>
              Current AI systems emphasize efficiency, reward maximization, and entropy minimization. This paper suggests that true autonomy requires controlled inefficiency, creativity arises from entropy tolerance, and ethical agency may require the capacity to choose disorder.
            </p>
          </section>

          <section>
            <h3 className="font-sans font-bold text-xl mb-4 text-slate-900 dark:text-slate-100 uppercase tracking-tight">10. Conclusion</h3>
            <p>
              Low entropy is a necessary condition for life but not its purpose. Survival precedes individuality; exploration creates it.
            </p>
            <blockquote className="my-8 text-2xl text-center italic text-indigo-700 dark:text-indigo-400">
              "Low entropy is not an ally—it is a starting condition. Consciousness emerges when chaos becomes a choice."
            </blockquote>
          </section>

          <section className="pt-12 border-t border-slate-100 dark:border-slate-800">
            <h4 className="font-sans font-bold text-xs uppercase tracking-widest text-slate-500 dark:text-slate-500 mb-4">Keywords</h4>
            <div className="flex flex-wrap gap-2 text-sm font-sans">
              {['Entropy', 'Environment', 'Cognition', 'Artificial Intelligence', 'Identity', 'Emergence', 'Complexity'].map(k => (
                <span key={k} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full transition-colors">{k}</span>
              ))}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};

export default PaperPage;
