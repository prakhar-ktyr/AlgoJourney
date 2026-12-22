---
title: "Quantum Measurements in Code"
---

Measurement is the bridge between the quantum and classical worlds. In this lesson, we explore how to perform measurements programmatically in Qiskit — from simple computational-basis measurements to partial measurements, mid-circuit conditioning, and extracting expectation values with the Estimator primitive.

## Measurement in the Computational Basis

The most common measurement collapses each qubit into $|0\rangle$ or $|1\rangle$. In Qiskit, `measure_all()` appends a measurement gate to every qubit:

```python
from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()

simulator = AerSimulator()
result = simulator.run(qc, shots=1024).result()
counts = result.get_counts()
print(counts)  # e.g. {'00': 510, '11': 514}
```

The Bell state $|\Phi^+\rangle = \frac{1}{\sqrt{2}}(|00\rangle + |11\rangle)$ produces only `00` and `11` outcomes, each with probability $\approx 0.5$.

## Measuring Specific Qubits

You can measure individual qubits into specific classical bits using `measure()`:

```python
qc = QuantumCircuit(3, 2)  # 3 qubits, 2 classical bits
qc.h(0)
qc.cx(0, 1)
qc.x(2)

# Measure only qubits 0 and 1 into classical bits 0 and 1
qc.measure(0, 0)
qc.measure(1, 1)

result = AerSimulator().run(qc, shots=1024).result()
print(result.get_counts())
# Qubit 2 is never measured — it remains in |1⟩
```

This is essential when you want ancilla qubits to remain unmeasured or when you need partial information mid-algorithm.

## Partial Measurements and Post-Selection

Partial measurement collapses only the measured subsystem. If we have $|\psi\rangle = \frac{1}{\sqrt{2}}(|00\rangle + |11\rangle)$ and measure qubit 0, the post-measurement state of qubit 1 is determined:

$$
\text{Measure qubit 0} \Rightarrow \begin{cases} |0\rangle \text{ with prob } 1/2 \implies \text{qubit 1 collapses to } |0\rangle \\ |1\rangle \text{ with prob } 1/2 \implies \text{qubit 1 collapses to } |1\rangle \end{cases}
$$

Post-selection filters results conditioned on a specific measurement outcome:

```python
counts = {'00': 510, '11': 514}
# Post-select on qubit 0 being |0⟩
post_selected = {k: v for k, v in counts.items() if k[-1] == '0'}
print(post_selected)  # {'00': 510}
```

## Mid-Circuit Measurement with Classical Conditioning

Mid-circuit measurements let you measure a qubit partway through a circuit and use the result to control later gates with `if_test`:

```python
qc = QuantumCircuit(2, 1)
qc.h(0)
qc.measure(0, 0)

# Apply X on qubit 1 only if classical bit 0 equals 1
with qc.if_test((0, 1)):
    qc.x(1)

qc.measure_all()

result = AerSimulator().run(qc, shots=1024).result()
print(result.get_counts())
```

This is the basis of **quantum teleportation**, **quantum error correction**, and **repeat-until-success** protocols. The classical feed-forward creates a hybrid quantum-classical loop within a single circuit execution.

## Measuring in Different Bases

By default, `measure()` projects onto the $Z$-basis ($|0\rangle$, $|1\rangle$). To measure in a different basis, apply a basis-change gate before measuring.

### X-Basis Measurement

The $X$-eigenstates are $|+\rangle = \frac{1}{\sqrt{2}}(|0\rangle + |1\rangle)$ and $|-\rangle = \frac{1}{\sqrt{2}}(|0\rangle - |1\rangle)$. Apply $H$ before measuring:

```python
qc = QuantumCircuit(1, 1)
qc.h(0)       # Prepare |+⟩
qc.h(0)       # Rotate back to Z-basis
qc.measure(0, 0)
# Always gives 0, confirming |+⟩ state
```

### Y-Basis Measurement

The $Y$-eigenstates are $|+i\rangle = \frac{1}{\sqrt{2}}(|0\rangle + i|1\rangle)$ and $|-i\rangle = \frac{1}{\sqrt{2}}(|0\rangle - i|1\rangle)$. Apply $S^\dagger$ then $H$ before measuring:

```python
qc = QuantumCircuit(1, 1)
qc.h(0)
qc.s(0)       # Prepare |+i⟩ = (|0⟩ + i|1⟩)/√2

# Y-basis measurement
qc.sdg(0)     # S†
qc.h(0)       # H
qc.measure(0, 0)
# Always gives 0, confirming |+i⟩ state
```

In general, measuring an observable $O$ with eigenbasis $\{|o_i\rangle\}$ requires applying $U^\dagger$ where $U$ maps the computational basis to the eigenbasis.

## Analyzing Measurement Results

### Counts and Probabilities

```python
counts = result.get_counts()
total_shots = sum(counts.values())
probabilities = {k: v / total_shots for k, v in counts.items()}
print(probabilities)
```

### Statistical Uncertainty

Each probability estimate has a standard error from finite sampling:

$$
\sigma_p = \sqrt{\frac{p(1-p)}{N_{\text{shots}}}}
$$

For $p = 0.5$ and $N = 1024$, this gives $\sigma_p \approx 0.016$.

### Computing Expectation Values Manually

For a Pauli-$Z$ measurement on a single qubit:

$$
\langle Z \rangle = p(0) - p(1)
$$

```python
counts = {'0': 530, '1': 494}
total = sum(counts.values())
p0 = counts.get('0', 0) / total
p1 = counts.get('1', 0) / total
expectation_z = p0 - p1
print(f"⟨Z⟩ = {expectation_z:.4f}")  # ≈ 0.035
```

For multi-qubit observables like $Z \otimes Z$:

$$
\langle Z_0 Z_1 \rangle = p(00) + p(11) - p(01) - p(10)
$$

## The Estimator Primitive

Qiskit's **Estimator** primitive computes expectation values directly, abstracting away the shot-based counting:

```python
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp

# Build circuit (no measurements needed)
qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)

# Define observable
observable = SparsePauliOp("ZZ")

estimator = StatevectorEstimator()
job = estimator.run([(qc, observable)])
result = job.result()
print(f"⟨ZZ⟩ = {result[0].data.evs:.4f}")  # 1.0 for Bell state
```

The Estimator can handle linear combinations of Pauli operators, making it ideal for Hamiltonian simulation:

$$
H = 0.5 \, Z_0 Z_1 + 0.3 \, X_0 + 0.2 \, X_1
$$

```python
# Qiskit writes qubit 0 last, so "IX" is X on qubit 0
hamiltonian = SparsePauliOp.from_list([
    ("ZZ", 0.5),
    ("IX", 0.3),
    ("XI", 0.2),
])
job = estimator.run([(qc, hamiltonian)])
energy = job.result()[0].data.evs
print(f"⟨H⟩ = {energy:.4f}")  # 0.5000: the Bell state has ⟨X⟩ = 0 on each qubit
```

## Sampler vs Estimator

| Feature  | Sampler                      | Estimator                     |
| -------- | ---------------------------- | ----------------------------- |
| Output   | Measured bitstrings (counts) | Expectation value             |
| Use case | Sampling bitstrings          | Computing $\langle O \rangle$ |
| Circuit  | Requires measurements        | No measurements needed        |
| Noise    | Includes shot noise          | Can use error mitigation      |

## Key Takeaways

- **Computational-basis measurement** collapses qubits into $|0\rangle$/$|1\rangle$ and is the default in Qiskit.
- **Partial measurements** let you measure a subset of qubits, collapsing only the measured subsystem.
- **Mid-circuit measurement** with classical feed-forward enables adaptive quantum protocols like teleportation and error correction.
- **Basis changes** before measurement let you measure any observable — apply $H$ for the $X$-basis, and $S^\dagger$ then $H$ for the $Y$-basis.
- The **Estimator primitive** computes $\langle O \rangle$ directly and supports complex Hamiltonians.
- Statistical uncertainty scales as $1/\sqrt{N_{\text{shots}}}$ — more shots yield more precise estimates.

## Try It Yourself

1. Create a GHZ state $\frac{1}{\sqrt{2}}(|000\rangle + |111\rangle)$ and verify that $\langle X_0 X_1 X_2 \rangle = 1$ and $\langle Z_0 Z_1 \rangle = 1$ using the Estimator. What is $\langle Z_0 Z_1 Z_2 \rangle$, and why?
2. Implement quantum teleportation using mid-circuit measurements and classical conditioning.
3. Prepare $|+\rangle$ and measure it in the $X$-, $Y$-, and $Z$-bases. Predict the outcomes before running the circuit.
4. Compute $\langle X \rangle$, $\langle Y \rangle$, and $\langle Z \rangle$ for the state $|\psi\rangle = \cos(\pi/8)|0\rangle + \sin(\pi/8)|1\rangle$ and verify against the Bloch vector coordinates.

---

_Next lesson: [Introduction to Cirq](/tutorials/quantum-computing/qc-intro-cirq)_
