"""Stage the browser games and validate the site's relative paths."""
import argparse
from html.parser import HTMLParser
from pathlib import Path
from shutil import copyfile
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
GAMES = (
    "BLACKSTAR_AGA", "CARTRIDGE_ZERO", "LATTICE_CORSAIR", "PIXELWARFRONT",
    "SEEDSTORM", "SIGNAL_BREACH", "SOVEREIGN_LATTICE", "SUBSPACE",
    "TERNARYDRIFT/web", "VECTOR_ZERO",
)


class References(HTMLParser):
    def __init__(self, document, site):
        super().__init__()
        self.document = document
        self.site = site
        self.games = []

    def handle_starttag(self, tag, attrs):
        for key, ref in attrs:
            if key not in ("src", "href") or not ref or ref.startswith("#"):
                continue
            url = urlsplit(ref)
            if tag == "a" and url.scheme == "https":
                continue
            target = (self.document.parent / url.path).resolve()
            if (url.scheme or url.netloc or url.path.startswith("/")
                    or not target.is_relative_to(self.site) or not target.is_file()):
                raise ValueError(f"{self.document}: invalid local link {ref}")
            if tag == "a" and target.name == "index.html":
                self.games.append(target.parent.relative_to(self.site).as_posix())


def package(site):
    site = site.resolve()
    site.mkdir(exist_ok=True, parents=True)
    if any(site.iterdir()):
        raise ValueError("Use an empty destination")
    files = {ROOT / "index.html", ROOT / "LICENSE"}
    for folder, patterns in [
        ("arcade", ("*.css", "*.jpg", "*.js", "*.svg")),
        ("shared", ("*.css", "*.js", "NOTICE.md", "LICENSE")),
        ("vendor", ("*/*.js", "*/*.wasm", "*/LICENSE", "*/NOTICE.md")),
    ] + [(game, ("index.html", "*.js", "*.css", "data/*.js", "data/*.TXT", "NOTICE.md", "LICENSE"))
         for game in GAMES]:
        for pattern in patterns:
            files.update((ROOT / folder).glob(pattern))
    for source in sorted(files):
        if source.is_symlink() or not source.resolve().is_relative_to(ROOT):
            raise ValueError(f"Unexpected runtime path {source}")
        target = site / source.relative_to(ROOT)
        target.parent.mkdir(exist_ok=True, parents=True)
        copyfile(source, target)

    for folder in ("", *GAMES):
        doc = site / folder / "index.html"
        refs = References(doc, site)
        refs.feed(doc.read_text(encoding="utf-8"))
        refs.close()
        if not folder and sorted(refs.games) != sorted(GAMES):
            raise ValueError("Each game must have one direct launch link")
    for game in ("SOVEREIGN_LATTICE", "LATTICE_CORSAIR"):
        if not list((site / game / "data").glob("*.TXT")):
            raise ValueError(f"Missing live game data for {game}")
    print(f"Checked {len(GAMES)} launch links and staged {len(files)} files")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    package(parser.parse_args().destination)
