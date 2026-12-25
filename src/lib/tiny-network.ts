/**
 * A complete neural network, small enough to read: two inputs, three hidden neurons, one output.
 * It learns to answer yes only when exactly one input is on.
 */
export type Network = {
  /** input[i][h] joins input i to hidden neuron h. */
  input: number[][];
  hiddenBias: number[];
  /** hidden[h] joins hidden neuron h to the output. */
  hidden: number[];
  outputBias: number;
};

export type Pair = readonly [number, number];

const examples: { inputs: Pair; answer: number }[] = [
  { inputs: [0, 0], answer: 0 },
  { inputs: [1, 0], answer: 1 },
  { inputs: [0, 1], answer: 1 },
  { inputs: [1, 1], answer: 0 },
];

/** Fixed starting weights, so every visitor sees the same untrained network. */
export const untrained: Network = {
  input: [[0.9, -0.7, 0.4], [-0.6, 0.8, 0.5]],
  hiddenBias: [0.1, -0.2, 0.3],
  hidden: [0.5, 0.6, -0.8],
  outputBias: 0.1,
};

const squash = (sum: number) => 1 / (1 + Math.exp(-sum));

export function run(network: Network, inputs: Pair) {
  const hiddenSums = network.hiddenBias.map(
    (bias, h) => bias + inputs[0] * network.input[0][h] + inputs[1] * network.input[1][h],
  );
  const hidden = hiddenSums.map(squash);
  const outputSum = hidden.reduce((sum, value, h) => sum + value * network.hidden[h], network.outputBias);
  return { hiddenSums, hidden, outputSum, output: squash(outputSum) };
}

/** True once every example is answered with confidence. */
export const hasLearned = (network: Network) =>
  examples.every(({ inputs, answer }) => Math.abs(run(network, inputs).output - answer) < 0.06);

/** Backpropagation: follow the mistake backwards and nudge every weight to shrink it. */
export function train(network: Network, rounds: number, rate = 1.2): Network {
  const next = structuredClone(network);
  for (let round = 0; round < rounds; round++) {
    for (const { inputs, answer } of examples) {
      const { hidden, output } = run(next, inputs);
      const mistake = output - answer;
      hidden.forEach((value, h) => {
        const blame = mistake * next.hidden[h] * value * (1 - value);
        next.hidden[h] -= rate * mistake * value;
        next.input[0][h] -= rate * blame * inputs[0];
        next.input[1][h] -= rate * blame * inputs[1];
        next.hiddenBias[h] -= rate * blame;
      });
      next.outputBias -= rate * mistake;
    }
  }
  return next;
}
