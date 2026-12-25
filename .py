import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng()

N = 500

maxSpeed = 300
lifetime = 1
t = 0.5

# Our analytical particle model
alpha = 1 - (t/lifetime)**3
k = t*(3 + alpha)/4

anglesA = np.linspace(0, 2*np.pi, N, endpoint=False)
speedsA = np.full(N, maxSpeed)

anglesB = rng.uniform(0, 2*np.pi, N)
speedsB = np.full(N, maxSpeed)

anglesC = rng.uniform(0, 2*np.pi, N)
speedsC = rng.uniform(0, maxSpeed, N)

def drawExplosion(ax, angles, speeds, title):
    x = speeds*k*np.cos(angles)
    y = speeds*k*np.sin(angles)

    ax.scatter(
        x, y,
        s=8,
        color="#FFAA33",
        marker="s",
        alpha=0.85
    )

    ax.set_facecolor("#080E1C")
    ax.set_aspect("equal")
    ax.set_xlim(-165, 165)
    ax.set_ylim(-165, 165)
    ax.set_title(title)


fig, axes = plt.subplots(1, 3, figsize=(16, 6))

drawExplosion(axes[0], anglesA, speedsA, "Deterministic")
drawExplosion(axes[1], anglesB, speedsB, "Random angles")
drawExplosion(axes[2], anglesC, speedsC, "Random angles and speeds")

plt.tight_layout()
plt.show()