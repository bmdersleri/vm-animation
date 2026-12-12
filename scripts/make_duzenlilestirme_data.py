"""Generate the regularization (ridge / lasso coefficient path) page data.

Run:   python scripts/make_duzenlilestirme_data.py [path/to/telco_fatura_regresyon.csv]
Check: python scripts/make_duzenlilestirme_data.py --check   (writes nothing; exit 1 on drift)
Deps:  scripts/requirements.txt (numpy, pandas, scikit-learn)

Writes src/concepts/duzenlilestirme/data/yol.json.

Reproduces the book's Figure 7.4 script (tools/sekiller/sekil_regresyon_ceza_yolu.py): the
preprocessing (StandardScaler on numerics, OneHotEncoder drop='first' on categoricals) is fitted
ONCE on all data, as in that figure; KFold(5, shuffle, seed 42). Alpha grid: union of the figure's
ridge grid logspace(-1, 4, 60) and lasso grid logspace(-2, 2.5, 60), so ridge and lasso CV
selections equal the book's own grids' selections. Book numbers asserted (exit 1 on mismatch):
lasso CV-min alpha 0.0169 (zero coefficients: none), lasso 1-SE alpha 1.63 (zeroes NumServices and
InternetService_No), lasso elimination order on logspace(-2, 2.5, 200) (0.71 ... 105.96, as printed in
the book), OLS coefficients (LinearRegression on the same Z), ridge MSE-criterion CV-min alpha 1.54, ridge 1-SE alpha 76.09.
"""

from __future__ import annotations

import json
import sys
import warnings
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LinearRegression, Lasso, Ridge
from sklearn.model_selection import KFold, cross_val_score
from sklearn.preprocessing import OneHotEncoder, StandardScaler

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "concepts" / "duzenlilestirme" / "data" / "yol.json"
DEFAULT_CSV = Path("C:/projects/ModernVeriMadenGiris/datasets/telco_fatura_regresyon.csv")

TARGET = "MonthlyCharges"
NUMERIC = ["DataUsageGB", "CallMinutes", "NumServices", "tenure"]
CATEGORICAL = ["Contract", "InternetService"]
RIDGE_GRID = np.logspace(-1, 4, 60)
LASSO_GRID = np.logspace(-2, 2.5, 60)
SEED = 42
# The book's elimination-order scan (final.md "Lasso yolu"): np.logspace(-2, 2.5, 200), first alpha with coef == 0.
ELEME_GRID = np.logspace(-2, 2.5, 200)
BOOK_ELEME = [0.71, 1.34, 2.25, 3.07, 4.66, 6.37, 13.20, 105.96]
BOOK_ELEME_NAMES = ["NumServices", "InternetService_No", "tenure", "Contract_One year", "CallMinutes",
                    "Contract_Two year", "InternetService_Fiber optic", "DataUsageGB"]
BOOK_OLS = {"DataUsageGB": 101.77, "Contract_Two year": -43.39, "NumServices": 14.13}
SIG = 5


def fail(msg: str) -> None:
    print(f"ERROR: {msg}", file=sys.stderr)
    sys.exit(1)


def sig(v: float) -> float:
    return float(f"{float(v):.{SIG}g}")


def one_se(alphas: np.ndarray, mse_fold: np.ndarray) -> tuple[float, float, np.ndarray, np.ndarray]:
    """mse_fold: (alpha, fold). Returns (alpha_min, alpha_1se, mean, se)."""
    mean = mse_fold.mean(axis=1)
    se = mse_fold.std(axis=1, ddof=1) / np.sqrt(mse_fold.shape[1])
    i = int(np.argmin(mean))
    return float(alphas[i]), float(alphas[mean <= mean[i] + se[i]].max()), mean, se


def generate(csv: Path) -> dict:
    df = pd.read_csv(csv)
    pre = ColumnTransformer([
        ("sayisal", StandardScaler(), NUMERIC),
        ("kategorik", OneHotEncoder(drop="first", sparse_output=False), CATEGORICAL),
    ])
    z = pre.fit_transform(df.drop(columns=TARGET))
    y = df[TARGET].to_numpy()
    names = [a.split("__", 1)[1] for a in pre.get_feature_names_out()]
    kf = KFold(5, shuffle=True, random_state=SEED)
    grid = np.unique(np.concatenate([RIDGE_GRID, LASSO_GRID]))

    def cv(model_cls, alphas, **kw):
        return np.array([-cross_val_score(model_cls(alpha=a, **kw), z, y, cv=kf,
                                          scoring="neg_mean_squared_error") for a in alphas])

    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        path = {c.__name__: np.array([c(alpha=a, **kw).fit(z, y).coef_ for a in grid])
                for c, kw in ((Ridge, {}), (Lasso, {"max_iter": 50000}))}
        # CV selection on the figure's own grids (what the book reports) ...
        r_min, r_1se, _, _ = one_se(RIDGE_GRID, cv(Ridge, RIDGE_GRID))
        l_min, l_1se, _, _ = one_se(LASSO_GRID, cv(Lasso, LASSO_GRID, max_iter=50000))
        # ... and the CV curves on the shared grid for plotting
        _, _, r_mean, r_se = one_se(grid, cv(Ridge, grid))
        _, _, l_mean, l_se = one_se(grid, cv(Lasso, grid, max_iter=50000))
        zero_min = [n for n, c in zip(names, Lasso(alpha=l_min, max_iter=50000).fit(z, y).coef_) if c == 0]
        zero_1se = [n for n, c in zip(names, Lasso(alpha=l_1se, max_iter=50000).fit(z, y).coef_) if c == 0]
        ridge_zero = int((path["Ridge"] == 0).sum())
        # the book's own elimination order (200-point grid, Lasso on the once-fitted Z)
        eleme: dict[str, float] = {}
        for a in ELEME_GRID:
            for n, c in zip(names, Lasso(alpha=a, max_iter=50000).fit(z, y).coef_):
                if c == 0 and n not in eleme:
                    eleme[n] = float(a)
        ekk = LinearRegression().fit(z, y).coef_

    if round(l_min, 2) != 0.02 or zero_min:
        fail(f"lasso CV-min: alpha {l_min:.4f}, zeroed {zero_min}")
    if round(l_1se, 2) != 1.63 or sorted(zero_1se) != ["InternetService_No", "NumServices"]:
        fail(f"lasso 1-SE: alpha {l_1se:.4f}, zeroed {zero_1se}")
    if round(r_min, 2) != 1.54 or round(r_1se, 2) != 76.09:
        fail(f"ridge: min {r_min:.4f}, 1se {r_1se:.4f}")
    if ridge_zero:
        fail("ridge path has exact zero coefficients")
    if list(eleme) != BOOK_ELEME_NAMES or [round(a, 2) for a in eleme.values()] != BOOK_ELEME:
        fail(f"lasso elimination order: {[(n, round(a, 2)) for n, a in eleme.items()]}")
    for n, v in BOOK_OLS.items():
        if round(float(ekk[names.index(n)]), 2) != v:
            fail(f"OLS coefficient {n}: {ekk[names.index(n)]:.4f}, book {v}")

    def mat(m):
        return [[sig(v) for v in row] for row in m]

    return {
        "ozellikler": names,
        "alfalar": [sig(a) for a in grid],
        "ridge": {"katsayilar": mat(path["Ridge"])},
        "ekk": [sig(v) for v in ekk],
        "lasso": {"katsayilar": mat(path["Lasso"]),
                  "eleme": [{"ozellik": n, "alfa": sig(a)} for n, a in eleme.items()],
                  "cv_ortalama": [sig(v) for v in l_mean],
                  "cv_se": [sig(v) for v in l_se], "alfa_min": sig(l_min), "alfa_1se": sig(l_1se)},
        "ridge_cv": {"cv_ortalama": [sig(v) for v in r_mean], "cv_se": [sig(v) for v in r_se],
                     "alfa_min": sig(r_min), "alfa_1se": sig(r_1se)},
        "kaynak": "Book ch06b (Bolum 7) Figure 7.4 script: telco_fatura_regresyon.csv, StandardScaler + "
                  "OneHotEncoder(drop='first') fitted once on all data (not inside a Pipeline), "
                  "KFold(5, shuffle, seed 42), MSE criterion; alpha_min/alpha_1se chosen on the "
                  "figure's own grids (ridge logspace(-1,4,60), lasso logspace(-2,2.5,60)), paths and "
                  "CV curves on their union; 1-SE = largest alpha within one SE of the minimum mean MSE.",
    }


def render(content: dict) -> str:
    return json.dumps(content, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n"


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--check"]
    text = render(generate(Path(args[0]) if args else DEFAULT_CSV))
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_bytes() != text.encode("utf-8"):
            print(f"drift: {OUT}", file=sys.stderr)
            sys.exit(1)
        print("ok")
    else:
        OUT.parent.mkdir(parents=True, exist_ok=True)
        OUT.write_bytes(text.encode("utf-8"))
        print(f"wrote {OUT}")
