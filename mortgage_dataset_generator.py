import numpy as np
import pandas as pd
np.random.seed(42)
n_samples = 1000
dti = np.random.uniform(15, 45, n_samples)  # יחס החזר 
exceptions = np.random.choice(
    [0, 1], size=n_samples, p=[0.85, 0.15]
)  
ltv = np.random.uniform(30, 75, n_samples)  # אחוז מימון 
age = np.random.randint(18, 71, n_samples)  
stability = np.random.randint(1, 6, n_samples)  # מדד יציבות
children = np.random.randint(0, 10, n_samples)  # 

prime_relative_pct = np.ones(n_samples) * 100.0
for i in range(n_samples):
    if exceptions[i] == 1:
        prime_relative_pct[i] -= 25
    if dti[i] > 35:
        prime_relative_pct[i] -= 25
    elif dti[i] > 25:
        prime_relative_pct[i] -= 10
    if ltv[i] > 60:
        prime_relative_pct[i] -= 20
    elif ltv[i] > 45:
        prime_relative_pct[i] -= 10
    if stability[i] <= 2:
        prime_relative_pct[i] -= 15
    elif stability[i] == 3:
        prime_relative_pct[i] -= 5
    if age[i] >= 55:
        prime_relative_pct[i] -= 10
    if children[i] >= 5:
        prime_relative_pct[i] -= 5
    elif children[i] >= 3:
        prime_relative_pct[i] -= 2

df = pd.DataFrame(
    {
        "dti": np.round(dti, 1),
        "exceptions": exceptions,
        "ltv": np.round(ltv, 1),
        "age": age,
        "stability": stability,
        "children": children,
        "prime_relative_pct": prime_relative_pct,
    }
)

edge_cases = pd.DataFrame(
    [ 
        {
            "dti": 18.5,
            "exceptions": 0,
            "ltv": 32.0,
            "age": 28,
            "stability": 5,
            "children": 0,
            "prime_relative_pct": 100.0,
        },
        {
            "dti": 21.0,
            "exceptions": 0,
            "ltv": 40.0,
            "age": 35,
            "stability": 4,
            "children": 1,
            "prime_relative_pct": 100.0,
        },
        
        {
            "dti": 42.5,
            "exceptions": 1,
            "ltv": 72.0,
            "age": 58,
            "stability": 1,
            "children": 6,
            "prime_relative_pct": 0.0,
        },
        {
            "dti": 39.0,
            "exceptions": 1,
            "ltv": 65.5,
            "age": 62,
            "stability": 2,
            "children": 5,
            "prime_relative_pct": 0.0,
        },
    ]
)
csv_filename = "mortgage_dataset.csv"
df.to_csv(csv_filename, index=False)
