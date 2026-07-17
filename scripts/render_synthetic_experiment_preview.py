from csv import DictReader
from pathlib import Path

import matplotlib.pyplot as plt


OUTPUT_DIR = Path("outputs") / "synthetic_experiment_reconstruction"
INPUT_CSV = OUTPUT_DIR / "synthetic_reconstructed_normalized_100_percent.csv"
OUTPUT_PNG = OUTPUT_DIR / "synthetic_reconstructed_preview.png"

COLORS = ("#0072BD", "#D95319", "#EDB120")
LABELS = ("Объём 2", "Объём 4", "Объём 6")


def read_columns():
    with INPUT_CSV.open("r", encoding="utf-8", newline="") as source:
        rows = list(DictReader(source))
    time = [float(row["Time_s"]) for row in rows]
    position = [
        [float(row[f"Relative_Position_RMSE_percent_volume_{volume}"]) for row in rows]
        for volume in (2, 4, 6)
    ]
    speed = [
        [float(row[f"Relative_Speed_RMSE_percent_volume_{volume}"]) for row in rows]
        for volume in (2, 4, 6)
    ]
    return time, position, speed


def style_axis(axis, ylabel):
    axis.set_xlim(0, 130)
    axis.set_ylim(0, 100)
    axis.set_xticks(range(0, 131, 10))
    axis.set_yticks(range(0, 101, 20))
    axis.set_xlabel("Время (с)")
    axis.set_ylabel(ylabel)
    axis.grid(True, color="#D9D9D9", linewidth=0.7)
    axis.legend(loc="upper left", frameon=True)


def main():
    time, position, speed = read_columns()
    plt.rcParams.update({
        "font.family": "DejaVu Sans",
        "font.size": 9,
        "axes.edgecolor": "#BFBFBF",
        "axes.linewidth": 0.8,
    })
    figure, axes = plt.subplots(2, 1, figsize=(10, 7.2), dpi=160)
    for values, color, label in zip(position, COLORS, LABELS):
        axes[0].plot(time, values, color=color, linewidth=1.2, label=label)
    for values, color, label in zip(speed, COLORS, LABELS):
        axes[1].plot(time, values, color=color, linewidth=1.2, label=label)
    style_axis(axes[0], "Относительные СКО положения (%)")
    style_axis(axes[1], "Относительные СКО скорости (%)")
    figure.tight_layout(h_pad=2.2)
    figure.savefig(OUTPUT_PNG, bbox_inches="tight")
    plt.close(figure)


if __name__ == "__main__":
    main()
