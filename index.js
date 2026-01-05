import express from "express";
import path from "path";
import fs from "fs/promises";

const app = express();
const PORT = 3000;

const dirPath = path.resolve();
const zaposleniciPath = path.join(dirPath, "data", "zaposlenici.json");

app.use(express.json());

app.get("/", (req, res) => {
  return res.status(200).send("Hej");
});

app.get("/zaposlenici", async (req, res) => {
  let query_pozicija = req.query.pozicija;
  let query_sortiraj_po_godinama = req.query.sortiraj_po_godinama;
  let query_godine_max = req.query.godine_staza_max;
  let query_godine_min = req.query.godine_staza_min;
  try {
    const data = await fs.readFile(zaposleniciPath, "utf8");
    const zaposlenici = JSON.parse(data);
    let sortirano = zaposlenici;
    if (query_pozicija) {
      sortirano = sortirano.filter(
        (z) => z.pozicija.toLowerCase() === query_pozicija.toLowerCase()
      );
    }
    if (query_godine_max) {
      sortirano = sortirano.filter(
        (z) => z.godine_staza <= Number(query_godine_max)
      );
    }
    if (query_godine_min) {
      sortirano = sortirano.filter(
        (z) => z.godine_staza >= Number(query_godine_min)
      );
    }
    if (query_sortiraj_po_godinama) {
      if (query_sortiraj_po_godinama.toLowerCase() === "uzlazno") {
        sortirano = sortirano.sort((a, b) => a.godine_staza - b.godine_staza);
      } else if (query_sortiraj_po_godinama.toLowerCase() === "silazno") {
        sortirano = sortirano.sort((a, b) => b.godine_staza - a.godine_staza);
      }
    }

    res.status(200).send(sortirano);
  } catch (error) {
    console.log("Greška pri čitanju datoteke:", error);
    res.status(500).send("Greška pri čitanju datoteke.");
  }
});

app.get("/zaposlenici/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (id) {
    try {
      const data = await fs.readFile(zaposleniciPath, "utf8");
      const zaposlenici = JSON.parse(data);
      const zaposlenikPoId = zaposlenici.find((z) => z.id === id);
      if (zaposlenikPoId) {
        res.status(200).send(zaposlenikPoId);
      } else {
        res.status(404).send("Ne postoji zaposlenik s upissanim ID-em.");
      }
    } catch (error) {
      console.log("Greška pri čitanju datoteke:", error);
      res.status(500).send("Greška pri čitanju datoteke.");
    }
  } else {
    res.status(400).send("Niste unijeli ID zaposlenika");
  }
});

app.post("/zaposlenici", async (req, res) => {
  const zaposlenikBody = req.body;
  const keys = Object.keys(zaposlenikBody);
  const data = await fs.readFile(zaposleniciPath, "utf8");
  const zaposlenici = JSON.parse(data);
  const noviId = zaposlenici.length + 1;
  if (
    !keys.includes("ime") ||
    !keys.includes("prezime") ||
    !keys.includes("godine_staza") ||
    !keys.includes("pozicija")
  ) {
    return res.status(400).send("Molimo unesite sve podatke!");
  }
  if (isNaN(zaposlenikBody.godine_staza)) {
    return res.status(400).send("Godine moraju biti broj.");
  }
  if (
    typeof zaposlenikBody.ime !== "string" ||
    typeof zaposlenikBody.prezime !== "string"
  ) {
    return res.status(400).send("Ime i prezime moraju biti stringovi.");
  }
  const noviZaposlenik = {
    id: noviId,
    ...zaposlenikBody,
  };
  zaposlenici.push(noviZaposlenik);
  await fs.writeFile(zaposleniciPath, JSON.stringify(zaposlenici));
  res.status(201).send(noviZaposlenik);
});

app.listen(PORT, () => {
  console.log("Poslužitelj live na: ", PORT);
});
