"""
TONTON BOURSE — récupération des vraies données de Bourse (Yahoo Finance)
-------------------------------------------------------------------------
Crée dans le dossier donnees/ :
  - cac40.js, airliquide.js, ... : historiques longs pour le jeu « Battez Tonton »
  - crises.js : les séries des crises (1929, 1973, 2000, 2008, Covid)
  - live.js   : les 3 dernières années pour le portefeuille live

Installation :  pip install yfinance pandas
Lancement   :  python outils/recuperer_donnees.py          (tout)
               python outils/recuperer_donnees.py --live   (seulement live.js, rapide, à lancer chaque jour)
"""
import json
import os
import sys
from datetime import date, timedelta

import pandas as pd
import yfinance as yf

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER = os.path.join(RACINE, "donnees")

# ---------- Jeu « Battez Tonton » : id -> (ticker, début, dividendes inclus ?) ----------
HISTORIQUES = {
    "cac40": ("^FCHI", "1990-03-01", False),
    "airliquide": ("AI.PA", "1995-01-01", True),
    "totalenergies": ("TTE.PA", "1995-01-01", True),
    "loreal": ("OR.PA", "1995-01-01", True),
    "lvmh": ("MC.PA", "1995-01-01", True),
    "sanofi": ("SAN.PA", "1995-01-01", True),
}

# ---------- Crises : id -> (ticker, début, fin, fréquence, libellé) ----------
CRISES = {
    "1929": ("^GSPC", "1928-01-01", "1937-12-31", "W-FRI", "S&P 500 (New York)"),
    "chocs-petroliers": ("^GSPC", "1973-01-01", "1980-12-31", "W-FRI", "S&P 500 (New York)"),
    "bulle-internet": ("^FCHI", "1999-01-01", "2006-12-31", "W-FRI", "CAC 40 (Paris)"),
    "2008": ("^FCHI", "2007-01-01", "2013-12-31", "W-FRI", "CAC 40 (Paris)"),
    "covid": ("^FCHI", "2020-01-01", "2021-12-31", None, "CAC 40 (Paris)"),
}

# ---------- Live : id -> ticker ----------
LIVE = {
    "cac40": "^FCHI", "stoxx50": "^STOXX50E", "sp500": "^GSPC",
    "lvmh": "MC.PA", "totalenergies": "TTE.PA", "airliquide": "AI.PA",
    "sanofi": "SAN.PA", "bnp": "BNP.PA", "airbus": "AIR.PA",
}


def cours(ticker, debut, fin=None, ajuste=True):
    df = yf.download(ticker, start=debut, end=fin, auto_adjust=ajuste, progress=False)
    if df.empty:
        raise RuntimeError(f"aucune donnée pour {ticker}")
    s = df["Close"]
    if isinstance(s, pd.DataFrame):
        s = s.iloc[:, 0]
    s = s.dropna()
    return s[s > 0]


def or_en_euros(debut, fin=None):
    o, e = cours("GC=F", debut, fin), cours("EURUSD=X", debut, fin)
    df = pd.concat([o, e], axis=1, join="inner").dropna()
    return df.iloc[:, 0] / df.iloc[:, 1]


def vers_dict(s, nd=4):
    return {"dates": [d.strftime("%Y-%m-%d") for d in s.index], "prix": [round(float(v), nd) for v in s.values]}


def ecrire_js(nom, variable, contenu):
    os.makedirs(DOSSIER, exist_ok=True)
    with open(os.path.join(DOSSIER, nom), "w", encoding="utf-8") as f:
        f.write(f"window.{variable} = window.{variable} || {{}};\n")
        if isinstance(contenu, dict) and variable != "LIVE":
            for k, v in contenu.items():
                f.write(f"window.{variable}[{json.dumps(k)}] = {json.dumps(v, separators=(',', ':'))};\n")
        else:
            f.write(f"window.{variable} = {json.dumps(contenu, separators=(',', ':'))};\n")
    print(f"  ✔ donnees/{nom}")


def historiques():
    for id_, (t, debut, div) in HISTORIQUES.items():
        try:
            d = vers_dict(cours(t, debut))
            d.update(dividendesInclus=div, source=f"Yahoo Finance ({t})", maj=date.today().isoformat())
            ecrire_js(f"{id_}.js", "DONNEES", {id_: d})
        except Exception as e:  # noqa: BLE001
            print(f"  ✘ {id_} : {e}")
    try:
        d = vers_dict(or_en_euros("2003-12-01"))
        d.update(dividendesInclus=True, source="Yahoo Finance (GC=F / EURUSD=X)", maj=date.today().isoformat())
        ecrire_js("or.js", "DONNEES", {"or": d})
    except Exception as e:  # noqa: BLE001
        print(f"  ✘ or : {e}")


def crises():
    res = {}
    for id_, (t, debut, fin, freq, lib) in CRISES.items():
        try:
            s = cours(t, debut, fin)
            if freq:
                s = s.resample(freq).last().dropna()
            d = vers_dict(s)
            d.update(source=f"Yahoo Finance ({t})", indice=lib)
            res[id_] = d
            print(f"    {id_}: {len(d['dates'])} points")
        except Exception as e:  # noqa: BLE001
            print(f"  ✘ crise {id_} : {e}")
    ecrire_js("crises.js", "DONNEES_CRISES", res)


def live():
    debut = (date.today() - timedelta(days=3 * 365)).isoformat()
    act = {}
    for id_, t in LIVE.items():
        try:
            act[id_] = vers_dict(cours(t, debut), 2)
        except Exception as e:  # noqa: BLE001
            print(f"  ✘ live {id_} : {e}")
    try:
        act["or"] = vers_dict(or_en_euros(debut), 2)
    except Exception as e:  # noqa: BLE001
        print(f"  ✘ live or : {e}")
    ecrire_js("live.js", "LIVE", {"maj": date.today().isoformat(), "actifs": act})


if __name__ == "__main__":
    print("Tonton Bourse : récupération des données…")
    if "--live" in sys.argv:
        live()
    else:
        historiques()
        crises()
        live()
    print("Terminé.")
